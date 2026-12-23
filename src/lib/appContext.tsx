import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiUrl, isStaticWithoutApi, safeParseJson, wsUrl } from './api';
import { STATIC_META_FALLBACK } from './defaultTaxonomy';
import {
  getCurrentPushSubscription,
  isPushSupported,
  registerBazarxServiceWorker,
  subscribeToWebPush,
  unsubscribeFromWebPush,
} from './pushNotifications';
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
  refreshUser: () => Promise<void>;
  refreshMeta: () => Promise<void>;
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
  currencyPreview: CurrencyCode;
  setCurrencyPreview: (c: CurrencyCode) => void;
  toast: (message: string, kind?: 'info' | 'error' | 'success') => void;
  cart: Record<string, number>;
  cartCount: number;
  setCartQty: (productId: string, qty: number) => void;
  incrementCart: (productId: string) => void;
  decrementCart: (productId: string) => void;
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

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [meta, setMeta] = useState<AppMeta | null>(STATIC_META_FALLBACK);
  // Bearer token held strictly in memory (never localStorage) per security policy
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [pushSupported] = useState<boolean>(() => isPushSupported());
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    isPushSupported() ? Notification.permission : 'unsupported'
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

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0),
    [cart]
  );

  const [countryFilter, setCountryFilterState] = useState<CountryCode | 'ALL'>('ALL');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [currencyPreview, setCurrencyPreview] = useState<CurrencyCode>('TJS');
  const [toastMsg, setToastMsg] = useState<{ text: string; kind: 'info' | 'error' | 'success' } | null>(null);

  const toast = useCallback((text: string, kind: 'info' | 'error' | 'success' = 'info') => {
    setToastMsg({ text, kind });
    window.setTimeout(() => {
      setToastMsg((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const apiFetch = useCallback(
    async <T = unknown,>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers || {});
      if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(apiUrl(path), { credentials: 'include', ...init, headers });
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
        throw new Error(message);
      }
      return payload as T;
    },
    [token]
  );

  const refreshMeta = useCallback(async () => {
    if (isStaticWithoutApi()) return;
    try {
      const res = await fetch(apiUrl('/api/meta'));
      const { isJson, data } = await safeParseJson<AppMeta>(res);
      if (!res.ok || !isJson || !data) return;
      if (Array.isArray(data.categories)) {
        setMeta(data);
      }
    } catch {
      // Static hosting mode keeps STATIC_META_FALLBACK
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiFetch<{ user: PublicUser }>('/api/auth/me');
      setUser(data.user);
    } catch {
      setToken(null);
      setUser(null);
    }
  }, [apiFetch, token]);

  const refreshNotifications = useCallback(async () => {
    if (!token || isStaticWithoutApi()) {
      setNotifications([]);
      return;
    }
    try {
      const data = await apiFetch<{ items: NotificationItem[] }>('/api/notifications');
      if (Array.isArray(data.items)) {
        setNotifications(data.items);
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

  // Register Service Worker early and sync current browser push state
  useEffect(() => {
    if (!pushSupported) return;
    registerBazarxServiceWorker().then(async () => {
      setPushPermission(Notification.permission);
      const sub = await getCurrentPushSubscription();
      setPushSubscribed(Boolean(sub));
    });
  }, [pushSupported]);

  // If browser already granted permission and user logs in, silently ensure server has subscription
  useEffect(() => {
    if (!token || !pushSupported || isStaticWithoutApi()) return;
    refreshNotifications();
    if (Notification.permission === 'granted') {
      subscribeToWebPush(token)
        .then((res) => {
          setPushPermission(res.permission);
          if (res.ok) setPushSubscribed(true);
        })
        .catch(() => {});
    }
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
              isPositive ? 'success' : isNegative ? 'error' : 'info'
            );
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
    if (!token) {
      toast('Войдите в аккаунт, чтобы включить уведомления.', 'info');
      return false;
    }
    setPushBusy(true);
    try {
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
  }, [token, toast]);

  const disablePushNotifications = useCallback(async () => {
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
    if (!token) return;
    setPushBusy(true);
    try {
      await apiFetch('/api/push/test', { method: 'POST' });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Ошибка отправки теста', 'error');
    } finally {
      setPushBusy(false);
    }
  }, [apiFetch, token, toast]);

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

  return (
    <AppStateContext.Provider
      value={{
        meta,
        user,
        token,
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
        refreshUser,
        refreshMeta,
        apiFetch,
        currencyPreview,
        setCurrencyPreview,
        toast,
        cart,
        cartCount,
        setCartQty,
        incrementCart,
        decrementCart,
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
          className={`fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 rounded-xl border px-4 py-3 text-sm font-medium transition-opacity max-w-md shadow-lg ${
            toastMsg.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : toastMsg.kind === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-neutral-200 bg-[#111111] text-white'
          }`}
        >
          {toastMsg.text}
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
