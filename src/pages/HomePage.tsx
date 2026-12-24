import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  MapPin,
  Store as StoreIcon,
} from 'lucide-react';
import { getCategoryVisual } from '../components/CategoryVisuals';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { ProductItem, StoreSummary } from '../lib/types';
import { uxT } from '../lib/uxI18n';

interface HomePageProps {
  onOpenCatalog?: () => void;
}

export function HomePage({ onOpenCatalog }: HomePageProps) {
  const { meta, locale, countryFilter, setCountryFilter, recentlyViewedIds } = useApp();
  const ux = getUxCopy(locale);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'IN_STOCK' | 'UZ' | 'TJ'>('ALL');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = meta?.categories || [];
  const topCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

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

  const faqs = [
    { q: uxT(locale, 'faq1Q'), a: uxT(locale, 'faq1A') },
    { q: uxT(locale, 'faq2Q'), a: uxT(locale, 'faq2A') },
    { q: uxT(locale, 'faq3Q'), a: uxT(locale, 'faq3A') },
    { q: uxT(locale, 'faq4Q'), a: uxT(locale, 'faq4A') },
  ];

  const buyerSteps = [
    { num: '01', title: uxT(locale, 'howBuyer1Title'), desc: uxT(locale, 'howBuyer1Desc') },
    { num: '02', title: uxT(locale, 'howBuyer2Title'), desc: uxT(locale, 'howBuyer2Desc') },
    { num: '03', title: uxT(locale, 'howBuyer3Title'), desc: uxT(locale, 'howBuyer3Desc') },
  ];

  const sellerSteps = [
    { num: '01', title: uxT(locale, 'howSeller1Title'), desc: uxT(locale, 'howSeller1Desc') },
    { num: '02', title: uxT(locale, 'howSeller2Title'), desc: uxT(locale, 'howSeller2Desc') },
    { num: '03', title: uxT(locale, 'howSeller3Title'), desc: uxT(locale, 'howSeller3Desc') },
  ];

  const recentProducts = recentlyViewedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is ProductItem => Boolean(p))
    .slice(0, 6);

  return (
    <main className="mk-container pt-3 sm:pt-4 pb-8 space-y-6 sm:space-y-8">
      {/* 1. COMPACT FIRST-IMPRESSION HERO: Buyer / Seller Navigator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        <div className="lg:col-span-8 rounded-[20px] bg-[#141416] text-white p-5 sm:p-7 flex flex-col justify-between gap-4 border border-black/[0.06] overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-[500px] min-w-0">
              <p className="text-[12px] font-medium text-white/65 tracking-[0.01em]">
                {uxT(locale, 'heroEyebrow')}
              </p>
              <h1 className="font-display text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em]">
                {uxT(locale, 'heroHeadline')}
              </h1>
              <p className="text-[13px] sm:text-[14px] leading-[1.45] text-white/75 max-w-lg">
                {uxT(locale, 'heroSubline')}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-white text-[#111111] px-4 h-10 text-[13px] font-semibold hover:bg-[#ECEEF2] transition-colors"
                >
                  <span>{uxT(locale, 'heroBrowseBtn')}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                <Link
                  to="/for-sellers"
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/25 text-white px-4 h-10 text-[13px] font-semibold hover:bg-white/10 transition-colors"
                >
                  {ux.becomeSeller}
                </Link>
              </div>
            </div>

            <div className="hidden sm:flex shrink-0 h-[196px] w-[196px] lg:h-[224px] lg:w-[224px] rounded-[20px] bg-white/[0.96] p-2.5 overflow-hidden">
              <img
                src={getCategoryVisual('electronics').image}
                alt="BAZARX"
                className="h-full w-full object-cover rounded-[13px]"
              />
            </div>
          </div>

          <p className="text-[12px] text-white/55 border-t border-white/[0.08] pt-3.5 tabular-nums">
            {uxT(locale, 'heroMetaLine')}
          </p>
        </div>

        {/* Role Navigator: instantly separates Buyer vs Seller journeys */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-3.5">
          <Link
            to="/catalog"
            className="group rounded-[20px] sm:rounded-[24px] bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 border border-black/[0.06] hover:border-black/[0.16] transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[12px] font-semibold text-[#0F8A43] uppercase tracking-[0.04em]">
                {uxT(locale, 'roleBuyerLabel')}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-[17px] sm:text-[18px] font-bold text-[#111111] leading-snug">
                {uxT(locale, 'roleBuyerTitle')}
              </h2>
              <p className="text-[13px] text-[#6E737D] leading-snug">
                {uxT(locale, 'roleBuyerDesc')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#111111]">
              {uxT(locale, 'roleBuyerCta')}
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </Link>

          <Link
            to="/for-sellers"
            className="group rounded-[20px] bg-white dark:bg-[#16161B] p-4 sm:p-5 flex flex-col justify-between gap-3 border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.16] transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[12px] font-semibold text-[#6E737D] uppercase tracking-[0.04em]">
                {uxT(locale, 'roleSellerLabel')}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-[17px] sm:text-[18px] font-bold text-[#111111] leading-snug">
                {uxT(locale, 'roleSellerTitle')}
              </h2>
              <p className="text-[13px] text-[#6E737D] leading-snug">
                {uxT(locale, 'roleSellerDesc')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#111111]">
              {uxT(locale, 'roleSellerCta')}
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </Link>
        </div>
      </section>

      {/* 2. 6 DEPARTMENTS BENTO GRID */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
            {uxT(locale, 'allDeptsTitle')}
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
                className="group mk-card p-4 sm:p-5 border border-black/[0.06] hover:border-black/[0.15] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/category/${cat.slug}`}
                      className="block font-display text-[17px] font-bold text-[#111111] group-hover:text-[#6E737D] transition-colors leading-snug"
                    >
                      {pickLocalized(cat.name, locale)}
                    </Link>
                    <p className="text-[12px] text-[#8C919B] tabular-nums">
                      {subs.length} {uxT(locale, 'subcatsCount')}
                    </p>
                  </div>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="h-[64px] w-[64px] sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-[14px] bg-[#F0F1F4]"
                  >
                    <img
                      src={vis.image}
                      alt={pickLocalized(cat.name, locale)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#6E737D] pt-1 border-t border-black/[0.05]">
                  {subs.map((sub, idx) => (
                    <span key={sub.id} className="inline-flex items-center gap-2.5">
                      <Link
                        to={`/category/${cat.slug}?subcategory=${sub.slug}`}
                        className="hover:text-[#111111] transition-colors"
                      >
                        {pickLocalized(sub.name, locale)}
                      </Link>
                      {idx < subs.length - 1 && <span className="text-black/15">·</span>}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. LIVE PRODUCT CATALOG */}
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
                  className={`shrink-0 h-8 sm:h-9 rounded-[10px] px-3.5 text-[12px] font-semibold transition-colors cursor-pointer ${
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
              className="shrink-0 h-8 sm:h-9 inline-flex items-center gap-1 rounded-[10px] bg-white px-3.5 text-[12px] font-semibold text-[#111111] border border-black/[0.06] hover:border-black/25 transition-colors"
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
          <div className="mk-card rounded-[20px] p-6 sm:p-8 border border-black/[0.06] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
              <EmptyStateSvg className="w-16 h-16 shrink-0" />
              <div className="space-y-1">
                <h3 className="font-display text-[18px] sm:text-[20px] font-bold text-[#111111]">
                  {t(locale, 'cleanLaunchTitle')}
                </h3>
                <p className="max-w-lg text-[13px] sm:text-[14px] text-[#6E737D] leading-relaxed">
                  {t(locale, 'cleanLaunchDesc')}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <Link
                to="/seller"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#111111] px-5 h-11 text-[13px] font-semibold text-white hover:bg-[#262626] transition-colors whitespace-nowrap"
              >
                <StoreIcon className="w-4 h-4" strokeWidth={1.75} />
                <span>{t(locale, 'cleanLaunchCta')}</span>
              </Link>
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center rounded-[12px] bg-[#F0F1F4] px-5 h-11 text-[13px] font-semibold text-[#111111] hover:bg-[#E5E7EB] transition-colors whitespace-nowrap"
              >
                {t(locale, 'cleanLaunchBrowse')}
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 4. VERIFIED STORES */}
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
                className="mk-card p-4 border border-black/[0.06] hover:border-black/[0.15] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#111111] text-white font-display font-bold text-[13px] shrink-0">
                    {String(store.name || '').slice(0, 2).toUpperCase()}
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

      {/* 5. HOW IT WORKS: BUYER VS SELLER */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
            {uxT(locale, 'howTitle')}
          </h2>
          <p className="text-[14px] text-[#6E737D] max-w-2xl">{uxT(locale, 'howSub')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          <div className="mk-card p-5 sm:p-6 border border-black/[0.06] space-y-4">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#0F8A43]">
              {uxT(locale, 'howBuyerTab')}
            </h3>
            <div className="space-y-4 divide-y divide-black/[0.05]">
              {buyerSteps.map((s) => (
                <div key={s.num} className="pt-4 first:pt-0 flex items-start gap-3.5">
                  <span className="font-mono text-[13px] font-bold text-[#8C919B] tabular-nums shrink-0 pt-0.5">
                    {s.num}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[15px] font-bold text-[#111111]">{s.title}</p>
                    <p className="text-[13px] text-[#6E737D] leading-snug">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mk-card p-5 sm:p-6 border border-black/[0.06] space-y-4">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.04em] text-[#111111]">
              {uxT(locale, 'howSellerTab')}
            </h3>
            <div className="space-y-4 divide-y divide-black/[0.05]">
              {sellerSteps.map((s) => (
                <div key={s.num} className="pt-4 first:pt-0 flex items-start gap-3.5">
                  <span className="font-mono text-[13px] font-bold text-[#8C919B] tabular-nums shrink-0 pt-0.5">
                    {s.num}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[15px] font-bold text-[#111111]">{s.title}</p>
                    <p className="text-[13px] text-[#6E737D] leading-snug">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPACT FAQ */}
      <section className="space-y-3.5">
        <h2 className="font-display text-[20px] sm:text-[24px] font-extrabold text-[#111111]">
          {uxT(locale, 'faqTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {faqs.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={idx} className="mk-card border border-black/[0.06] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-[14px] font-bold text-[#111111] leading-snug">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E737D] shrink-0 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
                {expanded && (
                  <p className="px-5 pb-4 text-[13px] text-[#6E737D] leading-relaxed border-t border-black/[0.04] pt-3">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
      {/* 7. RECENTLY VIEWED PRODUCTS (Uzum-inspired strip) */}
      {recentProducts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white">
              {ux.recentlyViewedTitle}
            </h2>
            <Link
              to="/favorites?tab=recent"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white"
            >
              <span>{t(locale, 'viewAll')}</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
