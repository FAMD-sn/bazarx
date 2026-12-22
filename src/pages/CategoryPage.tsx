import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getCategoryVisual } from '../components/CategoryVisuals';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import { apiUrl, isStaticWithoutApi, safeParseJson } from '../lib/api';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import type { ProductItem } from '../lib/types';

export function CategoryPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { meta, locale, countryFilter } = useApp();
  const activeSubSlug = searchParams.get('subcategory') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const PAGE_SIZE = 20;

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const allCategories = meta?.categories || [];
  const category = allCategories.find((c) => c.slug === slug);
  const subCategories = category
    ? allCategories
        .filter((c) => c.parentId === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  const visual = getCategoryVisual(category?.slug || slug);

  useEffect(() => {
    if (!slug) return;
    if (isStaticWithoutApi()) {
      setProducts([]);
      setTotal(0);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const sp = new URLSearchParams({
      category: slug,
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (activeSubSlug) sp.set('subcategory', activeSubSlug);
    if (countryFilter !== 'ALL') sp.set('country', countryFilter);

    fetch(apiUrl(`/api/products?${sp.toString()}`))
      .then((r) => safeParseJson<{ items?: ProductItem[]; total?: number; totalPages?: number }>(r))
      .then(({ isJson, data }) => {
        if (!active) return;
        setProducts(isJson && data && Array.isArray(data.items) ? data.items : []);
        setTotal(isJson && data && typeof data.total === 'number' ? data.total : 0);
        setTotalPages(
          isJson && data && typeof data.totalPages === 'number' ? Math.max(1, data.totalPages) : 1
        );
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, activeSubSlug, countryFilter, page]);

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    setSearchParams(next);
  };

  return (
    <main className="mk-container py-4 sm:py-6 space-y-4">
      <nav className="flex items-center gap-1.5 text-[12px] text-[#6E737D]">
        <Link to="/" className="hover:text-[#111111]">{t(locale, 'navHome')}</Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <Link to="/catalog" className="hover:text-[#111111]">{t(locale, 'navCatalog')}</Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span className="font-semibold text-[#111111]">
          {category ? pickLocalized(category.name, locale) : slug}
        </span>
      </nav>

      {/* Clean White Editorial Category Header */}
      <section className="rounded-[20px] bg-white border border-black/[0.05] p-5 sm:p-7 flex items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-[24px] sm:text-[32px] font-extrabold text-[#111111] leading-tight">
            {category ? pickLocalized(category.name, locale) : slug}
          </h1>
          <p className="text-[13px] text-[#8C919B] tabular-nums">
            {total} {t(locale, 'itemsCount')}
          </p>
        </div>
        <div className="h-20 w-20 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[16px] bg-[#F0F1F4]">
          <img
            src={visual.image}
            alt={category ? pickLocalized(category.name, locale) : slug}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {subCategories.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`shrink-0 rounded-full px-3.5 h-9 text-[13px] font-semibold transition-colors cursor-pointer ${
              !activeSubSlug
                ? 'bg-[#111111] text-white'
                : 'bg-white border border-black/[0.06] text-[#6E737D] hover:text-[#111111]'
            }`}
          >
            {t(locale, 'viewAll')}
          </button>
          {subCategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSearchParams({ subcategory: sub.slug })}
              className={`shrink-0 rounded-full px-3.5 h-9 text-[13px] font-semibold transition-colors cursor-pointer ${
                activeSubSlug === sub.slug
                  ? 'bg-[#111111] text-white'
                  : 'bg-white border border-black/[0.06] text-[#6E737D] hover:text-[#111111]'
              }`}
            >
              {pickLocalized(sub.name, locale)}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="mk-card p-2.5 sm:p-3 space-y-2.5">
              <div className="aspect-[4/5] rounded-[14px] mk-skeleton" />
              <div className="h-5 w-2/3 rounded-md mk-skeleton" />
              <div className="h-3.5 w-full rounded-md mk-skeleton" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 sm:gap-3.5">
            {products.map((product) => (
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
            {t(locale, 'cleanLaunchTitle')}
          </h3>
          <p className="mt-1 max-w-md text-[13px] text-[#6E737D]">{t(locale, 'cleanLaunchDesc')}</p>
          <Link
            to="/seller"
            className="mt-5 inline-flex items-center justify-center rounded-[12px] bg-[#111111] px-5 h-11 text-[13px] font-semibold text-white"
          >
            {t(locale, 'cleanLaunchCta')}
          </Link>
        </div>
      )}
    </main>
  );
}
