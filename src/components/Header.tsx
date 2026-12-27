import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  LogOut,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sun,
  User,
  X,
} from './BazarIcons';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { LOCALE_OPTIONS, pickLocalized, t } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { CountryCode, Locale } from '../lib/types';
import { BrandMark } from './BrandMark';
import { getCityLabel } from './CityPicker';
import { FlagIcon, flagCodeForLocale } from './FlagIcon';
import { CatalogGridIcon } from './MarketplaceIcons';
import { NotificationsBell } from './NotificationsBell';
import {
  SearchSuggestDropdown,
  type SuggestProductPreview,
  type SuggestionEntry,
} from './SearchSuggestDropdown';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'FINANCE', 'SUPPORT', 'ANALYST'];

interface HeaderProps {
  onOpenCatalog: () => void;
}

export function Header({ onOpenCatalog }: HeaderProps) {
  const {
    meta,
    user,
    token,
    locale,
    setLocale,
    theme,
    toggleTheme,
    countryFilter,
    setCountryFilter,
    cityFilter,
    setCityFilter,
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
  const [citySheetOpen, setCitySheetOpen] = useState(false);
  const [cityStep, setCityStep] = useState<'country' | 'city'>('country');
  const [pendingCountry, setPendingCountry] = useState<CountryCode | null>(null);
  const [citySearch, setCitySearch] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionEntry[]>([]);
  const [suggestProducts, setSuggestProducts] = useState<SuggestProductPreview[]>([]);
  const [suggestCorrected, setSuggestCorrected] = useState<string | undefined>(undefined);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [activeSuggestIdx, setActiveSuggestIdx] = useState(-1);
  const searchBoxRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const regions = meta?.regions || [];
  const countryLabel = (code: CountryCode | 'ALL') => {
    if (code === 'UZ') {
      return locale === 'en' ? 'Uzbekistan' : locale === 'tg' ? 'Ӯзбекистон' : locale === 'uz-Latn' ? 'O‘zbekiston' : locale === 'uz-Cyrl' ? 'Ўзбекистон' : 'Узбекистан';
    }
    if (code === 'TJ') {
      return locale === 'en' ? 'Tajikistan' : locale === 'tg' ? 'Тоҷикистон' : locale === 'uz-Latn' ? 'Tojikiston' : locale === 'uz-Cyrl' ? 'Тожикистон' : 'Таджикистан';
    }
    return locale === 'en' ? 'All countries' : locale === 'tg' ? 'Ҳамаи кишварҳо' : locale === 'uz-Latn' ? 'Barcha davlatlar' : locale === 'uz-Cyrl' ? 'Барча давлатлар' : 'Все страны';
  };
  const activeFlagCode: 'all' | 'uz' | 'tg' =
    countryFilter === 'UZ' ? 'uz' : countryFilter === 'TJ' ? 'tg' : 'all';

  const mobileLocationLabel = cityFilter
    ? getCityLabel(regions, cityFilter, locale)
    : countryLabel(countryFilter);

  const openCityPicker = () => {
    setCitySearch('');
    setPendingCountry(null);
    setCityStep('country');
    setCitySheetOpen(true);
  };

  useEffect(() => {
    if (!citySheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (cityStep === 'city') {
          setCityStep('country');
          setCitySearch('');
        } else {
          setCitySheetOpen(false);
        }
      }
    };
    const onAndroidBack = (e: Event) => {
      e.preventDefault();
      if (cityStep === 'city') {
        setCityStep('country');
        setCitySearch('');
      } else {
        setCitySheetOpen(false);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('bazarx:android-back', onAndroidBack);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bazarx:android-back', onAndroidBack);
    };
  }, [citySheetOpen, cityStep]);

  const activeRegion = pendingCountry
    ? regions.find((r) => r.country === pendingCountry) || null
    : null;

  const filteredCities = (activeRegion?.cities || []).filter((c) => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.slug.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q) ||
      c.name.ru.toLowerCase().includes(q) ||
      c.name.tg.toLowerCase().includes(q) ||
      c.name['uz-Latn'].toLowerCase().includes(q) ||
      c.name['uz-Cyrl'].toLowerCase().includes(q) ||
      c.name.en.toLowerCase().includes(q)
    );
  });

  const citiesCountText = (count: number) => {
    if (locale === 'en') return `${count} cities`;
    if (locale === 'tg') return `${count} шаҳр`;
    if (locale === 'uz-Latn') return `${count} shahar`;
    if (locale === 'uz-Cyrl') return `${count} шаҳар`;
    return `${count} городов`;
  };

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

  const buildLocalFallbackSuggestions = useCallback(
    (qRaw: string): SuggestionEntry[] => {
      const q = qRaw.trim().toLowerCase();
      const cats = meta?.categories || [];
      if (!q) {
        return cats
          .filter((c) => !c.parentId)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .slice(0, 6)
          .map((c) => ({ text: pickLocalized(c.name, locale), kind: 'category' as const, slug: c.slug }));
      }
      return cats
        .filter((c) => {
          const loc = pickLocalized(c.name, locale).toLowerCase();
          return loc.includes(q) || c.name.ru.toLowerCase().includes(q);
        })
        .slice(0, 5)
        .map((c) => ({ text: pickLocalized(c.name, locale), kind: 'category' as const, slug: c.slug }));
    },
    [meta?.categories, locale]
  );

  // Close search dropdown on outside click
  useEffect(() => {
    if (!suggestOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSuggestOpen(false);
        setActiveSuggestIdx(-1);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [suggestOpen]);

  // Fetch debounced Google-style live search suggestions
  useEffect(() => {
    if (!suggestOpen) return;
    if (isStaticWithoutApi()) {
      setSuggestions(buildLocalFallbackSuggestions(query));
      setSuggestProducts([]);
      setSuggestCorrected(undefined);
      setSuggestLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestLoading(true);
      try {
        const sp = new URLSearchParams();
        if (query.trim()) sp.set('q', query.trim());
        sp.set('locale', locale);
        if (countryFilter === 'UZ' || countryFilter === 'TJ') sp.set('country', countryFilter);
        if (cityFilter) sp.set('city', cityFilter);
        const res = await fetch(apiUrl(`/api/search/suggest?${sp.toString()}`), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('suggest failed');
        const { isJson, data } = await safeParseJson<{
          suggestions?: SuggestionEntry[];
          products?: SuggestProductPreview[];
          correctedQuery?: string;
        }>(res);
        if (!isJson || !data) throw new Error('invalid suggest json');
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        setSuggestProducts(Array.isArray(data.products) ? data.products : []);
        setSuggestCorrected(data.correctedQuery);
        setActiveSuggestIdx(-1);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setSuggestions(buildLocalFallbackSuggestions(query));
        setSuggestProducts([]);
        setSuggestCorrected(undefined);
      } finally {
        if (!controller.signal.aborted) setSuggestLoading(false);
      }
    }, 110);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, suggestOpen, locale, countryFilter, cityFilter, buildLocalFallbackSuggestions]);

  const submitQueryText = (text: string) => {
    const trimmed = text.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (aiMode) params.set('ai', '1');
    setQuery(trimmed);
    setSuggestOpen(false);
    setActiveSuggestIdx(-1);
    searchInputRef.current?.blur();
    navigate(`/catalog${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (suggestOpen && activeSuggestIdx >= 0 && suggestions[activeSuggestIdx]) {
      handleSelectSuggestion(suggestions[activeSuggestIdx]);
      return;
    }
    submitQueryText(query);
  };

  const handleSelectSuggestion = (entry: SuggestionEntry) => {
    setSuggestOpen(false);
    setActiveSuggestIdx(-1);
    searchInputRef.current?.blur();
    if (entry.kind === 'category' && entry.slug) {
      navigate(`/category/${entry.slug}`);
      return;
    }
    if (entry.kind === 'store' && entry.slug) {
      navigate(`/store/${entry.slug}`);
      return;
    }
    submitQueryText(entry.text);
  };

  const handleFillSuggestion = (text: string) => {
    setQuery(text);
    setSuggestOpen(true);
    setActiveSuggestIdx(-1);
    searchInputRef.current?.focus();
  };

  const handleSelectProductPreview = (slug: string) => {
    setSuggestOpen(false);
    setActiveSuggestIdx(-1);
    searchInputRef.current?.blur();
    navigate(`/p/${slug}`);
  };

  const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSuggestOpen(false);
      setActiveSuggestIdx(-1);
      return;
    }
    if (!suggestOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestIdx((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setActiveSuggestIdx(-1);
    if (location.pathname.startsWith('/catalog')) {
      const sp = new URLSearchParams(location.search);
      sp.delete('q');
      const next = sp.toString();
      navigate(`/catalog${next ? `?${next}` : ''}`);
    }
    searchInputRef.current?.focus();
  };

  return (
    <header className="relative md:sticky md:top-0 z-40 pt-safe border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] md:bg-white/[0.92] md:dark:bg-[#1C1C1E]/[0.92] md:backdrop-blur-xl">
      {/* Slim Utility Bar: Country Flags + Separated Seller Link + Language Flag */}
      <div className="hidden sm:block border-b border-black/[0.05] dark:border-white/[0.06] bg-[#F2F2F7]/80 dark:bg-[#000000]/80">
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

      {/* Main Sticky Header (WB/Uzum compact mobile top bar) */}
      <div className="mk-container flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 gap-y-1.5 md:gap-4 py-1.5 md:py-0 md:h-[64px]">
        {/* Left: Logo + Desktop Catalog Button + Mobile City Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 md:flex-none">
          <Link to="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-h-[40px] sm:min-h-[44px]">
            <BrandMark className="w-7 h-7 sm:w-8 sm:h-8" />
            <span className="hidden sm:inline font-display text-[20px] font-extrabold tracking-tight text-[#111111] dark:text-white whitespace-nowrap">
              BAZARX
            </span>
          </Link>

          <button
            type="button"
            onClick={openCityPicker}
            className="sm:hidden inline-flex items-center gap-1.5 min-w-0 max-w-full rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2.5 h-9 text-left cursor-pointer active:scale-[0.97] transition-transform"
          >
            <FlagIcon code={activeFlagCode} size={15} />
            <span className="truncate text-[13px] font-bold text-[#111111] dark:text-white">
              {mobileLocationLabel}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#6E737D] dark:text-[#A1A1AA] shrink-0" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenCatalog}
            className="hidden sm:inline-flex items-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-4 h-10 text-[14px] font-semibold text-white hover:bg-[#0066D6] dark:hover:bg-[#409CFF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <CatalogGridIcon className="w-[18px] h-[18px]" />
            <span>{t(locale, 'navCatalog')}</span>
          </button>
        </div>

        {/* Mobile Quick Controls (compact, crisp, zero clutter) */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <div className="relative inline-flex items-center justify-center gap-1 rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2 h-9 text-[12px] font-semibold text-[#111111] dark:text-white">
            <FlagIcon code={flagCodeForLocale(locale)} size={14} />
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
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] text-[#111111] dark:text-white active:scale-[0.95] transition-transform cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-[17px] w-[17px]" strokeWidth={1.85} />
            ) : (
              <Moon className="h-[17px] w-[17px]" strokeWidth={1.85} />
            )}
          </button>
          <NotificationsBell compact />
        </div>

        {/* Center (~52%): Mobile Catalog Icon + Unified Smart Search Bar with live autocomplete */}
        <form
          ref={searchBoxRef}
          onSubmit={handleSearch}
          className="order-3 md:order-none w-full md:flex-1 md:max-w-[52%] flex items-center gap-2 relative"
        >
          <button
            type="button"
            onClick={onOpenCatalog}
            aria-label={t(locale, 'navCatalog')}
            className="sm:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] text-white active:scale-[0.95] transition-transform cursor-pointer"
          >
            <CatalogGridIcon className="w-[18px] h-[18px]" />
          </button>

          <div className="relative flex-1 min-w-0">
            <div className="flex w-full items-center h-10 md:h-11 rounded-[12px] bg-[#EFEFF4] dark:bg-white/[0.1] border border-transparent focus-within:bg-white dark:focus-within:bg-[#1C1C1E] focus-within:border-[#007AFF] dark:focus-within:border-[#0A84FF] focus-within:ring-2 focus-within:ring-[#007AFF]/15 dark:focus-within:ring-[#0A84FF]/25 transition-all pl-3 pr-1.5 gap-1.5">
              <Search className="h-[18px] w-[18px] text-[#6E737D] dark:text-[#98989D] shrink-0" strokeWidth={1.75} />
              <input
                ref={searchInputRef}
                type="text"
                autoComplete="off"
                role="combobox"
                aria-expanded={suggestOpen}
                aria-autocomplete="list"
                value={query}
                onFocus={() => setSuggestOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSuggestOpen(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={t(locale, 'searchPlaceholder')}
                className="w-full bg-transparent text-[16px] sm:text-[14px] text-[#111114] dark:text-white placeholder:text-[#8E8E93] focus:outline-none min-w-0"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label={ux.clearSearch}
                  title={ux.clearSearch}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.07] dark:bg-white/[0.14] text-[#525866] dark:text-[#E5E5EA] hover:bg-black/[0.13] dark:hover:bg-white/[0.22] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setAiMode((v) => !v)}
                title={t(locale, 'aiSearchBadge')}
                aria-label={t(locale, 'aiSearchBadge')}
                aria-pressed={aiMode}
                className={`inline-flex items-center justify-center rounded-[8px] min-w-[34px] h-7 px-2 text-[11px] font-bold tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  aiMode
                    ? 'bg-[#007AFF] text-white dark:bg-[#0A84FF]'
                    : 'text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08]'
                }`}
              >
                {locale === 'en' ? 'AI' : 'ИИ'}
              </button>
              <button
                type="submit"
                className="hidden sm:inline-flex items-center justify-center rounded-[9px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] px-3.5 h-8 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {locale === 'en'
                  ? 'Search'
                  : locale === 'tg'
                    ? 'Ёфтан'
                    : locale === 'uz-Latn'
                      ? 'Qidirish'
                      : locale === 'uz-Cyrl'
                        ? 'Қидириш'
                        : 'Найти'}
              </button>
            </div>

            {suggestOpen && (
              <SearchSuggestDropdown
                query={query}
                correctedQuery={suggestCorrected}
                suggestions={suggestions}
                products={suggestProducts}
                activeIndex={activeSuggestIdx}
                loading={suggestLoading}
                locale={locale}
                onSelectSuggestion={handleSelectSuggestion}
                onFillQuery={handleFillSuggestion}
                onSelectProduct={handleSelectProductPreview}
                onViewAllResults={() => submitQueryText(query)}
              />
            )}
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
              <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold text-white tabular-nums">
                {favoriteIds.length > 99 ? '99+' : favoriteIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/chat"
            className="flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111114] dark:text-white hover:bg-[#EFEFF4] dark:hover:bg-white/[0.08] transition-colors min-w-[56px]"
          >
            <MessageSquare className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#AEAEB2] mt-0.5 whitespace-nowrap">
              {t(locale, 'navChat')}
            </span>
          </Link>

          <Link
            to="/favorites?tab=cart"
            className="relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111114] dark:text-white hover:bg-[#EFEFF4] dark:hover:bg-white/[0.08] transition-colors min-w-[60px]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#AEAEB2] mt-0.5 whitespace-nowrap">
              {ux.cartTitle}
            </span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold text-white tabular-nums">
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

      {/* Two-Step Country -> City Bottom Sheet (portaled above bottom nav) */}
      {citySheetOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bz-backdrop fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setCitySheetOpen(false)}
          />
          <div className="relative z-10 w-full sm:max-w-md max-h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] overflow-hidden shadow-2xl bz-sheet">
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20 sm:hidden" aria-hidden="true" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                {cityStep === 'city' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCityStep('country');
                      setCitySearch('');
                    }}
                    aria-label={t(locale, 'back')}
                    className="flex h-10 w-10 -ml-1.5 shrink-0 items-center justify-center rounded-full hover:bg-[#F0F1F4] dark:hover:bg-white/[0.1] text-[#111111] dark:text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-5 w-5" strokeWidth={2} />
                  </button>
                )}
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#6E737D] dark:text-[#9CA3AF] leading-none mb-1">
                    {cityStep === 'country'
                      ? locale === 'en'
                        ? 'Step 1 of 2'
                        : locale === 'tg'
                          ? 'Қадами 1 аз 2'
                          : 'Шаг 1 из 2'
                      : locale === 'en'
                        ? 'Step 2 of 2'
                        : locale === 'tg'
                          ? 'Қадами 2 аз 2'
                          : 'Шаг 2 из 2'}
                  </div>
                  <h3 className="font-display text-[17px] font-extrabold text-[#111111] dark:text-white leading-tight truncate flex items-center gap-2">
                    {cityStep === 'country' ? (
                      locale === 'en'
                        ? 'Choose country'
                        : locale === 'tg'
                          ? 'Кишварро интихоб кунед'
                          : locale === 'uz-Latn'
                            ? 'Davlatni tanlang'
                            : locale === 'uz-Cyrl'
                              ? 'Давлатни танланг'
                              : 'Выберите страну'
                    ) : (
                      <>
                        {pendingCountry && (
                          <FlagIcon code={pendingCountry === 'UZ' ? 'uz' : 'tg'} size={18} />
                        )}
                        <span className="truncate">
                          {pendingCountry ? countryLabel(pendingCountry) : ''}
                        </span>
                      </>
                    )}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCitySheetOpen(false)}
                aria-label={t(locale, 'close')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {cityStep === 'country' ? (
              <div className="p-3.5 pb-[max(1.75rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-2.5 overflow-y-auto overscroll-contain">
                {/* All countries shortcut */}
                <button
                  type="button"
                  onClick={() => {
                    setCountryFilter('ALL');
                    setCityFilter('');
                    setCitySheetOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-[16px] px-4 py-3.5 min-h-[64px] text-left transition-colors cursor-pointer border ${
                    countryFilter === 'ALL' && !cityFilter
                      ? 'bg-[#007AFF]/10 dark:bg-[#007AFF]/20 border-[#007AFF] text-[#111111] dark:text-white'
                      : 'bg-[#F5F5F7] dark:bg-white/[0.06] border-transparent hover:bg-[#ECEEF2] dark:hover:bg-white/[0.1] text-[#111111] dark:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white dark:bg-white/[0.08]">
                      <FlagIcon code="all" size={24} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold truncate">{countryLabel('ALL')}</div>
                      <div className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA] truncate">
                        {locale === 'en'
                          ? 'Uzbekistan & Tajikistan · UZS / TJS'
                          : locale === 'tg'
                            ? 'Ӯзбекистон ва Тоҷикистон · UZS / TJS'
                            : 'Узбекистан и Таджикистан · UZS / TJS'}
                      </div>
                    </div>
                  </div>
                  {countryFilter === 'ALL' && !cityFilter && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-white">
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    </span>
                  )}
                </button>

                {/* Country Cards -> proceed to Step 2 */}
                {(['TJ', 'UZ'] as CountryCode[]).map((code) => {
                  const reg = regions.find((r) => r.country === code);
                  const count = reg?.cities.length || 0;
                  const isCurrent = countryFilter === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setPendingCountry(code);
                        setCitySearch('');
                        setCityStep('city');
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-[16px] px-4 py-3.5 min-h-[68px] text-left transition-colors cursor-pointer border ${
                        isCurrent
                          ? 'bg-[#007AFF]/10 dark:bg-[#007AFF]/20 border-[#007AFF] text-[#111111] dark:text-white'
                          : 'bg-[#F5F5F7] dark:bg-white/[0.06] border-transparent hover:bg-[#ECEEF2] dark:hover:bg-white/[0.1] text-[#111111] dark:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white dark:bg-white/[0.08]">
                          <FlagIcon code={code === 'UZ' ? 'uz' : 'tg'} size={26} />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold truncate">{countryLabel(code)}</div>
                          <div className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA] truncate">
                            {code === 'TJ' ? 'TJS · сомони' : 'UZS · сум'}
                            {count > 0 ? ` · ${citiesCountText(count)}` : ''}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-[#6E737D] dark:text-[#9CA3AF] shrink-0" strokeWidth={2} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                {/* Step 2: Search within chosen country */}
                <div className="p-3 border-b border-black/[0.05] dark:border-white/[0.06] shrink-0 space-y-2">
                  <div className="flex items-center gap-2 rounded-[12px] bg-[#F0F1F4] dark:bg-white/[0.08] px-3 h-11">
                    <Search className="h-4 w-4 text-[#6E737D] shrink-0" strokeWidth={1.9} />
                    <input
                      type="text"
                      value={citySearch}
                      onChange={(e) => setCitySearch(e.target.value)}
                      placeholder={
                        locale === 'en'
                          ? 'Search city...'
                          : locale === 'tg'
                            ? 'Ҷустуҷӯи шаҳр...'
                            : 'Найти город...'
                      }
                      className="w-full bg-transparent text-[16px] sm:text-[14px] text-[#111111] dark:text-white placeholder:text-[#8C919B] focus:outline-none"
                    />
                    {citySearch && (
                      <button
                        type="button"
                        onClick={() => setCitySearch('')}
                        aria-label={ux.clearSearch}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 dark:bg-white/15 text-[#111111] dark:text-white cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-y-auto overscroll-contain flex-1 p-2.5 pb-[max(1.75rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-1">
                  {/* Whole country option */}
                  {pendingCountry && !citySearch.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setCountryFilter(pendingCountry);
                        setCityFilter('');
                        setCitySheetOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 min-h-[50px] rounded-[12px] text-left cursor-pointer transition-colors mb-1 border ${
                        countryFilter === pendingCountry && !cityFilter
                          ? 'bg-[#007AFF] text-white border-[#007AFF] font-bold'
                          : 'bg-[#F5F5F7] dark:bg-white/[0.06] border-transparent text-[#111111] dark:text-white font-semibold hover:bg-[#EAECEF] dark:hover:bg-white/[0.1]'
                      }`}
                    >
                      <span className="text-[14px] truncate">
                        {locale === 'en'
                          ? `All cities in ${countryLabel(pendingCountry)}`
                          : locale === 'tg'
                            ? `Ҳамаи шаҳрҳо (${countryLabel(pendingCountry)})`
                            : `Все города — ${countryLabel(pendingCountry)}`}
                      </span>
                      {countryFilter === pendingCountry && !cityFilter ? (
                        <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                      ) : (
                        <ChevronRight className="h-4 w-4 opacity-50 shrink-0" strokeWidth={2} />
                      )}
                    </button>
                  )}

                  {filteredCities.length === 0 ? (
                    <div className="py-10 text-center text-[14px] text-[#6E737D] dark:text-[#A1A1AA]">
                      {locale === 'en' ? 'No cities found' : locale === 'tg' ? 'Шаҳр ёфт нашуд' : 'Город не найден'}
                    </div>
                  ) : (
                    filteredCities.map((city) => {
                      const active = cityFilter === city.slug;
                      return (
                        <button
                          key={city.slug}
                          type="button"
                          onClick={() => {
                            if (pendingCountry) setCountryFilter(pendingCountry);
                            setCityFilter(city.slug);
                            setCitySheetOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[50px] rounded-[12px] text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#007AFF] text-white font-semibold'
                              : 'hover:bg-[#F5F5F7] dark:hover:bg-white/[0.06] text-[#111111] dark:text-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-[14px] font-medium truncate">
                              {pickLocalized(city.name, locale)}
                            </div>
                            <div className={`text-[11px] truncate ${active ? 'text-white/80' : 'text-[#6E737D] dark:text-[#9CA3AF]'}`}>
                              {city.region}
                            </div>
                          </div>
                          {active && <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />}
                        </button>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
