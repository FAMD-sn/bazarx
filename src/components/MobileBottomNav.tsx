import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MessageSquare, ShoppingBag, Store, User } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';
import { CatalogGridIcon } from './MarketplaceIcons';

interface MobileBottomNavProps {
  onOpenCatalog: () => void;
}

export function MobileBottomNav({ onOpenCatalog }: MobileBottomNavProps) {
  const { locale, user, cartCount, apiFetch } = useApp();
  const [unreadChats, setUnreadChats] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadChats(0);
      return;
    }
    let alive = true;
    const checkUnread = () => {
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
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [user, apiFetch]);

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-0.5 text-[10px] font-medium transition-colors ${
      isActive ? 'text-[#111111] font-bold' : 'text-[#6E737D] hover:text-[#111111]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-black/[0.08] bg-white/95 backdrop-blur-xl pb-safe"
    >
      <div className="grid grid-cols-5 items-center max-w-lg mx-auto">
        <NavLink to="/" end className={itemClass}>
          <Home className="h-[21px] w-[21px]" strokeWidth={1.85} />
          <span className="truncate max-w-full">{t(locale, 'navHome')}</span>
        </NavLink>

        <button
          type="button"
          onClick={onOpenCatalog}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-0.5 text-[10px] font-medium text-[#6E737D] active:text-[#111111] cursor-pointer"
        >
          <CatalogGridIcon className="h-[21px] w-[21px]" />
          <span className="truncate max-w-full">{t(locale, 'navCatalog')}</span>
        </button>

        <NavLink to="/chat" className={itemClass}>
          <div className="relative">
            <MessageSquare className="h-[21px] w-[21px]" strokeWidth={1.85} />
            {unreadChats > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[9px] font-bold text-white tabular-nums">
                {unreadChats > 99 ? '99+' : unreadChats}
              </span>
            )}
          </div>
          <span className="truncate max-w-full">{t(locale, 'navChat')}</span>
        </NavLink>

        <NavLink to="/favorites?tab=cart" className={itemClass}>
          <div className="relative">
            <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.85} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[9px] font-bold text-white tabular-nums">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </div>
          <span className="truncate max-w-full">{t(locale, 'tabSavedForContact')}</span>
        </NavLink>

        <NavLink to={user ? '/seller' : '/auth'} className={itemClass}>
          {user ? (
            <Store className="h-[21px] w-[21px]" strokeWidth={1.85} />
          ) : (
            <User className="h-[21px] w-[21px]" strokeWidth={1.85} />
          )}
          <span className="truncate max-w-full">
            {user ? t(locale, 'navAccount') : t(locale, 'signIn')}
          </span>
        </NavLink>
      </div>
    </nav>
  );
}
