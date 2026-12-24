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
      <div className="relative z-10 flex w-full max-w-[920px] flex-col bg-white md:m-6 md:max-h-[calc(100vh-3rem)] md:rounded-[20px] overflow-hidden border border-black/[0.08]">
        {/* Clean Neutral Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4 bg-white">
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#111111] leading-tight">
              {t(locale, 'catalogDrawerTitle')}
            </h2>
            <p className="text-[12px] text-[#6E737D] mt-0.5">{t(locale, 'catalogDrawerSub')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F0F1F4] hover:bg-[#E5E7EB] text-[#111111] transition-colors cursor-pointer"
            aria-label={t(locale, 'close')}
          >
            <X className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>

        {/* Two-Column Mega Menu */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          <div className="w-full md:w-[272px] shrink-0 border-b md:border-b-0 md:border-r border-black/[0.06] bg-[#F5F5F7] p-2.5 md:overflow-y-auto">
            <ul className="space-y-0.5">
              {topCategories.map((cat) => {
                const isActive = activeCategory?.id === cat.id;
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveId(cat.id)}
                      onClick={() => setActiveId(cat.id)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[14px] transition-colors cursor-pointer min-h-[44px] ${
                        isActive
                          ? 'bg-white text-[#111111] font-semibold'
                          : 'text-[#6E737D] hover:bg-white/70 hover:text-[#111111]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <CategoryCustomIcon slug={cat.slug} className="w-[18px] h-[18px] shrink-0" />
                        <span className="truncate">{pickLocalized(cat.name, locale)}</span>
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#111111]' : 'text-[#8C919B]'}`}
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
              className="mt-3 flex w-full items-center justify-center rounded-[12px] bg-[#111111] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#262626] transition-colors"
            >
              {t(locale, 'allCategories')}
            </Link>
          </div>

          {activeCategory && (
            <div className="flex-1 p-5 md:overflow-y-auto bg-white">
              <div className="mb-5 flex items-center justify-between gap-4 rounded-[16px] bg-[#F0F1F4] p-4">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#6E737D]">
                    {t(locale, 'chooseSubcategory')}
                  </p>
                  <h3 className="font-display text-[22px] font-bold text-[#111111] mt-0.5 leading-tight">
                    {pickLocalized(activeCategory.name, locale)}
                  </h3>
                  <Link
                    to={`/category/${activeCategory.slug}`}
                    onClick={onClose}
                    className="mt-3 inline-flex items-center gap-1 rounded-[10px] bg-[#111111] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#262626] transition-colors"
                  >
                    {t(locale, 'viewAll')}
                    <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[12px] bg-white">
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
                    className="flex items-center justify-between rounded-[12px] bg-[#F5F5F7] px-4 py-3 text-[14px] font-medium text-[#111111] hover:bg-[#EAECEF] transition-colors min-h-[44px]"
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
