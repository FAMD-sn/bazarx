import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { getCityLabel, SearchableCitySelect } from '../components/CityPicker';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { FlagIcon } from '../components/FlagIcon';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import {
  getConditionLabel,
  getDynamicFiltersForCategory,
  getPopularBrandsForCategory,
  serializeAttrFilters,
} from '../lib/categoryFilters';
import { pickLocalized, t } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { OrderInquiryItem, ProductItem } from '../lib/types';

export function CatalogPage({ fixedCategorySlug }: { fixedCategorySlug?: string }) {
  const { locale, meta, countryFilter, setCountryFilter, cityFilter, setCityFilter, token } = useApp();
  const ux = getUxCopy(locale);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const initialCategory = fixedCategorySlug || searchParams.get('category') || '';
  const initialSub = searchParams.get('subcategory') || '';
  const initialSubSub = searchParams.get('subsubcategory') || '';
  const initialSort = searchParams.get('sort') || 'featured';
  const initialAi = searchParams.get('ai') === '1';

  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSub);
  const [subsubcategory, setSubsubcategory] = useState(initialSubSub);
  const [currency, setCurrency] = useState('');
  const [availability, setAvailability] = useState('');
  const [condition, setCondition] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string[]>>({});
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [items, setItems] = useState<ProductItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [matchedOrder, setMatchedOrder] = useState<OrderInquiryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [aiParsedSummary, setAiParsedSummary] = useState<string | null>(null);
  const filterKeyRef = useRef('');

  useEffect(() => {
    setCategory(fixedCategorySlug || searchParams.get('category') || '');
    setSubcategory(searchParams.get('subcategory') || '');
    setSubsubcategory(searchParams.get('subsubcategory') || '');
    setSort(searchParams.get('sort') || 'featured');
    setPage(1);
  }, [fixedCategorySlug, searchParams]);

  const categories = meta?.categories || [];
  const topCategories = useMemo(
    () => categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === category || c.id === category) || null,
    [categories, category]
  );

  const subcategories = useMemo(() => {
    if (!activeCategoryObj) return [];
    return categories
      .filter((c) => c.parentId === activeCategoryObj.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, activeCategoryObj]);

  const activeSubcategoryObj = useMemo(
    () => categories.find((c) => c.slug === subcategory || c.id === subcategory) || null,
    [categories, subcategory]
  );

  const subsubcategories = useMemo(() => {
    if (!activeSubcategoryObj) return [];
    return categories
      .filter((c) => c.parentId === activeSubcategoryObj.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, activeSubcategoryObj]);

  const activeSubSubcategoryObj = useMemo(
    () => categories.find((c) => c.slug === subsubcategory || c.id === subsubcategory) || null,
    [categories, subsubcategory]
  );

  // Dynamic category-specific filters
  const dynamicGroups = useMemo(
    () => getDynamicFiltersForCategory(category, subcategory),
    [category, subcategory]
  );
  const popularBrands = useMemo(() => getPopularBrandsForCategory(category), [category]);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
    setPage(1);
  };

  const toggleAttr = (groupKey: string, val: string) => {
    setSelectedAttrs((prev) => {
      const curr = prev[groupKey] || [];
      const next = curr.includes(val) ? curr.filter((v) => v !== val) : [...curr, val];
      return { ...prev, [groupKey]: next };
    });
    setPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (countryFilter !== 'ALL') n++;
    if (cityFilter) n++;
    if (currency) n++;
    if (availability) n++;
    if (condition) n++;
    if (minPrice) n++;
    if (maxPrice) n++;
    n += selectedBrands.length;
    n += Object.values(selectedAttrs).reduce((acc, arr) => acc + arr.length, 0);
    return n;
  }, [countryFilter, cityFilter, currency, availability, condition, minPrice, maxPrice, selectedBrands, selectedAttrs]);

  const fetchProducts = useCallback(async () => {
    if (isStaticWithoutApi()) {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setApiUnavailable(true);
      setLoading(false);
      return;
    }

    const attrsStr = serializeAttrFilters(selectedAttrs);
    const key = [
      initialQ,
      category,
      subcategory,
      subsubcategory,
      countryFilter,
      cityFilter,
      currency,
      availability,
      condition,
      selectedBrands.join(','),
      attrsStr,
      minPrice,
      maxPrice,
      sort,
    ].join('|');

    if (filterKeyRef.current !== key) {
      filterKeyRef.current = key;
      if (page !== 1) {
        setPage(1);
        return;
      }
    }

    setLoading(true);
    setApiUnavailable(false);
    setQuotaError(null);
    setAiParsedSummary(null);

    try {
      let queryToRun = initialQ;
      let effCat = category;
      let effCountry = countryFilter === 'ALL' ? '' : countryFilter;
      let effCity = cityFilter;
      let effCur = currency;
      let effMin = minPrice;
      let effMax = maxPrice;

      if (initialAi && initialQ.trim()) {
        const res = await fetch(apiUrl('/api/search/ai-parse'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: initialQ, locale }),
        });
        if (res.ok) {
          const { isJson, data: parsed } = await safeParseJson<{
            keywords?: string;
            categorySlug?: string | null;
            country?: 'UZ' | 'TJ' | null;
            city?: string | null;
            currency?: string | null;
            minPrice?: number | null;
            maxPrice?: number | null;
            aiUsed?: boolean;
          }>(res);
          if (isJson && parsed) {
            if (parsed.keywords) queryToRun = parsed.keywords;
            if (!effCat && parsed.categorySlug) effCat = parsed.categorySlug;
            if (!effCountry && parsed.country) effCountry = parsed.country;
            if (!effCity && parsed.city) effCity = parsed.city;
            if (!effCur && parsed.currency) effCur = parsed.currency;
            if (!effMin && parsed.minPrice) effMin = String(parsed.minPrice);
            if (!effMax && parsed.maxPrice) effMax = String(parsed.maxPrice);
            setAiParsedSummary(parsed.aiUsed ? t(locale, 'aiSearchBadge') : null);
          }
        }
      }

      const params = new URLSearchParams();
      if (queryToRun.trim()) params.set('q', queryToRun.trim());
      if (effCat) params.set('category', effCat);
      if (subcategory) params.set('subcategory', subcategory);
      if (subsubcategory) params.set('subsubcategory', subsubcategory);
      if (effCountry) params.set('country', effCountry);
      if (effCity) params.set('city', effCity);
      if (effCur) params.set('currency', effCur);
      if (availability) params.set('availability', availability);
      if (condition) params.set('condition', condition);
      if (selectedBrands.length > 0) params.set('brand', selectedBrands.join(','));
      if (attrsStr) params.set('attrs', attrsStr);
      if (effMin) params.set('minPrice', effMin);
      if (effMax) params.set('maxPrice', effMax);
      if (sort) params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '24');

      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(apiUrl(`/api/products?${params.toString()}`), {
        credentials: 'include',
        headers,
      });
      const { isJson, data } = await safeParseJson<{
        total?: number;
        totalPages?: number;
        items?: ProductItem[];
        matchedOrder?: OrderInquiryItem | null;
        error?: string;
      }>(res);
      if (res.status === 429) {
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        setQuotaError(data?.error || 'Daily limit reached.');
        return;
      }
      if (!res.ok || !isJson || !data) {
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        setApiUnavailable(true);
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(Number(data.total) || 0);
      setTotalPages(Math.max(1, Number(data.totalPages) || 1));
      setMatchedOrder(data.matchedOrder || null);
    } catch {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setApiUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, [
    initialQ,
    category,
    subcategory,
    subsubcategory,
    countryFilter,
    cityFilter,
    currency,
    availability,
    condition,
    selectedBrands,
    selectedAttrs,
    minPrice,
    maxPrice,
    sort,
    page,
    initialAi,
    locale,
    token,
  ]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const handleResetAll = () => {
    setCategory(fixedCategorySlug || '');
    setSubcategory('');
    setSubsubcategory('');
    setCountryFilter('ALL');
    setCityFilter('');
    setCurrency('');
    setAvailability('');
    setCondition('');
    setSelectedBrands([]);
    setSelectedAttrs({});
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    if (!fixedCategorySlug) {
      setSearchParams({});
    } else {
      navigate('/catalog');
    }
  };

  const handleClearQuery = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('ai');
    setSearchParams(next);
  };

  const selectCategory = (slug: string) => {
    setCategory(slug);
    setSubcategory('');
    setSubsubcategory('');
    setSelectedBrands([]);
    setSelectedAttrs({});
    setPage(1);
  };

  const selectSubcategory = (slug: string) => {
    setSubcategory(slug);
    setSubsubcategory('');
    setSelectedAttrs({});
    setPage(1);
  };

  const selectSubSubcategory = (slug: string) => {
    setSubsubcategory(slug);
    setPage(1);
  };

  const filterPanelContent = (
    <div className="space-y-5 text-[13px]">
      {/* Header + Reset */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
        <span className="font-display text-[16px] font-bold text-[#111111] dark:text-white">
          {ux.filtersTitle}
        </span>
        {(activeFilterCount > 0 || category || subcategory || subsubcategory || initialQ) && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {ux.resetFilters}
          </button>
        )}
      </div>

      {/* 3-Level Category Hierarchy */}
      <div className="space-y-2">
        <p className="text-[12px] font-semibold text-[#111111] dark:text-white">
          {t(locale, 'navCatalog')}
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => selectCategory('')}
            className={`w-full text-left rounded-[8px] px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer ${
              !category
                ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111] font-semibold'
                : 'text-[#4B5563] dark:text-[#D4D4D8] hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08]'
            }`}
          >
            {ux.allCategories}
          </button>
          {topCategories.map((cat) => {
            const isActive = category === cat.slug;
            return (
              <div key={cat.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => selectCategory(cat.slug)}
                  className={`w-full flex items-center justify-between text-left rounded-[8px] px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111] font-semibold'
                      : 'text-[#4B5563] dark:text-[#D4D4D8] hover:bg-[#F0F1F4] dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="truncate">{pickLocalized(cat.name, locale)}</span>
                  <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform ${isActive ? 'rotate-90' : 'opacity-50'}`} />
                </button>

                {/* Level 2: Subcategories */}
                {isActive && subcategories.length > 0 && (
                  <div className="ml-3 pl-2.5 border-l border-black/[0.08] dark:border-white/[0.12] space-y-1 py-1">
                    {subcategories.map((sub) => {
                      const isSubActive = subcategory === sub.slug;
                      return (
                        <div key={sub.id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => selectSubcategory(isSubActive ? '' : sub.slug)}
                            className={`w-full flex items-center justify-between text-left rounded-[7px] px-2 py-1 text-[12px] transition-colors cursor-pointer ${
                              isSubActive
                                ? 'bg-black/[0.08] dark:bg-white/[0.14] font-semibold text-[#111111] dark:text-white'
                                : 'text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="truncate">{pickLocalized(sub.name, locale)}</span>
                            <ChevronRight className={`h-3 w-3 shrink-0 transition-transform ${isSubActive ? 'rotate-90' : 'opacity-40'}`} />
                          </button>

                          {/* Level 3: Sub-subcategories */}
                          {isSubActive && subsubcategories.length > 0 && (
                            <div className="ml-2.5 pl-2 border-l border-black/[0.08] dark:border-white/[0.1] space-y-0.5 py-0.5">
                              {subsubcategories.map((ssub) => {
                                const isSSubActive = subsubcategory === ssub.slug;
                                return (
                                  <button
                                    key={ssub.id}
                                    type="button"
                                    onClick={() => selectSubSubcategory(isSSubActive ? '' : ssub.slug)}
                                    className={`w-full text-left rounded-[6px] px-2 py-1 text-[12px] transition-colors cursor-pointer ${
                                      isSSubActive
                                        ? 'font-semibold text-[#111111] dark:text-white bg-[#111111]/[0.06] dark:bg-white/[0.1]'
                                        : 'text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                                    }`}
                                  >
                                    {pickLocalized(ssub.name, locale)}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <label className="block text-[12px] font-semibold text-[#111111] dark:text-white">
          {t(locale, 'priceLabel')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t(locale, 'priceFrom')}
            className="w-full h-10 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 text-[13px] text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-[#111111]/40 dark:focus:border-white/40"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t(locale, 'priceTo')}
            className="w-full h-10 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 text-[13px] text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-[#111111]/40 dark:focus:border-white/40"
          />
        </div>
      </div>

      {/* Dynamic Category-Specific Attribute Filters */}
      {dynamicGroups.map((group) => {
        const chosen = selectedAttrs[group.key] || [];
        return (
          <div key={group.key} className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <p className="text-[12px] font-semibold text-[#111111] dark:text-white">
              {pickLocalized(group.label, locale)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const active = chosen.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleAttr(group.key, opt.value)}
                    className={`rounded-[8px] border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                        : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7] hover:border-black/25 dark:hover:border-white/30'
                    }`}
                  >
                    {pickLocalized(opt.label, locale)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Popular Brands for active category */}
      {popularBrands.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <p className="text-[12px] font-semibold text-[#111111] dark:text-white">
            {ux.brandFilterLabel}
          </p>
          <div className="space-y-1.5">
            {popularBrands.map((b) => {
              const checked = selectedBrands.includes(b);
              return (
                <label
                  key={b}
                  className="flex items-center gap-2.5 text-[13px] text-[#374151] dark:text-[#E4E4E7] cursor-pointer hover:text-[#111111] dark:hover:text-white"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(b)}
                    className="h-4 w-4 rounded accent-[#111111] dark:accent-white cursor-pointer"
                  />
                  <span>{b}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Condition */}
      <div className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <p className="text-[12px] font-semibold text-[#111111] dark:text-white">
          {ux.conditionLabel}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {['', 'NEW', 'OPEN_BOX', 'REFURBISHED'].map((cond) => (
            <button
              key={cond || 'all'}
              type="button"
              onClick={() => setCondition(cond)}
              className={`rounded-[8px] border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                condition === cond
                  ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                  : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7]'
              }`}
            >
              {cond ? getConditionLabel(cond, locale) : ux.allCategories.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Country with round flags + City */}
      <div className="space-y-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="space-y-1.5">
          <label className="block text-[12px] font-semibold text-[#111111] dark:text-white">
            {t(locale, 'allCountries')}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['ALL', 'UZ', 'TJ'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCountryFilter(code)}
                className={`inline-flex h-9 items-center justify-center gap-1 rounded-[8px] border text-[12px] font-semibold cursor-pointer transition-colors ${
                  countryFilter === code
                    ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                    : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7]'
                }`}
              >
                <FlagIcon code={code === 'ALL' ? 'all' : code === 'UZ' ? 'uz' : 'tg'} size={13} />
                <span>{code === 'ALL' ? 'UZ/TJ' : code}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[12px] font-semibold text-[#111111] dark:text-white">
            {t(locale, 'allCities')}
          </label>
          <SearchableCitySelect
            value={cityFilter}
            onChange={(slug) => setCityFilter(slug)}
            country={countryFilter === 'ALL' ? '' : countryFilter}
            allowEmpty
            emptyLabel={t(locale, 'allCities')}
            placeholder={t(locale, 'allCities')}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-[12px] font-semibold text-[#111111] dark:text-white">
            {t(locale, 'allCurrencies')}
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full h-10 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 text-[13px] text-[#111111] dark:text-white focus:outline-none"
          >
            <option value="">{t(locale, 'allCurrencies')}</option>
            <option value="UZS">UZS</option>
            <option value="TJS">TJS</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-[12px] font-semibold text-[#111111] dark:text-white">
            {t(locale, 'inStock')}
          </label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full h-10 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 text-[13px] text-[#111111] dark:text-white focus:outline-none"
          >
            <option value="">{ux.allCategories.split(' ')[0]}</option>
            <option value="IN_STOCK">{t(locale, 'inStock')}</option>
            <option value="LIMITED">{t(locale, 'limited')}</option>
            <option value="PREORDER">{t(locale, 'preorder')}</option>
          </select>
        </div>
      </div>
    </div>
  );

  const pageTitle = initialQ.trim()
    ? ux.searchResultsLabel(initialQ.trim(), total)
    : activeSubSubcategoryObj
      ? pickLocalized(activeSubSubcategoryObj.name, locale)
      : activeSubcategoryObj
        ? pickLocalized(activeSubcategoryObj.name, locale)
        : activeCategoryObj
          ? pickLocalized(activeCategoryObj.name, locale)
          : t(locale, 'navCatalog');

  return (
    <main className="mk-container py-4 sm:py-6 space-y-4">
      {/* Compact Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
        <Link to="/" className="hover:text-[#111111] dark:hover:text-white">
          {t(locale, 'navHome')}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
        <button
          type="button"
          onClick={() => selectCategory('')}
          className="hover:text-[#111111] dark:hover:text-white cursor-pointer"
        >
          {t(locale, 'navCatalog')}
        </button>
        {activeCategoryObj && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
            <button
              type="button"
              onClick={() => {
                setSubcategory('');
                setSubsubcategory('');
              }}
              className="hover:text-[#111111] dark:hover:text-white cursor-pointer"
            >
              {pickLocalized(activeCategoryObj.name, locale)}
            </button>
          </>
        )}
        {activeSubcategoryObj && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
            <button
              type="button"
              onClick={() => setSubsubcategory('')}
              className="hover:text-[#111111] dark:hover:text-white cursor-pointer"
            >
              {pickLocalized(activeSubcategoryObj.name, locale)}
            </button>
          </>
        )}
        {activeSubSubcategoryObj && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
            <span className="font-semibold text-[#111111] dark:text-white">
              {pickLocalized(activeSubSubcategoryObj.name, locale)}
            </span>
          </>
        )}
      </nav>

      {/* Compact Result Header (no duplicate mobile search input!) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h1 className="font-display text-[20px] sm:text-[24px] font-extrabold tracking-tight text-[#111111] dark:text-white leading-tight">
            {pageTitle}
          </h1>
          {!initialQ.trim() && (
            <span className="text-[13px] font-medium text-[#8C919B] tabular-nums">
              · {ux.catalogCountLabel(total)}
            </span>
          )}
          {initialQ.trim() && (
            <button
              type="button"
              onClick={handleClearQuery}
              className="inline-flex items-center gap-1 rounded-[8px] bg-[#F0F1F4] dark:bg-white/[0.1] px-2.5 py-1 text-[12px] font-semibold text-[#111111] dark:text-white hover:bg-[#E5E7EB] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              {ux.clearSearch}
            </button>
          )}
          {aiParsedSummary && (
            <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#111111] dark:bg-white px-2 py-0.5 text-[11px] font-semibold text-white dark:text-[#111111]">
              <Sparkles className="h-3 w-3" />
              {aiParsedSummary}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3.5 text-[13px] font-semibold text-[#111111] dark:text-white cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {ux.filtersTitle}
            {activeFilterCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#111111] dark:bg-white px-1 text-[11px] font-bold text-white dark:text-[#111111] tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label={t(locale, 'sortFeatured')}
            className="h-10 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 text-[13px] font-semibold text-[#111111] dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="featured">{t(locale, 'sortFeatured')}</option>
            <option value="popular">{t(locale, 'sortPopular')}</option>
            <option value="rating">{ux.sortRating}</option>
            <option value="newest">{t(locale, 'sortNewest')}</option>
            <option value="price_asc">{t(locale, 'sortPriceAsc')}</option>
            <option value="price_desc">{t(locale, 'sortPriceDesc')}</option>
          </select>
        </div>
      </div>

      {/* Horizontal quick-jump pills for Level 2 / Level 3 subcategories */}
      {(subcategories.length > 0 && !subcategory) && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {subcategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => selectSubcategory(sub.slug)}
              className="shrink-0 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] px-3.5 py-2 text-[13px] font-medium text-[#111111] dark:text-white hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {pickLocalized(sub.name, locale)}
            </button>
          ))}
        </div>
      )}
      {subsubcategories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {subsubcategories.map((ssub) => (
            <button
              key={ssub.id}
              type="button"
              onClick={() => selectSubSubcategory(subsubcategory === ssub.slug ? '' : ssub.slug)}
              className={`shrink-0 rounded-[10px] border px-3.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subsubcategory === ssub.slug
                  ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                  : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] text-[#374151] dark:text-[#E4E4E7] hover:border-black/25'
              }`}
            >
              {pickLocalized(ssub.name, locale)}
            </button>
          ))}
        </div>
      )}

      {/* Order code match banner */}
      {matchedOrder && (
        <div className="rounded-2xl border border-[#0F8A43]/30 bg-[#0F8A43]/[0.06] p-4 text-[13px] text-[#111111] dark:text-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono font-bold text-[#0F8A43] mr-2">{matchedOrder.orderCode}</span>
            <span className="font-semibold">{matchedOrder.productTitle}</span>
            <span className="text-[#6E737D] dark:text-[#A1A1AA] ml-2">
              × {matchedOrder.quantity} · {matchedOrder.storeName}
            </span>
          </div>
          {matchedOrder.buyerCity && (
            <span className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA]">
              {getCityLabel(meta?.regions || [], matchedOrder.buyerCity, locale)}
            </span>
          )}
        </div>
      )}

      {/* Main 12-col layout with wider, clean Filter Sidebar (lg:col-span-3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[112px] mk-card p-5 border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] max-h-[calc(100vh-132px)] overflow-y-auto">
          {filterPanelContent}
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-9 space-y-6 min-w-0">
          {quotaError && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-950">
              {quotaError}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="mk-card overflow-hidden border border-black/[0.05] dark:border-white/[0.08]">
                  <div className="aspect-square mk-skeleton" />
                  <div className="p-3 space-y-2">
                    <div className="h-5 w-1/2 rounded mk-skeleton" />
                    <div className="h-4 w-5/6 rounded mk-skeleton" />
                    <div className="h-9 w-full rounded-[10px] mk-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            /* Clean Empty State: ONLY Reset Filters & Go Home (NO "List your product" CTA!) */
            <div className="mk-card p-10 sm:p-14 text-center flex flex-col items-center border border-black/[0.05] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E]">
              <EmptyStateSvg className="w-20 h-20 mb-4" />
              <h2 className="font-display text-[20px] font-bold text-[#111111] dark:text-white">
                {apiUnavailable ? t(locale, 'authErrorDefault') : ux.emptyNoMatchTitle}
              </h2>
              <p className="mt-2 max-w-md text-[14px] text-[#6E737D] dark:text-[#A1A1AA] leading-relaxed">
                {apiUnavailable ? t(locale, 'noResultsDesc') : ux.emptyNoMatchSub}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {apiUnavailable ? (
                  <button
                    type="button"
                    onClick={() => void fetchProducts()}
                    className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 text-[14px] font-semibold text-white hover:bg-[#0066D6] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {locale === 'en' ? 'Retry' : locale === 'tg' ? 'Аз нав' : 'Повторить'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 text-[14px] font-semibold text-white hover:bg-[#0066D6] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {ux.resetFilters}
                  </button>
                )}
                <Link
                  to="/"
                  className="inline-flex h-11 items-center justify-center rounded-[12px] border border-black/[0.12] dark:border-white/[0.16] bg-white dark:bg-[#2C2C2E] px-5 text-[14px] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] transition-colors"
                >
                  {ux.goHome}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                totalItems={total}
                pageSize={24}
                locale={locale}
                onPageChange={(next) => {
                  setPage(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-w-[340px] h-full bg-white dark:bg-[#1C1C1E] p-5 overflow-y-auto shadow-2xl space-y-4 bz-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanelContent}
            <div className="sticky bottom-0 pt-3 pb-safe bg-white dark:bg-[#1C1C1E] border-t border-black/[0.06] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full h-11 rounded-[12px] bg-[#111111] dark:bg-white text-[14px] font-semibold text-white dark:text-[#111111] cursor-pointer"
              >
                {ux.catalogCountLabel(total)}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
