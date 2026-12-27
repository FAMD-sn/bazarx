import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, Clock, Heart, MapPin, MessageSquare, Star, Truck } from '../components/BazarIcons';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { formatDeliverySummary, getCityLabel } from '../components/CityPicker';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { SellerContactModal } from '../components/SellerContactModal';
import { StoreReviews } from '../components/StoreReviews';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { ordT } from '../lib/orderI18n';
import { getReviewsCopy } from '../lib/reviewsI18n';
import type { ProductItem, StoreSummary } from '../lib/types';

function getStoreInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'BX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function StorePage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { locale, meta, user, apiFetch, refreshUser, toast } = useApp();
  const navigate = useNavigate();
  const revCopy = getReviewsCopy(locale);

  const [store, setStore] = useState<StoreSummary | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 20;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [contactOpen, setContactOpen] = useState(false);
  const [liveStats, setLiveStats] = useState<{ avgRating: number; reviewCount: number } | null>(null);

  const activeTab: 'products' | 'reviews' =
    searchParams.get('tab') === 'reviews' ? 'reviews' : 'products';

  const setActiveTab = (next: 'products' | 'reviews') => {
    const sp = new URLSearchParams(searchParams);
    if (next === 'reviews') {
      sp.set('tab', 'reviews');
    } else {
      sp.delete('tab');
    }
    setSearchParams(sp, { replace: true });
  };

  useEffect(() => {
    setPage(1);
    setLiveStats(null);
  }, [slug]);

  useEffect(() => {
    if (isStaticWithoutApi()) {
      setStore(null);
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
      setLoadError(true);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setLoadError(false);
    fetch(apiUrl(`/api/stores/${slug}?page=${page}&limit=${PAGE_SIZE}`))
      .then(async (r) => {
        if (r.status === 404) return { notFound: true as const };
        if (!r.ok) throw new Error('Network error');
        const { isJson, data } = await safeParseJson<{
          store?: StoreSummary;
          products?: ProductItem[];
          totalProducts?: number;
          totalPages?: number;
        }>(r);
        if (!isJson || !data) throw new Error('Invalid response');
        return { notFound: false as const, data };
      })
      .then((res) => {
        if (!alive) return;
        if (res.notFound) {
          setStore(null);
          setProducts([]);
          setTotalProducts(0);
          setTotalPages(1);
          return;
        }
        setStore(res.data.store || null);
        const list = res.data.products || [];
        setProducts(list);
        setTotalProducts(
          typeof res.data.totalProducts === 'number' ? res.data.totalProducts : list.length
        );
        setTotalPages(typeof res.data.totalPages === 'number' ? Math.max(1, res.data.totalPages) : 1);
      })
      .catch(() => {
        if (alive) {
          setStore(null);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, page, retryTick]);

  const handleStatsChange = useCallback(
    (stats: { avgRating: number; reviewCount: number }) => {
      setLiveStats((prev) =>
        prev && prev.avgRating === stats.avgRating && prev.reviewCount === stats.reviewCount
          ? prev
          : stats
      );
    },
    []
  );

  useEffect(() => {
    if (!store) return;
    const origin =
      typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost'
        ? window.location.origin
        : 'https://bazarx.dorosfamd.com';
    const canonicalUrl = `${origin}/store/${store.slug}`;
    const fullTitle = `${store.name} — магазин на BAZARX${store.city ? ` (${store.city})` : ''}`;
    const localizedDesc = store.description ? pickLocalized(store.description, locale) : '';
    const metaDesc = (
      localizedDesc ||
      `Проверенный магазин ${store.name} на маркетплейсе BAZARX${store.city ? ` (${store.city})` : ''}.`
    ).slice(0, 158);
    const ogImage = `${origin}/pwa-512x512.png`;

    document.title = fullTitle;
    const setMeta = (selector: string, attr: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', metaDesc);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', metaDesc);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image"]', 'content', ogImage);
    setMeta('link[rel="canonical"]', 'href', canonicalUrl);

    const ratingVal = liveStats?.avgRating ?? store.avgRating ?? 0;
    const reviewCnt = liveStats?.reviewCount ?? store.reviewCount ?? 0;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: store.name,
      description: metaDesc,
      url: canonicalUrl,
      image: ogImage,
      ...(reviewCnt > 0 && ratingVal > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: Number(ratingVal).toFixed(1),
              reviewCount: reviewCnt,
            },
          }
        : {}),
    };

    let script = document.getElementById('bazarx-dynamic-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'bazarx-dynamic-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);

    return () => {
      const existing = document.getElementById('bazarx-dynamic-jsonld');
      if (existing) existing.remove();
    };
  }, [store, liveStats, locale]);

  if (loading) {
    return (
      <main className="mk-container py-6 sm:py-8 space-y-5">
        <div className="h-44 rounded-[24px] mk-skeleton" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <div className="h-56 rounded-[18px] mk-skeleton" />
          <div className="h-56 rounded-[18px] mk-skeleton" />
          <div className="h-56 rounded-[18px] mk-skeleton hidden sm:block" />
          <div className="h-56 rounded-[18px] mk-skeleton hidden md:block" />
        </div>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="mk-container py-16 text-center max-w-xl">
        <div className="mk-card p-10 flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
          <EmptyStateSvg className="w-20 h-20 mb-3" />
          <p className="font-display text-[18px] font-bold text-[#111114] dark:text-white">
            {loadError
              ? locale === 'en'
                ? 'Could not load store'
                : locale === 'tg'
                  ? 'Мағоза бор нашуд'
                  : 'Не удалось загрузить магазин'
              : t(locale, 'storeNotFound')}
          </p>
          {loadError && (
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="mt-5 inline-flex items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[13px] font-semibold text-white cursor-pointer"
            >
              {locale === 'en' ? 'Retry' : locale === 'tg' ? 'Аз нав' : 'Повторить'}
            </button>
          )}
        </div>
      </main>
    );
  }

  const isFavStore = user?.favoriteStoreIds.includes(store.id) ?? false;
  const displayRating = liveStats?.avgRating ?? store.avgRating ?? 0;
  const displayReviewCount = liveStats?.reviewCount ?? store.reviewCount ?? 0;

  const contactBtnLabel =
    locale === 'en'
      ? 'Contact'
      : locale === 'tg'
        ? 'Тамос'
        : locale === 'uz-Latn'
          ? 'Bog‘lanish'
          : locale === 'uz-Cyrl'
            ? 'Боғланиш'
            : 'Связаться';

  const productsTabLabel =
    locale === 'en'
      ? 'Products'
      : locale === 'tg'
        ? 'Молҳо'
        : locale === 'uz-Latn'
          ? 'Mahsulotlar'
          : locale === 'uz-Cyrl'
            ? 'Маҳсулотлар'
            : 'Товары';

  const reviewsTabLabel =
    locale === 'en'
      ? 'Reviews'
      : locale === 'tg'
        ? 'Тақризҳо'
        : locale === 'uz-Latn'
          ? 'Sharhlar'
          : locale === 'uz-Cyrl'
            ? 'Шарҳлар'
            : 'Отзывы';

  const handleOpenChat = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await apiFetch<{ conversation: { id: string } }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ storeId: store.id }),
      });
      navigate(`/chat?conversation=${res.conversation.id}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to start chat', 'error');
    }
  };

  const handleFavStore = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    await apiFetch(`/api/favorites/stores/${store.id}`, { method: 'POST' });
    await refreshUser();
  };

  const descriptionText = pickLocalized(store.description, locale);
  const deliverySummary = formatDeliverySummary(meta?.regions || [], store.deliveryCities, locale);
  const hasInfoRow = Boolean(store.address || store.workingHours || deliverySummary || store.deliveryNote);

  return (
    <main className="mk-container py-4 sm:py-6 space-y-5">
      {/* Unified, uncluttered Store Header Block */}
      <section className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0 flex-1">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-[18px] bg-[#007AFF]/[0.1] dark:bg-[#0A84FF]/[0.18] text-[#007AFF] dark:text-[#0A84FF] font-display text-[20px] sm:text-[22px] font-extrabold select-none"
            >
              {getStoreInitials(store.name)}
            </div>

            <div className="min-w-0 space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-[22px] sm:text-[28px] font-extrabold text-[#111114] dark:text-white leading-tight break-words">
                  {store.name}
                </h1>
                {store.verificationStatus === 'VERIFIED' && (
                  <BadgeCheck
                    aria-label={t(locale, 'verifiedStore')}
                    className="h-5 w-5 shrink-0 text-[#0F8A43] dark:text-[#34D399]"
                    strokeWidth={2}
                  />
                )}
              </div>

              {/* Quiet unboxed metadata line */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#6E737D] dark:text-[#98989D]">
                <span className="inline-flex items-center gap-1 text-[#111114] dark:text-[#E5E5EA] font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#8E8E93]" strokeWidth={1.85} />
                  {store.country} · {getCityLabel(meta?.regions || [], store.city, locale)}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="inline-flex items-center gap-1 text-[#111114] dark:text-white font-semibold hover:text-[#007AFF] dark:hover:text-[#0A84FF] transition-colors cursor-pointer tabular-nums"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      displayReviewCount > 0 ? 'fill-amber-400 text-amber-400' : 'text-[#8E8E93]'
                    }`}
                  />
                  <span>
                    {displayReviewCount > 0
                      ? `${displayRating.toFixed(1)} (${revCopy.countWord(displayReviewCount)})`
                      : reviewsTabLabel}
                  </span>
                </button>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {totalProducts} {t(locale, 'itemsCount')}
                </span>
              </div>

              {descriptionText && (
                <p className="text-[14px] text-[#4B5563] dark:text-[#C7C7CC] leading-relaxed max-w-2xl pt-1">
                  {descriptionText}
                </p>
              )}
            </div>
          </div>

          {/* Single primary Contact CTA + quiet Favorite icon button */}
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] px-5 h-11 text-[14px] font-semibold text-white transition-colors active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{contactBtnLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleFavStore}
              aria-label={isFavStore ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
              title={isFavStore ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border transition-colors active:scale-[0.96] cursor-pointer ${
                isFavStore
                  ? 'border-[#FF3B30]/35 bg-[#FF3B30]/[0.1] text-[#FF3B30]'
                  : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#111114] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C]'
              }`}
            >
              <Heart
                className={`h-[18px] w-[18px] ${isFavStore ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`}
                strokeWidth={1.85}
              />
            </button>
          </div>
        </div>

        {/* Hairline-separated practical details row */}
        {hasInfoRow && (
          <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#6E737D] dark:text-[#98989D]">
            {store.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                <span>{store.address}</span>
              </span>
            )}
            {store.workingHours && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                <span>{store.workingHours}</span>
              </span>
            )}
            {deliverySummary && (
              <span className="inline-flex items-center gap-1.5 text-[#111114] dark:text-[#E5E5EA]">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={1.85} />
                <span className="text-[#6E737D] dark:text-[#98989D]">{ordT(locale, 'deliveryShownLabel')}:</span>
                <span className="font-medium">{deliverySummary}</span>
              </span>
            )}
            {store.deliveryNote && (
              <span className="w-full text-[12.5px] text-[#8E8E93]">{store.deliveryNote}</span>
            )}
          </div>
        )}
      </section>

      {/* Clean segmented tab switcher: Products | Reviews */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          className="inline-flex items-center p-1 rounded-[12px] bg-black/[0.05] dark:bg-[#1C1C1E] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap tabular-nums ${
              activeTab === 'products'
                ? 'bg-white dark:bg-[#2C2C2E] text-[#111114] dark:text-white shadow-sm'
                : 'text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white'
            }`}
          >
            {productsTabLabel} · {totalProducts}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 text-[13px] font-semibold rounded-[9px] transition-all cursor-pointer whitespace-nowrap tabular-nums ${
              activeTab === 'reviews'
                ? 'bg-white dark:bg-[#2C2C2E] text-[#111114] dark:text-white shadow-sm'
                : 'text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white'
            }`}
          >
            {reviewsTabLabel} · {displayReviewCount}
          </button>
        </div>
      </div>

      {activeTab === 'products' ? (
        <section className="space-y-4">
          {products.length === 0 ? (
            <div className="rounded-[24px] flex flex-col items-center py-12 text-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
              <EmptyStateSvg className="w-20 h-20 mb-3" />
              <p className="text-[13px] text-[#6E737D] dark:text-[#98989D]">{t(locale, 'sellerProductsEmpty')}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={totalProducts}
                pageSize={PAGE_SIZE}
                locale={locale}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      ) : (
        <StoreReviews
          storeSlug={store.slug}
          storeName={store.name}
          onStatsChange={handleStatsChange}
        />
      )}

      {/* Single Contact Modal with all seller channels */}
      <SellerContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        store={store}
        onOpenChat={handleOpenChat}
      />
    </main>
  );
}
