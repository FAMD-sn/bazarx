import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Apple,
  Armchair,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Car,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Dumbbell,
  Footprints,
  Gamepad2,
  Gem,
  Headphones,
  HeartPulse,
  Lamp,
  Laptop,
  LayoutGrid,
  PawPrint,
  PenTool,
  Search,
  Shirt,
  Smartphone,
  Sparkles,
  SprayCan,
  Sprout,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import type { Category, Locale } from '../lib/types';
import { getCategoryVisual } from './CategoryVisuals';
import { CategoryCustomIcon } from './MarketplaceIcons';

interface CatalogDrawerProps {
  open: boolean;
  onClose: () => void;
}

function getSubIcon(iconKey?: string) {
  switch (iconKey) {
    case 'smartphone':
      return Smartphone;
    case 'laptop':
      return Laptop;
    case 'headphones':
      return Headphones;
    case 'coffee':
      return Coffee;
    case 'shirt':
      return Shirt;
    case 'footprints':
      return Footprints;
    case 'gem':
      return Gem;
    case 'lamp':
      return Lamp;
    case 'armchair':
      return Armchair;
    case 'spray':
      return SprayCan;
    case 'sprout':
      return Sprout;
    case 'sparkles':
      return Sparkles;
    case 'heart-pulse':
      return HeartPulse;
    case 'dumbbell':
      return Dumbbell;
    case 'toy':
      return Gamepad2;
    case 'book':
      return BookOpen;
    case 'pen':
      return PenTool;
    case 'paw':
      return PawPrint;
    case 'apple':
      return Apple;
    case 'car':
      return Car;
    case 'building':
      return Building2;
    case 'wrench':
      return Wrench;
    default:
      return LayoutGrid;
  }
}

function getIconTint(parentSlug?: string): string {
  switch (parentSlug) {
    case 'electronics':
      return 'bg-[#2563EB]/10 text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#60A5FA]';
    case 'wardrobe':
      return 'bg-[#0EA5E9]/10 text-[#0284C7] dark:bg-[#0EA5E9]/20 dark:text-[#38BDF8]';
    case 'home':
      return 'bg-[#F59E0B]/12 text-[#D97706] dark:bg-[#F59E0B]/20 dark:text-[#FBBF24]';
    case 'beauty-health-sport':
      return 'bg-[#059669]/10 text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]';
    case 'family-leisure':
      return 'bg-[#EC4899]/10 text-[#DB2777] dark:bg-[#EC4899]/20 dark:text-[#F472B6]';
    case 'classifieds':
      return 'bg-[#6366F1]/10 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-[#818CF8]';
    default:
      return 'bg-[#111111]/[0.06] text-[#111111] dark:bg-white/[0.1] dark:text-white';
  }
}

function copy(locale: Locale) {
  if (locale === 'en') {
    return {
      searchPlaceholder: 'Search products or categories...',
      allProducts: 'All items',
      inStock: 'In stock',
      forSellers: 'For sellers',
      popular: 'Popular sections',
      searchProductsFor: 'Search all products for',
      noMatches: 'No matching categories found',
      viewAllInDept: 'View all in section',
      sections: 'Sections',
    };
  }
  if (locale === 'tg') {
    return {
      searchPlaceholder: 'Ҷустуҷӯи мол ё бахш...',
      allProducts: 'Ҳама молҳо',
      inStock: 'Дар анбор',
      forSellers: 'Фурӯшанда',
      popular: 'Бахшҳои маъмул',
      searchProductsFor: 'Ҷустуҷӯи ҳама молҳо:',
      noMatches: 'Бахш ёфт нашуд',
      viewAllInDept: 'Ҳама молҳои бахш',
      sections: 'Бахшҳо',
    };
  }
  if (locale === 'uz-Latn') {
    return {
      searchPlaceholder: 'Mahsulot yoki bo‘lim qidirish...',
      allProducts: 'Barcha tovar',
      inStock: 'Mavjud',
      forSellers: 'Sotuvchiga',
      popular: 'Ommabop bo‘limlar',
      searchProductsFor: 'Barcha mahsulotlarda qidirish:',
      noMatches: 'Mos bo‘lim topilmadi',
      viewAllInDept: 'Bo‘limdagi barcha tovarlar',
      sections: 'Bo‘limlar',
    };
  }
  if (locale === 'uz-Cyrl') {
    return {
      searchPlaceholder: 'Маҳсулот ёки бўлим қидириш...',
      allProducts: 'Барча товар',
      inStock: 'Мавжуд',
      forSellers: 'Сотувчига',
      popular: 'Оммабоп бўлимлар',
      searchProductsFor: 'Барча маҳсулотларда қидириш:',
      noMatches: 'Мос бўлим топилмади',
      viewAllInDept: 'Бўлимдаги барча товарлар',
      sections: 'Бўлимлар',
    };
  }
  return {
    searchPlaceholder: 'Найти товар или категорию...',
    allProducts: 'Все товары',
    inStock: 'В наличии',
    forSellers: 'Продавцам',
    popular: 'Популярные разделы',
    searchProductsFor: 'Искать во всех товарах:',
    noMatches: 'Категории не найдены',
    viewAllInDept: 'Все товары раздела',
    sections: 'Разделы',
  };
}

const POPULAR_SUB_SLUGS = [
  'smartphones',
  'laptops',
  'appliances',
  'clothing',
  'footwear',
  'home-goods',
  'furniture',
  'beauty',
  'sports',
  'transport',
  'apartments',
  'services',
];

function shortTileTitle(raw: string): string {
  // Keep WB-style 3-col photo tile labels crisp & scannable (max ~2 short words when long)
  if (raw === 'Техника и электроника') return 'Техника';
  if (raw === 'Красота, здоровье и спорт') return 'Красота и спорт';
  if (raw === 'Семья, досуг и прочее') return 'Семья и досуг';
  if (raw === 'Дом и хозяйство') return 'Дом и быт';
  if (raw === 'Electronics & Appliances') return 'Electronics';
  if (raw === 'Beauty, Health & Sport') return 'Beauty & Sport';
  if (raw === 'Family, Leisure & More') return 'Family & Kids';
  if (raw === 'Техника ва электроника') return 'Техника';
  if (raw === 'Зебоӣ, саломатӣ ва варзиш') return 'Зебоӣ ва варзиш';
  if (raw === 'Оила, истироҳат ва дигарҳо') return 'Оила ва бозича';
  return raw;
}

export function CatalogDrawer({ open, onClose }: CatalogDrawerProps) {
  const { meta, locale } = useApp();
  const navigate = useNavigate();
  const labels = copy(locale);

  const categories = meta?.categories || [];
  const catById = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const topCategories = useMemo(
    () =>
      categories
        .filter((c) => !c.parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const [desktopActiveId, setDesktopActiveId] = useState<string>('');
  const [mobileCatId, setMobileCatId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (open) {
      setSearch('');
      setMobileCatId(null);
      if (topCategories.length > 0 && !topCategories.some((c) => c.id === desktopActiveId)) {
        setDesktopActiveId(topCategories[0].id);
      }
    }
  }, [open, topCategories, desktopActiveId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileCatId) {
          setMobileCatId(null);
        } else {
          onClose();
        }
      }
    };
    const onAndroidBack = (e: Event) => {
      e.preventDefault();
      if (mobileCatId) {
        setMobileCatId(null);
      } else {
        onClose();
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
  }, [open, onClose, mobileCatId]);

  const getCategoryUrl = (cat: Category): string => {
    if (!cat.parentId) return `/category/${cat.slug}`;
    const parent = catById.get(cat.parentId);
    if (!parent) return `/category/${cat.slug}`;
    if (!parent.parentId) {
      return `/category/${parent.slug}?subcategory=${cat.slug}`;
    }
    const grandParent = parent.parentId ? catById.get(parent.parentId) : undefined;
    if (grandParent) {
      return `/category/${grandParent.slug}?subcategory=${cat.slug}`;
    }
    return `/category/${parent.slug}?subcategory=${cat.slug}`;
  };

  const getParentLabel = (cat: Category): string | null => {
    if (!cat.parentId) return null;
    const parent = catById.get(cat.parentId);
    return parent ? pickLocalized(parent.name, locale) : null;
  };

  const trimmedSearch = search.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedSearch) return [];
    return categories
      .filter((c) => {
        return (
          c.slug.toLowerCase().includes(trimmedSearch) ||
          c.name.ru.toLowerCase().includes(trimmedSearch) ||
          c.name.tg.toLowerCase().includes(trimmedSearch) ||
          c.name['uz-Latn'].toLowerCase().includes(trimmedSearch) ||
          c.name['uz-Cyrl'].toLowerCase().includes(trimmedSearch) ||
          c.name.en.toLowerCase().includes(trimmedSearch)
        );
      })
      .slice(0, 20);
  }, [categories, trimmedSearch]);

  const popularSubs = useMemo(() => {
    const out: Category[] = [];
    for (const slug of POPULAR_SUB_SLUGS) {
      const found = categories.find((c) => c.slug === slug);
      if (found) out.push(found);
    }
    return out;
  }, [categories]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    onClose();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
  };

  if (!open) return null;

  const desktopActive = topCategories.find((c) => c.id === desktopActiveId) || topCategories[0];
  const desktopSubs = desktopActive
    ? categories
        .filter((c) => c.parentId === desktopActive.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  const desktopVisual = getCategoryVisual(desktopActive?.slug);

  const mobileActive = mobileCatId ? topCategories.find((c) => c.id === mobileCatId) || null : null;
  const mobileSubs = mobileActive
    ? categories
        .filter((c) => c.parentId === mobileActive.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  const mobileVisual = mobileActive ? getCategoryVisual(mobileActive.slug) : null;

  return (
    <div
      className="fixed inset-0 z-[80] flex md:items-center md:justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={t(locale, 'catalogDrawerTitle')}
    >
      <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 flex h-[100dvh] md:h-[min(680px,calc(100dvh-3rem))] w-full max-w-[960px] flex-col bg-[#F5F5F7] md:bg-white dark:bg-[#0E0E12] md:dark:bg-[#141417] pt-safe pb-safe md:py-0 md:m-6 md:rounded-[22px] overflow-hidden md:border md:border-black/[0.08] md:dark:border-white/[0.1] md:shadow-2xl">
        {/* TOP HEADER + EMBEDDED SEARCH (WB/Uzum hybrid) */}
        <div className="shrink-0 bg-white dark:bg-[#141417] border-b border-black/[0.06] dark:border-white/[0.08] px-3.5 sm:px-5 pt-2.5 pb-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {mobileActive && (
                <button
                  type="button"
                  onClick={() => setMobileCatId(null)}
                  aria-label={t(locale, 'back')}
                  className="md:hidden flex h-10 w-10 -ml-1.5 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.08] text-[#111111] dark:text-white active:scale-[0.94] transition-transform cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={2.1} />
                </button>
              )}
              <h2 className="font-display text-[19px] sm:text-[20px] font-extrabold text-[#111111] dark:text-white leading-tight truncate">
                <span className="md:hidden">
                  {mobileActive ? pickLocalized(mobileActive.name, locale) : t(locale, 'catalogDrawerTitle')}
                </span>
                <span className="hidden md:inline">{t(locale, 'catalogDrawerTitle')}</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.08] hover:bg-[#E5E7EB] dark:hover:bg-white/[0.14] text-[#111111] dark:text-white transition-colors cursor-pointer"
              aria-label={t(locale, 'close')}
            >
              <X className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="flex flex-1 min-w-0 items-center h-11 rounded-[12px] bg-[#F0F1F4] dark:bg-white/[0.08] border border-transparent focus-within:bg-white dark:focus-within:bg-[#1C1C23] focus-within:border-[#2563EB]/45 transition-colors px-3 gap-2">
              <Search className="h-[18px] w-[18px] text-[#6E737D] dark:text-[#9CA3AF] shrink-0" strokeWidth={2} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent text-[16px] sm:text-[14px] text-[#111111] dark:text-white placeholder:text-[#8C919B] focus:outline-none min-w-0"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.08] dark:bg-white/[0.14] text-[#111111] dark:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                </button>
              )}
            </div>
            {search.trim().length > 0 && (
              <button
                type="submit"
                className="h-11 px-4 rounded-[12px] bg-[#2563EB] text-white text-[13px] font-bold shrink-0 cursor-pointer active:scale-[0.97] transition-transform"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            )}
          </form>
        </div>

        {/* LIVE SEARCH RESULTS OVERLAY (works identically on mobile & desktop) */}
        {trimmedSearch ? (
          <div className="flex-1 overflow-y-auto bg-white dark:bg-[#141417] p-3 sm:p-5 space-y-2">
            <Link
              to={`/catalog?q=${encodeURIComponent(search.trim())}`}
              onClick={onClose}
              className="flex items-center justify-between gap-3 rounded-[14px] bg-[#2563EB] px-4 py-3.5 min-h-[52px] text-white font-bold text-[14px] active:scale-[0.99] transition-transform"
            >
              <span className="flex items-center gap-2.5 min-w-0 truncate">
                <Search className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                <span className="truncate">
                  {labels.searchProductsFor} «{search.trim()}»
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            </Link>

            {searchResults.length === 0 ? (
              <p className="py-10 text-center text-[14px] text-[#6E737D] dark:text-[#A1A1AA]">
                {labels.noMatches}
              </p>
            ) : (
              <div className="divide-y divide-black/[0.05] dark:divide-white/[0.07] rounded-[16px] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden bg-white dark:bg-[#18181E]">
                {searchResults.map((cat) => {
                  const Icon = getSubIcon(cat.iconKey);
                  const parentLabel = getParentLabel(cat);
                  const topParent = cat.parentId
                    ? (() => {
                        const p = catById.get(cat.parentId!);
                        return p?.parentId ? catById.get(p.parentId) : p;
                      })()
                    : cat;
                  return (
                    <Link
                      key={cat.id}
                      to={getCategoryUrl(cat)}
                      onClick={onClose}
                      className="flex items-center justify-between gap-3 px-3.5 py-3 min-h-[54px] hover:bg-[#F5F5F7] dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${getIconTint(
                            topParent?.slug
                          )}`}
                        >
                          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold text-[#111111] dark:text-white truncate">
                            {pickLocalized(cat.name, locale)}
                          </span>
                          {parentLabel && (
                            <span className="block text-[12px] text-[#6E737D] dark:text-[#9CA3AF] truncate">
                              {parentLabel}
                            </span>
                          )}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#9CA3AF] shrink-0" strokeWidth={2} />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* ========== MOBILE HYBRID VIEW (WB 3-col photo grid + Uzum clean list) ========== */}
            <div className="flex-1 overflow-y-auto md:hidden">
              {!mobileActive ? (
                <div className="p-3 space-y-4 pb-6">
                  {/* Top 3 Quick Action Cards */}
                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      to="/catalog"
                      onClick={onClose}
                      className="flex flex-col justify-between gap-2 rounded-[14px] bg-[#2563EB] p-3 min-h-[76px] text-white active:scale-[0.97] transition-transform"
                    >
                      <LayoutGrid className="h-5 w-5" strokeWidth={2} />
                      <span className="text-[12px] font-bold leading-tight">{labels.allProducts}</span>
                    </Link>
                    <Link
                      to="/catalog?availability=IN_STOCK"
                      onClick={onClose}
                      className="flex flex-col justify-between gap-2 rounded-[14px] bg-[#059669] p-3 min-h-[76px] text-white active:scale-[0.97] transition-transform"
                    >
                      <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                      <span className="text-[12px] font-bold leading-tight">{labels.inStock}</span>
                    </Link>
                    <Link
                      to="/for-sellers"
                      onClick={onClose}
                      className="flex flex-col justify-between gap-2 rounded-[14px] bg-[#F59E0B] p-3 min-h-[76px] text-[#111111] active:scale-[0.97] transition-transform"
                    >
                      <Store className="h-5 w-5" strokeWidth={2} />
                      <span className="text-[12px] font-bold leading-tight">{labels.forSellers}</span>
                    </Link>
                  </div>

                  {/* Wildberries-inspired 3-Column Visual Photo Grid of Departments */}
                  <div className="space-y-2">
                    <h3 className="px-0.5 text-[12px] font-bold uppercase tracking-[0.04em] text-[#6E737D] dark:text-[#9CA3AF]">
                      {labels.sections}
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {topCategories.map((cat) => {
                        const vis = getCategoryVisual(cat.slug);
                        const title = shortTileTitle(pickLocalized(cat.name, locale));
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setMobileCatId(cat.id)}
                            className="relative flex flex-col justify-between overflow-hidden rounded-[16px] bg-white dark:bg-[#1B1B22] border border-black/[0.06] dark:border-white/[0.08] aspect-[4/4.7] p-2.5 text-left active:scale-[0.96] transition-transform cursor-pointer"
                          >
                            <span className="relative z-10 text-[12px] font-extrabold leading-[1.15] text-[#111111] dark:text-white line-clamp-2 pr-1">
                              {title}
                            </span>
                            <div className="mt-1.5 w-full aspect-[4/3] overflow-hidden rounded-[11px] bg-[#F0F1F4] dark:bg-[#24242E]">
                              <img
                                src={vis.image}
                                alt={pickLocalized(cat.name, locale)}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Uzum-inspired Clean Vertical Quick-Jump Rows */}
                  {popularSubs.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="px-0.5 text-[12px] font-bold uppercase tracking-[0.04em] text-[#6E737D] dark:text-[#9CA3AF]">
                        {labels.popular}
                      </h3>
                      <div className="rounded-[18px] bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.07] overflow-hidden">
                        {popularSubs.map((sub) => {
                          const Icon = getSubIcon(sub.iconKey);
                          const parent = sub.parentId ? catById.get(sub.parentId) : undefined;
                          return (
                            <Link
                              key={sub.id}
                              to={getCategoryUrl(sub)}
                              onClick={onClose}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[52px] active:bg-[#F5F5F7] dark:active:bg-white/[0.06] transition-colors"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${getIconTint(
                                    parent?.slug
                                  )}`}
                                >
                                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                                </span>
                                <span className="text-[14px] font-semibold text-[#111111] dark:text-white truncate">
                                  {pickLocalized(sub.name, locale)}
                                </span>
                              </span>
                              <ChevronRight className="h-4 w-4 text-[#9CA3AF] shrink-0" strokeWidth={2} />
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Mobile Drill-Down: Uzum-style Subcategory List with Level-3 Quick Links */
                <div className="p-3 space-y-3 pb-6">
                  {/* Department Hero Strip */}
                  <Link
                    to={`/category/${mobileActive.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-white dark:bg-[#18181F] border border-black/[0.06] dark:border-white/[0.08] p-3.5 active:scale-[0.99] transition-transform"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="font-display text-[18px] font-extrabold text-[#111111] dark:text-white leading-tight">
                        {pickLocalized(mobileActive.name, locale)}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-[9px] bg-[#2563EB] px-3 py-1.5 text-[12px] font-bold text-white">
                        {labels.viewAllInDept}
                        <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </span>
                    </div>
                    {mobileVisual && (
                      <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[14px] bg-[#F0F1F4] dark:bg-[#24242E]">
                        <img
                          src={mobileVisual.image}
                          alt={pickLocalized(mobileActive.name, locale)}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </Link>

                  {/* Subcategories List */}
                  <div className="rounded-[18px] bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.07] overflow-hidden">
                    {mobileSubs.map((sub) => {
                      const Icon = getSubIcon(sub.iconKey);
                      const level3 = categories
                        .filter((c) => c.parentId === sub.id)
                        .sort((a, b) => a.sortOrder - b.sortOrder);
                      return (
                        <div key={sub.id} className="p-0">
                          <Link
                            to={`/category/${mobileActive.slug}?subcategory=${sub.slug}`}
                            onClick={onClose}
                            className="flex items-center justify-between gap-3 px-3.5 py-3 min-h-[54px] active:bg-[#F5F5F7] dark:active:bg-white/[0.06] transition-colors"
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${getIconTint(
                                  mobileActive.slug
                                )}`}
                              >
                                <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                              </span>
                              <span className="text-[15px] font-semibold text-[#111111] dark:text-white truncate">
                                {pickLocalized(sub.name, locale)}
                              </span>
                            </span>
                            <ChevronRight className="h-4 w-4 text-[#9CA3AF] shrink-0" strokeWidth={2} />
                          </Link>

                          {level3.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 px-3.5 pb-3 pl-[60px]">
                              {level3.map((leaf) => (
                                <Link
                                  key={leaf.id}
                                  to={`/category/${mobileActive.slug}?subcategory=${leaf.slug}`}
                                  onClick={onClose}
                                  className="rounded-[8px] bg-[#F5F5F7] dark:bg-white/[0.08] px-2.5 py-1.5 text-[12px] font-medium text-[#3F434A] dark:text-[#D4D4D8] active:bg-[#E5E7EB] dark:active:bg-white/[0.14]"
                                >
                                  {pickLocalized(leaf.name, locale)}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ========== DESKTOP 2-COLUMN MEGA MENU ========== */}
            <div className="hidden md:flex flex-1 min-h-0 overflow-hidden">
              <div className="w-[276px] shrink-0 border-r border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#1B1B20] p-3 flex flex-col justify-between overflow-y-auto">
                <ul className="space-y-1">
                  {topCategories.map((cat) => {
                    const isActive = desktopActive?.id === cat.id;
                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setDesktopActiveId(cat.id)}
                          onClick={() => setDesktopActiveId(cat.id)}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[14px] transition-colors cursor-pointer min-h-[46px] ${
                            isActive
                              ? 'bg-white dark:bg-white/[0.12] text-[#111111] dark:text-white font-bold shadow-xs'
                              : 'text-[#525866] dark:text-[#C4C4CE] hover:bg-white/60 dark:hover:bg-white/[0.06] hover:text-[#111111] dark:hover:text-white font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <CategoryCustomIcon slug={cat.slug} className="w-[18px] h-[18px] shrink-0" />
                            <span className="truncate">{pickLocalized(cat.name, locale)}</span>
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[#9CA3AF]'
                            }`}
                            strokeWidth={2}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-3 space-y-1.5">
                  <Link
                    to="/catalog"
                    onClick={onClose}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-[12px] bg-[#2563EB] px-4 text-[13px] font-bold text-white hover:bg-[#1D4ED8] transition-colors"
                  >
                    {t(locale, 'allCategories')}
                  </Link>
                  <Link
                    to="/catalog?availability=IN_STOCK"
                    onClick={onClose}
                    className="flex min-h-[40px] w-full items-center justify-center rounded-[10px] bg-white dark:bg-white/[0.08] px-4 text-[12px] font-semibold text-[#111111] dark:text-white hover:bg-[#EAECEF] dark:hover:bg-white/[0.14] transition-colors"
                  >
                    {labels.inStock}
                  </Link>
                </div>
              </div>

              {desktopActive && (
                <div className="flex-1 p-5 overflow-y-auto bg-white dark:bg-[#141417]">
                  <div className="mb-5 flex items-center justify-between gap-4 rounded-[18px] bg-[#F5F5F7] dark:bg-white/[0.06] p-4">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-[#6E737D] dark:text-[#A1A1AA]">
                        {t(locale, 'chooseSubcategory')}
                      </p>
                      <h3 className="font-display text-[24px] font-extrabold text-[#111111] dark:text-white mt-0.5 leading-tight">
                        {pickLocalized(desktopActive.name, locale)}
                      </h3>
                      <Link
                        to={`/category/${desktopActive.slug}`}
                        onClick={onClose}
                        className="mt-3 inline-flex items-center gap-1 rounded-[10px] bg-[#111111] dark:bg-white px-4 py-2 text-[12px] font-bold text-white dark:text-[#111111] hover:bg-[#262626] dark:hover:bg-[#E5E7EB] transition-colors"
                      >
                        {labels.viewAllInDept}
                        <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
                      </Link>
                    </div>
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[14px] bg-white dark:bg-[#1E1E25]">
                      <img
                        src={desktopVisual.image}
                        alt={pickLocalized(desktopActive.name, locale)}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {desktopSubs.map((sub) => {
                      const Icon = getSubIcon(sub.iconKey);
                      const level3 = categories
                        .filter((c) => c.parentId === sub.id)
                        .sort((a, b) => a.sortOrder - b.sortOrder);
                      return (
                        <div
                          key={sub.id}
                          className="rounded-[14px] border border-black/[0.06] dark:border-white/[0.08] bg-[#FAFAFB] dark:bg-white/[0.04] p-3.5 space-y-2.5"
                        >
                          <Link
                            to={`/category/${desktopActive.slug}?subcategory=${sub.slug}`}
                            onClick={onClose}
                            className="flex items-center justify-between gap-2.5 group"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${getIconTint(
                                  desktopActive.slug
                                )}`}
                              >
                                <Icon className="h-4 w-4" strokeWidth={2} />
                              </span>
                              <span className="text-[14px] font-bold text-[#111111] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors truncate">
                                {pickLocalized(sub.name, locale)}
                              </span>
                            </span>
                            <ChevronRight className="h-4 w-4 text-[#9CA3AF] shrink-0" strokeWidth={2} />
                          </Link>

                          {level3.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {level3.map((leaf) => (
                                <Link
                                  key={leaf.id}
                                  to={`/category/${desktopActive.slug}?subcategory=${leaf.slug}`}
                                  onClick={onClose}
                                  className="rounded-[7px] bg-white dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.08] px-2 py-1 text-[12px] font-medium text-[#525866] dark:text-[#D4D4D8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                                >
                                  {pickLocalized(leaf.name, locale)}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
