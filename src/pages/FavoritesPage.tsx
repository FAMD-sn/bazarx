import { useEffect, useMemo, useState } from 'react';
import { Clock, Heart, ShoppingBag, Store, Trash2 } from '../components/BazarIcons';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { formatMoney, t } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import { getProductPath } from '../lib/slug';
import type { ProductItem, StoreSummary } from '../lib/types';

type Tab = 'favorites' | 'cart' | 'recent' | 'stores';

export function FavoritesPage() {
  const {
    user,
    token,
    locale,
    favoriteIds,
    recentlyViewedIds,
    cart,
    cartCount,
    setCartQty,
    clearCart,
  } = useApp();
  const ux = getUxCopy(locale);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: Tab =
    searchParams.get('tab') === 'cart'
      ? 'cart'
      : searchParams.get('tab') === 'recent'
        ? 'recent'
        : searchParams.get('tab') === 'stores'
          ? 'stores'
          : 'favorites';

  const [tab, setTab] = useState<Tab>(initialTab);
  const [serverFavs, setServerFavs] = useState<ProductItem[]>([]);
  const [serverRecent, setServerRecent] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreSummary[]>([]);
  const [catalogPool, setCatalogPool] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get('tab');
    if (q === 'cart' || q === 'recent' || q === 'stores' || q === 'favorites') {
      setTab(q);
    }
  }, [searchParams]);

  // Fetch server favorites if authenticated
  useEffect(() => {
    if (!token || isStaticWithoutApi()) {
      setServerFavs([]);
      setServerRecent([]);
      setStores([]);
      return;
    }
    let alive = true;
    fetch(apiUrl('/api/favorites'), {
      credentials: 'include',
      headers: { Authorization: `Bearer ${token}`, 'X-Requested-With': 'BAZARX' },
    })
      .then(async (res) => {
        const { isJson, data } = await safeParseJson<{
          products?: ProductItem[];
          recentlyViewed?: ProductItem[];
          stores?: StoreSummary[];
        }>(res);
        if (!alive || !res.ok || !isJson || !data) return;
        setServerFavs(Array.isArray(data.products) ? data.products : []);
        setServerRecent(Array.isArray(data.recentlyViewed) ? data.recentlyViewed : []);
        setStores(Array.isArray(data.stores) ? data.stores : []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [token, user?.favoriteProductIds.length]);

  // Load catalog pool so guest Favorites, Cart, and Recently Viewed work with zero registration!
  const cartKeys = useMemo(() => Object.keys(cart), [cart]);
  useEffect(() => {
    if (isStaticWithoutApi()) {
      setLoading(false);
      return;
    }
    const needPool =
      favoriteIds.length > 0 || cartKeys.length > 0 || recentlyViewedIds.length > 0;
    if (!needPool) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    fetch(apiUrl('/api/products?limit=60'))
      .then(async (res) => {
        const { isJson, data } = await safeParseJson<{ items?: ProductItem[] }>(res);
        if (!alive || !res.ok || !isJson || !data) return;
        if (Array.isArray(data.items)) setCatalogPool(data.items);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [favoriteIds.length, cartKeys.length, recentlyViewedIds.length]);

  const poolMap = useMemo(() => {
    const map = new Map<string, ProductItem>();
    for (const p of serverFavs) map.set(p.id, p);
    for (const p of serverRecent) map.set(p.id, p);
    for (const p of catalogPool) map.set(p.id, p);
    return map;
  }, [serverFavs, serverRecent, catalogPool]);

  const favProducts = useMemo(
    () => favoriteIds.map((id) => poolMap.get(id)).filter((p): p is ProductItem => Boolean(p)),
    [favoriteIds, poolMap]
  );

  const recentProducts = useMemo(
    () => recentlyViewedIds.map((id) => poolMap.get(id)).filter((p): p is ProductItem => Boolean(p)),
    [recentlyViewedIds, poolMap]
  );

  const cartProducts = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => {
          const item = poolMap.get(id);
          return item ? { item, qty: q } : null;
        })
        .filter((x): x is { item: ProductItem; qty: number } => Boolean(x)),
    [cart, poolMap]
  );

  const switchTab = (next: Tab) => {
    setTab(next);
    setSearchParams(next === 'favorites' ? {} : { tab: next });
  };

  const tabs: Array<{ id: Tab; label: string; count: number; icon: typeof Heart }> = [
    { id: 'favorites', label: t(locale, 'tabFavorites'), count: favProducts.length, icon: Heart },
    { id: 'cart', label: ux.cartTitle, count: cartCount, icon: ShoppingBag },
    { id: 'recent', label: t(locale, 'tabRecentlyViewed'), count: recentProducts.length, icon: Clock },
    ...(user ? [{ id: 'stores' as Tab, label: t(locale, 'tabSavedStores'), count: stores.length, icon: Store }] : []),
  ];

  const cartTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const { item, qty } of cartProducts) {
      totals[item.currency] = (totals[item.currency] || 0) + item.price * qty;
    }
    return totals;
  }, [cartProducts]);

  return (
    <main className="mk-container py-5 sm:py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#111111] dark:text-white">
          {tab === 'cart' ? ux.cartTitle : t(locale, 'navFavorites')}
        </h1>
        {!user && (favProducts.length > 0 || cartCount > 0) && (
          <Link
            to="/auth"
            className="text-[12px] font-medium text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white underline"
          >
            {ux.guestSavedNote}
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => switchTab(tb.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-[10px] px-4 h-10 text-[13px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] text-[#374151] dark:text-[#E4E4E7] hover:border-black/20'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.85} />
              <span>{tb.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  active
                    ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#111111]'
                    : 'bg-[#F0F1F4] dark:bg-white/[0.1] text-[#6E737D] dark:text-[#D4D4D8]'
                }`}
              >
                {tb.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading && tab !== 'stores' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="mk-card overflow-hidden">
              <div className="aspect-square mk-skeleton" />
              <div className="p-3 space-y-2">
                <div className="h-5 w-1/2 rounded mk-skeleton" />
                <div className="h-9 w-full rounded mk-skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'cart' ? (
        cartProducts.length === 0 ? (
          <div className="mk-card p-10 text-center flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
            <EmptyStateSvg className="w-20 h-20 mb-3" />
            <h2 className="font-display text-[18px] font-bold text-[#111111] dark:text-white">
              {ux.cartTitle}
            </h2>
            <p className="mt-1 text-[13px] text-[#6E737D] dark:text-[#A1A1AA]">
              {t(locale, 'savedListEmpty')}
            </p>
            <Link
              to="/catalog"
              className="mt-5 inline-flex h-10 items-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]"
            >
              {t(locale, 'heroCtaCatalog')}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {cartProducts.map(({ item, qty }) => {
                const txt = item.translations[locale] || item.translations.ru || item.translations.en;
                return (
                  <div
                    key={item.id}
                    className="mk-card p-3.5 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex gap-3"
                  >
                    <Link
                      to={getProductPath(item)}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-[12px] bg-[#EFEFF4] dark:bg-[#2C2C2E]"
                    >
                      {item.images?.[0] && (
                        <img
                          src={item.images[0]}
                          alt={txt.title}
                          className="h-full w-full object-contain p-1.5"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                      <div>
                        <Link
                          to={getProductPath(item)}
                          className="text-[13px] font-semibold text-[#111111] dark:text-white line-clamp-2 hover:underline"
                        >
                          {txt.title}
                        </Link>
                        <p className="mt-0.5 font-display text-[15px] font-extrabold text-[#111111] dark:text-white tabular-nums">
                          {formatMoney(item.price * qty, item.currency, locale)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 rounded-[8px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2 py-1 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums">
                          <button
                            type="button"
                            onClick={() => setCartQty(item.id, qty - 1)}
                            className="px-1 cursor-pointer"
                          >
                            −
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => setCartQty(item.id, qty + 1)}
                            className="px-1 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCartQty(item.id, 0)}
                          aria-label="Remove"
                          className="rounded-lg p-1.5 text-[#8C919B] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mk-card p-5 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
                  {ux.cartTitle} ({cartCount})
                </p>
                <div className="flex flex-wrap gap-3 font-display text-[20px] font-extrabold text-[#111111] dark:text-white tabular-nums">
                  {Object.entries(cartTotals).map(([cur, amt]) => (
                    <span key={cur}>{formatMoney(amt, cur as 'UZS' | 'TJS', locale)}</span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] px-4 text-[13px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] hover:text-red-600 hover:border-red-300 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                {ux.resetFilters}
              </button>
            </div>
          </div>
        )
      ) : tab === 'stores' ? (
        stores.length === 0 ? (
          <div className="mk-card p-10 text-center bg-white dark:bg-[#1C1C1E] text-[13px] text-[#6E737D]">
            {t(locale, 'storesSavedEmpty')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {stores.map((s) => (
              <Link
                key={s.id}
                to={`/store/${s.slug}`}
                className="mk-card p-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 transition-colors"
              >
                <p className="font-display text-[16px] font-bold text-[#111111] dark:text-white">{s.name}</p>
                <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA] mt-0.5">{s.country} · {s.city}</p>
              </Link>
            ))}
          </div>
        )
      ) : (
        (() => {
          const list = tab === 'favorites' ? favProducts : recentProducts;
          if (list.length === 0) {
            return (
              <div className="mk-card p-10 text-center flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
                <EmptyStateSvg className="w-20 h-20 mb-3" />
                <p className="text-[14px] text-[#6E737D] dark:text-[#A1A1AA]">
                  {tab === 'favorites' ? t(locale, 'favoritesEmptyTitle') : t(locale, 'recentlyEmpty')}
                </p>
                <Link
                  to="/catalog"
                  className="mt-5 inline-flex h-10 items-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]"
                >
                  {t(locale, 'heroCtaCatalog')}
                </Link>
              </div>
            );
          }
          return (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {list.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          );
        })()
      )}
    </main>
  );
}
