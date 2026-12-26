import { useEffect, useState } from 'react';
import { BadgeCheck, Clock, Heart, MapPin, Truck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { formatDeliverySummary, getCityLabel } from '../components/CityPicker';
import { ContactChannels } from '../components/ContactChannels';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { ordT } from '../lib/orderI18n';
import type { ProductItem, StoreSummary } from '../lib/types';

export function StorePage() {
  const { slug = '' } = useParams();
  const { locale, meta, user, apiFetch, refreshUser, toast } = useApp();
  const navigate = useNavigate();

  const [store, setStore] = useState<StoreSummary | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 20;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setPage(1);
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

  if (loading) {
    return (
      <main className="mk-container py-8 text-[14px] text-[#6E737D] dark:text-[#98989D]">
        {t(locale, 'loading')}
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

  return (
    <main className="mk-container py-4 sm:py-6 space-y-6">
      <section className="rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E737D] dark:text-[#98989D]">
              <span className="inline-flex items-center gap-1 font-medium text-[#111114] dark:text-white">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                {store.country} · {getCityLabel(meta?.regions || [], store.city, locale)}
              </span>
              {store.verificationStatus === 'VERIFIED' && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F8A43] dark:text-[#34D399]">
                    <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {t(locale, 'verifiedStore')}
                  </span>
                </>
              )}
              <span>·</span>
              <span className="tabular-nums">
                {products.length} {t(locale, 'itemsCount')}
              </span>
            </div>
            <h1 className="font-display text-[26px] sm:text-[32px] font-extrabold text-[#111114] dark:text-white leading-tight">
              {store.name}
            </h1>
            <p className="text-[14px] text-[#6E737D] dark:text-[#AEAEB2] leading-relaxed">
              {pickLocalized(store.description, locale)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#6E737D] dark:text-[#98989D] pt-0.5">
              {store.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} /> {store.address}
                </span>
              )}
              {store.workingHours && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.75} /> {store.workingHours}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[#111114] dark:text-white">
                <Truck className="h-3.5 w-3.5 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={1.75} />
                <span className="text-[#6E737D] dark:text-[#98989D]">{ordT(locale, 'deliveryShownLabel')}:</span>
                <span className="font-medium">
                  {formatDeliverySummary(meta?.regions || [], store.deliveryCities, locale)}
                </span>
              </span>
            </div>
            {store.deliveryNote && (
              <p className="text-[12px] text-[#6E737D] dark:text-[#98989D]">{store.deliveryNote}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleFavStore}
            aria-label={t(locale, 'addToFavorites')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] px-4 h-11 text-[13px] font-semibold cursor-pointer shrink-0 transition-colors border ${
              isFavStore
                ? 'border-[#FF3B30]/35 bg-[#FF3B30]/[0.08] text-[#FF3B30]'
                : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-white/[0.08] text-[#111114] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-white/[0.14]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavStore ? 'fill-[#FF3B30] text-[#FF3B30]' : ''}`}
              strokeWidth={1.75}
            />
            <span>{isFavStore ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}</span>
          </button>
        </div>

        <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-2">
          <ContactChannels
            contacts={store.contacts}
            onOpenChat={handleOpenChat}
            compact
            showHeading
            showNote
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[20px] font-extrabold text-[#111114] dark:text-white">
            {t(locale, 'productsInStore')}
          </h2>
          <span className="text-[13px] text-[#8E8E93] tabular-nums">
            {totalProducts} {t(locale, 'itemsCount')}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="mk-card flex flex-col items-center py-10 text-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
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
    </main>
  );
}
