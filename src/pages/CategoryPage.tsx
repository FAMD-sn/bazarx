import { useEffect, useState } from 'react';
import { ChevronRight } from '../components/BazarIcons';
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
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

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
      setLoadError(true);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError(false);
    const sp = new URLSearchParams({
      category: slug,
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (activeSubSlug) sp.set('subcategory', activeSubSlug);
    if (countryFilter !== 'ALL') sp.set('country', countryFilter);

    fetch(apiUrl(`/api/products?${sp.toString()}`))
      .then(async (r) => {
        const parsed = await safeParseJson<{ items?: ProductItem[]; total?: number; totalPages?: number }>(r);
        if (!active) return;
        if (!r.ok || !parsed.isJson || !parsed.data || !Array.isArray(parsed.data.items)) {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
          setLoadError(true);
          return;
        }
        setProducts(parsed.data.items);
        setTotal(typeof parsed.data.total === 'number' ? parsed.data.total : parsed.data.items.length);
        setTotalPages(
          typeof parsed.data.totalPages === 'number' ? Math.max(1, parsed.data.totalPages) : 1
        );
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setTotal(0);
          setTotalPages(1);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, activeSubSlug, countryFilter, page, retryTick]);

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    setSearchParams(next);
  };

  return (
    <main className="mk-container py-4 sm:py-6 space-y-4">
      <nav className="flex items-center gap-1.5 text-[12px] text-[#6E737D] dark:text-[#98989D]">
        <Link to="/" className="hover:text-[#111114] dark:hover:text-white">{t(locale, 'navHome')}</Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <Link to="/catalog" className="hover:text-[#111114] dark:hover:text-white">{t(locale, 'navCatalog')}</Link>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span className="font-semibold text-[#111114] dark:text-white">
          {category ? pickLocalized(category.name, locale) : slug}
        </span>
      </nav>

      {/* Clean Editorial Category Header */}
      <section className="rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08] p-5 sm:p-7 flex items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-[24px] sm:text-[32px] font-extrabold text-[#111114] dark:text-white leading-tight">
            {category ? pickLocalized(category.name, locale) : slug}
          </h1>
          <p className="text-[13px] text-[#8E8E93] tabular-nums">
            {total} {t(locale, 'itemsCount')}
          </p>
        </div>
        <div className="h-20 w-20 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[16px] bg-[#EFEFF4] dark:bg-[#2C2C2E]">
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
                ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                : 'bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.1] text-[#6E737D] dark:text-[#AEAEB2] hover:text-[#111114] dark:hover:text-white'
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
                  ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                  : 'bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.1] text-[#6E737D] dark:text-[#AEAEB2] hover:text-[#111114] dark:hover:text-white'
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
      ) : loadError ? (
        <div className="mk-card p-8 text-center flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08]">
          <h3 className="font-display text-[18px] font-bold text-[#111114] dark:text-white">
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
          <p className="mt-1 max-w-md text-[13px] text-[#6E737D] dark:text-[#98989D]">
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
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="mt-5 inline-flex items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[13px] font-semibold text-white cursor-pointer"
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
        <div className="mk-card p-10 text-center flex flex-col items-center bg-white dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.08]">
          <EmptyStateSvg className="w-20 h-20 mb-3" />
          <h3 className="font-display text-[18px] font-bold text-[#111114] dark:text-white">
            {t(locale, 'cleanLaunchTitle')}
          </h3>
          <p className="mt-1 max-w-md text-[13px] text-[#6E737D] dark:text-[#98989D]">{t(locale, 'cleanLaunchDesc')}</p>
          <Link
            to="/seller"
            className="mt-5 inline-flex items-center justify-center rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] px-5 h-11 text-[13px] font-semibold text-white"
          >
            {t(locale, 'cleanLaunchCta')}
          </Link>
        </div>
      )}
    </main>
  );
}
