import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Locale } from '../lib/types';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  locale: Locale;
  onPageChange: (nextPage: number) => void;
  scrollToTop?: boolean;
  className?: string;
}

const LABELS: Record<Locale, { prev: string; next: string; of: string; shown: string }> = {
  ru: { prev: 'Назад', next: 'Дальше', of: 'из', shown: 'Показано' },
  tg: { prev: 'Қафо', next: 'Баъдӣ', of: 'аз', shown: 'Намоиш' },
  'uz-Latn': { prev: 'Oldingi', next: 'Keyingi', of: '/', shown: 'Ko‘rsatildi' },
  'uz-Cyrl': { prev: 'Олдинги', next: 'Кейинги', of: '/', shown: 'Кўрсатилди' },
  en: { prev: 'Prev', next: 'Next', of: 'of', shown: 'Showing' },
};

function buildPageList(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) pages.push('ellipsis');
  for (let i = left; i <= right; i += 1) pages.push(i);
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  locale,
  onPageChange,
  scrollToTop = true,
  className = '',
}: PaginationProps) {
  if (totalItems <= pageSize || totalPages <= 1) return null;

  const l = LABELS[locale] || LABELS.ru;
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(totalItems, safePage * pageSize);
  const pageList = buildPageList(safePage, totalPages);

  const go = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    if (clamped === safePage) return;
    onPageChange(clamped);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 ${className}`}
    >
      <p className="text-[12px] text-[#6E737D] tabular-nums order-2 sm:order-1">
        {l.shown} <span className="font-semibold text-[#111111]">{from}–{to}</span> {l.of}{' '}
        <span className="font-semibold text-[#111111]">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5 order-1 sm:order-2">
        <button
          type="button"
          onClick={() => go(safePage - 1)}
          disabled={safePage <= 1}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-[10px] border border-black/[0.08] bg-white text-[12px] font-semibold text-[#111111] hover:bg-[#F0F1F4] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          <span className="hidden xs:inline sm:inline">{l.prev}</span>
        </button>

        {/* Compact counter on narrow phones */}
        <span className="sm:hidden px-3 text-[12px] font-mono font-semibold text-[#111111] tabular-nums">
          {safePage} / {totalPages}
        </span>

        {/* Full page buttons on tablet & desktop */}
        <div className="hidden sm:flex items-center gap-1">
          {pageList.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1.5 text-[12px] text-[#8C919B]">
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => go(entry)}
                aria-current={entry === safePage ? 'page' : undefined}
                className={`h-9 min-w-9 px-2.5 rounded-[10px] text-[12px] font-semibold tabular-nums transition cursor-pointer ${
                  entry === safePage
                    ? 'bg-[#111111] text-white'
                    : 'border border-black/[0.08] bg-white text-[#111111] hover:bg-[#F0F1F4]'
                }`}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => go(safePage + 1)}
          disabled={safePage >= totalPages}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-[10px] border border-black/[0.08] bg-white text-[12px] font-semibold text-[#111111] hover:bg-[#F0F1F4] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <span className="hidden xs:inline sm:inline">{l.next}</span>
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </nav>
  );
}
