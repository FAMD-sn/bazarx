import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, ShoppingBag, User } from './BazarIcons';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';
import { triggerHaptic } from '../lib/native';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { CatalogGridIcon } from './MarketplaceIcons';

interface MobileBottomNavProps {
  catalogOpen?: boolean;
  onOpenCatalog: () => void;
}

const TAB_COUNT = 5;

export function MobileBottomNav({ catalogOpen = false, onOpenCatalog }: MobileBottomNavProps) {
  const { locale, user, cartCount, apiFetch } = useApp();
  const ux = getUxCopy(locale);
  const location = useLocation();
  const navigate = useNavigate();

  const [unreadChats, setUnreadChats] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  // Determine active tab index from Catalog drawer state or route (-1 for non-tab pages like /p/:sku)
  const activeIndex = (() => {
    if (catalogOpen) return 1;
    const p = location.pathname;
    if (p === '/') return 0;
    if (p.startsWith('/catalog') || p.startsWith('/category')) return 1;
    if (p.startsWith('/chat')) return 2;
    if (p.startsWith('/favorites')) return 3;
    if (
      p.startsWith('/account') ||
      p.startsWith('/auth') ||
      p.startsWith('/seller') ||
      p.startsWith('/admin')
    ) {
      return 4;
    }
    return -1;
  })();

  // Scrubbing gesture state + pendingIndex prevents snap-back and Home-tab flash on slow lazy routes
  const trackRef = useRef<HTMLDivElement>(null);
  const dragActiveRef = useRef(false);
  const dragMovedRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const lastHapticIndexRef = useRef(-1);
  const pendingTimerRef = useRef<number | null>(null);
  const pendingOriginPathRef = useRef<string | null>(null);
  const lastLensIndexRef = useRef<number>(activeIndex >= 0 ? activeIndex : 0);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [scrubPct, setScrubPct] = useState<number | null>(null);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);

  // Poll unread messages only when signed in and tab is visible
  useEffect(() => {
    if (!user) {
      setUnreadChats(0);
      return;
    }
    let alive = true;
    const checkUnread = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      apiFetch<{ unreadTotal?: number }>('/api/conversations')
        .then((res) => {
          if (alive && typeof res.unreadTotal === 'number') {
            setUnreadChats(res.unreadTotal);
          }
        })
        .catch(() => {});
    };
    checkUnread();
    const timer = window.setInterval(checkUnread, 25_000);
    const onVisible = () => {
      if (!document.hidden) checkUnread();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user, apiFetch]);

  // Expand capsule on route change
  useEffect(() => {
    setCollapsed(false);
  }, [location.pathname, location.search]);

  // Once the route or drawer catches up to pendingIndex, release the lock smoothly.
  // Also release if pathname changed to a completely different destination (e.g. hardware Back).
  useEffect(() => {
    if (pendingIndex === null) return;
    const matched = activeIndex === pendingIndex;
    const navigatedElsewhere =
      pendingOriginPathRef.current !== null &&
      location.pathname !== pendingOriginPathRef.current &&
      activeIndex !== pendingIndex;
    if (matched || navigatedElsewhere) {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      pendingOriginPathRef.current = null;
      setPendingIndex(null);
    }
  }, [activeIndex, pendingIndex, location.pathname]);

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
    };
  }, []);

  // Compact capsule on scroll down (keep all 5 icons visible, smoothly hide labels), expand on scroll up
  useEffect(() => {
    let lastY = window.scrollY || 0;
    let ticking = false;
    let accumDown = 0;
    let accumUp = 0;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.max(0, window.scrollY || 0);
        const delta = y - lastY;
        lastY = y;

        if (y < 56) {
          accumDown = 0;
          accumUp = 0;
          setCollapsed(false);
        } else if (delta > 0) {
          accumDown += delta;
          accumUp = 0;
          if (accumDown > 26 && y > 100) {
            setCollapsed(true);
            accumDown = 0;
          }
        } else if (delta < 0) {
          accumUp += -delta;
          accumDown = 0;
          if (accumUp > 16) {
            setCollapsed(false);
            accumUp = 0;
          }
        }
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const tabs = [
    {
      key: 'home',
      label: t(locale, 'navHome'),
      badge: 0,
      isModal: false,
      action: () => navigate('/'),
      renderIcon: (active: boolean) => (
        <Home className="h-[20px] w-[20px]" strokeWidth={active ? 2.25 : 1.75} />
      ),
    },
    {
      key: 'catalog',
      label: t(locale, 'navCatalog'),
      badge: 0,
      isModal: true,
      action: () => onOpenCatalog(),
      renderIcon: () => <CatalogGridIcon className="h-[20px] w-[20px]" />,
    },
    {
      key: 'chat',
      label: t(locale, 'navChat'),
      badge: unreadChats,
      isModal: false,
      action: () => navigate('/chat'),
      renderIcon: (active: boolean) => (
        <MessageSquare className="h-[20px] w-[20px]" strokeWidth={active ? 2.25 : 1.75} />
      ),
    },
    {
      key: 'cart',
      label: ux.cartTitle,
      badge: cartCount,
      isModal: false,
      action: () => navigate('/favorites?tab=cart'),
      renderIcon: (active: boolean) => (
        <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={active ? 2.25 : 1.75} />
      ),
    },
    {
      key: 'account',
      label: user ? t(locale, 'navAccount') : ux.accountTitle.split(' ')[0],
      badge: 0,
      isModal: false,
      action: () => navigate('/account'),
      renderIcon: (active: boolean) => (
        <User className="h-[20px] w-[20px]" strokeWidth={active ? 2.25 : 1.75} />
      ),
    },
  ];

  // Priority: active finger drag -> pending destination (no snap-back or Home flash!) -> current route/drawer
  const visualIndex = scrubIndex ?? pendingIndex ?? activeIndex;
  const hasVisibleLens = visualIndex >= 0;
  if (hasVisibleLens) {
    lastLensIndexRef.current = visualIndex;
  }
  const safeLensIndex = hasVisibleLens ? visualIndex : lastLensIndexRef.current;
  const lensSlotOffsetPct = scrubPct !== null ? scrubPct * TAB_COUNT : safeLensIndex * 100;

  const computeFromClientX = (clientX: number) => {
    const el = trackRef.current;
    const fallback = safeLensIndex;
    if (!el) return { idx: fallback, pct: fallback / TAB_COUNT };
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return { idx: fallback, pct: fallback / TAB_COUNT };
    const slotW = rect.width / TAB_COUNT;
    const rawX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const idx = Math.max(0, Math.min(TAB_COUNT - 1, Math.floor(rawX / slotW)));
    const clampedCenter = Math.max(slotW / 2, Math.min(rect.width - slotW / 2, rawX));
    const pct = (clampedCenter - slotW / 2) / rect.width;
    return { idx, pct };
  };

  const lockPending = (idx: number, isModal: boolean) => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    pendingOriginPathRef.current = location.pathname;
    setPendingIndex(idx);
    // For Catalog modal, catalogOpen prop updates synchronously so we only need a short safety net.
    // For lazy-loaded routes, keep pendingIndex locked long enough for chunk load so Home never flashes blue!
    pendingTimerRef.current = window.setTimeout(
      () => {
        pendingOriginPathRef.current = null;
        setPendingIndex(null);
        pendingTimerRef.current = null;
      },
      isModal ? 1200 : 3500
    );
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    dragActiveRef.current = true;
    dragMovedRef.current = false;
    pointerStartXRef.current = e.clientX;
    const { idx } = computeFromClientX(e.clientX);
    lastHapticIndexRef.current = idx;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if capture unsupported
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    const dist = Math.abs(e.clientX - pointerStartXRef.current);
    if (!dragMovedRef.current && dist < 6) return;
    dragMovedRef.current = true;
    if (collapsed) setCollapsed(false);
    const { idx, pct } = computeFromClientX(e.clientX);
    setScrubIndex(idx);
    setScrubPct(pct);
    if (idx !== lastHapticIndexRef.current) {
      lastHapticIndexRef.current = idx;
      void triggerHaptic('light');
    }
  };

  const finishPointer = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    if (!dragActiveRef.current) return;
    const wasDrag = dragMovedRef.current;
    dragActiveRef.current = false;
    dragMovedRef.current = false;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (!cancelled) {
      const { idx } = computeFromClientX(e.clientX);
      const targetTab = tabs[idx];
      void triggerHaptic(wasDrag ? 'medium' : 'light');

      // Lock destination BEFORE clearing scrub state so lens springs straight from finger -> target!
      if (targetTab) {
        lockPending(idx, targetTab.isModal);
        setScrubIndex(null);
        setScrubPct(null);
        if (collapsed && !wasDrag) {
          setCollapsed(false);
        }
        targetTab.action();
        return;
      }
    }

    setScrubIndex(null);
    setScrubPct(null);
  };

  const isDragging = scrubPct !== null;

  return (
    <nav
      aria-label={t(locale, 'navHome')}
      className="bz-keyboard-hide fixed bottom-[max(12px,env(safe-area-inset-bottom,0px))] inset-x-0 z-50 md:hidden flex justify-center px-4 pointer-events-none"
    >
      <div
        className={`pointer-events-auto relative w-full rounded-full bg-white/86 dark:bg-[#1C1C1E]/88 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.14] shadow-[0_8px_28px_rgba(0,0,0,0.12)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.5)] transition-[max-width,padding,box-shadow] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'max-w-[300px] p-1' : 'max-w-[404px] p-1.5'
        }`}
        style={{ WebkitBackdropFilter: 'blur(26px) saturate(190%)' }}
      >
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishPointer(e, false)}
          onPointerCancel={(e) => finishPointer(e, true)}
          className="relative grid grid-cols-5 items-center touch-none select-none cursor-pointer"
        >
          {/* Gliding Apple-glass lens pill — zero snap-back, fades cleanly on non-tab routes */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-[#007AFF]/[0.12] dark:bg-[#0A84FF]/[0.22] border border-[#007AFF]/[0.10] dark:border-[#0A84FF]/[0.22] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] will-change-transform ${
              hasVisibleLens ? 'opacity-100' : 'opacity-0'
            } ${
              isDragging
                ? 'transition-opacity duration-150'
                : 'transition-[transform,opacity] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            }`}
            style={{
              width: `${100 / TAB_COUNT}%`,
              transform: `translate3d(${lensSlotOffsetPct}%, 0, 0)${isDragging ? ' scale(1.04)' : ''}`,
            }}
          />

          {tabs.map((tab, i) => {
            const isHighlighted = visualIndex === i;
            return (
              <div
                key={tab.key}
                role="button"
                tabIndex={0}
                aria-current={activeIndex === i ? 'page' : undefined}
                aria-label={tab.label}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    lockPending(i, tab.isModal);
                    tab.action();
                  }
                }}
                className={`relative z-10 flex flex-col items-center justify-center rounded-full px-1 transition-[height,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  collapsed ? 'h-[40px]' : 'h-[52px]'
                } ${
                  isHighlighted
                    ? 'text-[#007AFF] dark:text-[#0A84FF] font-semibold'
                    : 'text-[#6E737D] dark:text-[#98989D] font-medium'
                }`}
              >
                <div
                  className={`relative transition-transform duration-200 ${
                    isHighlighted && isDragging ? 'scale-110' : isHighlighted ? 'scale-[1.03]' : 'scale-100'
                  }`}
                >
                  {tab.renderIcon(isHighlighted)}
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[9px] font-bold text-white tabular-nums shadow-sm">
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] leading-tight truncate max-w-full tracking-[-0.01em] overflow-hidden transition-[max-height,opacity,margin] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    collapsed ? 'max-h-0 opacity-0 mt-0' : 'max-h-[14px] opacity-100 mt-0.5'
                  }`}
                >
                  {tab.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
