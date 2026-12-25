import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { apiUrl, isStaticWithoutApi } from '../lib/api';
import { useApp } from '../lib/appContext';
import { LOCALE_OPTIONS, t } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { CountryCode, Locale } from '../lib/types';
import { BrandMark } from './BrandMark';
import { FlagIcon, flagCodeForCountry, flagCodeForLocale } from './FlagIcon';
import { CatalogGridIcon } from './MarketplaceIcons';
import { NotificationsBell } from './NotificationsBell';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST'];

interface HeaderProps {
  onOpenCatalog: () => void;
}

export function Header({ onOpenCatalog }: HeaderProps) {
  const {
    user,
    token,
    locale,
    setLocale,
    theme,
    toggleTheme,
    countryFilter,
    setCountryFilter,
    setSession,
    favoriteIds,
    cartCount,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const pwaCopy = getPwaCopy(locale);
  const ux = getUxCopy(locale);

  const [query, setQuery] = useState(() => {
    const sp = new URLSearchParams(location.search);
    return sp.get('q') || '';
  });
  const [aiMode, setAiMode] = useState(false);

  // Sync search input with URL ?q= when navigating between catalog/search pages
  useEffect(() => {
    if (location.pathname.startsWith('/catalog') || location.pathname.startsWith('/category')) {
      const sp = new URLSearchParams(location.search);
      const qParam = sp.get('q') || '';
      setQuery(qParam);
    }
  }, [location.pathname, location.search]);

  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  const handleLogout = async () => {
    try {
      if (!isStaticWithoutApi()) {
        await fetch(apiUrl('/api/auth/logout'), {
          method: 'POST',
          credentials: 'include',
          headers: {
            'X-Requested-With': 'BAZARX',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
      }
    } finally {
      setSession(null, null);
      navigate('/');
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (aiMode) params.set('ai', '1');
    navigate(`/catalog${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleClearSearch = () => {
    setQuery('');
    if (location.pathname.startsWith('/catalog')) {
      const sp = new URLSearchParams(location.search);
      sp.delete('q');
      const next = sp.toString();
      navigate(`/catalog${next ? `?${next}` : ''}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 pt-safe border-b border-black/[0.06] dark:border-white/[0.08] bg-white/[0.92] dark:bg-[#111114]/[0.92] backdrop-blur-xl">
      {/* Slim Utility Bar: Country Flags + Separated Seller Link + Language Flag */}
      <div className="hidden sm:block border-b border-black/[0.05] dark:border-white/[0.06] bg-[#F5F5F7]/80 dark:bg-[#0B0B0D]/80">
        <div className="mk-container flex h-8 items-center justify-between text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCountryFilter('ALL')}
              className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                countryFilter === 'ALL'
                  ? 'font-semibold text-[#111111] dark:text-white'
                  : 'hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <FlagIcon code="all" size={14} />
              <span>{t(locale, 'allCountries')}</span>
            </button>
            <button
              type="button"
              onClick={() => setCountryFilter('UZ' as CountryCode)}
              className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                countryFilter === 'UZ'
                  ? 'font-semibold text-[#111111] dark:text-white'
                  : 'hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <FlagIcon code="uz" size={14} />
              <span>UZ · UZS</span>
            </button>
            <button
              type="button"
              onClick={() => setCountryFilter('TJ' as CountryCode)}
              className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                countryFilter === 'TJ'
                  ? 'font-semibold text-[#111111] dark:text-white'
                  : 'hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <FlagIcon code="tg" size={14} />
              <span>TJ · TJS</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 hover:text-[#111111] dark:hover:text-white transition-colors font-medium"
            >
              <Smartphone className="h-3.5 w-3.5" strokeWidth={1.75} />
              {pwaCopy.appShort}
            </Link>
            <Link
              to={user?.role === 'SELLER' ? '/seller' : '/for-sellers'}
              className="hover:text-[#111111] dark:hover:text-white transition-colors font-semibold text-[#111111] dark:text-white"
            >
              {user?.role === 'SELLER' ? t(locale, 'navSeller') : ux.becomeSeller}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-[#111111] dark:text-white font-semibold"
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t(locale, 'navAdmin')}
              </Link>
            )}
            <div className="inline-flex items-center gap-1.5">
              <FlagIcon code={flagCodeForLocale(locale)} size={14} />
              <label htmlFor="lang-select" className="sr-only">
                Language
              </label>
              <select
                id="lang-select"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="bg-transparent text-[12px] font-semibold text-[#111111] dark:text-white focus:outline-none cursor-pointer"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
              aria-label={theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
              className="inline-flex items-center gap-1 rounded-[8px] px-2 py-0.5 text-[12px] font-medium text-[#111111] dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span className="hidden lg:inline">
                {theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (320px-safe modular rhythm) */}
      <div className="mk-container flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-4 py-2 md:py-0 md:h-[64px]">
        {/* Left: Logo + Desktop Catalog Button */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <Link to="/" className="flex items-center gap-2 shrink-0 min-h-[44px]">
            <BrandMark className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="font-display text-[17px] sm:text-[20px] font-extrabold tracking-tight text-[#111111] dark:text-white whitespace-nowrap">
              BAZARX
            </span>
          </Link>

          <button
            type="button"
            onClick={onOpenCatalog}
            className="hidden sm:inline-flex items-center gap-2 rounded-[12px] bg-[#111111] dark:bg-white px-4 h-10 text-[14px] font-semibold text-white dark:text-[#111111] hover:bg-[#262626] dark:hover:bg-[#E5E7EB] transition-colors whitespace-nowrap cursor-pointer"
          >
            <CatalogGridIcon className="w-[18px] h-[18px]" />
            <span>{t(locale, 'navCatalog')}</span>
          </button>
        </div>

        {/* Mobile Quick Controls (44px tap targets, zero 320px overflow, zero iOS auto-zoom) */}
        <div className="flex sm:hidden items-center gap-2 ml-auto shrink-0">
          <button
            type="button"
            onClick={() =>
              setCountryFilter(countryFilter === 'ALL' ? 'TJ' : countryFilter === 'TJ' ? 'UZ' : 'ALL')
            }
            aria-label={t(locale, 'allCountries')}
            className="inline-flex items-center justify-center gap-1 rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2.5 min-h-[44px] text-[12px] font-semibold text-[#111111] dark:text-white tabular-nums active:scale-[0.96] transition-transform cursor-pointer"
          >
            <FlagIcon code={flagCodeForCountry(countryFilter)} size={15} />
            <span>{countryFilter === 'ALL' ? 'UZ·TJ' : countryFilter}</span>
          </button>

          <div className="relative inline-flex items-center justify-center gap-1 rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2.5 min-h-[44px] text-[12px] font-semibold text-[#111111] dark:text-white">
            <FlagIcon code={flagCodeForLocale(locale)} size={15} />
            <span>{LOCALE_OPTIONS.find((opt) => opt.code === locale)?.short || 'RU'}</span>
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
            className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] text-[#111111] dark:text-white active:scale-[0.95] transition-transform cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />
            ) : (
              <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            )}
          </button>
          <NotificationsBell compact />
        </div>

        {/* Center (~52%): Mobile Catalog Icon + Unified Smart Search Bar (44px tall, 16px mobile input) */}
        <form
          onSubmit={handleSearch}
          className="order-3 md:order-none w-full md:flex-1 md:max-w-[52%] flex items-center gap-2"
        >
          <button
            type="button"
            onClick={onOpenCatalog}
            aria-label={t(locale, 'navCatalog')}
            className="sm:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#111111] dark:bg-white text-white dark:text-[#111111] active:scale-[0.95] transition-transform cursor-pointer"
          >
            <CatalogGridIcon className="w-[19px] h-[19px]" />
          </button>

          <div className="flex flex-1 min-w-0 items-center h-11 rounded-[12px] bg-[#F0F1F4] dark:bg-white/[0.08] border border-transparent focus-within:bg-white dark:focus-within:bg-[#1C1C21] focus-within:border-[#111111]/25 dark:focus-within:border-white/25 transition-colors pl-3 pr-1.5 gap-2">
            <Search className="h-[18px] w-[18px] text-[#6E737D] dark:text-[#9CA3AF] shrink-0" strokeWidth={1.75} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, 'searchPlaceholder')}
              className="w-full bg-transparent text-[16px] sm:text-[14px] text-[#111111] dark:text-white placeholder:text-[#8C919B] focus:outline-none min-w-0"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={ux.clearSearch}
                title={ux.clearSearch}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.08] dark:bg-white/[0.14] text-[#4B5563] dark:text-[#E5E7EB] hover:bg-black/[0.14] dark:hover:bg-white/[0.22] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2.2} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAiMode((v) => !v)}
              title={t(locale, 'aiSearchBadge')}
              aria-label={t(locale, 'aiSearchBadge')}
              className={`inline-flex items-center justify-center gap-1 rounded-[9px] min-w-[38px] h-9 px-2 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aiMode
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'text-[#6E737D] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
              }`}
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">AI</span>
            </button>
          </div>
        </form>

        {/* Right: Favorites (works for guests!), Chat, Cart, Account */}
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <Link
            to="/favorites"
            className="relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] transition-colors min-w-[60px]"
          >
            <Heart className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 whitespace-nowrap">
              {t(locale, 'navFavorites')}
            </span>
            {favoriteIds.length > 0 && (
              <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[10px] font-bold text-white tabular-nums">
                {favoriteIds.length > 99 ? '99+' : favoriteIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/chat"
            className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] transition-colors min-w-[56px]"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 whitespace-nowrap">
              {t(locale, 'navChat')}
            </span>
          </Link>

          <Link
            to="/favorites?tab=cart"
            className="relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] transition-colors min-w-[60px]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 whitespace-nowrap">
              {ux.cartTitle}
            </span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[10px] font-bold text-white tabular-nums">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1">
              <NotificationsBell />
              <Link
                to="/account"
                className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] transition-colors min-w-[56px]"
              >
                <User className="h-5 w-5" strokeWidth={1.75} />
                <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 whitespace-nowrap">
                  {t(locale, 'navAccount')}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={t(locale, 'signOut')}
                className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#6E737D] dark:text-[#A1A1AA] hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] transition-colors min-w-[56px]"
            >
              <User className="h-5 w-5" strokeWidth={1.75} />
              <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 whitespace-nowrap">
                {t(locale, 'signIn')}
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
