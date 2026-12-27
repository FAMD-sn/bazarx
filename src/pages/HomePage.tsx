import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  MapPin,
  Store as StoreIcon,
} from '../components/BazarIcons';
import bannerBlue from '../assets/images/promo_banner_marketplace_blue_1798226107715.jpg';
import bannerEmerald from '../assets/images/promo_banner_direct_emerald_1798226109055.jpg';
import bannerAmber from '../assets/images/promo_banner_sellers_amber_1798226109891.jpg';
import iconZeroPercent from '../assets/images/icon3d_zero_percent_1798397405843.jpg';
import iconVerifiedShield from '../assets/images/icon3d_verified_shield_1798397404950.jpg';
import iconDirectChat from '../assets/images/icon3d_direct_chat_1798397404823.jpg';
import { getCategoryVisual } from '../components/CategoryVisuals';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { Locale, ProductItem, StoreSummary } from '../lib/types';
import { uxT } from '../lib/uxI18n';

interface HomePageProps {
  onOpenCatalog?: () => void;
}

const BANNER_COPY: Record<
  Locale,
  Array<{ kicker: string; title: string; sub: string; cta: string; to: string }>
> = {
  ru: [
    {
      kicker: 'UZ · TJ · 0% комиссии',
      title: 'Покупки напрямую у магазинов',
      sub: 'Сравнивайте цены в UZS и TJS и связывайтесь сразу в чате',
      cta: 'Открыть каталог',
      to: '/catalog',
    },
    {
      kicker: 'Проверенные продавцы',
      title: 'Без лишних наценок и посредников',
      sub: 'Телефон, Telegram и WhatsApp прямо в карточке товара',
      cta: 'Смотреть товары',
      to: '/catalog?availability=IN_STOCK',
    },
    {
      kicker: 'Для бизнеса',
      title: 'Откройте свой магазин за 5 минут',
      sub: 'Размещайте товары и получайте обращения без комиссий',
      cta: 'Стать продавцом',
      to: '/for-sellers',
    },
  ],
  tg: [
    {
      kicker: 'UZ · TJ · 0% комиссия',
      title: 'Харид мустақим аз мағозаҳо',
      sub: 'Нархҳоро бо UZS ва TJS муқоиса кунед ва дар чат нависед',
      cta: 'Кушодани каталог',
      to: '/catalog',
    },
    {
      kicker: 'Фурӯшандагони санҷидашуда',
      title: 'Бе миёнарав ва бе иловапулӣ',
      sub: 'Телефон, Telegram ва WhatsApp дар дохили ҳар мол',
      cta: 'Дидани молҳо',
      to: '/catalog?availability=IN_STOCK',
    },
    {
      kicker: 'Барои бизнес',
      title: 'Мағозаи худро дар 5 дақиқа кушоед',
      sub: 'Молҳоро ҷойгир кунед ва муштариёнро бе комиссия гиред',
      cta: 'Фурӯшанда шудан',
      to: '/for-sellers',
    },
  ],
  'uz-Latn': [
    {
      kicker: 'UZ · TJ · 0% komissiya',
      title: 'Do‘konlardan to‘g‘ridan-to‘g‘ri xarid',
      sub: 'UZS va TJS narxlarini solishtiring va chatda yozing',
      cta: 'Katalogni ochish',
      to: '/catalog',
    },
    {
      kicker: 'Tasdiqlangan sotuvchilar',
      title: 'Vositachilarsiz va ustamasiz',
      sub: 'Telefon, Telegram va WhatsApp har bir mahsulotda',
      cta: 'Mahsulotlar',
      to: '/catalog?availability=IN_STOCK',
    },
    {
      kicker: 'Biznes uchun',
      title: '5 daqiqada do‘kon oching',
      sub: 'Mahsulot joylashtiring va komissiyasiz buyurtma oling',
      cta: 'Sotuvchi bo‘lish',
      to: '/for-sellers',
    },
  ],
  'uz-Cyrl': [
    {
      kicker: 'UZ · TJ · 0% комиссия',
      title: 'Дўконлардан тўғридан-тўғри харид',
      sub: 'UZS ва TJS нархларини солиштиринг ва чатда ёзинг',
      cta: 'Каталогни очиш',
      to: '/catalog',
    },
    {
      kicker: 'Тасдиқланган сотувчилар',
      title: 'Воситачиларсиз ва устамасиз',
      sub: 'Телефон, Telegram ва WhatsApp ҳар бир маҳсулотда',
      cta: 'Маҳсулотлар',
      to: '/catalog?availability=IN_STOCK',
    },
    {
      kicker: 'Бизнес учун',
      title: '5 дақиқада дўкон очинг',
      sub: 'Маҳсулот жойлаштиринг ва комиссиясиз буюртма олинг',
      cta: 'Сотувчи бўлиш',
      to: '/for-sellers',
    },
  ],
  en: [
    {
      kicker: 'UZ · TJ · 0% commission',
      title: 'Shop directly from local stores',
      sub: 'Compare UZS and TJS prices and message sellers in chat',
      cta: 'Browse catalog',
      to: '/catalog',
    },
    {
      kicker: 'Verified sellers',
      title: 'Zero middlemen, honest prices',
      sub: 'Phone, Telegram and WhatsApp on every product card',
      cta: 'View products',
      to: '/catalog?availability=IN_STOCK',
    },
    {
      kicker: 'For sellers',
      title: 'Launch your store in 5 minutes',
      sub: 'List products and connect with buyers commission-free',
      cta: 'Become a seller',
      to: '/for-sellers',
    },
  ],
};

const BANNER_MEDIA = [
  { img: bannerBlue, scrim: 'from-[#0F172A]/80 via-[#1E3A8A]/45 to-transparent' },
  { img: bannerEmerald, scrim: 'from-[#064E3B]/80 via-[#0F766E]/45 to-transparent' },
  { img: bannerAmber, scrim: 'from-[#78350F]/80 via-[#B45309]/40 to-transparent' },
];

export function HomePage({ onOpenCatalog }: HomePageProps) {
  const { meta, locale, countryFilter, setCountryFilter, cityFilter, recentlyViewedIds } = useApp();
  const ux = getUxCopy(locale);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [quickFilter, setQuickFilter] = useState<'ALL' | 'IN_STOCK' | 'UZ' | 'TJ'>('ALL');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeBanner, setActiveBanner] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const autoRetriedRef = useRef(false);

  const handleBannerTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleBannerTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 36) return;
    setActiveBanner((prev) =>
      dx < 0 ? (prev + 1) % banners.length : (prev - 1 + banners.length) % banners.length
    );
  };

  const compactCatName = (name: string) => {
    if (name === 'Техника и электроника') return 'Техника';
    if (name === 'Красота, здоровье и спорт') return 'Красота и спорт';
    if (name === 'Семья, досуг и прочее') return 'Семья и досуг';
    if (name === 'Дом и хозяйство') return 'Дом и быт';
    if (name === 'Electronics & Appliances') return 'Electronics';
    if (name === 'Beauty, Health & Sport') return 'Beauty & Sport';
    if (name === 'Family, Leisure & More') return 'Family & Kids';
    if (name === 'Техника ва электроника') return 'Техника';
    if (name === 'Зебоӣ, саломатӣ ва варзиш') return 'Зебоӣ ва варзиш';
    if (name === 'Оила, истироҳат ва дигарҳо') return 'Оила ва бозича';
    return name;
  };

  const categories = meta?.categories || [];
  const topCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const banners = (BANNER_COPY[locale] || BANNER_COPY.ru).map((item, i) => ({
    ...item,
    ...BANNER_MEDIA[i],
  }));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % banners.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    let active = true;
    let retryTimer: number | null = null;
    if (isStaticWithoutApi()) {
      setProducts([]);
      setStores([]);
      setLoadError(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(false);
    const params = new URLSearchParams({ limit: '24', sort: 'featured' });
    const effCountry =
      quickFilter === 'UZ' || quickFilter === 'TJ'
        ? quickFilter
        : countryFilter !== 'ALL'
          ? countryFilter
          : '';
    if (effCountry) params.set('country', effCountry);
    if (cityFilter) params.set('city', cityFilter);
    if (quickFilter === 'IN_STOCK') params.set('availability', 'IN_STOCK');

    const safeFetchJson = async <T,>(url: string): Promise<{ items: T[]; ok: boolean }> => {
      const res = await fetch(apiUrl(url));
      const { isJson, data } = await safeParseJson<{ items?: T[] }>(res);
      if (!res.ok || !isJson || !data || !Array.isArray(data.items)) {
        return { items: [], ok: false };
      }
      return { items: data.items, ok: true };
    };

    Promise.all([
      safeFetchJson<ProductItem>(`/api/products?${params.toString()}`),
      safeFetchJson<StoreSummary>(`/api/stores${effCountry ? `?country=${effCountry}` : ''}`),
    ])
      .then(([prodRes, storeRes]) => {
        if (!active) return;
        if (!prodRes.ok) {
          if (!autoRetriedRef.current) {
            autoRetriedRef.current = true;
            retryTimer = window.setTimeout(() => {
              if (active) setRetryTick((n) => n + 1);
            }, 2200);
            return;
          }
          setProducts([]);
          setStores([]);
          setLoadError(true);
          setLoading(false);
          return;
        }
        autoRetriedRef.current = false;
        setProducts(prodRes.items);
        setStores(storeRes.items);
        setLoadError(false);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        if (!autoRetriedRef.current) {
          autoRetriedRef.current = true;
          retryTimer = window.setTimeout(() => {
            if (active) setRetryTick((n) => n + 1);
          }, 2200);
          return;
        }
        setProducts([]);
        setStores([]);
        setLoadError(true);
        setLoading(false);
      });

    return () => {
      active = false;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [countryFilter, cityFilter, quickFilter, retryTick]);

  // Dismiss mandatory startup animation only once products data AND visible images have settled
  const loaderDismissedRef = useRef(false);
  useEffect(() => {
    if (loaderDismissedRef.current || loading) return;
    let cancelled = false;
    const dismiss = () => {
      if (cancelled || loaderDismissedRef.current) return;
      loaderDismissedRef.current = true;
      const loader = (window as unknown as { bazarxLoader?: { done?: () => void } }).bazarxLoader;
      loader?.done?.();
    };
    // Hard cap after data loads so a slow third-party photo never stalls startup
    const safetyTimer = window.setTimeout(dismiss, 2500);
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) return;
        const imgs = Array.from(document.querySelectorAll('main img')).slice(0, 12) as HTMLImageElement[];
        const pending = imgs.filter((img) => !img.complete);
        if (pending.length === 0) {
          dismiss();
          return;
        }
        let remaining = pending.length;
        const onSettle = () => {
          remaining -= 1;
          if (remaining <= 0) dismiss();
        };
        for (const img of pending) {
          img.addEventListener('load', onSettle, { once: true });
          img.addEventListener('error', onSettle, { once: true });
        }
      });
    });
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(raf);
    };
  }, [loading, products]);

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
    <main className="mk-container pt-4 pb-8 space-y-6">
      {/* 1. UNOBSTRUCTED VISUAL PROMO CAROUSEL (swipeable on mobile) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          onTouchStart={handleBannerTouchStart}
          onTouchEnd={handleBannerTouchEnd}
          className="lg:col-span-9 relative overflow-hidden rounded-[20px] h-[160px] sm:h-[240px] lg:h-[270px] bg-[#1E3A8A] select-none"
        >
          {banners.map((b, idx) => (
            <Link
              key={b.to + idx}
              to={b.to}
              aria-hidden={activeBanner !== idx}
              className={`group absolute inset-0 block transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                activeBanner === idx ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-[1.02] pointer-events-none z-0'
              }`}
            >
              <img
                src={b.img}
                alt={b.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-right"
              />
              <div className={`absolute inset-0 bg-gradient-to-r ${b.scrim}`} />
              <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-8 max-w-[76%] sm:max-w-[60%] text-white">
                <span className="text-[11px] sm:text-[12px] font-bold text-white/90 tracking-[0.01em] truncate">
                  {b.kicker}
                </span>
                <h1 className="font-display text-[19px] sm:text-[28px] lg:text-[34px] font-extrabold leading-[1.1] tracking-[-0.025em] mt-1 text-balance">
                  {b.title}
                </h1>
                <p className="text-[11.5px] sm:text-[13px] lg:text-[14px] text-white/88 leading-snug mt-1.5 sm:mt-2 max-w-md line-clamp-2">
                  {b.sub}
                </p>
                <span className="bz-press mt-2.5 sm:mt-4 inline-flex w-fit items-center gap-1.5 rounded-[10px] bg-white text-[#111111] px-3.5 sm:px-4 h-8 sm:h-10 text-[12px] sm:text-[13px] font-bold hover:bg-[#F0F1F4]">
                  <span>{b.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.2} />
                </span>
              </div>
            </Link>
          ))}

          {/* Interactive slide indicators */}
          <div className="absolute bottom-2.5 right-3 sm:bottom-3.5 sm:right-4 z-20 flex items-center gap-1.5">
            {banners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Banner ${idx + 1}`}
                onClick={() => setActiveBanner(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeBanner === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop secondary promo card (hidden on phone so products stay immediately visible!) */}
        <Link
          to="/for-sellers"
          className="hidden lg:flex lg:col-span-3 flex-col justify-between rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-5 hover:border-black/[0.15] dark:hover:border-white/[0.18] transition-colors"
        >
          <div className="space-y-2">
            <span className="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF]">
              {uxT(locale, 'roleSellerLabel')}
            </span>
            <h2 className="font-display text-[20px] font-extrabold text-[#111114] dark:text-white leading-snug">
              {uxT(locale, 'roleSellerTitle')}
            </h2>
            <p className="text-[13px] text-[#525866] dark:text-[#AEAEB2] leading-relaxed">
              {uxT(locale, 'roleSellerDesc')}
            </p>
          </div>
          <span className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] hover:bg-[#0066D6] text-white text-[13px] font-semibold transition-colors">
            <span>{ux.becomeSeller}</span>
            <ChevronRight className="w-4 h-4" strokeWidth={2} />
          </span>
        </Link>
      </section>

      {/* 2. COMPACT VISUAL CATEGORY TILES (Uzum-style horizontal strip on mobile, clean 6-col on desktop) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[17px] sm:text-[21px] font-extrabold text-[#111114] dark:text-white tracking-[-0.015em]">
            {uxT(locale, 'allDeptsTitle')}
          </h2>
          {onOpenCatalog ? (
            <button
              type="button"
              onClick={onOpenCatalog}
              className="group inline-flex items-center gap-0.5 text-[12px] sm:text-[13px] font-semibold text-[#007AFF] dark:text-[#0A84FF] cursor-pointer"
            >
              <span>{t(locale, 'allCategories')}</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
            </button>
          ) : (
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-0.5 text-[12px] sm:text-[13px] font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              <span>{t(locale, 'viewAll')}</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
          )}
        </div>

        <div className="flex md:grid md:grid-cols-6 gap-2 sm:gap-3 overflow-x-auto md:overflow-visible no-scrollbar -mx-2.5 px-2.5 md:mx-0 md:px-0 pb-1">
          {topCategories.map((cat) => {
            const vis = getCategoryVisual(cat.slug);
            const fullName = pickLocalized(cat.name, locale);
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="bz-press group shrink-0 w-[74px] md:w-auto flex flex-col items-center gap-1.5 text-center"
              >
                <div className="w-[68px] h-[68px] md:w-full md:aspect-square md:h-auto max-h-[116px] rounded-[16px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] group-hover:border-black/[0.14] dark:group-hover:border-white/[0.18] overflow-hidden p-1 transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5">
                  <img
                    src={vis.image}
                    alt={fullName}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover rounded-[12px] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <span className="text-[11px] sm:text-[12px] font-semibold leading-[1.15] text-[#111114] dark:text-[#F5F5F7] line-clamp-2 w-full">
                  <span className="md:hidden">{compactCatName(fullName)}</span>
                  <span className="hidden md:inline">{fullName}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. LIVE PRODUCT CATALOG — IMMEDIATELY VISIBLE ON MOBILE FIRST SCREEN */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-[18px] sm:text-[23px] font-extrabold text-[#111114] dark:text-white tracking-[-0.02em]">
              {t(locale, 'featuredTitle')}
            </h2>
            {products.length > 0 && (
              <span className="text-[12px] text-[#8C919B] tabular-nums">
                {products.length} {t(locale, 'itemsCount')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-2.5 px-2.5 sm:mx-0 sm:px-0">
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
                  className={`bz-press shrink-0 h-8 sm:h-9 rounded-[10px] px-3 text-[12px] font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-white dark:bg-white/[0.08] text-[#525866] dark:text-[#D4D4D8] border border-black/[0.06] dark:border-white/[0.1] hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            <Link
              to="/catalog"
              className="shrink-0 h-8 sm:h-9 inline-flex items-center gap-1 rounded-[10px] bg-white dark:bg-white/[0.08] px-3 text-[12px] font-semibold text-[#111111] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
            >
              {t(locale, 'viewAll')}
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="mk-card p-3 space-y-2">
                <div className="aspect-square rounded-[12px] mk-skeleton" />
                <div className="h-5 w-2/3 rounded-md mk-skeleton" />
                <div className="h-3.5 w-full rounded-md mk-skeleton" />
                <div className="h-3 w-1/2 rounded-md mk-skeleton" />
                <div className="h-10 w-full rounded-[10px] mk-skeleton" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : loadError ? (
          <div className="mk-card rounded-[20px] p-6 sm:p-8 border border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <h3 className="font-display text-[17px] sm:text-[19px] font-bold text-[#111114] dark:text-white">
                {locale === 'en'
                  ? 'Could not load listings'
                  : locale === 'tg'
                    ? 'Молҳо бор нашуданд'
                    : locale === 'uz-Latn'
                      ? 'Mahsulotlarni yuklab bo‘lmadi'
                      : locale === 'uz-Cyrl'
                        ? 'Маҳсулотларни юклаб бўлмади'
                        : 'Не удалось загрузить товары'}
              </h3>
              <p className="max-w-lg text-[13px] sm:text-[14px] text-[#6E737D] dark:text-[#98989D] leading-relaxed">
                {locale === 'en'
                  ? 'Check your connection or wait a moment while the server wakes up.'
                  : locale === 'tg'
                    ? 'Пайвасти интернетро санҷед ё пас аз чанд сония дубора кӯшиш кунед.'
                    : locale === 'uz-Latn'
                      ? 'Internet ulanishini tekshiring yoki bir necha soniyadan so‘ng qayta urinib ko‘ring.'
                      : locale === 'uz-Cyrl'
                        ? 'Интернет уланишини текширинг ёки бир неча сониядан сўнг қайта уриниб кўринг.'
                        : 'Проверьте интернет или подождите пару секунд, пока сервер ответит.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                autoRetriedRef.current = false;
                setRetryTick((n) => n + 1);
              }}
              className="inline-flex items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[13px] font-semibold text-white hover:bg-[#0066D6] transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              {locale === 'en'
                ? 'Retry'
                : locale === 'tg'
                  ? 'Аз нав'
                  : locale === 'uz-Latn'
                    ? 'Qayta urinish'
                    : locale === 'uz-Cyrl'
                      ? 'Қайта уриниш'
                      : 'Повторить'}
            </button>
          </div>
        ) : (
          <div className="mk-card rounded-[20px] p-6 sm:p-8 border border-black/[0.06] dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
              <EmptyStateSvg className="w-16 h-16 shrink-0" />
              <div className="space-y-1">
                <h3 className="font-display text-[18px] sm:text-[20px] font-bold text-[#111111] dark:text-white">
                  {t(locale, 'cleanLaunchTitle')}
                </h3>
                <p className="max-w-lg text-[13px] sm:text-[14px] text-[#6E737D] dark:text-[#A1A1AA] leading-relaxed">
                  {t(locale, 'cleanLaunchDesc')}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <Link
                to="/seller"
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[13px] font-semibold text-white hover:bg-[#0066D6] transition-colors whitespace-nowrap"
              >
                <StoreIcon className="w-4 h-4" strokeWidth={1.75} />
                <span>{t(locale, 'cleanLaunchCta')}</span>
              </Link>
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center rounded-[12px] bg-[#F0F1F4] dark:bg-white/[0.1] px-5 h-11 text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#E5E7EB] transition-colors whitespace-nowrap"
              >
                {t(locale, 'cleanLaunchBrowse')}
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 4. RECENTLY VIEWED PRODUCTS */}
      {recentProducts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[18px] sm:text-[22px] font-extrabold text-[#111114] dark:text-white tracking-[-0.015em]">
              {ux.recentlyViewedTitle}
            </h2>
            <Link
              to="/favorites?tab=recent"
              className="group inline-flex items-center gap-1 text-[13px] font-semibold text-[#007AFF] dark:text-[#0A84FF]"
            >
              <span>{t(locale, 'viewAll')}</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.9} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2 sm:gap-3">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 5. VERIFIED STORES */}
      {stores.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-[18px] sm:text-[22px] font-extrabold text-[#111114] dark:text-white tracking-[-0.015em]">
            {t(locale, 'storesTitle')}
          </h2>
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 overflow-x-auto sm:overflow-visible no-scrollbar -mx-2.5 px-2.5 sm:mx-0 sm:px-0 pb-1">
            {stores.map((store) => (
              <Link
                key={store.id}
                to={`/store/${store.slug}`}
                className="shrink-0 w-[240px] sm:w-auto mk-card p-4 border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#007AFF] text-white font-display font-bold text-[13px] shrink-0">
                    {String(store.name || '').slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-[14px] text-[#111111] dark:text-white truncate">
                      <span className="truncate">{store.name}</span>
                      <BadgeCheck className="w-4 h-4 text-[#059669] shrink-0" strokeWidth={1.75} />
                    </div>
                    <div className="flex items-center gap-1 text-[12px] text-[#8C919B] capitalize">
                      <MapPin className="w-3 h-3" strokeWidth={1.75} />
                      <span>{store.city}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] pt-2 border-t border-black/[0.05] dark:border-white/[0.08]">
                  <span className="tabular-nums">
                    {store.productCount ?? 0} {t(locale, 'itemsCount')}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[#111111] dark:text-white">
                    {t(locale, 'openStore')} <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. HOW IT WORKS (placed cleanly below shopping feed) */}
      <section className="space-y-3.5 pt-2">
        <div className="space-y-1">
          <h2 className="font-display text-[18px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white">
            {uxT(locale, 'howTitle')}
          </h2>
          <p className="text-[13px] sm:text-[14px] text-[#6E737D] dark:text-[#A1A1AA] max-w-2xl">
            {uxT(locale, 'howSub')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {[
            {
              img: iconZeroPercent,
              title:
                locale === 'en'
                  ? '0% commission'
                  : locale === 'tg'
                    ? '0% комиссия'
                    : locale === 'uz-Latn'
                      ? '0% komissiya'
                      : locale === 'uz-Cyrl'
                        ? '0% комиссия'
                        : '0% комиссии',
              desc:
                locale === 'en'
                  ? 'Honest store prices with zero markup'
                  : locale === 'tg'
                    ? 'Нархҳои ростқавлонаи мағозаҳо бе иловапулӣ'
                    : locale === 'uz-Latn'
                      ? 'Do‘konlarning ustamasiz halol narxlari'
                      : locale === 'uz-Cyrl'
                        ? 'Дўконларнинг устамасиз ҳалол нархлари'
                        : 'Честные цены магазинов без наценок',
            },
            {
              img: iconVerifiedShield,
              title:
                locale === 'en'
                  ? 'Verified stores'
                  : locale === 'tg'
                    ? 'Мағозаҳои санҷидашуда'
                    : locale === 'uz-Latn'
                      ? 'Tasdiqlangan do‘konlar'
                      : locale === 'uz-Cyrl'
                        ? 'Тасдиқланган дўконлар'
                        : 'Проверенные магазины',
              desc:
                locale === 'en'
                  ? 'Checked sellers across UZ and TJ'
                  : locale === 'tg'
                    ? 'Фурӯшандагони санҷидашуда дар ӮЗ ва ТҶ'
                    : locale === 'uz-Latn'
                      ? 'O‘Z va TJ bo‘ylab tekshirilgan sotuvchilar'
                      : locale === 'uz-Cyrl'
                        ? 'ЎЗ ва ТЖ бўйлаб текширилган сотувчилар'
                        : 'Реальные продавцы в Узбекистане и Таджикистане',
            },
            {
              img: iconDirectChat,
              title:
                locale === 'en'
                  ? 'Direct contact'
                  : locale === 'tg'
                    ? 'Тамоси мустақим'
                    : locale === 'uz-Latn'
                      ? 'To‘g‘ridan-to‘g‘ri aloqa'
                      : locale === 'uz-Cyrl'
                        ? 'Тўғридан-тўғри алоқа'
                        : 'Связь напрямую',
              desc:
                locale === 'en'
                  ? 'Built-in chat, Telegram, WhatsApp and phone'
                  : locale === 'tg'
                    ? 'Чат, Telegram, WhatsApp ва телефон'
                    : locale === 'uz-Latn'
                      ? 'Chat, Telegram, WhatsApp va telefon'
                      : locale === 'uz-Cyrl'
                        ? 'Чат, Telegram, WhatsApp ва телефон'
                        : 'Чат, Telegram, WhatsApp и телефон в карточке',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="mk-card flex items-center gap-3.5 p-3.5 sm:p-4 border border-black/[0.06] dark:border-white/[0.08]"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[13px] bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.08]">
                <img
                  src={item.img}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-[#111114] dark:text-white truncate">
                  {item.title}
                </p>
                <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA] leading-snug line-clamp-2">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="mk-card p-5 border border-black/[0.06] dark:border-white/[0.08] space-y-3.5">
            <h3 className="text-[13px] font-bold text-[#059669] dark:text-[#34D399]">
              {uxT(locale, 'howBuyerTab')}
            </h3>
            <div className="space-y-3.5 divide-y divide-black/[0.05] dark:divide-white/[0.08]">
              {buyerSteps.map((s) => (
                <div key={s.num} className="pt-3.5 first:pt-0 flex items-start gap-3">
                  <span className="font-mono text-[12px] font-bold text-[#8C919B] tabular-nums shrink-0 pt-0.5">
                    {s.num}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[14px] font-bold text-[#111111] dark:text-white">{s.title}</p>
                    <p className="text-[13px] text-[#6E737D] dark:text-[#A1A1AA] leading-snug">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mk-card p-5 border border-black/[0.06] dark:border-white/[0.08] space-y-3.5">
            <h3 className="text-[13px] font-bold text-[#007AFF] dark:text-[#0A84FF]">
              {uxT(locale, 'howSellerTab')}
            </h3>
            <div className="space-y-3.5 divide-y divide-black/[0.05] dark:divide-white/[0.08]">
              {sellerSteps.map((s) => (
                <div key={s.num} className="pt-3.5 first:pt-0 flex items-start gap-3">
                  <span className="font-mono text-[12px] font-bold text-[#8C919B] tabular-nums shrink-0 pt-0.5">
                    {s.num}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[14px] font-bold text-[#111111] dark:text-white">{s.title}</p>
                    <p className="text-[13px] text-[#6E737D] dark:text-[#A1A1AA] leading-snug">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMPACT FAQ */}
      <section className="space-y-3">
        <h2 className="font-display text-[18px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white">
          {uxT(locale, 'faqTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {faqs.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={idx} className="mk-card border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left cursor-pointer"
                >
                  <span className="text-[14px] font-bold text-[#111111] dark:text-white leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E737D] shrink-0 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
                {expanded && (
                  <p className="px-4 sm:px-5 pb-4 text-[13px] text-[#6E737D] dark:text-[#A1A1AA] leading-relaxed border-t border-black/[0.04] dark:border-white/[0.06] pt-3">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
