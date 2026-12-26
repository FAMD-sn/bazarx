import { ArrowRight, FolderOpen, Package, Search, Store, Tag } from 'lucide-react';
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
  onViewAllResults: () => void;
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
      <span className="font-medium text-[#111114] dark:text-white">{match}</span>
      {after && <span className="font-normal text-[#6E737D] dark:text-[#AEAEB2]">{after}</span>}
    </>
  );
}

function countSuffix(count: number, locale: Locale): string {
  if (locale === 'en') return `${count} items`;
  if (locale === 'tg') return `${count} мол`;
  if (locale === 'uz-Latn') return `${count} ta`;
  if (locale === 'uz-Cyrl') return `${count} та`;
  return `${count} тов.`;
}

function skuPrefix(locale: Locale): string {
  if (locale === 'en') return 'SKU';
  if (locale === 'tg') return 'Арт.';
  if (locale === 'uz-Latn') return 'Art.';
  return 'Арт.';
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
  onViewAllResults,
}: SearchSuggestDropdownProps) {
  const hasSuggestions = suggestions.length > 0;
  const hasProducts = products.length > 0;
  const hasContent = hasSuggestions || hasProducts;
  if (!hasContent && !loading) return null;

  const suggestionsHeading =
    locale === 'en'
      ? 'SUGGESTIONS'
      : locale === 'tg'
        ? 'ПЕШНИҲОДҲО'
        : locale === 'uz-Latn'
          ? 'TAVSIYALAR'
          : locale === 'uz-Cyrl'
            ? 'ТАВСИЯЛАР'
            : 'ПОДСКАЗКИ';

  const productsHeading =
    locale === 'en'
      ? 'PRODUCTS'
      : locale === 'tg'
        ? 'МОЛҲО'
        : locale === 'uz-Latn'
          ? 'MAHSULOTLAR'
          : locale === 'uz-Cyrl'
            ? 'МАҲСУЛОТЛАР'
            : 'ТОВАРЫ';

  const allResultsLabel =
    locale === 'en'
      ? 'All results'
      : locale === 'tg'
        ? 'Ҳамаи натиҷаҳо'
        : locale === 'uz-Latn'
          ? 'Barcha natijalar'
          : locale === 'uz-Cyrl'
            ? 'Барча натижалар'
            : 'Все результаты';

  const noMatchesText =
    locale === 'en'
      ? 'Press Enter to search the full catalog'
      : locale === 'tg'
        ? 'Enter-ро пахш кунед барои ҷустуҷӯ'
        : 'Нажмите «Найти» для поиска по всему каталогу';

  const showTwoColumns = hasProducts;

  return (
    <div
      role="listbox"
      className={`absolute left-0 right-0 md:left-1/2 md:-translate-x-1/2 top-[calc(100%+8px)] z-50 ${
        showTwoColumns ? 'md:w-[min(820px,calc(100vw-2rem))]' : 'md:w-full'
      } max-h-[72dvh] md:max-h-[500px] overflow-y-auto md:overflow-hidden flex flex-col rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.12] shadow-[0_20px_56px_rgba(0,0,0,0.18)] dark:shadow-[0_22px_60px_rgba(0,0,0,0.62)] bz-pop-in`}
    >
      {correctedQuery && (
        <div className="px-4 py-2 text-[12px] text-[#6E737D] dark:text-[#98989D] border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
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

      <div
        className={`flex flex-col ${
          showTwoColumns ? 'md:flex-row' : ''
        } flex-1 min-h-0`}
      >
        {/* Left Column: Suggestions */}
        <div
          className={`${
            showTwoColumns
              ? 'md:w-[37%] md:shrink-0 border-b md:border-b-0 md:border-r border-black/[0.06] dark:border-white/[0.08]'
              : 'w-full'
          } p-2.5 sm:p-3.5 md:overflow-y-auto`}
        >
          <div className="px-2 pb-1.5 text-[11px] font-bold tracking-[0.04em] text-[#6E737D] dark:text-[#8E8E93]">
            {suggestionsHeading}
          </div>

          {loading && !hasContent ? (
            <div className="space-y-1.5 px-2 py-1">
              <div className="h-8 rounded-lg mk-skeleton" />
              <div className="h-8 rounded-lg mk-skeleton" />
              <div className="h-8 rounded-lg mk-skeleton" />
            </div>
          ) : hasSuggestions ? (
            <ul className="space-y-0.5">
              {suggestions.map((entry, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={`${entry.kind}-${entry.slug || entry.text}-${idx}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectSuggestion(entry);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-[11px] px-2.5 h-10 md:h-9 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#007AFF]/10 dark:bg-[#0A84FF]/20 text-[#007AFF] dark:text-[#0A84FF]'
                          : 'hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] text-[#111114] dark:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {entry.kind === 'category' ? (
                          <FolderOpen className="h-4 w-4 shrink-0 text-[#007AFF] dark:text-[#0A84FF]" strokeWidth={1.85} />
                        ) : entry.kind === 'store' ? (
                          <Store className="h-4 w-4 shrink-0 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={1.85} />
                        ) : entry.kind === 'brand' ? (
                          <Tag className="h-4 w-4 shrink-0 text-[#6E737D] dark:text-[#AEAEB2]" strokeWidth={1.85} />
                        ) : (
                          <Search className="h-4 w-4 shrink-0 text-[#8E8E93]" strokeWidth={1.85} />
                        )}
                        <span className="truncate text-[13.5px]">
                          {renderHighlighted(entry.text, correctedQuery || query)}
                        </span>
                      </span>
                      {typeof entry.count === 'number' && entry.count > 0 && (
                        <span className="shrink-0 text-[12px] text-[#8E8E93] tabular-nums whitespace-nowrap">
                          {countSuffix(entry.count, locale)}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-2 py-3 text-[13px] text-[#8E8E93]">{noMatchesText}</p>
          )}
        </div>

        {/* Right Column: Live Matching Products with SKU + right-aligned price */}
        {showTwoColumns && (
          <div className="flex-1 min-w-0 flex flex-col justify-between p-2.5 sm:p-3.5 md:overflow-y-auto">
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-bold tracking-[0.04em] text-[#6E737D] dark:text-[#8E8E93]">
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
                    className="w-full flex items-center justify-between gap-3 rounded-[12px] px-2 py-2 text-left hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="h-11 w-11 shrink-0 rounded-[10px] overflow-hidden bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-black/[0.04] dark:border-white/[0.06] flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-4.5 w-4.5 text-[#8E8E93]" strokeWidth={1.6} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13.5px] font-semibold text-[#111114] dark:text-white group-hover:text-[#007AFF] dark:group-hover:text-[#0A84FF] transition-colors">
                          {item.title}
                        </div>
                        <div className="truncate text-[11.5px] text-[#8E8E93] font-mono tabular-nums">
                          {skuPrefix(locale)} {item.sku}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right text-[13.5px] font-extrabold text-[#111114] dark:text-white tabular-nums whitespace-nowrap">
                      {formatMoney(item.price, item.currency, locale)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onViewAllResults();
              }}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 h-10 rounded-[12px] bg-[#007AFF]/[0.09] dark:bg-[#0A84FF]/[0.16] hover:bg-[#007AFF]/[0.15] dark:hover:bg-[#0A84FF]/[0.24] text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF] transition-colors cursor-pointer shrink-0"
            >
              <span>{allResultsLabel}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom full-width button when only suggestions column is shown */}
      {!showTwoColumns && query.trim().length > 0 && (
        <div className="p-2.5 pt-0 shrink-0">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onViewAllResults();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 h-10 rounded-[12px] bg-[#007AFF]/[0.09] dark:bg-[#0A84FF]/[0.16] hover:bg-[#007AFF]/[0.15] dark:hover:bg-[#0A84FF]/[0.24] text-[13.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF] transition-colors cursor-pointer"
          >
            <span>{allResultsLabel}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}
