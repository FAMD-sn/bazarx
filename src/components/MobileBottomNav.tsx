import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, ShoppingBag, User } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';
import { triggerHaptic } from '../lib/native';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { CatalogGridIcon } from './MarketplaceIcons';

interface MobileBottomNavProps {
  onOpenCatalog: () => void;
}

const TAB_COUNT = 5;

export function MobileBottomNav({ onOpenCatalog }: MobileBottomNavProps) {
  const { locale, user, cartCount, apiFetch } = useApp();
  const ux = getUxCopy(locale);
  const location = useLocation();
  const navigate = useNavigate();

  const [unreadChats, setUnreadChats] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  // Scrubbing gesture state
  const trackRef = useRef<HTMLDivElement>(null);
  const dragActiveRef = useRef(false);
  const dragMovedRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const lastHapticIndexRef = useRef(-1);
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const [scrubPct, setScrubPct] = useState<number | null>(null);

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

  // Collapse on scroll down, expand on scroll up (rAF throttled + passive)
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

        if (y < 60) {
          accumDown = 0;
          accumUp = 0;
          setCollapsed(false);
        } else if (delta > 0) {
          accumDown += delta;
          accumUp = 0;
          if (accumDown > 28 && y > 110) {
            setCollapsed(true);
            accumDown = 0;
          }
        } else if (delta < 0) {
          accumUp += -delta;
          accumDown = 0;
          if (accumUp > 18) {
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

  // Determine active tab index from route
  const activeIndex = (() => {
    const p = location.pathname;
    if (p === '/') return 0;
    if (p.startsWith('/catalog') || p.startsWith('/category')) return 1;
    if (p.startsWith('/chat')) return 2;
    if (p.startsWith('/favorites')) return 3;
    if (p.startsWith('/account') || p.startsWith('/auth') || p.startsWith('/seller') || p.startsWith('/admin')) return 4;
    return 0;
  })();

  const tabs = [
    {
      key: 'home',
      label: t(locale, 'navHome'),
      badge: 0,
      action: () => navigate('/'),
      renderIcon: (active: boolean) => (
        <Home className="h-[20px] w-[20px]" strokeWidth={active ? 2.3 : 1.85} />
      ),
    },
    {
      key: 'catalog',
      label: t(locale, 'navCatalog'),
      badge: 0,
      action: () => onOpenCatalog(),
      renderIcon: () => <CatalogGridIcon className="h-[20px] w-[20px]" />,
    },
    {
      key: 'chat',
      label: t(locale, 'navChat'),
      badge: unreadChats,
      action: () => navigate('/chat'),
      renderIcon: (active: boolean) => (
        <MessageSquare className="h-[20px] w-[20px]" strokeWidth={active ? 2.3 : 1.85} />
      ),
    },
    {
      key: 'cart',
      label: ux.cartTitle,
      badge: cartCount,
      action: () => navigate('/favorites?tab=cart'),
      renderIcon: (active: boolean) => (
        <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={active ? 2.3 : 1.85} />
      ),
    },
    {
      key: 'account',
      label: user ? t(locale, 'navAccount') : ux.accountTitle.split(' ')[0],
      badge: 0,
      action: () => navigate('/account'),
      renderIcon: (active: boolean) => (
        <User className="h-[20px] w-[20px]" strokeWidth={active ? 2.3 : 1.85} />
      ),
    },
  ];

  const visualIndex = scrubIndex ?? activeIndex;
  const lensLeftPercent = scrubPct !== null ? scrubPct : visualIndex * (100 / TAB_COUNT);

  const computeFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return { idx: activeIndex, pct: activeIndex * (100 / TAB_COUNT) };
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return { idx: activeIndex, pct: activeIndex * (100 / TAB_COUNT) };
    const slotW = rect.width / TAB_COUNT;
    const rawX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const idx = Math.max(0, Math.min(TAB_COUNT - 1, Math.floor(rawX / slotW)));
    const clampedCenter = Math.max(slotW / 2, Math.min(rect.width - slotW / 2, rawX));
    const pct = ((clampedCenter - slotW / 2) / rect.width) * 100;
    return { idx, pct };
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (collapsed) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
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
    if (!dragActiveRef.current || collapsed) return;
    const dist = Math.abs(e.clientX - pointerStartXRef.current);
    if (!dragMovedRef.current && dist < 8) return;
    dragMovedRef.current = true;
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
      if (wasDrag) {
        void triggerHaptic('medium');
      } else {
        void triggerHaptic('light');
      }
      tabs[idx]?.action();
    }
    setScrubIndex(null);
    setScrubPct(null);
  };

  const activeTab = tabs[activeIndex] || tabs[0];
  const totalBadges = cartCount + unreadChats;

  return (
    <nav
      aria-label={t(locale, 'navHome')}
      className="fixed bottom-[max(10px,env(safe-area-inset-bottom,0px))] inset-x-0 z-50 md:hidden flex justify-center px-3 pointer-events-none"
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => {
            void triggerHaptic('light');
            setCollapsed(false);
          }}
          aria-label={activeTab.label}
          className="pointer-events-auto relative flex h-[54px] items-center gap-2 rounded-full pl-3.5 pr-4 bg-white/80 dark:bg-[#181820]/82 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.16] shadow-[0_10px_30px_rgba(0,0,0,0.16)] text-[#111111] dark:text-white active:scale-[0.93] transition-all duration-300 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111]/[0.07] dark:bg-white/[0.12]">
            {activeTab.renderIcon(true)}
          </span>
          <span className="text-[12px] font-bold tracking-tight">{activeTab.label}</span>
          {totalBadges > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[9px] font-bold text-white tabular-nums">
              {totalBadges > 99 ? '99+' : totalBadges}
            </span>
          )}
        </button>
      ) : (
        <div
          className="pointer-events-auto relative w-full max-w-[420px] rounded-full bg-white/78 dark:bg-[#16161E]/82 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.14] shadow-[0_10px_32px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] p-1.5 transition-all duration-300"
          style={{ WebkitBackdropFilter: 'blur(24px) saturate(180%)' }}
        >
          <div
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => finishPointer(e, false)}
            onPointerCancel={(e) => finishPointer(e, true)}
            className="relative grid grid-cols-5 items-center touch-none select-none cursor-pointer"
          >
            {/* Gliding glass lens pill */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 bottom-0 rounded-full bg-[#111111]/[0.08] dark:bg-white/[0.14] border border-black/[0.04] dark:border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] ${
                scrubPct !== null
                  ? 'transition-none scale-[1.04]'
                  : 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
              }`}
              style={{
                width: `${100 / TAB_COUNT}%`,
                transform: `translate3d(${lensLeftPercent * TAB_COUNT}%, 0, 0)${scrubPct !== null ? ' scale(1.04)' : ''}`,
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
                      tab.action();
                    }
                  }}
                  className={`relative z-10 flex flex-col items-center justify-center gap-0.5 h-[50px] rounded-full px-1 transition-all duration-200 ${
                    isHighlighted
                      ? 'text-[#111111] dark:text-white font-bold scale-[1.04]'
                      : 'text-[#6E737D] dark:text-[#9CA3AF] font-medium'
                  }`}
                >
                  <div className="relative">
                    {tab.renderIcon(isHighlighted)}
                    {tab.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[9px] font-bold text-white tabular-nums shadow-sm">
                        {tab.badge > 99 ? '99+' : tab.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] leading-none truncate max-w-full tracking-[-0.01em]">
                    {tab.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
