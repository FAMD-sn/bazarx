import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from '../components/BazarIcons';
import { getCategoryVisual } from '../components/CategoryVisuals';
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
  getPopularModelsForBrand,
  parseAttrFilters,
  serializeAttrFilters,
} from '../lib/categoryFilters';
import { pickLocalized, t } from '../lib/i18n';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { OrderInquiryItem, ProductItem } from '../lib/types';

function colorSwatchStyle(hex?: string): string {
  if (!hex) return '';
  if (hex === 'transparent') return 'bg-white border border-dashed border-black/35';
  if (hex === '#conic') return 'bg-gradient-to-tr from-rose-500 via-amber-400 to-sky-500';
  return '';
}

function localizedFilterText(locale: string) {
  if (locale === 'en') {
    return {
      model: 'Model',
      modelPlaceholder: 'e.g. iPhone 15 Pro, Cobalt…',
      brandSearch: 'Find brand…',
      showAll: 'Show all',
      collapse: 'Collapse',
      any: 'Any',
      clearAll: 'Reset all',
      applyFilters: (n: number) => `Show ${n} items`,
    };
  }
  if (locale === 'tg') {
    return {
      model: 'Модел',
      modelPlaceholder: 'Масалан: iPhone 15 Pro, Cobalt…',
      brandSearch: 'Ҷустуҷӯи бренд…',
      showAll: 'Ҳамааш',
      collapse: 'Пӯшидан',
      any: 'Ҳама',
      clearAll: 'Тоза кардани ҳама',
      applyFilters: (n: number) => `Намоиши ${n} мол`,
    };
  }
  if (locale === 'uz-Latn') {
    return {
      model: 'Model',
      modelPlaceholder: 'Masalan: iPhone 15 Pro, Cobalt…',
      brandSearch: 'Brend qidirish…',
      showAll: 'Barchasi',
      collapse: 'Yopish',
      any: 'Hammasi',
      clearAll: 'Hammasini tozalash',
      applyFilters: (n: number) => `${n} ta tovarni ko‘rsatish`,
    };
  }
  if (locale === 'uz-Cyrl') {
    return {
      model: 'Модел',
      modelPlaceholder: 'Масалан: iPhone 15 Pro, Cobalt…',
      brandSearch: 'Бренд қидириш…',
      showAll: 'Барчаси',
      collapse: 'Ёпиш',
      any: 'Ҳаммаси',
      clearAll: 'Ҳаммасини тозалаш',
      applyFilters: (n: number) => `${n} та товарни кўрсатиш`,
    };
  }
  return {
    model: 'Модель',
    modelPlaceholder: 'Например: iPhone 15 Pro, Cobalt…',
    brandSearch: 'Найти бренд…',
    showAll: 'Показать все',
    collapse: 'Свернуть',
    any: 'Любое',
    clearAll: 'Сбросить все',
    applyFilters: (n: number) => `Показать ${n} товаров`,
  };
}

function FilterAccordion({
  title,
  defaultOpen = true,
  count = 0,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  count?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 py-0.5 text-left cursor-pointer group"
      >
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#111111] dark:text-white">
          <span>{title}</span>
          {count > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] dark:bg-white px-1 text-[10px] font-bold text-white dark:text-[#111111] tabular-nums">
              {count}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#8E8E93] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export function CatalogPage({
  fixedCategorySlug,
  showCategoryBanner = false,
}: {
  fixedCategorySlug?: string;
  showCategoryBanner?: boolean;
}) {
  const { locale, meta, countryFilter, setCountryFilter, cityFilter, setCityFilter, token } = useApp();
  const ux = getUxCopy(locale);
  const fText = localizedFilterText(locale);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQ = searchParams.get('q') || '';
  const initialCategory = fixedCategorySlug || searchParams.get('category') || '';
  const initialSub = searchParams.get('subcategory') || '';
  const initialSubSub = searchParams.get('subsubcategory') || '';
  const initialSort = searchParams.get('sort') || 'featured';
  const initialAi = searchParams.get('ai') === '1';
  const initialAvailability = searchParams.get('availability') || '';
  const initialAttrsRaw = searchParams.get('attrs') || '';
  const initialBrandRaw = searchParams.get('brand') || '';
  const initialModel = searchParams.get('model') || '';

  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSub);
  const [subsubcategory, setSubsubcategory] = useState(initialSubSub);
  const [currency, setCurrency] = useState('');
  const [availability, setAvailability] = useState(initialAvailability);
  const [condition, setCondition] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() =>
    initialBrandRaw ? initialBrandRaw.split(',').map((s) => s.trim()).filter(Boolean) : []
  );
  const [brandSearch, setBrandSearch] = useState('');
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [modelQuery, setModelQuery] = useState(initialModel);
  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string[]>>(() =>
    parseAttrFilters(initialAttrsRaw)
  );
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
    const nextCat = fixedCategorySlug || searchParams.get('category') || '';
    const nextSub = searchParams.get('subcategory') || '';
    const nextSSub = searchParams.get('subsubcategory') || '';
    setCategory(nextCat);
    setSubcategory(nextSub);
    setSubsubcategory(nextSSub);
    setSort(searchParams.get('sort') || 'featured');
    if (searchParams.has('availability')) {
      setAvailability(searchParams.get('availability') || '');
    }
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

  // Dynamic category/subcategory/subsubcategory-specific filters (never leaks clothing sizes to phones!)
  const dynamicGroups = useMemo(
    () => getDynamicFiltersForCategory(category, subcategory, subsubcategory),
    [category, subcategory, subsubcategory]
  );

  const popularBrands = useMemo(
    () => getPopularBrandsForCategory(category, subcategory, subsubcategory),
    [category, subcategory, subsubcategory]
  );

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    const list = q
      ? popularBrands.filter((b) => b.toLowerCase().includes(q))
      : popularBrands;
    if (q || showAllBrands) return list;
    return list.slice(0, 10);
  }, [popularBrands, brandSearch, showAllBrands]);

  const modelSuggestions = useMemo(() => {
    if (selectedBrands.length === 1) {
      return getPopularModelsForBrand(selectedBrands[0]).slice(0, 10);
    }
    return [];
  }, [selectedBrands]);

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
      if (next.length === 0) {
        const copy = { ...prev };
        delete copy[groupKey];
        return copy;
      }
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
    if (modelQuery.trim()) n++;
    n += selectedBrands.length;
    n += Object.values(selectedAttrs).reduce((acc, arr) => acc + arr.length, 0);
    return n;
  }, [
    countryFilter,
    cityFilter,
    currency,
    availability,
    condition,
    minPrice,
    maxPrice,
    modelQuery,
    selectedBrands,
    selectedAttrs,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];
    if (minPrice || maxPrice) {
      chips.push({
        id: 'price',
        label: `${minPrice || '0'} – ${maxPrice || '∞'}`,
        onRemove: () => {
          setMinPrice('');
          setMaxPrice('');
        },
      });
    }
    for (const b of selectedBrands) {
      chips.push({
        id: `brand:${b}`,
        label: b,
        onRemove: () => toggleBrand(b),
      });
    }
    if (modelQuery.trim()) {
      chips.push({
        id: 'model',
        label: `${fText.model}: ${modelQuery.trim()}`,
        onRemove: () => setModelQuery(''),
      });
    }
    for (const [k, vals] of Object.entries(selectedAttrs)) {
      const grp = dynamicGroups.find((g) => g.key === k);
      for (const v of vals) {
        const opt = grp?.options.find((o) => o.value === v);
        chips.push({
          id: `attr:${k}:${v}`,
          label: opt ? pickLocalized(opt.label, locale) : v,
          onRemove: () => toggleAttr(k, v),
        });
      }
    }
    if (condition) {
      chips.push({
        id: 'cond',
        label: getConditionLabel(condition, locale),
        onRemove: () => setCondition(''),
      });
    }
    if (availability) {
      chips.push({
        id: 'avail',
        label:
          availability === 'IN_STOCK'
            ? t(locale, 'inStock')
            : availability === 'LIMITED'
              ? t(locale, 'limited')
              : t(locale, 'preorder'),
        onRemove: () => setAvailability(''),
      });
    }
    if (currency) {
      chips.push({
        id: 'cur',
        label: currency,
        onRemove: () => setCurrency(''),
      });
    }
    if (countryFilter !== 'ALL') {
      chips.push({
        id: 'country',
        label: countryFilter,
        onRemove: () => setCountryFilter('ALL'),
      });
    }
    if (cityFilter) {
      chips.push({
        id: 'city',
        label: getCityLabel(meta?.regions || [], cityFilter, locale) || cityFilter,
        onRemove: () => setCityFilter(''),
      });
    }
    return chips;
  }, [
    minPrice,
    maxPrice,
    selectedBrands,
    modelQuery,
    selectedAttrs,
    dynamicGroups,
    condition,
    availability,
    currency,
    countryFilter,
    cityFilter,
    meta?.regions,
    locale,
    fText.model,
    setCountryFilter,
    setCityFilter,
  ]);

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
      modelQuery.trim(),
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
      if (modelQuery.trim()) params.set('model', modelQuery.trim());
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
    modelQuery,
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
    const timer = window.setTimeout(() => {
      void fetchProducts();
    }, 120);
    return () => window.clearTimeout(timer);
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
    setBrandSearch('');
    setModelQuery('');
    setSelectedAttrs({});
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setPage(1);
    if (!fixedCategorySlug) {
      setSearchParams({});
    } else {
      setSearchParams({});
    }
  };

  const handleClearQuery = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('ai');
    setSearchParams(next);
  };

  const selectCategory = (slug: string) => {
    if (fixedCategorySlug && slug !== fixedCategorySlug) {
      navigate(slug ? `/category/${slug}` : '/catalog');
      return;
    }
    setCategory(slug);
    setSubcategory('');
    setSubsubcategory('');
    setSelectedBrands([]);
    setBrandSearch('');
    setModelQuery('');
    setSelectedAttrs({});
    setPage(1);
  };

  const selectSubcategory = (slug: string) => {
    setSubcategory(slug);
    setSubsubcategory('');
    setSelectedAttrs({});
    setPage(1);
    if (fixedCategorySlug) {
      const next = new URLSearchParams(searchParams);
      if (slug) next.set('subcategory', slug);
      else next.delete('subcategory');
      next.delete('subsubcategory');
      setSearchParams(next);
    }
  };

  const selectSubSubcategory = (slug: string) => {
    setSubsubcategory(slug);
    setPage(1);
    if (fixedCategorySlug) {
      const next = new URLSearchParams(searchParams);
      if (subcategory) next.set('subcategory', subcategory);
      if (slug) next.set('subsubcategory', slug);
      else next.delete('subsubcategory');
      setSearchParams(next);
    }
  };

  const filterPanelContent = (
    <div className="space-y-3 text-[13px]">
      {/* Header + Reset */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
        <span className="font-display text-[16px] font-bold text-[#111111] dark:text-white">
          {ux.filtersTitle}
        </span>
        {(activeFilterCount > 0 || subcategory || subsubcategory || initialQ) && (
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
      <div className="space-y-1.5">
        <p className="text-[12px] font-semibold text-[#111111] dark:text-white">
          {t(locale, 'navCatalog')}
        </p>
        <div className="space-y-0.5">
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
              <div key={cat.id} className="space-y-0.5">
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
                  <div className="ml-2.5 pl-2.5 border-l border-black/[0.08] dark:border-white/[0.12] space-y-0.5 py-1">
                    {subcategories.map((sub) => {
                      const isSubActive = subcategory === sub.slug;
                      return (
                        <div key={sub.id} className="space-y-0.5">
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
                            <div className="ml-2 pl-2 border-l border-black/[0.08] dark:border-white/[0.1] space-y-0.5 py-0.5">
                              {subsubcategories.map((ssub) => {
                                const isSSubActive = subsubcategory === ssub.slug;
                                return (
                                  <button
                                    key={ssub.id}
                                    type="button"
                                    onClick={() => selectSubSubcategory(isSSubActive ? '' : ssub.slug)}
                                    className={`w-full text-left rounded-[6px] px-2 py-1 text-[12px] transition-colors cursor-pointer ${
                                      isSSubActive
                                        ? 'font-semibold text-[#007AFF] dark:text-[#0A84FF] bg-[#007AFF]/[0.08] dark:bg-[#0A84FF]/[0.14]'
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
      <FilterAccordion title={t(locale, 'priceLabel')} count={minPrice || maxPrice ? 1 : 0}>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t(locale, 'priceFrom')}
            className="w-full h-9 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2.5 text-[13px] text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-[#007AFF]/60"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t(locale, 'priceTo')}
            className="w-full h-9 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2.5 text-[13px] text-[#111111] dark:text-white tabular-nums focus:outline-none focus:border-[#007AFF]/60"
          />
        </div>
      </FilterAccordion>

      {/* Popular Brands with Search */}
      {popularBrands.length > 0 && (
        <FilterAccordion title={ux.brandFilterLabel} count={selectedBrands.length}>
          <div className="space-y-2">
            {popularBrands.length > 8 && (
              <div className="flex items-center gap-1.5 h-8 rounded-[8px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2">
                <Search className="h-3.5 w-3.5 text-[#8E8E93] shrink-0" />
                <input
                  type="text"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  placeholder={fText.brandSearch}
                  className="w-full bg-transparent text-[12px] text-[#111111] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
                />
              </div>
            )}
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {filteredBrands.map((b) => {
                const checked = selectedBrands.includes(b);
                return (
                  <label
                    key={b}
                    className="flex items-center gap-2 text-[12.5px] text-[#374151] dark:text-[#E4E4E7] cursor-pointer hover:text-[#111111] dark:hover:text-white py-0.5"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBrand(b)}
                      className="h-4 w-4 rounded accent-[#007AFF] dark:accent-[#0A84FF] cursor-pointer"
                    />
                    <span className="truncate">{b}</span>
                  </label>
                );
              })}
            </div>
            {!brandSearch.trim() && popularBrands.length > 10 && (
              <button
                type="button"
                onClick={() => setShowAllBrands((v) => !v)}
                className="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline cursor-pointer"
              >
                {showAllBrands ? fText.collapse : `${fText.showAll} (${popularBrands.length})`}
              </button>
            )}
          </div>
        </FilterAccordion>
      )}

      {/* Model Filter */}
      <FilterAccordion title={fText.model} defaultOpen={Boolean(modelQuery || selectedBrands.length === 1)} count={modelQuery.trim() ? 1 : 0}>
        <div className="space-y-2">
          <input
            type="text"
            value={modelQuery}
            onChange={(e) => setModelQuery(e.target.value)}
            placeholder={fText.modelPlaceholder}
            className="w-full h-9 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2.5 text-[12.5px] text-[#111111] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:border-[#007AFF]/60"
          />
          {modelSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {modelSuggestions.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModelQuery(modelQuery === m ? '' : m)}
                  className={`rounded-[7px] border px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    modelQuery === m
                      ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                      : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#D4D4D8]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      </FilterAccordion>

      {/* Dynamic Category-Specific Attribute Filters */}
      {dynamicGroups.map((group, idx) => {
        const chosen = selectedAttrs[group.key] || [];
        return (
          <FilterAccordion
            key={group.key}
            title={pickLocalized(group.label, locale)}
            defaultOpen={idx < 4 || group.key === 'color' || group.key === 'countryOrigin' || chosen.length > 0}
            count={chosen.length}
          >
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const active = chosen.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleAttr(group.key, opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                        : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7] hover:border-black/25 dark:hover:border-white/30'
                    }`}
                  >
                    {group.isColor && opt.colorHex && (
                      <span
                        className={`h-3 w-3 rounded-full shrink-0 border border-black/15 ${colorSwatchStyle(opt.colorHex)}`}
                        style={
                          opt.colorHex !== 'transparent' && opt.colorHex !== '#conic'
                            ? { backgroundColor: opt.colorHex }
                            : undefined
                        }
                      />
                    )}
                    <span>{pickLocalized(opt.label, locale)}</span>
                  </button>
                );
              })}
            </div>
          </FilterAccordion>
        );
      })}

      {/* Condition */}
      <FilterAccordion title={ux.conditionLabel} defaultOpen={Boolean(condition)} count={condition ? 1 : 0}>
        <div className="flex flex-wrap gap-1.5">
          {['', 'NEW', 'OPEN_BOX', 'REFURBISHED'].map((cond) => (
            <button
              key={cond || 'all'}
              type="button"
              onClick={() => setCondition(cond)}
              className={`rounded-[8px] border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors ${
                condition === cond
                  ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                  : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7]'
              }`}
            >
              {cond ? getConditionLabel(cond, locale) : fText.any}
            </button>
          ))}
        </div>
      </FilterAccordion>

      {/* Country with round flags + City + Currency + Availability */}
      <FilterAccordion
        title={`${t(locale, 'allCountries')} · ${t(locale, 'allCities')}`}
        defaultOpen={countryFilter !== 'ALL' || Boolean(cityFilter || currency || availability)}
        count={(countryFilter !== 'ALL' ? 1 : 0) + (cityFilter ? 1 : 0) + (currency ? 1 : 0) + (availability ? 1 : 0)}
      >
        <div className="space-y-2.5">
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

          <SearchableCitySelect
            value={cityFilter}
            onChange={(slug) => setCityFilter(slug)}
            country={countryFilter === 'ALL' ? '' : countryFilter}
            allowEmpty
            emptyLabel={t(locale, 'allCities')}
            placeholder={t(locale, 'allCities')}
          />

          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full h-9 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2.5 text-[12.5px] text-[#111111] dark:text-white focus:outline-none"
          >
            <option value="">{t(locale, 'allCurrencies')}</option>
            <option value="UZS">UZS</option>
            <option value="TJS">TJS</option>
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full h-9 rounded-[10px] border border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-2.5 text-[12.5px] text-[#111111] dark:text-white focus:outline-none"
          >
            <option value="">{fText.any}</option>
            <option value="IN_STOCK">{t(locale, 'inStock')}</option>
            <option value="LIMITED">{t(locale, 'limited')}</option>
            <option value="PREORDER">{t(locale, 'preorder')}</option>
          </select>
        </div>
      </FilterAccordion>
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

  const bannerVisual = activeCategoryObj ? getCategoryVisual(activeCategoryObj.slug) : null;

  return (
    <main className="mk-container py-3.5 sm:py-5 space-y-3.5">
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
              onClick={() => selectSubcategory('')}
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
              onClick={() => selectSubSubcategory('')}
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

      {/* Optional compact editorial banner on /category/:slug */}
      {showCategoryBanner && activeCategoryObj && bannerVisual && (
        <section className="rounded-[18px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] px-4 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-0.5">
            <h1 className="font-display text-[21px] sm:text-[26px] font-extrabold text-[#111114] dark:text-white leading-tight truncate">
              {pageTitle}
            </h1>
            <p className="text-[12.5px] text-[#6E737D] dark:text-[#98989D] tabular-nums">
              {ux.catalogCountLabel(total)}
            </p>
          </div>
          <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
            <img
              src={bannerVisual.image}
              alt={pickLocalized(activeCategoryObj.name, locale)}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Compact Result Header + Filter button + Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {!(showCategoryBanner && activeCategoryObj && bannerVisual) && (
            <>
              <h1 className="font-display text-[20px] sm:text-[24px] font-extrabold tracking-tight text-[#111111] dark:text-white leading-tight">
                {pageTitle}
              </h1>
              {!initialQ.trim() && (
                <span className="text-[13px] font-medium text-[#8C919B] tabular-nums">
                  · {ux.catalogCountLabel(total)}
                </span>
              )}
            </>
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
            <span className="text-[12px] font-medium text-[#6E737D] dark:text-[#98989D]">
              · {aiParsedSummary}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3.5 text-[13px] font-semibold text-[#111111] dark:text-white cursor-pointer active:scale-[0.97] transition-transform"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {ux.filtersTitle}
            {activeFilterCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#007AFF] dark:bg-[#0A84FF] px-1 text-[11px] font-bold text-white tabular-nums">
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
      {subcategories.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {subcategory && (
            <button
              type="button"
              onClick={() => selectSubcategory('')}
              className="shrink-0 rounded-[9px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] px-3 py-1.5 text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              {fText.any}
            </button>
          )}
          {subcategories.map((sub) => {
            const active = subcategory === sub.slug;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => selectSubcategory(active ? '' : sub.slug)}
                className={`shrink-0 rounded-[9px] border px-3 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                    : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C1E] text-[#111111] dark:text-white hover:border-[#111111]/40'
                }`}
              >
                {pickLocalized(sub.name, locale)}
              </button>
            );
          })}
        </div>
      )}

      {subsubcategories.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {subsubcategories.map((ssub) => {
            const active = subsubcategory === ssub.slug;
            return (
              <button
                key={ssub.id}
                type="button"
                onClick={() => selectSubSubcategory(active ? '' : ssub.slug)}
                className={`shrink-0 rounded-[8px] border px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF] text-white dark:border-[#0A84FF] dark:bg-[#0A84FF]'
                    : 'border-black/[0.08] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7] hover:border-black/25'
                }`}
              >
                {pickLocalized(ssub.name, locale)}
              </button>
            );
          })}
        </div>
      )}

      {/* Active filter summary pills */}
      {activeFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1 rounded-[8px] bg-[#111111]/[0.06] dark:bg-white/[0.1] px-2.5 py-1 text-[12px] font-medium text-[#111111] dark:text-white hover:bg-[#111111]/[0.12] dark:hover:bg-white/[0.16] cursor-pointer transition-colors"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 opacity-60" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetAll}
            className="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline px-1.5 py-1 cursor-pointer"
          >
            {fText.clearAll}
          </button>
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

      {/* Main 12-col layout with Sticky Filter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[108px] mk-card p-4 border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] max-h-[calc(100vh-124px)] overflow-y-auto">
          {filterPanelContent}
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-9 space-y-5 min-w-0">
          {quotaError && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-950">
              {quotaError}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="mk-card overflow-hidden border border-black/[0.05] dark:border-white/[0.08]">
                  <div className="aspect-[4/5] mk-skeleton" />
                  <div className="p-3 space-y-2">
                    <div className="h-5 w-1/2 rounded mk-skeleton" />
                    <div className="h-4 w-5/6 rounded mk-skeleton" />
                    <div className="h-9 w-full rounded-[10px] mk-skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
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
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5">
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

      {/* Mobile Filters Slide-Over Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50 backdrop-blur-xs bz-backdrop"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-w-[350px] h-full bg-white dark:bg-[#1C1C1E] flex flex-col shadow-2xl bz-drawer-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <span className="font-display text-[17px] font-extrabold text-[#111111] dark:text-white">
                {ux.filtersTitle}
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">{filterPanelContent}</div>
            <div className="shrink-0 p-3.5 pb-safe border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full h-11 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] text-[14px] font-bold text-white cursor-pointer active:scale-[0.98] transition-transform"
              >
                {fText.applyFilters(total)}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
