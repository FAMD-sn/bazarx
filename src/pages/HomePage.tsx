import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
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
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import type { ProductItem, StoreSummary } from '../lib/types';

interface HomePageProps {
  onOpenCatalog?: () => void;
}

function useCountdownToMidnight() {
  const [timeLeft, setTimeLeft] = useState('00:00:00');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const h = String(Math.floor(diff / 3_600_000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60_000) / 1000)).padStart(2, '0');
      setTimeLeft(`${h}:${m}:${s}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return timeLeft;
}

export function HomePage({ onOpenCatalog }: HomePageProps) {
  const { meta, locale, countryFilter, setCountryFilter } = useApp();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'IN_STOCK' | 'UZ' | 'TJ'>('ALL');
  const countdown = useCountdownToMidnight();

  const categories = meta?.categories || [];
  const topCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const slides = [
    {
      id: 'main',
      bgClass: 'bg-[#141416] text-white',
      badge: 'UZ · TJ · 0%',
      badgeClass: 'bg-white/15 text-white',
      title: t(locale, 'heroTitle'),
      subtitle: t(locale, 'heroSubtitle'),
      ctaLabel: t(locale, 'heroCtaCatalog'),
      ctaTo: '/catalog',
      ctaClass: 'bg-white text-[#111111] hover:bg-[#F0F1F4]',
      image: getCategoryVisual('electronics').image,
      imageBg: 'bg-white',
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
      bgClass: 'bg-[#ECEEF2] text-[#111111]',
      badge: 'UZS · TJS',
      badgeClass: 'bg-[#111111] text-white',
      title:
        pickLocalized(topCategories.find((c) => c.slug === 'home')?.name, locale) ||
        t(locale, 'categoriesTitle'),
      subtitle: t(locale, 'sellerBannerDesc'),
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
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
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

    Promise.all([
      fetch(`/api/products?${params.toString()}`).then((r) => r.json()),
      fetch(`/api/stores${effCountry ? `?country=${effCountry}` : ''}`).then((r) => r.json()),
    ])
      .then(([prodRes, storeRes]) => {
        if (!active) return;
        setProducts(Array.isArray(prodRes.items) ? prodRes.items : []);
        setStores(Array.isArray(storeRes.items) ? storeRes.items : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [countryFilter, quickFilter]);

  const currentSlide = slides[slideIdx];

  return (
    <main className="mk-container pt-3 sm:pt-4 pb-6 space-y-5 sm:space-y-6">
      {/* 1. BENTO HERO (12 cols: 8-col Slider + 4-col stacked Promo Blocks) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-3.5">
        {/* Main Editorial Slider (8 cols, height ~340px desktop) */}
        <div
          className={`relative lg:col-span-8 rounded-[20px] overflow-hidden min-h-[270px] sm:h-[340px] p-5 sm:p-9 flex flex-col sm:flex-row items-center justify-between gap-6 transition-colors duration-300 ${currentSlide.bgClass}`}
        >
          <div className="space-y-3 sm:space-y-4 max-w-lg z-10 w-full">
            <span
              className={`inline-flex items-center rounded-[8px] px-2.5 py-1 text-[12px] font-semibold tracking-[0.01em] ${currentSlide.badgeClass}`}
            >
              {currentSlide.badge}
            </span>
            <h1 className="font-display text-[26px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em]">
              {currentSlide.title}
            </h1>
            <p
              className={`text-[13px] sm:text-[15px] leading-[1.45] line-clamp-2 ${
                slideIdx === 0 ? 'text-white/75' : 'text-[#6E737D]'
              }`}
            >
              {currentSlide.subtitle}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <Link
                to={currentSlide.ctaTo}
                className={`inline-flex items-center gap-2 rounded-[12px] px-5 h-11 text-[14px] font-semibold transition-colors ${currentSlide.ctaClass}`}
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <Link
                to="/seller"
                className={`inline-flex items-center gap-1.5 rounded-[12px] px-4 h-11 text-[13px] font-semibold border transition-colors ${
                  slideIdx === 0
                    ? 'border-white/25 text-white hover:bg-white/10'
                    : 'border-black/15 text-[#111111] hover:bg-black/[0.04]'
                }`}
              >
                {t(locale, 'heroCtaSeller')}
              </Link>
            </div>
          </div>

          <div
            className={`hidden sm:flex shrink-0 h-[220px] w-[220px] md:h-[250px] md:w-[250px] rounded-[18px] overflow-hidden items-center justify-center p-2 ${currentSlide.imageBg}`}
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover rounded-[12px]"
            />
          </div>

          {/* Slider Arrows & Dots */}
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-4 right-5 z-10">
            <button
              type="button"
              onClick={() => setSlideIdx((p) => (p + 2) % 3)}
              aria-label="Previous slide"
              className={`flex h-8 w-8 items-center justify-center rounded-full cursor-pointer transition-colors ${
                slideIdx === 0
                  ? 'bg-white/15 text-white hover:bg-white/25'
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
                slideIdx === 0
                  ? 'bg-white/15 text-white hover:bg-white/25'
                  : 'bg-black/[0.06] text-[#111111] hover:bg-black/[0.12]'
              }`}
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 absolute bottom-4 left-5 sm:left-9 z-10">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx
                    ? slideIdx === 0
                      ? 'w-6 bg-white'
                      : 'w-6 bg-[#111111]'
                    : slideIdx === 0
                      ? 'w-1.5 bg-white/35'
                      : 'w-1.5 bg-black/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Promo Stack (4 cols, 2 Bento cards totaling 340px) */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-3.5 lg:h-[340px]">
          <Link
            to="/seller"
            className="rounded-[20px] bg-white p-4 sm:p-5 flex flex-col justify-between mk-card-hover border border-black/[0.05] overflow-hidden"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center rounded-[6px] bg-[#FF2E4C] px-2 py-0.5 text-[11px] font-semibold text-white tracking-[0.01em]">
                STARTER · 7d
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] font-mono font-semibold text-[#111111] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#FF2E4C]" strokeWidth={1.75} />
                {countdown}
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-[17px] sm:text-[19px] font-extrabold text-[#111111] leading-tight">
                  0% {t(locale, 'heroStatCommission')}
                </p>
                <p className="text-[12px] text-[#6E737D] mt-1 line-clamp-1">
                  {t(locale, 'sellerBannerCta')}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] text-[#111111]">
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
          </Link>

          <Link
            to="/seller"
            className="rounded-[20px] bg-[#111111] p-4 sm:p-5 text-white flex flex-col justify-between mk-card-hover overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                <BadgeCheck className="w-3.5 h-3.5 text-[#22C55E]" strokeWidth={1.75} />
                +992 / +998
              </span>
              <span className="text-[12px] font-mono text-white/60 tabular-nums">UZS · TJS</span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-[17px] sm:text-[19px] font-extrabold leading-tight">
                  {t(locale, 'heroStatVerified')}
                </p>
                <p className="text-[12px] text-white/65 mt-1 line-clamp-1">
                  Telegram OTP · Alif Visa
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. CATEGORY PILLS (Horizontal strip with mini 3D previews) */}
      <section className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {topCategories.map((cat) => {
          const vis = getCategoryVisual(cat.slug);
          return (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group shrink-0 inline-flex items-center gap-2.5 rounded-[14px] bg-white pl-1.5 pr-3.5 py-1.5 border border-black/[0.05] hover:border-black/20 transition-colors"
            >
              <span className="h-9 w-9 overflow-hidden rounded-[10px] bg-[#F0F1F4] shrink-0">
                <img
                  src={vis.image}
                  alt={pickLocalized(cat.name, locale)}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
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
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111]">
              {t(locale, 'featuredTitle')}
            </h2>
            <span className="hidden sm:inline text-[13px] text-[#8C919B] tabular-nums">
              {products.length} {t(locale, 'itemsCount')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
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
                  className={`shrink-0 h-8 rounded-full px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#6E737D] border border-black/[0.06] hover:text-[#111111]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            <Link
              to="/catalog"
              className="shrink-0 h-8 inline-flex items-center gap-1 rounded-full bg-white px-3 text-[12px] font-semibold text-[#111111] border border-black/[0.06] hover:border-black/25"
            >
              {t(locale, 'viewAll')}
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="mk-card p-2.5 sm:p-3 space-y-2.5">
                <div className="aspect-[4/5] rounded-[14px] mk-skeleton" />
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
          <div className="mk-card p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 border border-black/[0.05]">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
              <EmptyStateSvg className="w-20 h-20 shrink-0" />
              <div className="space-y-1.5">
                <h3 className="font-display text-[20px] font-bold text-[#111111]">
                  {t(locale, 'cleanLaunchTitle')}
                </h3>
                <p className="max-w-lg text-[14px] text-[#6E737D] leading-relaxed">
                  {t(locale, 'cleanLaunchDesc')}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full sm:w-auto">
              <Link
                to="/seller"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#111111] px-5 h-11 text-[14px] font-semibold text-white hover:bg-[#262626] transition-colors whitespace-nowrap"
              >
                <StoreIcon className="w-4 h-4" strokeWidth={1.75} />
                <span>{t(locale, 'cleanLaunchCta')}</span>
              </Link>
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center rounded-[12px] bg-[#F0F1F4] px-5 h-11 text-[14px] font-semibold text-[#111111] hover:bg-[#E5E7EB] transition-colors whitespace-nowrap"
              >
                {t(locale, 'cleanLaunchBrowse')}
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 4. 6 MARKETPLACE DEPARTMENTS BENTO GRID */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111]">
            {t(locale, 'categoriesTitle')}
          </h2>
          {onOpenCatalog ? (
            <button
              type="button"
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6E737D] hover:text-[#111111] cursor-pointer"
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
                className="mk-card mk-card-hover p-4 border border-black/[0.05] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <Link
                    to={`/category/${cat.slug}`}
                    className="font-display text-[17px] font-bold text-[#111111] hover:text-[#6E737D] transition-colors leading-snug"
                  >
                    {pickLocalized(cat.name, locale)}
                  </Link>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-[12px] bg-[#F0F1F4]"
                  >
                    <img
                      src={vis.image}
                      alt={pickLocalized(cat.name, locale)}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {subs.map((sub) => (
                    <Link
                      key={sub.id}
                      to={`/category/${cat.slug}?subcategory=${sub.slug}`}
                      className="rounded-[8px] bg-[#F5F5F7] px-2.5 py-1 text-[12px] font-medium text-[#6E737D] hover:bg-[#111111] hover:text-white transition-colors"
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
        <section className="space-y-3">
          <h2 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111]">
            {t(locale, 'storesTitle')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {stores.map((store) => (
              <Link
                key={store.id}
                to={`/store/${store.slug}`}
                className="mk-card mk-card-hover p-4 border border-black/[0.05] flex flex-col justify-between gap-3"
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

      {/* 6. FACTUAL TRUST STRIP (3 Clean Flat Cards) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
        <div className="mk-card p-5 border border-black/[0.05] flex items-start gap-3.5">
          <ZeroCommissionIcon className="w-10 h-10 shrink-0" />
          <div>
            <h3 className="text-[15px] font-bold text-[#111111]">{t(locale, 'valueCommission')}</h3>
            <p className="text-[13px] text-[#6E737D] mt-1 leading-snug">
              {t(locale, 'valueCommissionDesc')}
            </p>
          </div>
        </div>
        <div className="mk-card p-5 border border-black/[0.05] flex items-start gap-3.5">
          <VerifiedShieldIcon className="w-10 h-10 shrink-0" />
          <div>
            <h3 className="text-[15px] font-bold text-[#111111]">{t(locale, 'valueVerified')}</h3>
            <p className="text-[13px] text-[#6E737D] mt-1 leading-snug">
              {t(locale, 'valueVerifiedDesc')}
            </p>
          </div>
        </div>
        <div className="mk-card p-5 border border-black/[0.05] flex items-start gap-3.5">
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
