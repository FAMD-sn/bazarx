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

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    if (isStaticWithoutApi()) {
      setStore(null);
      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    fetch(apiUrl(`/api/stores/${slug}?page=${page}&limit=${PAGE_SIZE}`))
      .then(async (r) => {
        if (!r.ok) throw new Error('Not found');
        const { isJson, data } = await safeParseJson<{
          store?: StoreSummary;
          products?: ProductItem[];
          totalProducts?: number;
          totalPages?: number;
        }>(r);
        if (!isJson || !data) throw new Error('Invalid response');
        return data;
      })
      .then((res) => {
        if (!alive) return;
        setStore(res.store || null);
        const list = res.products || [];
        setProducts(list);
        setTotalProducts(
          typeof res.totalProducts === 'number' ? res.totalProducts : list.length
        );
        setTotalPages(typeof res.totalPages === 'number' ? Math.max(1, res.totalPages) : 1);
      })
      .catch(() => {
        if (alive) setStore(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, page]);

  if (loading) {
    return (
      <main className="mk-container py-8 text-[14px] text-[#6E737D]">
        {t(locale, 'loading')}
      </main>
    );
  }

  if (!store) {
    return (
      <main className="mk-container py-16 text-center max-w-xl">
        <div className="mk-card p-10 flex flex-col items-center border border-black/[0.05]">
          <EmptyStateSvg className="w-20 h-20 mb-3" />
          <p className="font-display text-[18px] font-bold text-[#111111]">{t(locale, 'storeNotFound')}</p>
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
      <section className="rounded-[20px] bg-white border border-black/[0.06] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#6E737D]">
              <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                {store.country} · {getCityLabel(meta?.regions || [], store.city, locale)}
              </span>
              {store.verificationStatus === 'VERIFIED' && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F8A43]">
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
            <h1 className="font-display text-[26px] sm:text-[32px] font-extrabold text-[#111111] leading-tight">
              {store.name}
            </h1>
            <p className="text-[14px] text-[#6E737D] leading-relaxed">
              {pickLocalized(store.description, locale)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#6E737D] pt-0.5">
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
              <span className="inline-flex items-center gap-1 text-[#111111]">
                <Truck className="h-3.5 w-3.5 text-[#0F8A43]" strokeWidth={1.75} />
                <span className="text-[#6E737D]">{ordT(locale, 'deliveryShownLabel')}:</span>
                <span className="font-medium">
                  {formatDeliverySummary(meta?.regions || [], store.deliveryCities, locale)}
                </span>
              </span>
            </div>
            {store.deliveryNote && (
              <p className="text-[12px] text-[#6E737D]">{store.deliveryNote}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleFavStore}
            aria-label={t(locale, 'addToFavorites')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] px-4 h-11 text-[13px] font-semibold cursor-pointer shrink-0 transition-colors border ${
              isFavStore
                ? 'border-[#FF2E4C]/35 bg-[#FF2E4C]/5 text-[#FF2E4C]'
                : 'border-black/[0.08] bg-[#F5F5F7] text-[#111111] hover:bg-[#ECEEF2]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavStore ? 'fill-[#FF2E4C] text-[#FF2E4C]' : ''}`}
              strokeWidth={1.75}
            />
            <span>{isFavStore ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}</span>
          </button>
        </div>

        <div className="border-t border-black/[0.06] pt-4 space-y-2">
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
          <h2 className="font-display text-[20px] font-extrabold text-[#111111]">
            {t(locale, 'productsInStore')}
          </h2>
          <span className="text-[13px] text-[#8C919B] tabular-nums">
            {totalProducts} {t(locale, 'itemsCount')}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="mk-card flex flex-col items-center py-10 text-center border border-black/[0.05]">
            <EmptyStateSvg className="w-20 h-20 mb-3" />
            <p className="text-[13px] text-[#6E737D]">{t(locale, 'sellerProductsEmpty')}</p>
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
