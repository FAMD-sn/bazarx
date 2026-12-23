import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { apiUrl, isStaticWithoutApi } from '../lib/api';
import { useApp } from '../lib/appContext';
import { LOCALE_OPTIONS, t } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import type { CountryCode, Locale } from '../lib/types';
import { BrandMark } from './BrandMark';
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
    cartCount,
  } = useApp();
  const [query, setQuery] = useState('');
  const [aiMode, setAiMode] = useState(false);
  const navigate = useNavigate();
  const pwaCopy = getPwaCopy(locale);

  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  const handleLogout = async () => {
    try {
      if (token && !isStaticWithoutApi()) {
        await fetch(apiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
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

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/[0.88] backdrop-blur-xl">
      {/* Slim Utility Bar: Country + Language */}
      <div className="hidden sm:block border-b border-black/[0.05] bg-[#F5F5F7]/70">
        <div className="mk-container flex h-8 items-center justify-between text-[12px] text-[#6E737D]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[#111111] font-medium">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
            </span>
            <button
              type="button"
              onClick={() => setCountryFilter('ALL')}
              className={`cursor-pointer transition-colors ${
                countryFilter === 'ALL' ? 'font-semibold text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              {t(locale, 'allCountries')}
            </button>
            <button
              type="button"
              onClick={() => setCountryFilter('UZ' as CountryCode)}
              className={`cursor-pointer transition-colors ${
                countryFilter === 'UZ' ? 'font-semibold text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              UZ · UZS
            </button>
            <button
              type="button"
              onClick={() => setCountryFilter('TJ' as CountryCode)}
              className={`cursor-pointer transition-colors ${
                countryFilter === 'TJ' ? 'font-semibold text-[#111111]' : 'hover:text-[#111111]'
              }`}
            >
              TJ · TJS
            </button>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/app"
              className="inline-flex items-center gap-1 hover:text-[#111111] transition-colors font-medium"
            >
              <Smartphone className="h-3.5 w-3.5" strokeWidth={1.75} />
              {pwaCopy.appShort}
            </Link>
            <Link to="/seller" className="hover:text-[#111111] transition-colors font-medium">
              {t(locale, 'navSeller')}
            </Link>
            {isAdmin && (
              <Link to="/admin" className="inline-flex items-center gap-1 text-[#111111] font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t(locale, 'navAdmin')}
              </Link>
            )}
            <div className="flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-[#8C919B]" strokeWidth={1.75} />
              <label htmlFor="lang-select" className="sr-only">
                Language
              </label>
              <select
                id="lang-select"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="bg-transparent text-[12px] font-semibold text-[#111111] focus:outline-none cursor-pointer"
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
              className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[12px] font-medium text-[#111111] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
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

      {/* Main Sticky Header (68px desktop height) */}
      <div className="mk-container flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-4 py-2 md:py-0 md:h-[68px]">
        {/* Left: Logo + Catalog Button */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <BrandMark className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="font-display text-[17px] sm:text-[21px] font-extrabold tracking-tight text-[#111111]">
              BAZARX
            </span>
          </Link>

          <button
            type="button"
            onClick={onOpenCatalog}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-[10px] sm:rounded-[12px] bg-[#111111] px-3 sm:px-4 h-9 sm:h-11 text-[13px] sm:text-[14px] font-semibold text-white hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            <CatalogGridIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            <span>{t(locale, 'navCatalog')}</span>
          </button>
        </div>

        {/* Mobile Quick Controls */}
        <div className="flex sm:hidden items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() =>
              setCountryFilter(countryFilter === 'ALL' ? 'TJ' : countryFilter === 'TJ' ? 'UZ' : 'ALL')
            }
            className="rounded-[9px] bg-[#F0F1F4] px-2 h-9 text-[11px] font-semibold text-[#111111] tabular-nums cursor-pointer"
          >
            {countryFilter === 'ALL' ? 'UZ·TJ' : countryFilter}
          </button>
          <select
            aria-label="Language"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="rounded-[9px] bg-[#F0F1F4] px-2 h-9 text-[11px] font-semibold text-[#111111] focus:outline-none"
          >
            {LOCALE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.short}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? pwaCopy.lightTheme : pwaCopy.darkTheme}
            className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-[#F0F1F4] text-[#111111] active:scale-[0.95] transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <NotificationsBell compact />
        </div>

        {/* Center (~55%): Smart Search Bar */}
        <form
          onSubmit={handleSearch}
          className="order-3 md:order-none w-full md:flex-1 md:max-w-[55%]"
        >
          <div className="flex items-center h-11 rounded-[12px] bg-[#F0F1F4] border border-transparent focus-within:bg-white focus-within:border-[#111111]/25 transition-colors px-3 gap-2">
            <Search className="h-[18px] w-[18px] text-[#6E737D] shrink-0" strokeWidth={1.75} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, 'searchPlaceholder')}
              className="w-full bg-transparent text-[16px] sm:text-[14px] text-[#111111] placeholder:text-[#8C919B] focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={() => setAiMode((v) => !v)}
              title={t(locale, 'aiSearchBadge')}
              className={`inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aiMode
                  ? 'bg-[#111111] text-white'
                  : 'text-[#6E737D] hover:text-[#111111] hover:bg-black/[0.05]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">AI</span>
            </button>
          </div>
        </form>

        {/* Right: Favorites, Chat, Cart/List with Live Counter, Profile */}
        <div className="hidden md:flex items-center gap-1 shrink-0">
          <Link
            to="/favorites"
            className="relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] transition-colors min-w-[60px]"
          >
            <Heart className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
              {t(locale, 'navFavorites')}
            </span>
            {user && user.favoriteProductIds.length > 0 && (
              <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[10px] font-bold text-white tabular-nums">
                {user.favoriteProductIds.length > 9 ? '9+' : user.favoriteProductIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/chat"
            className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] transition-colors min-w-[56px]"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
              {t(locale, 'navChat')}
            </span>
          </Link>

          <Link
            to="/favorites?tab=cart"
            className="relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] transition-colors min-w-[60px]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
              {t(locale, 'tabSavedForContact')}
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
                to="/seller"
                className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] transition-colors min-w-[56px]"
              >
                <Store className="h-5 w-5" strokeWidth={1.75} />
                <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
                  {t(locale, 'navAccount')}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={t(locale, 'signOut')}
                className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#6E737D] hover:bg-[#F0F1F4] hover:text-[#111111] transition-colors cursor-pointer"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] transition-colors min-w-[56px]"
            >
              <User className="h-5 w-5" strokeWidth={1.75} />
              <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
                {t(locale, 'signIn')}
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
