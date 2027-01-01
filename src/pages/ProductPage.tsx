import { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  Send,
  Share2,
  Star,
  Truck,
} from '../components/BazarIcons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatDeliverySummary, getCityLabel, SearchableCitySelect } from '../components/CityPicker';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { ProductReviews } from '../components/ProductReviews';
import { SellerContactModal } from '../components/SellerContactModal';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import {
  formatApproxConversion,
  formatMoney,
  LOCALE_OPTIONS,
  pickLocalized,
  t,
} from '../lib/i18n';
import { buildMerchantOfferExtras, resolveGoogleProductCategory } from '../lib/seoSchema';
import { ordT } from '../lib/orderI18n';
import { buildClientOrderDraft } from '../lib/orderMessage';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { getProductPath, getShortProductUrl } from '../lib/slug';
import type { Locale, OrderInquiryItem, ProductItem } from '../lib/types';
import { uxT } from '../lib/uxI18n';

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
    token,
    isFavorite,
    toggleFavorite,
    trackProductView,
    cart,
    incrementCart,
    decrementCart,
  } = useApp();
  const ux = getUxCopy(locale);
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [similar, setSimilar] = useState<ProductItem[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [viewLang, setViewLang] = useState<Locale>(locale);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate listing');
  const [reportDetails, setReportDetails] = useState('');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [liveReviewStats, setLiveReviewStats] = useState<{ avgRating: number; reviewCount: number } | null>(null);

  // Quick Order composer state
  const [orderQty, setOrderQty] = useState(1);
  const [orderCity, setOrderCity] = useState(user?.preferredCity || '');
  const [orderComment, setOrderComment] = useState('');
  const [generatedOrderCode, setGeneratedOrderCode] = useState<string | null>(null);
  const [showOrderPreview, setShowOrderPreview] = useState(false);
  const [skuCopied, setSkuCopied] = useState(false);
  const [orderCopied, setOrderCopied] = useState(false);
  const [orderBusy, setOrderBusy] = useState(false);

  useEffect(() => {
    setViewLang(locale);
  }, [locale]);

  useEffect(() => {
    if (!orderCity && user?.preferredCity) {
      setOrderCity(user.preferredCity);
    }
  }, [user?.preferredCity, orderCity]);

  useEffect(() => {
    if (product && cart[product.id] && cart[product.id] > 0) {
      setOrderQty(cart[product.id]);
    }
  }, [product, cart]);

  const handleReviewStatsChange = useCallback(
    (stats: { avgRating: number; reviewCount: number }) => {
      setLiveReviewStats((prev) =>
        prev &&
        prev.avgRating === stats.avgRating &&
        prev.reviewCount === stats.reviewCount
          ? prev
          : stats
      );
    },
    []
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    apiFetch<{ product: ProductItem; similar: ProductItem[] }>(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!alive) return;
        setProduct(res.product);
        setSimilar(res.similar || []);
        setActiveImage(0);
        setFailedSrcs({});
        setGeneratedOrderCode(null);
        setLiveReviewStats({
          avgRating: res.product.avgRating || 0,
          reviewCount: res.product.reviewCount || 0,
        });
        setOrderQty(1);
        trackProductView(res.product.id);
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
  }, [slug, apiFetch, trackProductView]);

  useEffect(() => {
    if (!product) return;
    const text = product.translations[locale] || product.translations.ru || product.translations.en;
    const title = (text?.title || product.brand || 'Товар').trim();
    const cityLabel = product.city || product.store?.city || '';
    const storeName = product.store?.name || 'BAZARX';
    const fullTitle = `${title}${cityLabel ? ` — ${cityLabel}` : ''} | BAZARX`;
    const priceLabel = formatMoney(product.price, product.currency, locale);
    const rawDesc = (text?.description || '').replace(/\s+/g, ' ').trim();
    const metaDesc = `Купить ${title} за ${priceLabel}${cityLabel ? ` в г. ${cityLabel}` : ''}. Магазин: ${storeName}. ${rawDesc}`.slice(0, 158);
    const canonicalPath = getProductPath(product);
    const origin =
      typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost'
        ? window.location.origin
        : 'https://bazarx.dorosfamd.com';
    const canonicalUrl = `${origin}${canonicalPath}`;
    const validImages = (product.images || []).filter((u) => /^https:\/\//i.test(u));
    const ogImage = validImages[0] || `${origin}/pwa-512x512.png`;

    document.title = fullTitle;
    const setMeta = (selector: string, attr: string, val: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', metaDesc);
    setMeta('meta[property="og:type"]', 'content', 'product');
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', metaDesc);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image"]', 'content', ogImage);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:description"]', 'content', metaDesc);
    setMeta('meta[name="twitter:image"]', 'content', ogImage);
    setMeta('link[rel="canonical"]', 'href', canonicalUrl);

    const availMap: Record<string, string> = {
      IN_STOCK: 'https://schema.org/InStock',
      LIMITED: 'https://schema.org/LimitedAvailability',
      PREORDER: 'https://schema.org/PreOrder',
      OUT_OF_STOCK: 'https://schema.org/OutOfStock',
    };
    const ratingVal = liveReviewStats?.avgRating ?? product.avgRating ?? 0;
    const reviewCnt = liveReviewStats?.reviewCount ?? product.reviewCount ?? 0;

    const googleCategory = resolveGoogleProductCategory(
      product.subsubcategorySlug,
      product.subcategorySlug,
      product.categorySlug,
    );
    const merchantOfferExtras = buildMerchantOfferExtras({
      country: product.country || product.store?.country,
      currency: product.currency,
      condition: product.condition,
    });

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'BAZARX', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Каталог', item: `${origin}/catalog` },
            { '@type': 'ListItem', position: 3, name: title, item: canonicalUrl },
          ],
        },
        {
          '@type': 'Product',
          name: title,
          description: rawDesc || metaDesc,
          ...(validImages.length > 0 ? { image: validImages.slice(0, 5) } : {}),
          ...(product.sku ? { sku: product.sku } : {}),
          ...(product.model ? { mpn: product.model } : {}),
          ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
          ...(googleCategory ? { category: googleCategory } : {}),
          ...(text?.specs && Object.keys(text.specs).length > 0
            ? {
                additionalProperty: Object.entries(text.specs)
                  .slice(0, 20)
                  .filter(([k, v]) => k && v !== null && v !== undefined && String(v).trim() !== '')
                  .map(([k, v]) => ({
                    '@type': 'PropertyValue',
                    name: String(k),
                    value: String(v),
                  })),
              }
            : {}),
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: product.currency,
            price: product.price,
            availability: availMap[product.availability] || 'https://schema.org/InStock',
            ...merchantOfferExtras,
            seller: {
              '@type': 'Organization',
              name: storeName,
            },
          },
          ...(reviewCnt > 0 && ratingVal > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: Number(ratingVal).toFixed(1),
                  reviewCount: reviewCnt,
                },
              }
            : {}),
        },
      ],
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
  }, [product, locale, liveReviewStats]);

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
        <div className="mk-card p-10 flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
          <EmptyStateSvg className="w-20 h-20 mb-3" />
          <h1 className="font-display text-[20px] font-bold text-[#111114] dark:text-white">
            {t(locale, 'productNotFound')}
          </h1>
          <Link
            to="/catalog"
            className="mt-5 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[14px] font-semibold text-white inline-flex items-center"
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
  const isFav = isFavorite(product.id);
  const isSavedList = user?.savedForContactIds.includes(product.id) ?? false;
  const isCrossBorder = countryFilter !== 'ALL' && countryFilter !== product.country;
  const qty = cart[product.id] || 0;
  const displayRating = liveReviewStats?.avgRating ?? product.avgRating ?? 0;
  const displayReviewCount = liveReviewStats?.reviewCount ?? product.reviewCount ?? 0;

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

  const orderCityLabel = getCityLabel(meta?.regions || [], orderCity, locale) || orderCity;
  const shortProductUrl = getShortProductUrl(product);
  const currentUrl = shortProductUrl;
  const liveOrderDraft = buildClientOrderDraft({
    orderCode: generatedOrderCode || undefined,
    title: text.title,
    sku: product.sku,
    quantity: orderQty,
    unitPrice: product.price,
    currency: product.currency,
    cityLabel: orderCityLabel || undefined,
    comment: orderComment,
    productUrl: currentUrl,
    locale,
  });

  const recordOrderInquiry = async (
    channel: 'CHAT' | 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM' | 'TIKTOK' | 'PHONE' | 'COPY',
  ): Promise<{ inquiry: OrderInquiryItem | null; messageText: string }> => {
    if (isStaticWithoutApi()) {
      return { inquiry: null, messageText: liveOrderDraft };
    }
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'BAZARX',
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(apiUrl('/api/orders/inquiry'), {
        method: 'POST',
        credentials: 'include',
        headers,
        keepalive: true,
        body: JSON.stringify({
          productId: product.id,
          quantity: orderQty,
          buyerCity: orderCityLabel || undefined,
          comment: orderComment.trim() || undefined,
          channel,
          locale,
          productUrl: currentUrl,
        }),
      });
      const { isJson, data } = await safeParseJson<{
        inquiry?: OrderInquiryItem;
        messageText?: string;
      }>(res);
      if (isJson && data?.inquiry) {
        setGeneratedOrderCode(data.inquiry.orderCode);
        return {
          inquiry: data.inquiry,
          messageText: data.messageText || data.inquiry.messageText || liveOrderDraft,
        };
      }
    } catch {
      // Fallback gracefully to live draft
    }
    return { inquiry: null, messageText: liveOrderDraft };
  };

  const handleCopySku = async () => {
    try {
      await navigator.clipboard.writeText(product.sku);
      setSkuCopied(true);
      toast(ordT(locale, 'skuCopiedToast'), 'success');
      window.setTimeout(() => setSkuCopied(false), 1800);
    } catch {
      toast(product.sku, 'info');
    }
  };

  const handleCopyOrderText = async () => {
    setOrderBusy(true);
    try {
      const { messageText } = await recordOrderInquiry('COPY');
      await navigator.clipboard.writeText(messageText);
      setOrderCopied(true);
      toast(ordT(locale, 'orderCopiedToast'), 'success');
      window.setTimeout(() => setOrderCopied(false), 2000);
    } catch {
      toast(ordT(locale, 'orderCopiedToast'), 'info');
    } finally {
      setOrderBusy(false);
    }
  };

  const handleOpenChat = async () => {
    if (!user) {
      toast(t(locale, 'signInRequiredTitle'), 'info');
      navigate('/auth');
      return;
    }
    try {
      const { messageText } = await recordOrderInquiry('CHAT');
      if (!user.telegramVerified && user.id !== product.ownerUserId) {
        toast('Сначала подтвердите Telegram через бота — это займёт 20 секунд.', 'info');
        navigate(
          `/chat?store=${encodeURIComponent(product.storeId)}&product=${encodeURIComponent(product.id)}&text=${encodeURIComponent(messageText)}`
        );
        return;
      }
      const res = await apiFetch<{ conversation: { id: string } }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ storeId: product.storeId, productId: product.id }),
      });
      navigate(
        `/chat?conversation=${res.conversation.id}&text=${encodeURIComponent(messageText)}`,
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to start chat', 'error');
    }
  };

  const handleToggleFav = async () => {
    const saved = await toggleFavorite(product.id);
    toast(saved ? t(locale, 'inFavorites') : t(locale, 'tabFavorites'), 'success');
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
      await navigator.clipboard.writeText(shortProductUrl);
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
    <main className="mk-container py-4 sm:py-6 space-y-6 sm:space-y-8 pb-[164px] lg:pb-10">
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
              {(() => {
                const heroSrc = product.images[activeImage] || product.images[0] || '';
                if (!heroSrc || failedSrcs[heroSrc]) {
                  return (
                    <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#8C919B] px-4 text-center">
                      {product.brand || 'BAZARX'}
                    </div>
                  );
                }
                return (
                  <img
                    src={heroSrc}
                    alt={text.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedSrcs((prev) => (prev[heroSrc] ? prev : { ...prev, [heroSrc]: true }))
                    }
                    className="h-full w-full object-contain p-3"
                  />
                );
              })()}
              {product.isPromoted && (
                <span className="absolute left-3 top-3 rounded-[6px] bg-[#FF3B30] px-2 py-0.5 text-[11px] font-semibold text-white">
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
                    {failedSrcs[img] ? (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-[#8C919B]">
                        BX
                      </div>
                    ) : (
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-contain p-1"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedSrcs((prev) => (prev[img] ? prev : { ...prev, [img]: true }))
                        }
                      />
                    )}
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
                        ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                        : 'bg-[#EFEFF4] text-[#6E737D] hover:text-[#111114]'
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-[#6E737D]">
              <button
                type="button"
                onClick={handleCopySku}
                title={ordT(locale, 'skuCopyHint')}
                className="inline-flex items-center gap-1 rounded-[7px] bg-[#F0F1F4] hover:bg-[#E5E7EB] px-2 py-0.5 font-mono text-[#111111] transition-colors cursor-pointer"
              >
                <span>{t(locale, 'skuLabel')}: {product.sku}</span>
                {skuCopied ? (
                  <Check className="w-3.5 h-3.5 text-[#0F8A43]" strokeWidth={2} />
                ) : (
                  <Copy className="w-3 h-3 text-[#6E737D]" strokeWidth={1.75} />
                )}
              </button>
              <span className="font-semibold text-[#0F8A43]">{availabilityLabel}</span>
              {displayReviewCount > 0 && (
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1 font-semibold text-[#111111] dark:text-white hover:underline tabular-nums"
                >
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {displayRating.toFixed(1)}
                  <span className="font-normal text-[#8C919B]">({displayReviewCount})</span>
                </a>
              )}
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />{' '}
                {product.country} · {getCityLabel(meta?.regions || [], product.city, locale)}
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
                className="w-full h-11 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] text-[14px] font-semibold text-white hover:bg-[#0066D6] dark:hover:bg-[#409CFF] cursor-pointer transition-colors"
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

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleToggleFav}
                className={`flex items-center justify-center gap-1.5 rounded-[10px] border h-10 text-[12px] font-semibold cursor-pointer ${
                  isFav
                    ? 'border-[#FF3B30]/40 bg-[#FF3B30]/[0.08] text-[#FF3B30]'
                    : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] text-[#111114] dark:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-[#FF3B30]' : ''}`} strokeWidth={1.75} />
                {isFav ? t(locale, 'inFavorites') : t(locale, 'addToFavorites')}
              </button>
              <button
                type="button"
                onClick={handleToggleSavedList}
                className={`flex items-center justify-center gap-1.5 rounded-[10px] border h-10 text-[12px] font-semibold cursor-pointer ${
                  isSavedList
                    ? 'border-[#007AFF] bg-[#007AFF] dark:border-[#0A84FF] dark:bg-[#0A84FF] text-white'
                    : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] text-[#111114] dark:text-white'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isSavedList ? 'fill-white' : ''}`} strokeWidth={1.75} />
                {t(locale, 'savedForContact')}
              </button>
            </div>
          </div>

          {product.store && (
            <div className="border-t border-black/[0.06] pt-4 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/store/${product.store.slug}`}
                    className="font-display text-[15px] font-bold text-[#111111] hover:underline truncate"
                  >
                    {product.store.name}
                  </Link>
                  {product.store.verificationStatus === 'VERIFIED' && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0F8A43] shrink-0">
                      <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
                      {t(locale, 'verifiedStore')}
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[#6E737D]">
                  {product.store.address} · {product.store.workingHours}
                </p>
                <div className="flex items-start gap-1.5 text-[12px] text-[#111111] pt-0.5">
                  <Truck className="w-4 h-4 text-[#0F8A43] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="text-[#6E737D]">{ordT(locale, 'deliveryShownLabel')}: </span>
                    <span className="font-medium">
                      {formatDeliverySummary(meta?.regions || [], product.store.deliveryCities, locale)}
                    </span>
                    {product.store.deliveryNote && (
                      <p className="text-[11px] text-[#6E737D] mt-0.5">{product.store.deliveryNote}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Order Composer */}
              <div className="rounded-[16px] border border-black/[0.06] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-white/[0.04] p-3.5 sm:p-4 space-y-3 overflow-hidden">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <h3 className="text-[14px] font-bold text-[#111111] dark:text-white truncate">
                    {ordT(locale, 'orderBoxTitle')}
                  </h3>
                  {generatedOrderCode && (
                    <span className="shrink-0 rounded-[7px] bg-[#0F8A43]/[0.12] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0F8A43]">
                      {generatedOrderCode}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 rounded-[11px] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.12] p-1">
                    <button
                      type="button"
                      onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-[8px] hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] text-[#111111] dark:text-white cursor-pointer"
                      aria-label="-"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                    <span className="min-w-[28px] text-center text-[14px] font-bold text-[#111111] dark:text-white tabular-nums">
                      {orderQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOrderQty((q) => Math.min(999, q + 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-[8px] hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08] text-[#111111] dark:text-white cursor-pointer"
                      aria-label="+"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  </div>
                  <div className="text-right min-w-0">
                    <p className="text-[11px] text-[#8C919B]">{ordT(locale, 'orderTotalLabel')}</p>
                    <p className="font-display text-[17px] font-extrabold text-[#111111] dark:text-white tabular-nums leading-tight truncate">
                      {formatMoney(product.price * orderQty, product.currency, locale)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
                    {ordT(locale, 'orderCityLabel')}
                  </label>
                  <SearchableCitySelect
                    value={orderCity}
                    onChange={(slugVal) => setOrderCity(slugVal)}
                    placeholder={ordT(locale, 'citySelectPlaceholder')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
                    {ordT(locale, 'orderCommentLabel')}
                  </label>
                  <input
                    type="text"
                    value={orderComment}
                    onChange={(e) => setOrderComment(e.target.value)}
                    placeholder={ordT(locale, 'orderCommentPlaceholder')}
                    className="w-full rounded-[11px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] px-3 h-11 sm:h-10 text-[16px] sm:text-[13px] text-[#111111] dark:text-white placeholder:text-[#8E8E93] focus:border-[#007AFF] dark:focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={orderBusy}
                    onClick={handleCopyOrderText}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-[11px] bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] hover:bg-[#ECEEF2] dark:hover:bg-[#3A3A3C] h-10 px-3 text-[12px] font-semibold text-[#111111] dark:text-white cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {orderCopied ? (
                      <Check className="w-3.5 h-3.5 text-[#0F8A43] dark:text-[#30D158]" strokeWidth={2} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                    )}
                    <span className="truncate">{orderCopied ? ordT(locale, 'orderCopiedToast') : ordT(locale, 'orderCopyBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOrderPreview((v) => !v)}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                    aria-label={ordT(locale, 'orderPreviewToggle')}
                    title={ordT(locale, 'orderPreviewToggle')}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${showOrderPreview ? 'rotate-180' : ''}`}
                      strokeWidth={1.75}
                    />
                  </button>
                </div>

                {showOrderPreview && (
                  <div className="rounded-[12px] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] p-3 space-y-2.5 overflow-hidden max-w-full">
                    <div className="grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-1 text-[12px] leading-snug">
                      {generatedOrderCode && (
                        <>
                          <span className="text-[#8C919B]">№</span>
                          <span className="font-mono font-bold text-[#0F8A43] dark:text-[#30D158] break-words">{generatedOrderCode}</span>
                        </>
                      )}
                      <span className="text-[#8C919B]">{ordT(locale, 'orderTotalLabel')}</span>
                      <span className="font-semibold text-[#111111] dark:text-white tabular-nums break-words">
                        {orderQty} × {formatMoney(product.price, product.currency, locale)} = {formatMoney(product.price * orderQty, product.currency, locale)}
                      </span>
                      <span className="text-[#8C919B]">SKU</span>
                      <span className="font-mono text-[#111111] dark:text-white break-all">{product.sku}</span>
                      {orderCityLabel && (
                        <>
                          <span className="text-[#8C919B]">{ordT(locale, 'orderCityLabel')}</span>
                          <span className="text-[#111111] dark:text-white break-words">{orderCityLabel}</span>
                        </>
                      )}
                    </div>
                    <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-2">
                      <pre className="text-[11.5px] leading-relaxed text-[#374151] dark:text-[#D4D4D8] whitespace-pre-wrap break-words [overflow-wrap:anywhere] overflow-x-hidden font-sans m-0">
                        {liveOrderDraft}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] text-[14px] font-bold text-white shadow-sm transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" strokeWidth={2} />
                <span>{ux.contactSellerBtn}</span>
              </button>
            </div>
          )}

          <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[12px] text-[#8E8E93] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" strokeWidth={1.75} />
              {t(locale, 'reportItem')}
            </button>
            {reportOpen && (
              <form onSubmit={handleReportSubmit} className="mt-2.5 space-y-2 rounded-[12px] bg-[#F2F2F7] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-[8px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] px-3 py-2 text-[12px] text-[#111111] dark:text-white focus:border-[#007AFF] dark:focus:border-[#0A84FF] focus:outline-none"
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
                  className="w-full rounded-[8px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] px-3 py-2 text-[12px] text-[#111111] dark:text-white placeholder:text-[#8E8E93] focus:border-[#007AFF] dark:focus:border-[#0A84FF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-[8px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] dark:hover:bg-[#409CFF] px-4 py-2 text-[12px] font-semibold text-white transition-colors cursor-pointer"
                >
                  {t(locale, 'reportSend')}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>

      <ProductReviews
        productId={product.id}
        onStatsChange={handleReviewStatsChange}
      />

      {similar.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-[20px] font-extrabold text-[#111111] dark:text-white">
            {t(locale, 'similarProducts')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {product.store && (
        <SellerContactModal
          open={contactModalOpen}
          onClose={() => setContactModalOpen(false)}
          store={product.store}
          productId={product.id}
          prefillText={liveOrderDraft}
          onOpenChat={handleOpenChat}
          onChannelClick={(ch) => {
            if (ch !== 'WEBSITE') {
              void recordOrderInquiry(ch);
            } else {
              void recordOrderInquiry('COPY');
            }
          }}
        />
      )}

      {/* Mobile Sticky CTA Bar — floats cleanly above the capsule tab bar and hides when keyboard is open */}
      <div className="bz-keyboard-hide fixed bottom-[calc(78px+env(safe-area-inset-bottom,0px))] inset-x-4 z-30 lg:hidden mx-auto max-w-[420px] rounded-full bg-white/88 dark:bg-[#1C1C1E]/90 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.14] shadow-[0_8px_28px_rgba(0,0,0,0.12)] px-4 py-2 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-[17px] font-extrabold text-[#111114] dark:text-white tabular-nums truncate">
            {formatMoney(product.price * orderQty, product.currency, locale)}
          </div>
          <div className="text-[11px] text-[#6E737D] dark:text-[#98989D] truncate">
            {orderQty > 1 ? `${orderQty} × ${formatMoney(product.price, product.currency, locale)}` : approx.label}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setContactModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] px-4 h-10 text-[13px] font-semibold text-white cursor-pointer active:scale-[0.97] transition-all"
        >
          <MessageSquare className="w-4 h-4" strokeWidth={2} />
          <span>{ux.contactSellerBtn}</span>
        </button>
      </div>
    </main>
  );
}
