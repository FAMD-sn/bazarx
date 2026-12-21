import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  ChevronRight,
  ExternalLink,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Share2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl } from '../lib/api';
import { useApp } from '../lib/appContext';
import {
  formatApproxConversion,
  formatMoney,
  LOCALE_OPTIONS,
  pickLocalized,
  t,
} from '../lib/i18n';
import { isSafeExternalUrl } from '../lib/media';
import type { Locale, ProductItem } from '../lib/types';

export function ProductPage() {
  const { slug = '' } = useParams();
  const {
    locale,
    meta,
    user,
    countryFilter,
    apiFetch,
    refreshUser,
    toast,
    cart,
    incrementCart,
    decrementCart,
  } = useApp();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [similar, setSimilar] = useState<ProductItem[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [viewLang, setViewLang] = useState<Locale>(locale);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate listing');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    setViewLang(locale);
  }, [locale]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    apiFetch<{ product: ProductItem; similar: ProductItem[] }>(`/api/products/${slug}`)
      .then((res) => {
        if (!alive) return;
        setProduct(res.product);
        setSimilar(res.similar || []);
        setActiveImage(0);
        document.title = `${res.product.translations[locale]?.title || res.product.brand} — BAZARX`;
      })
      .catch(() => {
        if (alive) setProduct(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug, apiFetch, locale]);

  if (loading) {
    return (
      <main className="mk-container py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 aspect-[4/3] rounded-[20px] mk-skeleton" />
          <div className="lg:col-span-5 mk-card p-6 space-y-4">
            <div className="h-5 w-1/3 rounded-md mk-skeleton" />
            <div className="h-8 w-5/6 rounded-md mk-skeleton" />
            <div className="h-10 w-1/2 rounded-md mk-skeleton" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mk-container py-16 text-center max-w-xl">
        <div className="mk-card p-10 flex flex-col items-center border border-black/[0.05]">
          <EmptyStateSvg className="w-20 h-20 mb-3" />
          <h1 className="font-display text-[20px] font-bold text-[#111111]">
            {t(locale, 'productNotFound')}
          </h1>
          <Link
            to="/catalog"
            className="mt-5 rounded-[12px] bg-[#111111] px-5 h-11 text-[14px] font-semibold text-white inline-flex items-center"
          >
            {t(locale, 'heroCtaCatalog')}
          </Link>
        </div>
      </main>
    );
  }

  const text = product.translations[viewLang] || product.translations.ru || product.translations.en;
  const rate = meta?.settings.uzsPerTjs || 1185;
  const approx = formatApproxConversion(product.price, product.currency, rate, locale);
  const isFav = user?.favoriteProductIds.includes(product.id) ?? false;
  const isSavedList = user?.savedForContactIds.includes(product.id) ?? false;
  const isCrossBorder = countryFilter !== 'ALL' && countryFilter !== product.country;
  const qty = cart[product.id] || 0;

  const availabilityLabel =
    product.availability === 'IN_STOCK'
      ? t(locale, 'inStock')
      : product.availability === 'LIMITED'
        ? t(locale, 'limited')
        : product.availability === 'PREORDER'
          ? t(locale, 'preorder')
          : t(locale, 'outOfStock');

  const conditionLabel =
    product.condition === 'NEW'
      ? t(locale, 'condNew')
      : product.condition === 'OPEN_BOX'
        ? t(locale, 'condOpenBox')
        : t(locale, 'condRefurbished');

  const handleOpenChat = async () => {
    if (!user) {
      toast(t(locale, 'signInRequiredTitle'), 'info');
      navigate('/auth');
      return;
    }
    try {
      await fetch(apiUrl(`/api/products/${product.id}/contact-click`), { method: 'POST' });
      const res = await apiFetch<{ conversation: { id: string } }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ storeId: product.storeId, productId: product.id }),
      });
      navigate(`/chat?conversation=${res.conversation.id}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to start chat', 'error');
    }
  };

  const handleToggleFav = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    await apiFetch(`/api/favorites/products/${product.id}`, { method: 'POST' });
    await refreshUser();
  };

  const handleToggleSavedList = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    await apiFetch(`/api/saved-list/${product.id}`, { method: 'POST' });
    await refreshUser();
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast(t(locale, 'linkCopied'), 'success');
    } catch {
      toast(t(locale, 'linkCopied'), 'info');
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'PRODUCT',
          targetId: product.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      setReportOpen(false);
      setReportDetails('');
      toast(t(locale, 'reportSent'), 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  return (
    <main className="mk-container py-4 sm:py-6 space-y-8 pb-24 lg:pb-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6E737D]">
        <Link to="/" className="hover:text-[#111111]">{t(locale, 'navHome')}</Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <Link to={`/category/${product.categorySlug}`} className="hover:text-[#111111]">
          {pickLocalized(product.categoryName, locale)}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span className="font-mono text-[#111111]">{product.sku}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Gallery + Description + Specs */}
        <div className="lg:col-span-7 space-y-4">
          <div className="mk-card p-3 sm:p-4 border border-black/[0.05] space-y-3">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#F0F1F4]">
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={text.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain p-3"
              />
              {product.isPromoted && (
                <span className="absolute left-3 top-3 rounded-[6px] bg-[#FF2E4C] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {t(locale, 'adLabel')}
                </span>
              )}
              <button
                type="button"
                onClick={handleShare}
                aria-label={t(locale, 'shareLabel')}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#111111] hover:bg-white cursor-pointer"
              >
                <Share2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border-2 bg-[#F0F1F4] cursor-pointer ${
                      activeImage === i ? 'border-[#111111]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-contain p-1" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mk-card p-5 border border-black/[0.05] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-[17px] font-bold text-[#111111]">
                {t(locale, 'descriptionTitle')}
              </h2>
              <div className="flex flex-wrap gap-1">
                {LOCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setViewLang(opt.code)}
                    className={`rounded-[8px] px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                      viewLang === opt.code
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F0F1F4] text-[#6E737D] hover:text-[#111111]'
                    }`}
                  >
                    {opt.short}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[14px] text-[#374151] leading-relaxed whitespace-pre-line">
              {text.description}
            </p>
            <p className="text-[12px] text-[#8C919B]">
              {t(locale, 'originalTextNote')}: <span className="font-mono">{product.originalLocale}</span>
            </p>
          </div>

          {text.specs.length > 0 && (
            <div className="mk-card p-5 border border-black/[0.05] space-y-3">
              <h2 className="font-display text-[17px] font-bold text-[#111111]">
                {t(locale, 'specsTitle')}
              </h2>
              <dl className="divide-y divide-black/[0.05] text-[13px]">
                {text.specs.map((row, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2.5 gap-4">
                    <dt className="text-[#6E737D]">{row.key}</dt>
                    <dd className="font-semibold text-[#111111] text-right tabular-nums">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Right: Sticky Purchase / Contact Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-[116px] mk-card p-5 border border-black/[0.05] space-y-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6E737D]">
              <span className="font-semibold text-[#111111]">{product.brand}</span>
              <span>·</span>
              <span>{product.model}</span>
              <span>·</span>
              <span>{conditionLabel}</span>
            </div>
            <h1 className="font-display text-[22px] sm:text-[24px] font-extrabold leading-[1.2] text-[#111111]">
              {text.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#6E737D]">
              <span className="font-mono">{t(locale, 'skuLabel')}: {product.sku}</span>
              <span className="font-semibold text-[#0F8A43]">{availabilityLabel}</span>
              <span className="inline-flex items-center gap-0.5 capitalize">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} /> {product.country} · {product.city}
              </span>
            </div>
          </div>

          <div className="rounded-[14px] bg-[#F5F5F7] p-4 space-y-1">
            <p className="font-display text-[28px] font-extrabold text-[#111111] tabular-nums leading-none">
              {formatMoney(product.price, product.currency, locale)}
            </p>
            <p className="text-[13px] font-medium text-[#6E737D] tabular-nums pt-0.5">{approx.label}</p>
            <p className="text-[12px] text-[#8C919B] pt-1">
              {t(locale, 'heroStatCommission')} · {t(locale, 'footerNoCheckout')}
            </p>
          </div>

          {isCrossBorder && (
            <div className="rounded-[12px] border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-950">
              {t(locale, 'crossBorderNotice')}
            </div>
          )}

          <div className="space-y-2">
            {qty === 0 ? (
              <button
                type="button"
                onClick={() => incrementCart(product.id)}
                className="w-full h-11 rounded-[12px] bg-[#111111] text-[14px] font-semibold text-white hover:bg-[#262626] cursor-pointer"
              >
                {t(locale, 'saveForContact')}
              </button>
            ) : (
              <div className="flex items-center justify-between h-11 rounded-[12px] bg-[#F0F1F4] px-1.5">
                <button
                  type="button"
                  onClick={() => decrementCart(product.id)}
                  className="flex h-8 w-10 items-center justify-center rounded-[8px] bg-white text-[#111111] cursor-pointer"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <span className="text-[15px] font-bold text-[#111111] tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => incrementCart(product.id)}
                  className="flex h-8 w-10 items-center justify-center rounded-[8px] bg-white text-[#111111] cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenChat}
              className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F0F1F4] h-11 text-[14px] font-semibold text-[#111111] hover:bg-[#E5E7EB] cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.75} />
              {t(locale, 'writeInChat')}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleToggleFav}
                className={`flex items-center justify-center gap-1.5 rounded-[10px] border h-10 text-[12px] font-semibold cursor-pointer ${
                  isFav
                    ? 'border-[#FF2E4C]/40 bg-[#FF2E4C]/5 text-[#FF2E4C]'
                    : 'border-black/[0.08] bg-white text-[#111111]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-[#FF2E4C]' : ''}`} strokeWidth={1.75} />
                {isFav ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
              </button>
              <button
                type="button"
                onClick={handleToggleSavedList}
                className={`flex items-center justify-center gap-1.5 rounded-[10px] border h-10 text-[12px] font-semibold cursor-pointer ${
                  isSavedList
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-black/[0.08] bg-white text-[#111111]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSavedList ? 'fill-white' : ''}`} strokeWidth={1.75} />
                {t(locale, 'savedForContact')}
              </button>
            </div>
          </div>

          {product.store && (
            <div className="border-t border-black/[0.06] pt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/store/${product.store.slug}`}
                  className="font-display text-[15px] font-bold text-[#111111] hover:underline"
                >
                  {product.store.name}
                </Link>
                {product.store.verificationStatus === 'VERIFIED' && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F8A43]">
                    <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
                    {t(locale, 'verifiedStore')}
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[#6E737D]">
                {product.store.address} · {product.store.workingHours}
              </p>
              <div className="flex flex-wrap gap-2 text-[12px]">
                {product.store.contacts.phone && (
                  <a
                    href={`tel:${product.store.contacts.phone.replace(/\s+/g, '')}`}
                    onClick={() => fetch(apiUrl(`/api/products/${product.id}/contact-click`), { method: 'POST' })}
                    className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F0F1F4] px-3 py-2 font-semibold text-[#111111] hover:bg-[#E5E7EB]"
                  >
                    <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {product.store.contacts.phone}
                  </a>
                )}
                {isSafeExternalUrl(product.store.contacts.telegram) && (
                  <a
                    href={product.store.contacts.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-[10px] bg-[#F0F1F4] px-3 py-2 font-semibold text-[#111111] hover:bg-[#E5E7EB]"
                  >
                    Telegram <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                )}
                {isSafeExternalUrl(product.store.contacts.whatsapp) && (
                  <a
                    href={product.store.contacts.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-[10px] bg-[#F0F1F4] px-3 py-2 font-semibold text-[#111111] hover:bg-[#E5E7EB]"
                  >
                    WhatsApp <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="border-t border-black/[0.06] pt-3">
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[12px] text-[#8C919B] hover:text-[#111111] cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" strokeWidth={1.75} />
              {t(locale, 'reportItem')}
            </button>
            {reportOpen && (
              <form onSubmit={handleReportSubmit} className="mt-2.5 space-y-2 rounded-[12px] bg-[#F5F5F7] p-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-[8px] border border-black/[0.08] bg-white px-3 py-2 text-[12px]"
                >
                  <option>Inaccurate listing</option>
                  <option>Suspected fraud</option>
                  <option>Prohibited item</option>
                  <option>Spam / duplicate</option>
                </select>
                <textarea
                  required
                  minLength={5}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  rows={2}
                  placeholder={t(locale, 'reportDetails')}
                  className="w-full rounded-[8px] border border-black/[0.08] bg-white px-3 py-2 text-[12px]"
                />
                <button
                  type="submit"
                  className="rounded-[8px] bg-[#111111] px-4 py-2 text-[12px] font-semibold text-white cursor-pointer"
                >
                  {t(locale, 'reportSend')}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-[20px] font-extrabold text-[#111111]">
            {t(locale, 'similarProducts')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky CTA Bar */}
      <div className="fixed bottom-[54px] inset-x-0 z-30 lg:hidden bg-white/[0.94] backdrop-blur-xl border-t border-black/[0.06] px-3 py-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-[17px] font-extrabold text-[#111111] tabular-nums truncate">
            {formatMoney(product.price, product.currency, locale)}
          </div>
          <div className="text-[11px] text-[#8C919B] truncate">{approx.label}</div>
        </div>
        <button
          type="button"
          onClick={handleOpenChat}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-[10px] bg-[#111111] px-4 h-10 text-[13px] font-semibold text-white"
        >
          <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
          {t(locale, 'writeInChat')}
        </button>
      </div>
    </main>
  );
}
