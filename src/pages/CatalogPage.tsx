import { useEffect, useState, type FormEvent } from 'react';
import { SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SearchableCitySelect } from '../components/CityPicker';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson, STATIC_BACKEND_MESSAGE } from '../lib/api';
import { useApp } from '../lib/appContext';
import { formatMoney, pickLocalized, t } from '../lib/i18n';
import { ordStatusLabel, ordT } from '../lib/orderI18n';
import type { CountryCode, OrderInquiryItem, ProductItem } from '../lib/types';

export function CatalogPage() {
  const { meta, locale, countryFilter } = useApp();
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [subcategory, setSubcategory] = useState(params.get('subcategory') || '');
  const [country, setCountry] = useState(
    params.get('country') || (countryFilter === 'ALL' ? '' : countryFilter)
  );
  const [city, setCity] = useState(params.get('city') || '');
  const [availability, setAvailability] = useState(params.get('availability') || '');
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '');
  const [sort, setSort] = useState(params.get('sort') || 'featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [items, setItems] = useState<ProductItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(Math.max(1, Number(params.get('page')) || 1));
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 20;
  const [matchedOrder, setMatchedOrder] = useState<OrderInquiryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const allCategories = meta?.categories || [];
  const topCategories = allCategories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const activeTop = topCategories.find((c) => c.slug === category);
  const subCategories = activeTop
    ? allCategories
        .filter((c) => c.parentId === activeTop.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  useEffect(() => {
    setQuery(params.get('q') || '');
    setCategory(params.get('category') || '');
    setSubcategory(params.get('subcategory') || '');
    setPage(Math.max(1, Number(params.get('page')) || 1));
  }, [params]);

  const loadStandard = async (targetPage = page) => {
    setLoading(true);
    setAiNote(null);
    setAiError(null);
    const sp = new URLSearchParams();
    if (query.trim()) sp.set('q', query.trim());
    if (category) sp.set('category', category);
    if (subcategory) sp.set('subcategory', subcategory);
    if (country) sp.set('country', country);
    if (city) sp.set('city', city);
    if (availability) sp.set('availability', availability);
    if (minPrice) sp.set('minPrice', minPrice);
    if (maxPrice) sp.set('maxPrice', maxPrice);
    if (sort) sp.set('sort', sort);
    sp.set('page', String(targetPage));
    sp.set('limit', String(PAGE_SIZE));

    if (isStaticWithoutApi()) {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setMatchedOrder(null);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(apiUrl(`/api/products?${sp.toString()}`));
      const { isJson, data } = await safeParseJson<{
        items?: ProductItem[];
        total?: number;
        page?: number;
        totalPages?: number;
        matchedOrder?: OrderInquiryItem | null;
      }>(res);
      setItems(isJson && data && Array.isArray(data.items) ? data.items : []);
      setTotal(isJson && data && typeof data.total === 'number' ? data.total : 0);
      setTotalPages(
        isJson && data && typeof data.totalPages === 'number' ? Math.max(1, data.totalPages) : 1
      );
      setMatchedOrder(isJson && data && data.matchedOrder ? data.matchedOrder : null);
    } catch {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setMatchedOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const wantAi = params.get('ai') === '1' && query.trim().length >= 2;
    if (wantAi) {
      runAiSearch();
    } else {
      loadStandard(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subcategory, country, city, availability, sort, page, params]);

  const runAiSearch = async () => {
    if (query.trim().length < 2) return;
    setAiBusy(true);
    setLoading(true);
    setAiError(null);
    setMatchedOrder(null);
    if (isStaticWithoutApi()) {
      setAiError(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
      setAiBusy(false);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/ai/search'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim(), locale }),
      });
      const { isJson, data } = await safeParseJson<{
        error?: string;
        explanation?: string;
        items?: ProductItem[];
      }>(res);
      if (!isJson || !data) {
        setAiError(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
        setItems([]);
        setTotal(0);
        return;
      }
      if (!res.ok) {
        setAiError(data.error || t(locale, 'noResultsTitle'));
        await loadStandard();
        return;
      }
      setAiNote(data.explanation || null);
      const list = Array.isArray(data.items) ? data.items : [];
      setItems(list);
      setTotal(list.length);
    } catch {
      setAiError(t(locale, 'noResultsDesc'));
    } finally {
      setAiBusy(false);
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (category) next.set('category', category);
    if (subcategory) next.set('subcategory', subcategory);
    setPage(1);
    setParams(next);
    loadStandard(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    const next = new URLSearchParams(params);
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    setParams(next);
  };

  const resetAll = () => {
    setQuery('');
    setCategory('');
    setSubcategory('');
    setCountry('');
    setCity('');
    setAvailability('');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    setMatchedOrder(null);
    setAiNote(null);
    setAiError(null);
    setParams({});
  };

  const selectClass =
    'w-full rounded-[10px] border border-black/[0.08] bg-[#F5F5F7] px-3 py-2 text-[13px] text-[#111111] focus:border-[#111111]/40 focus:bg-white focus:outline-none min-h-[40px]';

  const filterBody = (
    <div className="space-y-3.5">
      <div>
        <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
          {t(locale, 'categoryLabel')}
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setSubcategory('');
          }}
          className={selectClass}
        >
          <option value="">{t(locale, 'allCategories')}</option>
          {topCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {pickLocalized(c.name, locale)}
            </option>
          ))}
        </select>
      </div>

      {subCategories.length > 0 && (
        <div>
          <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
            {t(locale, 'subcategoryLabel')}
          </label>
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className={selectClass}
          >
            <option value="">{t(locale, 'viewAll')}</option>
            {subCategories.map((s) => (
              <option key={s.id} value={s.slug}>
                {pickLocalized(s.name, locale)}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
          {t(locale, 'countryLabel')}
        </label>
        <select
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setCity('');
          }}
          className={selectClass}
        >
          <option value="">{t(locale, 'allCountries')}</option>
          <option value="UZ">UZ · UZS</option>
          <option value="TJ">TJ · TJS</option>
        </select>
      </div>

      <div>
        <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
          {t(locale, 'cityLabel')}
        </label>
        <SearchableCitySelect
          value={city}
          onChange={(slug) => setCity(slug)}
          country={(country as CountryCode) || ''}
          allowEmpty
          emptyLabel={t(locale, 'allCities')}
        />
      </div>

      <div>
        <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
          {t(locale, 'availabilityLabel')}
        </label>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className={selectClass}
        >
          <option value="">{t(locale, 'anyAvailability')}</option>
          <option value="IN_STOCK">{t(locale, 'inStock')}</option>
          <option value="LIMITED">{t(locale, 'limited')}</option>
          <option value="PREORDER">{t(locale, 'preorder')}</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
            {t(locale, 'priceFrom')}
          </label>
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className={`${selectClass} tabular-nums`}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-[#6E737D] mb-1">
            {t(locale, 'priceTo')}
          </label>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={`${selectClass} tabular-nums`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="button"
          onClick={() => {
            loadStandard();
            setFiltersOpen(false);
          }}
          className="w-full rounded-[10px] bg-[#111111] h-10 text-[13px] font-semibold text-white hover:bg-[#262626] cursor-pointer"
        >
          {t(locale, 'applyFilters')}
        </button>
        <button
          type="button"
          onClick={() => {
            resetAll();
            setFiltersOpen(false);
          }}
          className="w-full rounded-[10px] bg-[#F0F1F4] h-10 text-[13px] font-semibold text-[#6E737D] hover:text-[#111111] cursor-pointer"
        >
          {t(locale, 'resetFilters')}
        </button>
      </div>
    </div>
  );

  return (
    <main className="mk-container py-4 sm:py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold text-[#111111]">
            {activeTop ? pickLocalized(activeTop.name, locale) : t(locale, 'navCatalog')}
          </h1>
          <span className="text-[13px] text-[#8C919B] tabular-nums">
            {total} {t(locale, 'itemsCount')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label={t(locale, 'sortLabel')}
            className="rounded-[10px] border border-black/[0.08] bg-white px-3 h-9 text-[13px] font-medium text-[#111111] focus:outline-none"
          >
            <option value="featured">{t(locale, 'sortFeatured')}</option>
            <option value="newest">{t(locale, 'sortNewest')}</option>
            <option value="popular">{t(locale, 'sortPopular')}</option>
            <option value="price_asc">{t(locale, 'sortPriceAsc')}</option>
            <option value="price_desc">{t(locale, 'sortPriceDesc')}</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-[10px] bg-white border border-black/[0.08] px-3 h-9 text-[13px] font-semibold text-[#111111] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
            <span>{t(locale, 'filters')}</span>
          </button>
        </div>
      </div>

      {/* Inline Search & Instant Chips */}
      <div className="space-y-1.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(locale, 'searchPlaceholder')}
              className="flex-1 rounded-[12px] bg-white border border-black/[0.06] px-3.5 h-10 text-[14px] text-[#111111] focus:border-[#111111]/30 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-[12px] bg-[#111111] px-4 h-10 text-[13px] font-semibold text-white hover:bg-[#262626] cursor-pointer whitespace-nowrap"
            >
              {t(locale, 'searchBtn')}
            </button>
            <button
              type="button"
              onClick={runAiSearch}
              disabled={aiBusy || query.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-[12px] bg-white border border-black/[0.08] px-3.5 h-10 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">{t(locale, 'aiSearchLabel')}</span>
            </button>
          </form>
        </div>
        <p className="text-[11px] text-[#8C919B] px-1">
          {ordT(locale, 'orderLookupHint')}
        </p>
      </div>

      {matchedOrder && (
        <div className="rounded-[16px] bg-white border border-[#0F8A43]/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="font-semibold text-[#0F8A43]">
                {ordT(locale, 'orderMatchedBadge')}
              </span>
              <span className="font-mono font-bold text-[#111111]">
                {matchedOrder.orderCode}
              </span>
              <span className="text-[#8C919B]">·</span>
              <span className="font-mono text-[#6E737D]">
                {t(locale, 'skuLabel')}: {matchedOrder.productSku}
              </span>
            </div>
            <p className="text-[14px] font-bold text-[#111111] truncate">
              {matchedOrder.productTitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E737D]">
              <span className="tabular-nums">
                {matchedOrder.quantity} × {formatMoney(matchedOrder.unitPrice, matchedOrder.currency, locale)} ={' '}
                <strong className="text-[#111111]">
                  {formatMoney(matchedOrder.totalPrice, matchedOrder.currency, locale)}
                </strong>
              </span>
              {matchedOrder.buyerCity && (
                <span>
                  {ordT(locale, 'orderCityLabel')}: {matchedOrder.buyerCity}
                </span>
              )}
              {matchedOrder.comment && (
                <span className="italic">«{matchedOrder.comment}»</span>
              )}
            </div>
          </div>
          <div className="shrink-0 flex sm:flex-col items-start sm:items-end gap-1.5">
            <span className="rounded-[8px] bg-[#0F8A43]/[0.08] px-2.5 py-1 text-[12px] font-semibold text-[#0F8A43]">
              {ordStatusLabel(locale, matchedOrder.status)}
            </span>
            <span className="text-[11px] font-mono text-[#8C919B]">
              {matchedOrder.channel}
            </span>
          </div>
        </div>
      )}

      {aiNote && (
        <div className="rounded-[12px] bg-white border border-black/[0.06] px-4 py-2.5 text-[13px] text-[#111111]">
          <strong className="font-semibold">{t(locale, 'aiSearchBadge')}:</strong> {aiNote}
        </div>
      )}
      {aiError && (
        <div className="rounded-[12px] bg-amber-50 border border-amber-200 px-4 py-2.5 text-[13px] text-amber-900">
          {aiError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 mk-card p-4 border border-black/[0.05] sticky top-[116px]">
          <h2 className="font-display text-[15px] font-bold text-[#111111] mb-3">
            {t(locale, 'filters')}
          </h2>
          {filterBody}
        </aside>

        {filtersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <div className="fixed inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
            <div className="relative z-10 w-full max-w-xs bg-white h-full overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#111111]">
                  {t(locale, 'filters')}
                </h2>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F0F1F4]"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
              {filterBody}
            </div>
          </div>
        )}

        <div className="lg:col-span-9 xl:col-span-10">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className="mk-card p-2.5 sm:p-3 space-y-2.5">
                  <div className="aspect-[4/5] rounded-[14px] mk-skeleton" />
                  <div className="h-5 w-2/3 rounded-md mk-skeleton" />
                  <div className="h-3.5 w-full rounded-md mk-skeleton" />
                  <div className="h-[38px] w-full rounded-[10px] mk-skeleton" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3.5">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={total}
                pageSize={PAGE_SIZE}
                locale={locale}
                onPageChange={handlePageChange}
              />
            </>
          ) : (
            <div className="mk-card p-10 text-center flex flex-col items-center border border-black/[0.05]">
              <EmptyStateSvg className="w-20 h-20 mb-3" />
              <h3 className="font-display text-[18px] font-bold text-[#111111]">
                {t(locale, 'noResultsTitle')}
              </h3>
              <p className="mt-1 max-w-md text-[13px] text-[#6E737D]">{t(locale, 'noResultsDesc')}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-[10px] bg-[#F0F1F4] px-4 h-10 text-[13px] font-semibold text-[#111111] cursor-pointer"
                >
                  {t(locale, 'resetFilters')}
                </button>
                <Link
                  to="/seller"
                  className="rounded-[10px] bg-[#111111] px-4 h-10 text-[13px] font-semibold text-white inline-flex items-center"
                >
                  {t(locale, 'cleanLaunchCta')}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
