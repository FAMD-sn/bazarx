import { useEffect, useState } from 'react';
import { BadgeCheck, Clock, ExternalLink, Heart, MapPin, MessageSquare, Phone } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { isSafeExternalUrl } from '../lib/media';
import type { ProductItem, StoreSummary } from '../lib/types';

export function StorePage() {
  const { slug = '' } = useParams();
  const { locale, user, apiFetch, refreshUser, toast } = useApp();
  const navigate = useNavigate();

  const [store, setStore] = useState<StoreSummary | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isStaticWithoutApi()) {
      setStore(null);
      setProducts([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    fetch(apiUrl(`/api/stores/${slug}`))
      .then(async (r) => {
        if (!r.ok) throw new Error('Not found');
        const { isJson, data } = await safeParseJson<{ store?: StoreSummary; products?: ProductItem[] }>(r);
        if (!isJson || !data) throw new Error('Invalid response');
        return data;
      })
      .then((res) => {
        if (!alive) return;
        setStore(res.store || null);
        setProducts(res.products || []);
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
  }, [slug]);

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
      <section className="rounded-[20px] bg-white border border-black/[0.05] p-5 sm:p-7 flex flex-col md:flex-row md:items-start justify-between gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#F0F1F4] px-2.5 py-1 font-semibold text-[#111111]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              {store.country} · <span className="capitalize">{store.city}</span>
            </span>
            {store.verificationStatus === 'VERIFIED' && (
              <span className="inline-flex items-center gap-1 rounded-[8px] bg-emerald-50 px-2.5 py-1 font-semibold text-[#0F8A43]">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t(locale, 'verifiedStore')}
              </span>
            )}
          </div>
          <h1 className="font-display text-[26px] sm:text-[32px] font-extrabold text-[#111111]">
            {store.name}
          </h1>
          <p className="text-[14px] text-[#6E737D] leading-relaxed">
            {pickLocalized(store.description, locale)}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#6E737D]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} /> {store.address}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} /> {store.workingHours}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.75} /> {store.contacts.phone}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1 text-[12px]">
            {isSafeExternalUrl(store.contacts.telegram) && (
              <a
                href={store.contacts.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[8px] bg-[#F0F1F4] px-3 py-1.5 font-semibold text-[#111111] hover:bg-[#E5E7EB]"
              >
                Telegram <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
              </a>
            )}
            {isSafeExternalUrl(store.contacts.whatsapp) && (
              <a
                href={store.contacts.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[8px] bg-[#F0F1F4] px-3 py-1.5 font-semibold text-[#111111] hover:bg-[#E5E7EB]"
              >
                WhatsApp <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenChat}
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#111111] px-5 h-11 text-[13px] font-semibold text-white hover:bg-[#262626] cursor-pointer"
          >
            <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
            {t(locale, 'writeInChat')}
          </button>
          <button
            type="button"
            onClick={handleFavStore}
            aria-label={t(locale, 'addToFavorites')}
            className="inline-flex items-center justify-center rounded-[12px] bg-[#F0F1F4] h-11 w-11 text-[#111111] hover:bg-[#E5E7EB] cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 ${isFavStore ? 'fill-[#FF2E4C] text-[#FF2E4C]' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[20px] font-extrabold text-[#111111]">
            {t(locale, 'productsInStore')}
          </h2>
          <span className="text-[13px] text-[#8C919B] tabular-nums">
            {products.length} {t(locale, 'itemsCount')}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="mk-card flex flex-col items-center py-10 text-center border border-black/[0.05]">
            <EmptyStateSvg className="w-20 h-20 mb-3" />
            <p className="text-[13px] text-[#6E737D]">{t(locale, 'sellerProductsEmpty')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
