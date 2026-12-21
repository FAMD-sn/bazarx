import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Store as StoreIcon,
} from 'lucide-react';
import { getCategoryVisual } from '../components/CategoryVisuals';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import {
  DirectChatIcon,
  VerifiedShieldIcon,
  ZeroCommissionIcon,
} from '../components/MarketplaceIcons';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import type { ProductItem, StoreSummary } from '../lib/types';

interface HomePageProps {
  onOpenCatalog?: () => void;
}

export function HomePage({ onOpenCatalog }: HomePageProps) {
  const { meta, locale, countryFilter, setCountryFilter } = useApp();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'IN_STOCK' | 'UZ' | 'TJ'>('ALL');

  const categories = meta?.categories || [];
  const topCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const slides = [
    {
      id: 'main',
      bgClass: 'bg-[#141416] text-white border border-black/[0.06]',
      badge: 'UZ · TJ · 0%',
      badgeClass: 'bg-white/[0.12] text-white',
      title: t(locale, 'heroTitle'),
      subtitle: t(locale, 'heroSubtitle'),
      ctaLabel: t(locale, 'heroCtaCatalog'),
      ctaTo: '/catalog',
      ctaClass: 'bg-white text-[#111111] hover:bg-[#ECEEF2]',
      image: getCategoryVisual('electronics').image,
      imageBg: 'bg-white/[0.96]',
    },
    {
      id: 'wardrobe',
      bgClass: 'bg-white text-[#111111] border border-black/[0.06]',
      badge: '6',
      badgeClass: 'bg-[#F0F1F4] text-[#111111]',
      title:
        pickLocalized(topCategories.find((c) => c.slug === 'wardrobe')?.name, locale) ||
        t(locale, 'categoriesTitle'),
      subtitle: t(locale, 'categoriesSub'),
      ctaLabel: t(locale, 'viewAll'),
      ctaTo: '/category/wardrobe',
      ctaClass: 'bg-[#111111] text-white hover:bg-[#262626]',
      image: getCategoryVisual('wardrobe').image,
      imageBg: 'bg-[#F0F1F4]',
    },
    {
      id: 'home',
      bgClass: 'bg-[#ECEEF2] text-[#111111] border border-black/[0.05]',
      badge: 'UZS · TJS',
      badgeClass: 'bg-[#111111] text-white',
      title:
        pickLocalized(topCategories.find((c) => c.slug === 'home')?.name, locale) ||
        t(locale, 'categoriesTitle'),
      subtitle: t(locale, 'valueCommissionDesc'),
      ctaLabel: t(locale, 'viewAll'),
      ctaTo: '/category/home',
      ctaClass: 'bg-[#111111] text-white hover:bg-[#262626]',
      image: getCategoryVisual('home').image,
      imageBg: 'bg-white',
    },
  ];

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % 3);
    }, 7000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    if (isStaticWithoutApi()) {
      setProducts([]);
      setStores([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const params = new URLSearchParams({ limit: '24', sort: 'featured' });
    const effCountry =
      quickFilter === 'UZ' || quickFilter === 'TJ'
        ? quickFilter
        : countryFilter !== 'ALL'
          ? countryFilter
          : '';
    if (effCountry) params.set('country', effCountry);
    if (quickFilter === 'IN_STOCK') params.set('availability', 'IN_STOCK');

    const safeFetchJson = async <T,>(url: string): Promise<{ items: T[] }> => {
      const res = await fetch(apiUrl(url));
      const { isJson, data } = await safeParseJson<{ items?: T[] }>(res);
      if (!res.ok || !isJson || !data || !Array.isArray(data.items)) return { items: [] };
      return { items: data.items };
    };

    Promise.all([
      safeFetchJson<ProductItem>(`/api/products?${params.toString()}`),
      safeFetchJson<StoreSummary>(`/api/stores${effCountry ? `?country=${effCountry}` : ''}`),
    ])
      .then(([prodRes, storeRes]) => {
        if (!active) return;
        setProducts(prodRes.items);
        setStores(storeRes.items);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
        setStores([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [countryFilter, quickFilter]);

  const currentSlide = slides[slideIdx];
  const isDarkSlide = slideIdx === 0;

  return (
    <main className="mk-container pt-3 sm:pt-5 pb-8 space-y-5 sm:space-y-7">
      {/* 1. BENTO HERO (12 cols: 8-col Editorial Slider + 4-col Factual Info Stack) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-3.5">
        {/* Main Editorial Slider */}
        <div
          className={`relative lg:col-span-8 rounded-[20px] sm:rounded-[24px] overflow-hidden min-h-[260px] sm:h-[340px] lg:h-[376px] p-5 sm:p-8 lg:p-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5 sm:gap-7 transition-colors duration-300 ${currentSlide.bgClass}`}
        >
          <div className="flex flex-col justify-between sm:justify-center space-y-3 sm:space-y-4 max-w-[490px] z-10 flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2.5 sm:space-y-3.5 min-w-0">
                <span
                  className={`inline-flex items-center rounded-[8px] px-2.5 py-1 text-[11px] sm:text-[12px] font-semibold tracking-[0.02em] ${currentSlide.badgeClass}`}
                >
                  {currentSlide.badge}
                </span>
                <h1 className="font-display text-[24px] sm:text-[32px] lg:text-[38px] font-extrabold leading-[1.06] tracking-[-0.03em]">
                  {currentSlide.title}
                </h1>
                <p
                  className={`text-[13px] sm:text-[15px] leading-[1.45] line-clamp-2 max-w-md ${
                    isDarkSlide ? 'text-white/70' : 'text-[#6E737D]'
                  }`}
                >
                  {currentSlide.subtitle}
                </p>
              </div>

              {/* Compact Mobile Product Visual */}
              <div
                className={`sm:hidden shrink-0 h-[84px] w-[84px] rounded-[16px] overflow-hidden p-1.5 ${currentSlide.imageBg}`}
              >
                <img
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  className="h-full w-full object-cover rounded-[11px]"
                />
              </div>
            </div>

            <div className="pt-1 pb-6 sm:pb-0 flex flex-wrap items-center gap-2 sm:gap-2.5">
              <Link
                to={currentSlide.ctaTo}
                className={`inline-flex items-center gap-2 rounded-[12px] px-4 sm:px-5 h-10 sm:h-11 text-[13px] sm:text-[14px] font-semibold transition-colors ${currentSlide.ctaClass}`}
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <Link
                to="/seller"
                className={`inline-flex items-center gap-1.5 rounded-[12px] px-4 h-10 sm:h-11 text-[13px] font-semibold border transition-colors ${
                  isDarkSlide
                    ? 'border-white/20 text-white hover:bg-white/10'
                    : 'border-black/15 text-[#111111] hover:bg-black/[0.04]'
                }`}
              >
                {t(locale, 'heroCtaSeller')}
              </Link>
            </div>
          </div>

          {/* Desktop / Tablet Studio 3D Visual */}
          <div
            className={`hidden sm:flex shrink-0 h-[210px] w-[210px] md:h-[244px] md:w-[244px] lg:h-[276px] lg:w-[276px] rounded-[20px] overflow-hidden items-center justify-center p-2.5 ${currentSlide.imageBg}`}
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="h-full w-full object-cover rounded-[14px] transition-transform duration-500"
            />
          </div>

          {/* Slider Arrows */}
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-4 right-5 z-10">
            <button
              type="button"
              onClick={() => setSlideIdx((p) => (p + 2) % 3)}
              aria-label="Previous slide"
              className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer transition-colors ${
                isDarkSlide
                  ? 'bg-white/[0.12] text-white hover:bg-white/[0.22]'
                  : 'bg-black/[0.06] text-[#111111] hover:bg-black/[0.12]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((p) => (p + 1) % 3)}
              aria-label="Next slide"
              className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer transition-colors ${
                isDarkSlide
                  ? 'bg-white/[0.12] text-white hover:bg-white/[0.22]'
                  : 'bg-black/[0.06] text-[#111111] hover:bg-black/[0.12]'
              }`}
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Slide Dots */}
          <div className="flex items-center gap-1.5 absolute bottom-4 left-5 sm:left-8 lg:left-10 z-10">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx
                    ? isDarkSlide
                      ? 'w-6 bg-white'
                      : 'w-6 bg-[#111111]'
                    : isDarkSlide
                      ? 'w-1.5 bg-white/35'
                      : 'w-1.5 bg-black/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Factual Bento Stack (NO fake discounts, NO fake countdown timers) */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-3.5 lg:h-[376px]">
          <Link
            to="/seller"
            className="group rounded-[20px] sm:rounded-[24px] bg-white p-4 sm:p-6 flex flex-col justify-between mk-card-hover border border-black/[0.06] hover:border-black/[0.14]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-display text-[32px] sm:text-[42px] font-extrabold leading-none tracking-[-0.04em] text-[#111111] tabular-nums">
                0%
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
            <div className="mt-4">
              <p className="font-display text-[15px] sm:text-[17px] font-bold text-[#111111] leading-snug">
                {t(locale, 'heroStatCommission')}
              </p>
              <p className="text-[12px] sm:text-[13px] text-[#6E737D] mt-1 line-clamp-2">
                {t(locale, 'valueCommissionDesc')}
              </p>
            </div>
          </Link>

          <Link
            to="/seller"
            className="group rounded-[20px] sm:rounded-[24px] bg-[#141416] p-4 sm:p-6 text-white flex flex-col justify-between mk-card-hover border border-black/[0.06]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-white/[0.12] px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
                <BadgeCheck className="w-3.5 h-3.5 text-[#22C55E]" strokeWidth={1.75} />
                +992 / +998
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.12] text-white group-hover:bg-white group-hover:text-[#111111] transition-colors">
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
            <div className="mt-4">
              <p className="font-display text-[15px] sm:text-[17px] font-bold leading-snug">
                {t(locale, 'heroStatVerified')}
              </p>
              <p className="text-[12px] sm:text-[13px] text-white/65 mt-1 line-clamp-2">
                UZS · TJS · STARTER 7d
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. CATEGORY PILLS (Horizontal swipe strip with mini 3D previews) */}
      <section className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-0.5 -mx-3 px-3 md:mx-0 md:px-0">
        {topCategories.map((cat) => {
          const vis = getCategoryVisual(cat.slug);
          return (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="snap-start shrink-0 inline-flex items-center gap-2.5 rounded-[14px] bg-white pl-1.5 pr-3.5 py-1.5 border border-black/[0.06] hover:border-black/25 transition-colors"
            >
              <span className="h-9 w-9 overflow-hidden rounded-[10px] bg-[#F0F1F4] shrink-0">
                <img
                  src={vis.image}
                  alt={pickLocalized(cat.name, locale)}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </span>
              <span className="text-[13px] font-semibold text-[#111111] whitespace-nowrap">
                {pickLocalized(cat.name, locale)}
              </span>
            </Link>
          );
        })}
      </section>

      {/* 3. INSTANT FILTER CHIPS + DENSE PRODUCT SHOWCASE */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
              {t(locale, 'featuredTitle')}
            </h2>
            {products.length > 0 && (
              <span className="text-[13px] text-[#8C919B] tabular-nums">
                {products.length} {t(locale, 'itemsCount')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0">
            {[
              { id: 'ALL' as const, label: t(locale, 'allCountries') },
              { id: 'IN_STOCK' as const, label: t(locale, 'inStock') },
              { id: 'UZ' as const, label: 'UZ · UZS' },
              { id: 'TJ' as const, label: 'TJ · TJS' },
            ].map((chip) => {
              const active = quickFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setQuickFilter(chip.id);
                    if (chip.id === 'UZ' || chip.id === 'TJ') setCountryFilter(chip.id);
                    if (chip.id === 'ALL') setCountryFilter('ALL');
                  }}
                  className={`shrink-0 h-8 sm:h-9 rounded-full px-3.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#6E737D] border border-black/[0.06] hover:text-[#111111] hover:border-black/20'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            <Link
              to="/catalog"
              className="shrink-0 h-8 sm:h-9 inline-flex items-center gap-1 rounded-full bg-white px-3.5 text-[12px] font-semibold text-[#111111] border border-black/[0.06] hover:border-black/25 transition-colors"
            >
              {t(locale, 'viewAll')}
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="mk-card border border-black/[0.05] p-2.5 sm:p-3 space-y-2.5">
                <div className="aspect-[4/5] rounded-[12px] mk-skeleton" />
                <div className="h-5 w-2/3 rounded-md mk-skeleton" />
                <div className="h-3.5 w-full rounded-md mk-skeleton" />
                <div className="h-3 w-1/2 rounded-md mk-skeleton" />
                <div className="h-[38px] w-full rounded-[10px] mk-skeleton" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mk-card rounded-[20px] p-6 sm:p-9 border border-black/[0.06] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
              <EmptyStateSvg className="w-20 h-20 shrink-0" />
              <div className="space-y-1.5">
                <h3 className="font-display text-[19px] sm:text-[22px] font-bold text-[#111111]">
                  {t(locale, 'cleanLaunchTitle')}
                </h3>
                <p className="max-w-lg text-[13px] sm:text-[14px] text-[#6E737D] leading-relaxed">
                  {t(locale, 'cleanLaunchDesc')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: '6', label: t(locale, 'navCatalog') },
                  { value: '2', label: 'UZ / TJ' },
                  { value: '5', label: 'RU/TG/UZ/EN' },
                  { value: '0%', label: 'Fee' },
                ].map((stat) => (
                  <div
                    key={stat.value + stat.label}
                    className="rounded-[12px] bg-[#F5F5F7] px-2 py-2.5 text-center"
                  >
                    <div className="font-display text-[18px] sm:text-[20px] font-extrabold text-[#111111] tabular-nums leading-none">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-[10px] font-medium text-[#6E737D] truncate">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Link
                  to="/seller"
                  className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#111111] px-4 h-11 text-[13px] sm:text-[14px] font-semibold text-white hover:bg-[#262626] transition-colors whitespace-nowrap"
                >
                  <StoreIcon className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t(locale, 'cleanLaunchCta')}</span>
                </Link>
                <Link
                  to="/catalog"
                  className="inline-flex items-center justify-center rounded-[12px] bg-[#F0F1F4] px-4 h-11 text-[13px] sm:text-[14px] font-semibold text-[#111111] hover:bg-[#E5E7EB] transition-colors whitespace-nowrap"
                >
                  {t(locale, 'cleanLaunchBrowse')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. 6 MARKETPLACE DEPARTMENTS BENTO GRID */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
            {t(locale, 'categoriesTitle')}
          </h2>
          {onOpenCatalog ? (
            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6E737D] hover:text-[#111111] cursor-pointer transition-colors"
            >
              <span>{t(locale, 'allCategories')}</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          ) : (
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6E737D] hover:text-[#111111]"
            >
              {t(locale, 'viewAll')} <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5">
          {topCategories.map((cat) => {
            const vis = getCategoryVisual(cat.slug);
            const subs = categories
              .filter((s) => s.parentId === cat.id)
              .sort((a, b) => a.sortOrder - b.sortOrder);

            return (
              <div
                key={cat.id}
                className="group mk-card mk-card-hover p-4 sm:p-5 border border-black/[0.06] hover:border-black/[0.14] flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block font-display text-[17px] sm:text-[18px] font-bold text-[#111111] group-hover:text-[#6E737D] transition-colors leading-snug"
                    >
                      {pickLocalized(cat.name, locale)}
                    </Link>
                    <p className="text-[12px] text-[#8C919B] tabular-nums">
                      {subs.length} {t(locale, 'subcategoryLabel').toLowerCase()}
                    </p>
                  </div>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="h-[68px] w-[68px] sm:h-[78px] sm:w-[78px] shrink-0 overflow-hidden rounded-[14px] bg-[#F0F1F4]"
                  >
                    <img
                      src={vis.image}
                      alt={pickLocalized(cat.name, locale)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                  </Link>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {subs.map((sub) => (
                    <Link
                      key={sub.id}
                      to={`/category/${cat.slug}?subcategory=${sub.slug}`}
                      className="inline-flex items-center min-h-[30px] rounded-[8px] bg-[#F5F5F7] px-2.5 py-1 text-[12px] font-medium text-[#6E737D] hover:bg-[#111111] hover:text-white transition-colors"
                    >
                      {pickLocalized(sub.name, locale)}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. VERIFIED STORES */}
      {stores.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
            {t(locale, 'storesTitle')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {stores.map((store) => (
              <Link
                key={store.id}
                to={`/store/${store.slug}`}
                className="mk-card mk-card-hover p-4 border border-black/[0.06] hover:border-black/[0.14] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#111111] text-white font-display font-bold text-[13px] shrink-0">
                    {store.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-[14px] text-[#111111] truncate">
                      <span className="truncate">{store.name}</span>
                      <BadgeCheck className="w-4 h-4 text-[#0F8A43] shrink-0" strokeWidth={1.75} />
                    </div>
                    <div className="flex items-center gap-1 text-[12px] text-[#8C919B] capitalize">
                      <MapPin className="w-3 h-3" strokeWidth={1.75} />
                      <span>{store.city}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E737D] pt-2 border-t border-black/[0.05]">
                  <span className="tabular-nums">
                    {store.productCount ?? 0} {t(locale, 'itemsCount')}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#111111]">
                    {t(locale, 'openStore')} <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. FACTUAL TRUST STRIP */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
        <div className="mk-card p-5 border border-black/[0.06] flex items-start gap-3.5">
          <ZeroCommissionIcon className="w-10 h-10 shrink-0" />
          <div>
            <h3 className="text-[15px] font-bold text-[#111111]">{t(locale, 'valueCommission')}</h3>
            <p className="text-[13px] text-[#6E737D] mt-1 leading-snug">
              {t(locale, 'valueCommissionDesc')}
            </p>
          </div>
        </div>
        <div className="mk-card p-5 border border-black/[0.06] flex items-start gap-3.5">
          <VerifiedShieldIcon className="w-10 h-10 shrink-0" />
          <div>
            <h3 className="text-[15px] font-bold text-[#111111]">{t(locale, 'valueVerified')}</h3>
            <p className="text-[13px] text-[#6E737D] mt-1 leading-snug">
              {t(locale, 'valueVerifiedDesc')}
            </p>
          </div>
        </div>
        <div className="mk-card p-5 border border-black/[0.06] flex items-start gap-3.5">
          <DirectChatIcon className="w-10 h-10 shrink-0" />
          <div>
            <h3 className="text-[15px] font-bold text-[#111111]">{t(locale, 'valueDirect')}</h3>
            <p className="text-[13px] text-[#6E737D] mt-1 leading-snug">
              {t(locale, 'valueDirectDesc')}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
