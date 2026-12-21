import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Bookmark,
  Clock,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Store as StoreIcon,
  Trash2,
} from 'lucide-react';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { formatMoney, pickLocalized, t } from '../lib/i18n';
import type { ProductItem, StoreSummary } from '../lib/types';

type Tab = 'favorites' | 'cart' | 'saved' | 'stores' | 'recent';

export function FavoritesPage() {
  const {
    user,
    token,
    locale,
    cart,
    cartCount,
    incrementCart,
    decrementCart,
    setCartQty,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const validParamTab: Tab | null =
    paramTab === 'cart' ||
    paramTab === 'favorites' ||
    paramTab === 'saved' ||
    paramTab === 'stores' ||
    paramTab === 'recent'
      ? paramTab
      : null;
  const [tab, setTabState] = useState<Tab>(validParamTab || 'favorites');

  useEffect(() => {
    if (validParamTab && validParamTab !== tab) {
      setTabState(validParamTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validParamTab]);

  const setTab = (next: Tab) => {
    setTabState(next);
    setSearchParams(next === 'favorites' ? {} : { tab: next }, { replace: true });
  };
  const [data, setData] = useState<{
    products: ProductItem[];
    savedForContact: ProductItem[];
    recentlyViewed: ProductItem[];
    stores: StoreSummary[];
  }>({ products: [], savedForContact: [], recentlyViewed: [], stores: [] });
  const [cartProducts, setCartProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);

  const cartIds = Object.keys(cart).filter((id) => cart[id] > 0);
  const cartIdsKey = cartIds.sort().join(',');

  useEffect(() => {
    if (!cartIdsKey || isStaticWithoutApi()) {
      setCartProducts([]);
      return;
    }
    fetch(apiUrl(`/api/products?limit=50`))
      .then((r) => safeParseJson<{ items?: ProductItem[] }>(r))
      .then(({ isJson, data }) => {
        const items: ProductItem[] = isJson && data && Array.isArray(data.items) ? data.items : [];
        setCartProducts(items.filter((p) => (cart[p.id] || 0) > 0));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartIdsKey]);

  useEffect(() => {
    if (!token || isStaticWithoutApi()) return;
    setLoading(true);
    fetch(apiUrl('/api/favorites'), { headers: { Authorization: `Bearer ${token}` } })
      .then((r) =>
        safeParseJson<{
          products?: ProductItem[];
          savedForContact?: ProductItem[];
          recentlyViewed?: ProductItem[];
          stores?: StoreSummary[];
        }>(r)
      )
      .then(({ isJson, data: d }) => {
        if (!isJson || !d) return;
        setData({
          products: Array.isArray(d.products) ? d.products : [],
          savedForContact: Array.isArray(d.savedForContact) ? d.savedForContact : [],
          recentlyViewed: Array.isArray(d.recentlyViewed) ? d.recentlyViewed : [],
          stores: Array.isArray(d.stores) ? d.stores : [],
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, user?.favoriteProductIds.length, user?.savedForContactIds.length]);

  const cartTabLabel =
    locale === 'en'
      ? 'Cart'
      : locale === 'tg'
        ? 'Сабад'
        : locale === 'uz-Latn'
          ? 'Savat'
          : locale === 'uz-Cyrl'
            ? 'Сават'
            : 'Корзина';

  if (!user && cartCount === 0) {
    return (
      <main className="mk-container py-12 sm:py-16">
        <div className="mk-card rounded-[16px] p-10 max-w-xl mx-auto text-center flex flex-col items-center">
          <EmptyStateSvg className="w-24 h-24 mb-4" />
          <h1 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
            {t(locale, 'signInRequiredTitle')}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#6E737D]">
            {t(locale, 'signInRequiredDesc')}
          </p>
          <Link
            to="/auth"
            className="mt-6 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] px-6 h-[44px] text-sm font-semibold text-white inline-flex items-center transition-colors"
          >
            {t(locale, 'signIn')}
          </Link>
        </div>
      </main>
    );
  }

  const tabs: Array<{ id: Tab; label: string; count: number; icon: typeof Heart }> = [
    { id: 'cart', label: cartTabLabel, count: cartCount, icon: ShoppingBag },
    ...(user
      ? [
          { id: 'favorites' as Tab, label: t(locale, 'tabFavorites'), count: data.products.length, icon: Heart },
          { id: 'saved' as Tab, label: t(locale, 'tabSavedForContact'), count: data.savedForContact.length, icon: Bookmark },
          { id: 'stores' as Tab, label: t(locale, 'tabSavedStores'), count: data.stores.length, icon: StoreIcon },
          { id: 'recent' as Tab, label: t(locale, 'tabRecentlyViewed'), count: data.recentlyViewed.length, icon: Clock },
        ]
      : []),
  ];

  const effectiveTab: Tab = !user ? 'cart' : tab;

  const activeProducts =
    effectiveTab === 'favorites'
      ? data.products
      : effectiveTab === 'saved'
        ? data.savedForContact
        : data.recentlyViewed;

  const groupedByCurrency = cartProducts.reduce<Record<string, number>>((acc, p) => {
    const qty = cart[p.id] || 0;
    if (qty > 0) acc[p.currency] = (acc[p.currency] || 0) + p.price * qty;
    return acc;
  }, {});

  return (
    <main className="mk-container py-5 sm:py-8 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
          {effectiveTab === 'cart' ? cartTabLabel : t(locale, 'navFavorites')}
        </h1>
        {!user && (
          <Link to="/auth" className="text-xs font-semibold text-[#6E737D] hover:text-[#111111]">
            {t(locale, 'signIn')} →
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = effectiveTab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-[10px] px-3.5 h-[40px] text-[13px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111111] text-white'
                  : 'bg-white border border-black/[0.08] text-[#111111] hover:border-black/25'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              <span>{tb.label}</span>
              <span
                className={`rounded-[6px] px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : tb.id === 'cart' && tb.count > 0
                      ? 'bg-[#FF2E4C] text-white'
                      : 'bg-[#F0F1F4] text-[#6E737D]'
                }`}
              >
                {tb.count}
              </span>
            </button>
          );
        })}
      </div>

      {effectiveTab === 'cart' ? (
        cartProducts.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 space-y-2.5">
              {cartProducts.map((p) => {
                const qty = cart[p.id] || 0;
                const tr =
                  p.translations[locale] || p.translations[p.originalLocale] || p.translations.ru;
                const title = tr?.title || p.model || p.sku;
                return (
                  <div
                    key={p.id}
                    className="mk-card rounded-[14px] p-3 sm:p-4 flex items-center gap-3.5"
                  >
                    <Link
                      to={`/product/${p.slug}`}
                      className="w-20 h-24 shrink-0 rounded-[10px] bg-[#F0F1F4] overflow-hidden flex items-center justify-center"
                    >
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt={title} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-[#8C919B]" strokeWidth={1.5} />
                      )}
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        to={`/product/${p.slug}`}
                        className="text-[14px] font-medium text-[#111111] line-clamp-2 hover:underline"
                      >
                        {p.brand ? `${p.brand} · ` : ''}
                        {title}
                      </Link>
                      {p.store && (
                        <Link
                          to={`/store/${p.store.slug}`}
                          className="inline-flex items-center gap-1 text-[12px] text-[#6E737D] hover:text-[#111111]"
                        >
                          <span className="truncate">{p.store.name}</span>
                          {p.store.verificationStatus === 'VERIFIED' && (
                            <BadgeCheck className="w-3.5 h-3.5 text-[#0F8A43] shrink-0" strokeWidth={1.75} />
                          )}
                        </Link>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                        <span className="text-[17px] font-bold text-[#111111] tabular-nums">
                          {formatMoney(p.price * qty, p.currency, locale)}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center rounded-[10px] bg-[#F0F1F4] h-[34px]">
                            <button
                              type="button"
                              onClick={() => decrementCart(p.id)}
                              className="w-8 h-full inline-flex items-center justify-center text-[#111111] hover:bg-black/[0.06] rounded-l-[10px] cursor-pointer"
                              aria-label="-"
                            >
                              <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                            </button>
                            <span className="w-7 text-center text-[13px] font-semibold tabular-nums text-[#111111]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementCart(p.id)}
                              className="w-8 h-full inline-flex items-center justify-center text-[#111111] hover:bg-black/[0.06] rounded-r-[10px] cursor-pointer"
                              aria-label="+"
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCartQty(p.id, 0)}
                            className="w-[34px] h-[34px] inline-flex items-center justify-center rounded-[10px] text-[#8C919B] hover:text-[#FF2E4C] hover:bg-[#FF2E4C]/[0.06] cursor-pointer"
                            aria-label={t(locale, 'delete')}
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="lg:col-span-4 mk-card rounded-[16px] p-5 space-y-4 lg:sticky lg:top-[84px]">
              <div className="flex items-center justify-between text-sm text-[#6E737D]">
                <span>{cartTabLabel}</span>
                <span className="font-semibold text-[#111111] tabular-nums">{cartCount}</span>
              </div>
              <div className="border-t border-black/[0.06] pt-3 space-y-1.5">
                {Object.entries(groupedByCurrency).map(([cur, total]) => (
                  <div key={cur} className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#6E737D]">{cur}</span>
                    <span className="text-xl font-bold text-[#111111] tabular-nums">
                      {formatMoney(total, cur as 'UZS' | 'TJS' | 'USD', locale)}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[12px] text-[#6E737D] leading-relaxed">
                {t(locale, 'valueCommissionDesc')}
              </p>
              <Link
                to="/chat"
                className="w-full h-[44px] rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] text-white text-sm font-semibold inline-flex items-center justify-center transition-colors"
              >
                {t(locale, 'contactSeller')}
              </Link>
            </aside>
          </div>
        ) : (
          <div className="mk-card rounded-[16px] p-10 text-center flex flex-col items-center">
            <EmptyStateSvg className="w-24 h-24 mb-3" />
            <h2 className="text-base font-bold text-[#111111]">{t(locale, 'favoritesEmptyTitle')}</h2>
            <p className="mt-1 text-sm text-[#6E737D]">{t(locale, 'favoritesEmptyDesc')}</p>
            <Link
              to="/catalog"
              className="mt-5 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] px-5 h-[42px] text-sm font-semibold text-white inline-flex items-center transition-colors"
            >
              {t(locale, 'heroCtaCatalog')}
            </Link>
          </div>
        )
      ) : loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="mk-card rounded-[14px] p-2.5 space-y-2.5">
              <div className="aspect-[4/5] rounded-[10px] mk-skeleton" />
              <div className="h-5 w-2/3 rounded mk-skeleton" />
              <div className="h-4 w-full rounded mk-skeleton" />
              <div className="h-[38px] w-full rounded-[10px] mk-skeleton" />
            </div>
          ))}
        </div>
      ) : effectiveTab === 'stores' ? (
        data.stores.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {data.stores.map((store) => (
              <Link
                key={store.id}
                to={`/store/${store.slug}`}
                className="mk-card mk-card-hover rounded-[14px] p-4 space-y-1.5"
              >
                <div className="flex items-center gap-1.5 font-semibold text-[#111111]">
                  <span>{store.name}</span>
                  {store.verificationStatus === 'VERIFIED' && (
                    <BadgeCheck className="w-4 h-4 text-[#0F8A43]" strokeWidth={1.75} />
                  )}
                </div>
                <p className="text-[13px] text-[#6E737D] line-clamp-2">
                  {pickLocalized(store.description, locale)}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mk-card rounded-[16px] p-10 text-center flex flex-col items-center">
            <EmptyStateSvg className="w-24 h-24 mb-3" />
            <p className="text-sm font-medium text-[#6E737D]">{t(locale, 'storesSavedEmpty')}</p>
          </div>
        )
      ) : activeProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
          {activeProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mk-card rounded-[16px] p-10 text-center flex flex-col items-center">
          <EmptyStateSvg className="w-24 h-24 mb-3" />
          <h2 className="text-base font-bold text-[#111111]">
            {effectiveTab === 'favorites'
              ? t(locale, 'favoritesEmptyTitle')
              : effectiveTab === 'saved'
                ? t(locale, 'savedListEmpty')
                : t(locale, 'recentlyEmpty')}
          </h2>
          {effectiveTab === 'favorites' && (
            <p className="mt-1 text-sm text-[#6E737D]">{t(locale, 'favoritesEmptyDesc')}</p>
          )}
          <Link
            to="/catalog"
            className="mt-5 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] px-5 h-[42px] text-sm font-semibold text-white inline-flex items-center transition-colors"
          >
            {t(locale, 'heroCtaCatalog')}
          </Link>
        </div>
      )}
    </main>
  );
}
