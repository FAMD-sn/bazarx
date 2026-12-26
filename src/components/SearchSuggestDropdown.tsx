import { ArrowUpLeft, FolderOpen, Search, Store, Tag } from 'lucide-react';
import { formatMoney } from '../lib/i18n';
import type { CurrencyCode, Locale } from '../lib/types';

export interface SuggestionEntry {
  text: string;
  kind: 'query' | 'category' | 'brand' | 'store';
  count?: number;
  slug?: string;
}

export interface SuggestProductPreview {
  id: string;
  slug: string;
  sku: string;
  title: string;
  price: number;
  currency: CurrencyCode;
  image: string | null;
}

interface SearchSuggestDropdownProps {
  query: string;
  correctedQuery?: string;
  suggestions: SuggestionEntry[];
  products: SuggestProductPreview[];
  activeIndex: number;
  loading: boolean;
  locale: Locale;
  onSelectSuggestion: (entry: SuggestionEntry) => void;
  onFillQuery: (text: string) => void;
  onSelectProduct: (slug: string) => void;
}

function renderHighlighted(text: string, query: string) {
  const q = query.trim();
  if (!q) return <span className="font-medium">{text}</span>;
  const lowerText = text.toLowerCase().replace(/ё/g, 'е');
  const lowerQuery = q.toLowerCase().replace(/ё/g, 'е');
  const idx = lowerText.indexOf(lowerQuery);
  if (idx < 0) {
    return <span className="font-semibold">{text}</span>;
  }
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <>
      {before && <span className="font-semibold">{before}</span>}
      <span className="font-normal text-[#6E737D] dark:text-[#AEAEB2]">{match}</span>
      {after && <span className="font-semibold">{after}</span>}
    </>
  );
}

export function SearchSuggestDropdown({
  query,
  correctedQuery,
  suggestions,
  products,
  activeIndex,
  loading,
  locale,
  onSelectSuggestion,
  onFillQuery,
  onSelectProduct,
}: SearchSuggestDropdownProps) {
  const hasContent = suggestions.length > 0 || products.length > 0;
  if (!hasContent && !loading) return null;

  const hintLabel = (kind: SuggestionEntry['kind']) => {
    if (kind === 'category') {
      return locale === 'en' ? 'Category' : locale === 'tg' ? 'Категория' : 'Категория';
    }
    if (kind === 'store') {
      return locale === 'en' ? 'Store' : locale === 'tg' ? 'Мағоза' : 'Магазин';
    }
    if (kind === 'brand') {
      return locale === 'en' ? 'Brand' : locale === 'tg' ? 'Бренд' : 'Бренд';
    }
    return '';
  };

  const productsHeading =
    locale === 'en'
      ? 'Matching products'
      : locale === 'tg'
        ? 'Молҳои мувофиқ'
        : locale === 'uz-Latn'
          ? 'Mos mahsulotlar'
          : locale === 'uz-Cyrl'
            ? 'Мос маҳсулотлар'
            : 'Подходящие товары';

  const popularHeading =
    locale === 'en'
      ? 'Popular searches'
      : locale === 'tg'
        ? 'Ҷустуҷӯҳои маъмул'
        : 'Популярные запросы';

  return (
    <div
      role="listbox"
      className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[68dvh] sm:max-h-[460px] overflow-y-auto overscroll-contain rounded-[18px] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_18px_48px_rgba(0,0,0,0.16)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)] py-1.5"
    >
      {!query.trim() && suggestions.length > 0 && (
        <div className="px-3.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#8E8E93]">
          {popularHeading}
        </div>
      )}

      {correctedQuery && (
        <div className="px-3.5 py-1.5 text-[12px] text-[#6E737D] dark:text-[#98989D]">
          {locale === 'en' ? 'Showing suggestions for ' : 'Показаны подсказки для '}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onFillQuery(correctedQuery);
            }}
            className="font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline cursor-pointer"
          >
            «{correctedQuery}»
          </button>
        </div>
      )}

      {suggestions.length > 0 && (
        <ul className="px-1.5">
          {suggestions.map((entry, idx) => {
            const isActive = idx === activeIndex;
            const label = hintLabel(entry.kind);
            return (
              <li key={`${entry.kind}-${entry.slug || entry.text}-${idx}`} role="option" aria-selected={isActive}>
                <div
                  className={`flex items-center justify-between gap-2 rounded-[11px] px-2.5 h-10 sm:h-9 transition-colors ${
                    isActive
                      ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/20'
                      : 'hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onSelectSuggestion(entry);
                    }}
                    className="flex flex-1 min-w-0 items-center gap-2.5 text-left h-full cursor-pointer"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#8E8E93]">
                      {entry.kind === 'category' ? (
                        <FolderOpen className="h-4 w-4 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={1.85} />
                      ) : entry.kind === 'store' ? (
                        <Store className="h-4 w-4 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={1.85} />
                      ) : entry.kind === 'brand' ? (
                        <Tag className="h-4 w-4 text-[#6E737D] dark:text-[#AEAEB2]" strokeWidth={1.85} />
                      ) : (
                        <Search className="h-4 w-4" strokeWidth={1.85} />
                      )}
                    </span>
                    <span className="truncate text-[14px] text-[#111114] dark:text-white">
                      {renderHighlighted(entry.text, correctedQuery || query)}
                    </span>
                    {(label || entry.count) && (
                      <span className="hidden sm:inline shrink-0 text-[11px] text-[#8E8E93] tabular-nums">
                        {label}
                        {label && entry.count ? ' · ' : ''}
                        {entry.count ? `${entry.count}` : ''}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label={entry.text}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onFillQuery(entry.text);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8E8E93] hover:text-[#111114] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.1] cursor-pointer"
                  >
                    <ArrowUpLeft className="h-4 w-4" strokeWidth={1.85} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {products.length > 0 && (
        <div className={`${suggestions.length > 0 ? 'mt-1.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]' : ''} px-1.5 pb-1`}>
          <div className="px-2.5 pb-1 text-[11px] font-semibold text-[#8E8E93]">
            {productsHeading}
          </div>
          <div className="space-y-0.5">
            {products.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelectProduct(item.slug);
                }}
                className="w-full flex items-center gap-3 rounded-[11px] px-2.5 py-1.5 text-left hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <div className="h-10 w-10 shrink-0 rounded-[9px] overflow-hidden bg-[#F2F2F7] dark:bg-[#2C2C2E] flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Search className="h-4 w-4 text-[#8E8E93]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-[#111114] dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF] tabular-nums">
                    {formatMoney(item.price, item.currency, locale)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
