import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, Store, User } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';
import { CatalogGridIcon } from './MarketplaceIcons';

interface MobileBottomNavProps {
  onOpenCatalog: () => void;
}

export function MobileBottomNav({ onOpenCatalog }: MobileBottomNavProps) {
  const { locale, user, cartCount } = useApp();

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center justify-center gap-0.5 min-h-[54px] px-1 text-[11px] font-medium transition-colors ${
      isActive ? 'text-[#111111] font-semibold' : 'text-[#8C919B] hover:text-[#111111]'
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-black/[0.07] bg-white/[0.92] backdrop-blur-xl pb-safe"
    >
      <div className="grid grid-cols-4 items-center max-w-md mx-auto">
        <NavLink to="/" end className={itemClass}>
          <Home className="h-[22px] w-[22px]" strokeWidth={1.75} />
          <span className="truncate max-w-full">{t(locale, 'navHome')}</span>
        </NavLink>

        <button
          type="button"
          onClick={onOpenCatalog}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[54px] px-1 text-[11px] font-medium text-[#8C919B] active:text-[#111111] cursor-pointer"
        >
          <CatalogGridIcon className="h-[22px] w-[22px]" />
          <span className="truncate max-w-full">{t(locale, 'navCatalog')}</span>
        </button>

        <NavLink to="/favorites?tab=cart" className={itemClass}>
          <div className="relative">
            <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.75} />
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
            <Store className="h-[22px] w-[22px]" strokeWidth={1.75} />
          ) : (
            <User className="h-[22px] w-[22px]" strokeWidth={1.75} />
          )}
          <span className="truncate max-w-full">
            {user ? t(locale, 'navAccount') : t(locale, 'signIn')}
          </span>
        </NavLink>
      </div>
    </nav>
  );
}
