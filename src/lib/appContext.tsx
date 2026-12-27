import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Bell, CheckCircle2, MessageSquare, X } from '../components/BazarIcons';
import { apiUrl, isStaticWithoutApi, safeParseJson, wsUrl } from './api';
import { STATIC_META_FALLBACK } from './defaultTaxonomy';
import { translateApiError } from './errorI18n';
import { purgeAllLocalUserData } from './localCleanup';
import {
  getCurrentPushSubscription,
  isPushSupported,
  registerBazarxServiceWorker,
  subscribeToWebPush,
  unsubscribeFromWebPush,
} from './pushNotifications';
import {
  getNativeNotificationPermission,
  requestNativeNotificationPermission,
  scheduleComeBackReminders,
  sendTestNativeNotification,
  showNativeNotification,
} from './localNotifications';
import { isNativePlatform } from './native';
import type {
  AppMeta,
  CountryCode,
  CurrencyCode,
  Locale,
  NotificationItem,
  PublicUser,
} from './types';

export type ThemeMode = 'light' | 'dark';

interface AppStateContextValue {
  meta: AppMeta | null;
  user: PublicUser | null;
  token: string | null;
  authReady: boolean;
  locale: Locale;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  countryFilter: CountryCode | 'ALL';
  cityFilter: string;
  setLocale: (loc: Locale) => void;
  setCountryFilter: (c: CountryCode | 'ALL') => void;
  setCityFilter: (city: string) => void;
  setSession: (token: string | null, user: PublicUser | null) => void;
  resetAllLocalState: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshMeta: () => Promise<void>;
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
  currencyPreview: CurrencyCode;
  setCurrencyPreview: (c: CurrencyCode) => void;
  toast: (message: string, kind?: 'info' | 'error' | 'success', url?: string) => void;
  // Guest + synced Favorites
  favoriteIds: string[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<boolean>;
  // Recently viewed (works for guests too)
  recentlyViewedIds: string[];
  trackProductView: (productId: string) => void;
  // Cart (works for guests too)
  cart: Record<string, number>;
  cartCount: number;
  setCartQty: (productId: string, qty: number) => void;
  incrementCart: (productId: string) => void;
  decrementCart: (productId: string) => void;
  clearCart: () => void;
  // Real-time notifications & background Web Push
  notifications: NotificationItem[];
  unreadNotifications: number;
  refreshNotifications: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  pushSupported: boolean;
  pushPermission: NotificationPermission | 'unsupported';
  pushSubscribed: boolean;
  pushBusy: boolean;
  enablePushNotifications: () => Promise<boolean>;
  disablePushNotifications: () => Promise<void>;
  sendTestPush: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const CART_STORAGE_KEY = 'bazarx_cart_v1';
const THEME_STORAGE_KEY = 'bazarx_theme_v1';
const GUEST_FAVS_KEY = 'bazarx_guest_favs_v1';
const RECENT_VIEWED_KEY = 'bazarx_recent_v1';
const SEEN_NOTIFS_KEY = 'bazarx_seen_notif_ids_v1';

interface RefreshResult {
  status: 'ok' | 'unauth' | 'transient';
  token?: string;
  user?: PublicUser;
}

let inFlightRefreshPromise: Promise<RefreshResult> | null = null;

async function performSilentRefresh(maxAttempts = 3): Promise<RefreshResult> {
  if (inFlightRefreshPromise) return inFlightRefreshPromise;
  inFlightRefreshPromise = (async (): Promise<RefreshResult> => {
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const res = await fetch(apiUrl('/api/auth/refresh'), {
          method: 'POST',
          credentials: 'include',
          headers: { 'X-Requested-With': 'BAZARX' },
        });
        if (res.status === 401 || res.status === 403) {
          return { status: 'unauth' };
        }
        if (res.ok) {
          const { isJson, data } = await safeParseJson<{ token?: string; user?: PublicUser }>(res);
          if (isJson && data?.token && data?.user) {
            return { status: 'ok', token: data.token, user: data.user };
          }
          return { status: 'transient' };
        }
      } catch {
        // Network timeout / server waking up — retry with backoff
      }
      if (attempt < maxAttempts - 1) {
        const delayMs = attempt === 0 ? 1500 : 3000;
        await new Promise((resolve) => window.setTimeout(resolve, delayMs));
      }
    }
    return { status: 'transient' };
  })().finally(() => {
    inFlightRefreshPromise = null;
  });
  return inFlightRefreshPromise;
}

async function showBrowserNotification(item: {
  id?: string;
  title: string;
  body: string;
  url?: string;
  type?: NotificationItem['type'];
}): Promise<void> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;
  const targetUrl =
    item.url && item.url.startsWith('/') && !item.url.startsWith('//') ? item.url : '/';
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg?.showNotification) {
        await reg.showNotification(item.title.slice(0, 90), {
          body: item.body.slice(0, 220),
          icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
          badge: `${import.meta.env.BASE_URL}pwa-192x192.png`,
          tag: item.id || `bazarx-${item.type || 'alert'}`,
          data: { url: targetUrl },
        });
        return;
      }
    }
    const notif = new Notification(item.title.slice(0, 90), {
      body: item.body.slice(0, 220),
      icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
      tag: item.id || `bazarx-${item.type || 'alert'}`,
    });
    notif.onclick = () => {
      window.focus();
      window.history.pushState({}, '', targetUrl);
      window.dispatchEvent(new PopStateEvent('popstate'));
      notif.close();
    };
  } catch {
    // Ignore browser notification restrictions
  }
}

function readStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, 100)
      : [];
  } catch {
    return [];
  }
}

function writeSeenNotifIds(ids: string[]) {
  try {
    window.localStorage.setItem(SEEN_NOTIFS_KEY, JSON.stringify(ids.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [meta, setMeta] = useState<AppMeta | null>(STATIC_META_FALLBACK);
  // Bearer access token held strictly in memory (never localStorage); persistent login uses HttpOnly refresh cookie
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [pushSupported] = useState<boolean>(() => isNativePlatform() || isPushSupported());
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    isNativePlatform() ? 'default' : isPushSupported() ? Notification.permission : 'unsupported'
  );
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('bazarx_locale') : null;
    if (saved === 'ru' || saved === 'tg' || saved === 'uz-Latn' || saved === 'uz-Cyrl' || saved === 'en') {
      return saved;
    }
    return 'ru';
  });
  const localeRef = useRef<Locale>(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Guest favorites (localStorage) — works without signing in, syncs automatically upon login
  const [guestFavs, setGuestFavs] = useState<string[]>(() => readStringArray(GUEST_FAVS_KEY));
  useEffect(() => {
    try {
      window.localStorage.setItem(GUEST_FAVS_KEY, JSON.stringify(guestFavs.slice(0, 100)));
    } catch {
      // ignore
    }
  }, [guestFavs]);

  // Recently viewed (localStorage) — works for guests and signed-in users
  const [localRecent, setLocalRecent] = useState<string[]>(() => readStringArray(RECENT_VIEWED_KEY));
  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_VIEWED_KEY, JSON.stringify(localRecent.slice(0, 24)));
    } catch {
      // ignore
    }
  }, [localRecent]);

  const trackProductView = useCallback((productId: string) => {
    if (!productId) return;
    setLocalRecent((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 24));
  }, []);

  const recentlyViewedIds = useMemo(() => {
    const merged = [...localRecent, ...(user?.recentlyViewedIds || [])];
    return Array.from(new Set(merged)).slice(0, 24);
  }, [localRecent, user?.recentlyViewedIds]);

  const favoriteIds = useMemo(() => {
    if (user) {
      return Array.from(new Set([...(user.favoriteProductIds || []), ...guestFavs]));
    }
    return guestFavs;
  }, [user, guestFavs]);

  const [cart, setCart] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const setCartQty = useCallback((productId: string, qty: number) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) {
        delete next[productId];
      } else {
        next[productId] = Math.min(99, Math.floor(qty));
      }
      return next;
    });
  }, []);

  const incrementCart = useCallback((productId: string) => {
    setCart((prev) => ({
      ...prev,
      [productId]: Math.min(99, (prev[productId] || 0) + 1),
    }));
  }, []);

  const decrementCart = useCallback((productId: string) => {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) - 1;
      const next = { ...prev };
      if (nextQty <= 0) {
        delete next[productId];
      } else {
        next[productId] = nextQty;
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
  }, []);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0),
    [cart]
  );

  const [countryFilter, setCountryFilterState] = useState<CountryCode | 'ALL'>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [currencyPreview, setCurrencyPreview] = useState<CurrencyCode>('TJS');
  const [toastMsg, setToastMsg] = useState<{
    text: string;
    kind: 'info' | 'error' | 'success';
    url?: string;
    id: number;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const toast = useCallback(
    (text: string, kind: 'info' | 'error' | 'success' = 'info', url?: string) => {
      const safeUrl =
        url && url.startsWith('/') && !url.startsWith('//') ? url : undefined;
      const id = Date.now() + Math.random();
      setToastMsg({ text, kind, url: safeUrl, id });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMsg((prev) => (prev?.id === id ? null : prev));
        toastTimerRef.current = null;
      }, 4200);
    },
    []
  );

  const apiFetch = useCallback(
    async <T = unknown,>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers || {});
      headers.set('X-Requested-With', 'BAZARX');
      if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      let res: Response;
      try {
        res = await fetch(apiUrl(path), { credentials: 'include', ...init, headers });
      } catch (err) {
        const raw = err instanceof Error ? err.message : 'Network error';
        throw new Error(translateApiError(raw, localeRef.current));
      }
      const contentType = res.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok) {
        let message = `Request failed (${res.status})`;
        if (typeof payload === 'object' && payload) {
          const rec = payload as {
            error?: unknown;
            issues?: Array<{ path?: Array<string | number>; message?: string }>;
          };
          if (rec.error) {
            message = String(rec.error);
          }
          if (Array.isArray(rec.issues) && rec.issues.length > 0 && message === 'Invalid onboarding data') {
            const first = rec.issues[0];
            if (first?.message) {
              message = `${first.message}${first.path?.length ? ` (${first.path.join('.')})` : ''}`;
            }
          }
        }
        throw new Error(translateApiError(message, localeRef.current));
      }
      return payload as T;
    },
    [token]
  );

  const isFavorite = useCallback(
    (productId: string) => favoriteIds.includes(productId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!token || !user || isStaticWithoutApi()) {
        let added = false;
        setGuestFavs((prev) => {
          if (prev.includes(productId)) {
            added = false;
            return prev.filter((id) => id !== productId);
          }
          added = true;
          return [productId, ...prev].slice(0, 100);
        });
        return added;
      }
      try {
        const res = await apiFetch<{ saved: boolean; favoriteProductIds: string[] }>(
          `/api/favorites/products/${productId}`,
          { method: 'POST' }
        );
        setUser((prev) =>
          prev ? { ...prev, favoriteProductIds: res.favoriteProductIds } : prev
        );
        setGuestFavs((prev) => prev.filter((id) => id !== productId));
        return res.saved;
      } catch {
        // Fallback to local favorite if offline
        setGuestFavs((prev) =>
          prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
        );
        return false;
      }
    },
    [token, user, apiFetch]
  );

  const lastAuthRefreshRef = useRef<number>(0);
  const lastNotifRefreshRef = useRef<number>(0);

  const refreshMeta = useCallback(async (force = false) => {
    if (isStaticWithoutApi()) return;
    const META_CACHE_KEY = 'bazarx_meta_cache_v1';
    const META_TTL_MS = 5 * 60 * 1000;
    if (!force) {
      try {
        const raw = window.sessionStorage.getItem(META_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { ts?: number; data?: AppMeta };
          if (parsed?.ts && Date.now() - parsed.ts < META_TTL_MS && Array.isArray(parsed.data?.categories)) {
            setMeta(parsed.data);
            return;
          }
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }
    try {
      const res = await fetch(apiUrl('/api/meta'));
      const { isJson, data } = await safeParseJson<AppMeta>(res);
      if (!res.ok || !isJson || !data) return;
      if (Array.isArray(data.categories)) {
        setMeta(data);
        try {
          window.sessionStorage.setItem(META_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
        } catch {
          // Ignore quota errors
        }
      }
    } catch {
      // Static hosting mode keeps STATIC_META_FALLBACK
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token || isStaticWithoutApi()) return;
    try {
      const res = await fetch(apiUrl('/api/auth/me'), {
        credentials: 'include',
        headers: {
          'X-Requested-With': 'BAZARX',
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const { isJson, data } = await safeParseJson<{ user?: PublicUser }>(res);
        if (isJson && data?.user) {
          setUser(data.user);
        }
        return;
      }
      if (res.status === 401) {
        const refreshed = await performSilentRefresh(2);
        if (refreshed.status === 'ok' && refreshed.token && refreshed.user) {
          setToken(refreshed.token);
          setUser(refreshed.user);
        } else if (refreshed.status === 'unauth') {
          setToken(null);
          setUser(null);
        }
      }
    } catch {
      // Transient offline / wake-up failure — keep current session intact
    }
  }, [token]);

  // Persistent auto-login on boot via HttpOnly refresh cookie (deduplicated + retries for slow cold starts)
  useEffect(() => {
    if (isStaticWithoutApi()) {
      setAuthReady(true);
      return;
    }
    let alive = true;
    void performSilentRefresh(3)
      .then((result) => {
        if (!alive) return;
        lastAuthRefreshRef.current = Date.now();
        if (result.status === 'ok' && result.token && result.user) {
          setToken(result.token);
          setUser(result.user);
          if (!window.localStorage.getItem('bazarx_locale')) {
            setLocaleState(result.user.preferredLocale);
          }
          setCurrencyPreview(result.user.preferredCurrency);
        }
      })
      .finally(() => {
        if (alive) setAuthReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Minimal-load session keep-alive: every 6 hours, or on resume only if signed in & >25m since last refresh
  useEffect(() => {
    if (isStaticWithoutApi() || !token) return;
    let alive = true;
    const syncKeepAlive = async () => {
      if (!alive || document.hidden) return;
      if (Date.now() - lastAuthRefreshRef.current < 25 * 60 * 1000) return;
      const result = await performSilentRefresh(2);
      if (!alive) return;
      lastAuthRefreshRef.current = Date.now();
      if (result.status === 'ok' && result.token && result.user) {
        setToken(result.token);
        setUser(result.user);
      } else if (result.status === 'unauth') {
        setToken(null);
        setUser(null);
      }
    };
    const interval = window.setInterval(() => {
      void syncKeepAlive();
    }, 6 * 60 * 60 * 1000);
    const onVisibility = () => {
      if (!document.hidden) {
        void syncKeepAlive();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      alive = false;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [token]);

  // Merge guest favorites & cart IDs into the server account after login
  const syncDoneForUserRef = useRef<string | null>(null);
  useEffect(() => {
    if (!token || !user || isStaticWithoutApi()) {
      syncDoneForUserRef.current = null;
      return;
    }
    if (syncDoneForUserRef.current === user.id) return;
    syncDoneForUserRef.current = user.id;
    const localFavIds = readStringArray(GUEST_FAVS_KEY);
    if (localFavIds.length === 0) return;
    apiFetch<{ favoriteProductIds: string[] }>('/api/favorites/sync', {
      method: 'POST',
      body: JSON.stringify({ favoriteProductIds: localFavIds }),
    })
      .then((res) => {
        setUser((prev) =>
          prev ? { ...prev, favoriteProductIds: res.favoriteProductIds } : prev
        );
        setGuestFavs([]);
      })
      .catch(() => {
        // Keep local copy for retry
      });
  }, [token, user, apiFetch]);

  const refreshNotifications = useCallback(async () => {
    if (!token || isStaticWithoutApi()) {
      setNotifications([]);
      return;
    }
    try {
      const data = await apiFetch<{ items: NotificationItem[] }>('/api/notifications');
      if (Array.isArray(data.items)) {
        setNotifications(data.items);
        // Surface unseen unread notifications that arrived while app/tab was closed
        const seenList = readStringArray(SEEN_NOTIFS_KEY);
        const seenSet = new Set(seenList);
        const isFirstHydration = seenList.length === 0;
        const unseenUnread = data.items.filter((n) => !n.read && !seenSet.has(n.id));
        const nextSeen = Array.from(new Set([...data.items.map((n) => n.id), ...seenList]));
        writeSeenNotifIds(nextSeen);
        if (!isFirstHydration && unseenUnread.length > 0) {
          unseenUnread.slice(0, 2).forEach((item) => {
            if (isNativePlatform()) {
              void showNativeNotification({
                id: item.id,
                title: item.title,
                body: item.body,
                url: item.url,
                type: item.type,
              });
            } else if (
              typeof Notification !== 'undefined' &&
              Notification.permission === 'granted' &&
              (document.hidden || !window.location.pathname.startsWith('/chat'))
            ) {
              void showBrowserNotification(item);
            }
          });
        }
      }
    } catch {
      // Non-fatal
    }
  }, [apiFetch, token]);

  const markAllNotificationsRead = useCallback(async () => {
    if (!token) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // ignore
    }
  }, [apiFetch, token]);

  const markNotificationRead = useCallback(
    async (id: string) => {
      if (!token) return;
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      try {
        await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
      } catch {
        // ignore
      }
    },
    [apiFetch, token]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Register Service Worker early and sync current browser or native Android push state
  useEffect(() => {
    if (isNativePlatform()) {
      void getNativeNotificationPermission().then((perm) => {
        setPushPermission(perm);
        setPushSubscribed(perm === 'granted');
      });
      return;
    }
    if (!pushSupported) return;
    registerBazarxServiceWorker().then(async () => {
      setPushPermission(Notification.permission);
      const sub = await getCurrentPushSubscription();
      setPushSubscribed(Boolean(sub));
    });
  }, [pushSupported]);

  // If browser already granted permission and user logs in, silently ensure server has subscription
  useEffect(() => {
    if (!token || isStaticWithoutApi()) return;
    lastNotifRefreshRef.current = Date.now();
    void refreshNotifications();
    if (!isNativePlatform() && pushSupported && Notification.permission === 'granted') {
      subscribeToWebPush(token)
        .then((res) => {
          setPushPermission(res.permission);
          if (res.ok) setPushSubscribed(true);
        })
        .catch(() => {});
    }
    const onForeground = () => {
      if (document.hidden) return;
      // Throttle foreground notification fetches to at most once every 3 minutes (WS pushes live alerts)
      if (Date.now() - lastNotifRefreshRef.current < 3 * 60 * 1000) return;
      lastNotifRefreshRef.current = Date.now();
      void refreshNotifications();
    };
    document.addEventListener('visibilitychange', onForeground);
    return () => {
      document.removeEventListener('visibilitychange', onForeground);
    };
  }, [token, pushSupported, refreshNotifications]);

  // Real-time WebSocket notification channel (auto-reconnects with backoff)
  useEffect(() => {
    if (!token || isStaticWithoutApi()) return;
    let alive = true;
    let ws: WebSocket | null = null;
    let retryTimer: number | null = null;
    let attempt = 0;

    const connect = () => {
      if (!alive) return;
      try {
        ws = new WebSocket(wsUrl('/ws/chat'));
      } catch {
        return;
      }
      ws.onopen = () => {
        attempt = 0;
        ws?.send(JSON.stringify({ type: 'auth', token }));
      };
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data) as {
            type?: string;
            notification?: NotificationItem;
          };
          if (msg.type === 'notification' && msg.notification) {
            const incoming = msg.notification;
            setNotifications((prev) => {
              if (prev.some((n) => n.id === incoming.id)) return prev;
              return [incoming, ...prev].slice(0, 40);
            });
            writeSeenNotifIds([incoming.id, ...readStringArray(SEEN_NOTIFS_KEY)]);
            const isPositive =
              incoming.type === 'BUSINESS_VERIFIED' ||
              incoming.type === 'PAYMENT_APPROVED' ||
              incoming.type === 'PRODUCT_APPROVED';
            const isNegative =
              incoming.type === 'BUSINESS_REJECTED' ||
              incoming.type === 'BUSINESS_SUSPENDED' ||
              incoming.type === 'PAYMENT_REJECTED' ||
              incoming.type === 'PRODUCT_REJECTED' ||
              incoming.type === 'PRODUCT_SUSPENDED';
            toast(
              `${incoming.title}${incoming.body ? ` — ${incoming.body}` : ''}`,
              isPositive ? 'success' : isNegative ? 'error' : 'info',
              incoming.url
            );
            // Fire real native Android system-tray notification for incoming WS alerts
            if (isNativePlatform()) {
              void showNativeNotification({
                id: incoming.id,
                title: incoming.title,
                body: incoming.body,
                url: incoming.url,
                type: incoming.type,
              });
            } else if (
              (incoming.type === 'CHAT_MESSAGE' ||
                incoming.type === 'NEW_PRODUCT' ||
                incoming.type === 'PROMO_AD') &&
              typeof Notification !== 'undefined' &&
              Notification.permission === 'granted' &&
              (document.hidden || !window.location.pathname.startsWith('/chat'))
            ) {
              void showBrowserNotification({
                id: incoming.id,
                title: incoming.title,
                body: incoming.body,
                url: incoming.url,
                type: incoming.type,
              });
            }
          }
        } catch {
          // Ignore malformed WS frame
        }
      };
      ws.onclose = () => {
        if (!alive) return;
        const delay = Math.min(20_000, 1500 * Math.pow(1.6, attempt));
        attempt += 1;
        retryTimer = window.setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      alive = false;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, [token, toast]);

  const enablePushNotifications = useCallback(async (): Promise<boolean> => {
    setPushBusy(true);
    try {
      if (isNativePlatform()) {
        const perm = await requestNativeNotificationPermission();
        setPushPermission(perm);
        if (perm === 'granted') {
          setPushSubscribed(true);
          void scheduleComeBackReminders(locale);
          toast('Уведомления на телефоне включены!', 'success');
          return true;
        }
        toast('Разрешите уведомления в настройках телефона.', 'error');
        return false;
      }
      if (!token) {
        toast('Войдите в аккаунт, чтобы включить уведомления.', 'info');
        return false;
      }
      const res = await subscribeToWebPush(token);
      setPushPermission(res.permission);
      if (res.ok) {
        setPushSubscribed(true);
        toast('Фоновые push-уведомления включены!', 'success');
        return true;
      }
      toast(res.error || 'Не удалось включить уведомления.', 'error');
      return false;
    } finally {
      setPushBusy(false);
    }
  }, [token, toast, locale]);

  const disablePushNotifications = useCallback(async () => {
    if (isNativePlatform()) {
      setPushSubscribed(false);
      toast('Чтобы полностью отключить уведомления, откройте настройки приложения.', 'info');
      return;
    }
    if (!token) return;
    setPushBusy(true);
    try {
      await unsubscribeFromWebPush(token);
      setPushSubscribed(false);
      toast('Push-уведомления отключены для этого устройства.', 'info');
    } finally {
      setPushBusy(false);
    }
  }, [token, toast]);

  const sendTestPush = useCallback(async () => {
    setPushBusy(true);
    try {
      if (isNativePlatform()) {
        const ok = await sendTestNativeNotification(locale);
        if (!ok) {
          toast('Разрешите уведомления в настройках телефона.', 'error');
        }
        return;
      }
      if (!token) return;
      await apiFetch('/api/push/test', { method: 'POST' });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Ошибка отправки теста', 'error');
    } finally {
      setPushBusy(false);
    }
  }, [apiFetch, token, toast, locale]);

  useEffect(() => {
    refreshMeta();
  }, [refreshMeta]);

  const setLocale = useCallback(
    (loc: Locale) => {
      setLocaleState(loc);
      window.localStorage.setItem('bazarx_locale', loc);
      document.documentElement.lang = loc;
      if (token) {
        apiFetch('/api/auth/preferences', {
          method: 'PATCH',
          body: JSON.stringify({ preferredLocale: loc }),
        }).catch(() => {});
      }
    },
    [apiFetch, token]
  );

  const setCountryFilter = useCallback((c: CountryCode | 'ALL') => {
    setCountryFilterState(c);
    setCityFilter('');
    if (c === 'UZ') setCurrencyPreview('UZS');
    if (c === 'TJ') setCurrencyPreview('TJS');
  }, []);

  const setSession = useCallback((nextToken: string | null, nextUser: PublicUser | null) => {
    setToken(nextToken);
    setUser(nextUser);
    if (!nextToken) {
      setNotifications([]);
    }
    if (nextUser) {
      setLocaleState(nextUser.preferredLocale);
      setCurrencyPreview(nextUser.preferredCurrency);
    }
  }, []);

  const resetAllLocalState = useCallback(async () => {
    await purgeAllLocalUserData();
    setToken(null);
    setUser(null);
    setNotifications([]);
    setGuestFavs([]);
    setLocalRecent([]);
    setCart({});
    setPushSubscribed(false);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        meta,
        user,
        token,
        authReady,
        locale,
        theme,
        setTheme,
        toggleTheme,
        countryFilter,
        cityFilter,
        setLocale,
        setCountryFilter,
        setCityFilter,
        setSession,
        resetAllLocalState,
        refreshUser,
        refreshMeta,
        apiFetch,
        currencyPreview,
        setCurrencyPreview,
        toast,
        favoriteIds,
        isFavorite,
        toggleFavorite,
        recentlyViewedIds,
        trackProductView,
        cart,
        cartCount,
        setCartQty,
        incrementCart,
        decrementCart,
        clearCart,
        notifications,
        unreadNotifications,
        refreshNotifications,
        markAllNotificationsRead,
        markNotificationRead,
        pushSupported,
        pushPermission,
        pushSubscribed,
        pushBusy,
        enablePushNotifications,
        disablePushNotifications,
        sendTestPush,
      }}
    >
      {children}
      {toastMsg && (
        <div
          role="status"
          className={`bz-toast-in fixed bottom-24 md:bottom-6 right-3 left-3 md:left-auto z-50 flex items-center gap-3 rounded-[16px] border px-3.5 py-3 text-[13px] font-semibold max-w-md shadow-[0_14px_34px_-12px_rgba(15,23,42,0.38)] backdrop-blur-xl ${
            toastMsg.kind === 'error'
              ? 'border-red-200/90 bg-red-50/95 text-red-950 dark:border-red-500/40 dark:bg-[#2A1215]/95 dark:text-red-100'
              : toastMsg.kind === 'success'
                ? 'border-emerald-200/90 bg-emerald-50/95 text-emerald-950 dark:border-emerald-500/40 dark:bg-[#0E241C]/95 dark:text-emerald-100'
                : 'border-black/[0.08] bg-[#111114]/95 text-white dark:border-white/15 dark:bg-[#2C2C2E]/95 dark:text-white'
          }`}
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
              toastMsg.kind === 'error'
                ? 'bg-red-500/15 text-red-600 dark:text-red-300'
                : toastMsg.kind === 'success'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-[#007AFF]/20 text-[#4DA3FF]'
            }`}
          >
            {toastMsg.kind === 'error' ? (
              <AlertCircle className="h-4 w-4" strokeWidth={2} />
            ) : toastMsg.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
            ) : toastMsg.url?.startsWith('/chat') ? (
              <MessageSquare className="h-4 w-4" strokeWidth={2} />
            ) : (
              <Bell className="h-4 w-4" strokeWidth={2} />
            )}
          </span>
          {toastMsg.url ? (
            <button
              type="button"
              onClick={() => {
                const target = toastMsg.url!;
                setToastMsg(null);
                window.history.pushState({}, '', target);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="flex-1 text-left leading-snug line-clamp-2 cursor-pointer hover:underline"
            >
              {toastMsg.text}
            </button>
          ) : (
            <span className="flex-1 leading-snug line-clamp-2">{toastMsg.text}</span>
          )}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setToastMsg(null)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>
      )}
    </AppStateContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useApp must be used inside AppStateProvider');
  return ctx;
}
