import { useEffect, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { pickLocalized, t } from '../lib/i18n';
import { getCategoryVisual } from './CategoryVisuals';
import { CategoryCustomIcon } from './MarketplaceIcons';

interface CatalogDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CatalogDrawer({ open, onClose }: CatalogDrawerProps) {
  const { meta, locale } = useApp();
  const categories = meta?.categories || [];
  const topCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (open && topCategories.length > 0 && !topCategories.some((c) => c.id === activeId)) {
      setActiveId(topCategories[0].id);
    }
  }, [open, topCategories, activeId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onAndroidBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    window.addEventListener('bazarx:android-back', onAndroidBack);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bazarx:android-back', onAndroidBack);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeCategory = topCategories.find((c) => c.id === activeId) || topCategories[0];
  const subCategories = activeCategory
    ? categories
        .filter((c) => c.parentId === activeCategory.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  const visual = getCategoryVisual(activeCategory?.slug);

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label={t(locale, 'catalogDrawerTitle')}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 flex h-[100dvh] md:h-auto w-full max-w-[920px] flex-col bg-white dark:bg-[#141417] pt-safe pb-safe md:py-0 md:m-6 md:max-h-[calc(100dvh-3rem)] md:rounded-[20px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1]">
        {/* Clean Neutral Header */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.07] dark:border-white/[0.08] px-4 sm:px-5 py-3.5 sm:py-4 bg-white dark:bg-[#141417] shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-[18px] font-bold text-[#111111] dark:text-white leading-tight truncate">
              {t(locale, 'catalogDrawerTitle')}
            </h2>
            <p className="text-[12px] text-[#6E737D] dark:text-[#A1A1AA] mt-0.5 truncate">{t(locale, 'catalogDrawerSub')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F0F1F4] dark:bg-white/[0.08] hover:bg-[#E5E7EB] dark:hover:bg-white/[0.14] text-[#111111] dark:text-white transition-colors cursor-pointer"
            aria-label={t(locale, 'close')}
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>

        {/* Two-Column Mega Menu (horizontal swipe categories on mobile) */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          <div className="w-full md:w-[272px] shrink-0 border-b md:border-b-0 md:border-r border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#1B1B20] p-2.5 md:overflow-y-auto">
            <ul className="flex md:block gap-2 md:gap-0 overflow-x-auto md:overflow-visible no-scrollbar pb-1 md:pb-0 md:space-y-0.5">
              {topCategories.map((cat) => {
                const isActive = activeCategory?.id === cat.id;
                return (
                  <li key={cat.id} className="shrink-0 md:shrink">
                    <button
                      type="button"
                      onMouseEnter={() => setActiveId(cat.id)}
                      onClick={() => setActiveId(cat.id)}
                      className={`flex md:w-full items-center justify-between gap-2 md:gap-2.5 rounded-[12px] px-3.5 md:px-3 py-2.5 text-left text-[13px] md:text-[14px] whitespace-nowrap md:whitespace-normal transition-colors cursor-pointer min-h-[44px] ${
                        isActive
                          ? 'bg-[#111111] text-white md:bg-white md:text-[#111111] dark:bg-white dark:text-[#111111] md:dark:bg-white/[0.12] md:dark:text-white font-semibold shadow-xs md:shadow-none'
                          : 'bg-white md:bg-transparent dark:bg-white/[0.06] md:dark:bg-transparent text-[#3F434A] md:text-[#6E737D] dark:text-[#D4D4D8] hover:bg-white/70 md:dark:hover:bg-white/[0.08] hover:text-[#111111] dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 md:gap-2.5 min-w-0">
                        <CategoryCustomIcon slug={cat.slug} className="w-[18px] h-[18px] shrink-0" />
                        <span className="truncate">{pickLocalized(cat.name, locale)}</span>
                      </span>
                      <ChevronRight
                        className={`hidden md:block h-4 w-4 shrink-0 ${isActive ? 'text-[#111111] dark:text-white' : 'text-[#8C919B]'}`}
                        strokeWidth={1.75}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <Link
              to="/catalog"
              onClick={onClose}
              className="mt-2.5 md:mt-3 flex min-h-[44px] w-full items-center justify-center rounded-[12px] bg-[#111111] dark:bg-white px-4 py-2.5 text-[13px] font-semibold text-white dark:text-[#111111] hover:bg-[#262626] dark:hover:bg-[#E5E7EB] transition-colors"
            >
              {t(locale, 'allCategories')}
            </Link>
          </div>

          {activeCategory && (
            <div className="flex-1 p-4 sm:p-5 md:overflow-y-auto bg-white dark:bg-[#141417]">
              <div className="mb-4 sm:mb-5 flex items-center justify-between gap-3 sm:gap-4 rounded-[16px] bg-[#F0F1F4] dark:bg-white/[0.06] p-3.5 sm:p-4">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#6E737D] dark:text-[#A1A1AA]">
                    {t(locale, 'chooseSubcategory')}
                  </p>
                  <h3 className="font-display text-[20px] sm:text-[22px] font-bold text-[#111111] dark:text-white mt-0.5 leading-tight break-words">
                    {pickLocalized(activeCategory.name, locale)}
                  </h3>
                  <Link
                    to={`/category/${activeCategory.slug}`}
                    onClick={onClose}
                    className="mt-3 inline-flex min-h-[40px] md:min-h-0 items-center gap-1 rounded-[10px] bg-[#111111] dark:bg-white px-3.5 py-2 text-[12px] font-semibold text-white dark:text-[#111111] hover:bg-[#262626] dark:hover:bg-[#E5E7EB] transition-colors"
                  >
                    {t(locale, 'viewAll')}
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
                <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[12px] bg-white dark:bg-[#1E1E25]">
                  <img
                    src={visual.image}
                    alt={pickLocalized(activeCategory.name, locale)}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subCategories.map((sub) => (
                  <Link
                    key={sub.id}
                    to={`/category/${activeCategory.slug}?subcategory=${sub.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F5F5F7] dark:bg-white/[0.06] px-4 py-3 text-[14px] font-medium text-[#111111] dark:text-[#F4F4F5] hover:bg-[#EAECEF] dark:hover:bg-white/[0.12] transition-colors min-h-[48px] md:min-h-[44px]"
                  >
                    <span className="truncate">{pickLocalized(sub.name, locale)}</span>
                    <ChevronRight className="h-4 w-4 text-[#8C919B] shrink-0" strokeWidth={1.75} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
