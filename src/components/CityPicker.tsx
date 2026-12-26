import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { pickLocalized } from '../lib/i18n';
import { ordT } from '../lib/orderI18n';
import type { CountryCode, Locale, RegionInfo } from '../lib/types';

function cityMatches(
  c: RegionInfo['cities'][number],
  q: string,
): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return (
    c.slug.toLowerCase().includes(needle) ||
    c.region.toLowerCase().includes(needle) ||
    c.name.ru.toLowerCase().includes(needle) ||
    c.name.tg.toLowerCase().includes(needle) ||
    c.name['uz-Latn'].toLowerCase().includes(needle) ||
    c.name['uz-Cyrl'].toLowerCase().includes(needle) ||
    c.name.en.toLowerCase().includes(needle)
  );
}

export function getCityLabel(
  regions: RegionInfo[],
  slug: string | undefined,
  locale: Locale,
): string {
  if (!slug) return '';
  if (slug === 'ALL') return ordT(locale, 'deliveryAllBoth');
  if (slug === 'ALL_TJ') return ordT(locale, 'deliveryAllTj');
  if (slug === 'ALL_UZ') return ordT(locale, 'deliveryAllUz');
  for (const r of regions) {
    const found = r.cities.find((c) => c.slug === slug);
    if (found) return pickLocalized(found.name, locale);
  }
  return slug;
}

export function formatDeliverySummary(
  regions: RegionInfo[],
  deliveryCities: string[] | undefined,
  locale: Locale,
): string {
  if (!deliveryCities || deliveryCities.length === 0) return ordT(locale, 'deliveryNotSpecified');
  if (deliveryCities.includes('ALL')) return ordT(locale, 'deliveryAllBoth');
  const labels = deliveryCities.map((slug) => getCityLabel(regions, slug, locale));
  if (labels.length <= 4) return labels.join(', ');
  return `${labels.slice(0, 4).join(', ')} +${labels.length - 4}`;
}

interface SearchableCitySelectProps {
  value: string;
  onChange: (slug: string, country?: CountryCode) => void;
  country?: CountryCode | '';
  allowEmpty?: boolean;
  emptyLabel?: string;
  placeholder?: string;
  className?: string;
}

export function SearchableCitySelect({
  value,
  onChange,
  country = '',
  allowEmpty = false,
  emptyLabel,
  placeholder,
  className = '',
}: SearchableCitySelectProps) {
  const { meta, locale } = useApp();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    const onBack = (e: Event) => {
      e.preventDefault();
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('bazarx:android-back', onBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('bazarx:android-back', onBack);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const regions = meta?.regions || [];

  const filtered = useMemo(() => {
    const targetRegions = country ? regions.filter((r) => r.country === country) : regions;
    return targetRegions
      .map((r) => ({
        ...r,
        cities: r.cities.filter((c) => cityMatches(c, search)),
      }))
      .filter((r) => r.cities.length > 0);
  }, [regions, country, search]);

  const currentLabel = value
    ? getCityLabel(regions, value, locale)
    : emptyLabel || placeholder || ordT(locale, 'citySelectPlaceholder');

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setSearch('');
        }}
        className="w-full flex items-center justify-between gap-2 rounded-[11px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C22] hover:bg-[#F5F5F7] dark:hover:bg-white/[0.08] px-3.5 h-[42px] text-[13px] text-left text-[#111111] dark:text-white transition-colors cursor-pointer"
      >
        <span className={`inline-flex items-center gap-1.5 truncate ${value ? 'font-medium' : 'text-[#6E737D] dark:text-[#A1A1AA]'}`}>
          <MapPin className="w-3.5 h-3.5 text-[#8C919B] shrink-0" strokeWidth={1.75} />
          <span className="truncate">{currentLabel}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-[#8C919B] shrink-0" strokeWidth={1.75} />
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 w-full sm:max-w-md bg-white dark:bg-[#1C1C1E] rounded-t-3xl sm:rounded-2xl max-h-[82dvh] flex flex-col overflow-hidden border border-black/[0.08] dark:border-white/[0.12] shadow-2xl bz-sheet">
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
              <h3 className="font-display text-[16px] font-bold text-[#111114] dark:text-white">
                {ordT(locale, 'citySelectPlaceholder')}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFEFF4] dark:bg-white/[0.1] text-[#111114] dark:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-3 border-b border-black/[0.05] dark:border-white/[0.08]">
              <div className="flex items-center gap-2 rounded-[11px] bg-[#EFEFF4] dark:bg-white/[0.08] px-3 h-10">
                <Search className="w-4 h-4 text-[#6E737D] dark:text-[#98989D] shrink-0" strokeWidth={1.75} />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={ordT(locale, 'citySearchPlaceholder')}
                  className="w-full bg-transparent text-[15px] sm:text-[14px] text-[#111114] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="text-[#8E8E93] hover:text-[#111114] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-y-auto overscroll-contain flex-1 p-2 pb-[max(1.75rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-2">
              {allowEmpty && !search.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[13px] cursor-pointer transition-colors ${
                    !value
                      ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white font-semibold'
                      : 'hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] text-[#111114] dark:text-white'
                  }`}
                >
                  <span>{emptyLabel || ordT(locale, 'allCitiesLabel')}</span>
                  {!value && <Check className="w-4 h-4" strokeWidth={2} />}
                </button>
              )}

              {filtered.length === 0 ? (
                <p className="py-10 text-center text-[13px] text-[#8E8E93]">
                  {ordT(locale, 'cityNoMatches')}
                </p>
              ) : (
                filtered.map((region) => (
                  <div key={region.country} className="space-y-0.5">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-[#8E8E93]">
                      {pickLocalized(region.name, locale)} ({region.country})
                    </div>
                    {region.cities.map((city) => {
                      const active = value === city.slug;
                      return (
                        <button
                          key={city.slug}
                          type="button"
                          onClick={() => {
                            onChange(city.slug, region.country);
                            setOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-left cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                              : 'hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] text-[#111114] dark:text-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className={`text-[14px] truncate ${active ? 'font-semibold' : 'font-medium'}`}>
                              {pickLocalized(city.name, locale)}
                            </div>
                            <div className={`text-[11px] truncate ${active ? 'text-white/75' : 'text-[#8E8E93]'}`}>
                              {city.region}
                            </div>
                          </div>
                          {active && <Check className="w-4 h-4 shrink-0" strokeWidth={2} />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

interface DeliveryCitiesPickerProps {
  value: string[];
  onChange: (next: string[]) => void;
  defaultCountry?: CountryCode;
}

export function DeliveryCitiesPicker({ value, onChange }: DeliveryCitiesPickerProps) {
  const { meta, locale } = useApp();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onBack = (e: Event) => {
      e.preventDefault();
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('bazarx:android-back', onBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('bazarx:android-back', onBack);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const regions = meta?.regions || [];

  const toggle = (slug: string) => {
    if (slug === 'ALL') {
      onChange(value.includes('ALL') ? [] : ['ALL']);
      return;
    }
    const base = value.filter((v) => v !== 'ALL');
    if (base.includes(slug)) {
      onChange(base.filter((v) => v !== slug));
    } else {
      onChange([...base, slug]);
    }
  };

  const filtered = useMemo(
    () =>
      regions
        .map((r) => ({ ...r, cities: r.cities.filter((c) => cityMatches(c, search)) }))
        .filter((r) => r.cities.length > 0),
    [regions, search],
  );

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5">
        {[
          { slug: 'ALL_TJ', label: ordT(locale, 'deliveryAllTj') },
          { slug: 'ALL_UZ', label: ordT(locale, 'deliveryAllUz') },
          { slug: 'ALL', label: ordT(locale, 'deliveryAllBoth') },
        ].map((preset) => {
          const active = value.includes(preset.slug);
          return (
            <button
              key={preset.slug}
              type="button"
              onClick={() => toggle(preset.slug)}
              className={`rounded-[9px] px-3 h-8 text-[12px] font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#007AFF] dark:bg-[#0A84FF] text-white'
                  : 'bg-[#EFEFF4] dark:bg-white/[0.08] text-[#111114] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-white/[0.14]'
              }`}
            >
              {active ? '✓ ' : ''}
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-[9px] border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 h-8 text-[12px] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] cursor-pointer"
        >
          + {ordT(locale, 'citySelectPlaceholder')}
        </button>
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(Array.isArray(value) ? value : []).slice(0, 8).map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => toggle(slug)}
              className="inline-flex items-center gap-1 rounded-[8px] bg-[#0F8A43]/[0.08] dark:bg-[#34D399]/[0.14] text-[#0F8A43] dark:text-[#34D399] px-2.5 py-1 text-[12px] font-semibold cursor-pointer hover:bg-[#0F8A43]/[0.14]"
            >
              <span>{getCityLabel(regions, slug, locale)}</span>
              <X className="w-3 h-3" strokeWidth={2} />
            </button>
          ))}
          {value.length > 8 && (
            <span className="text-[12px] font-semibold text-[#6E737D] dark:text-[#AEAEB2] tabular-nums">
              +{value.length - 8}
            </span>
          )}
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-medium text-[#8E8E93] hover:text-[#111114] dark:hover:text-white ml-1 cursor-pointer"
          >
            {ordT(locale, 'clearSelection')}
          </button>
        </div>
      )}

      {open && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full sm:max-w-md bg-white dark:bg-[#1C1C1E] rounded-t-3xl sm:rounded-2xl max-h-[82dvh] flex flex-col overflow-hidden border border-black/[0.08] dark:border-white/[0.12] shadow-2xl bz-sheet">
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <h3 className="font-display text-[16px] font-bold text-[#111114] dark:text-white">
                  {ordT(locale, 'deliveryTitle')}
                </h3>
                <p className="text-[11px] text-[#8E8E93] tabular-nums">
                  {ordT(locale, 'deliverySelectedCount')}: {value.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-[9px] bg-[#007AFF] dark:bg-[#0A84FF] text-white px-3.5 h-8 text-[12px] font-semibold cursor-pointer"
              >
                {ordT(locale, 'doneBtn')}
              </button>
            </div>

            <div className="p-3 border-b border-black/[0.05] dark:border-white/[0.08]">
              <div className="flex items-center gap-2 rounded-[11px] bg-[#EFEFF4] dark:bg-white/[0.08] px-3 h-10">
                <Search className="w-4 h-4 text-[#6E737D] dark:text-[#98989D] shrink-0" strokeWidth={1.75} />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={ordT(locale, 'citySearchPlaceholder')}
                  className="w-full bg-transparent text-[15px] sm:text-[14px] text-[#111114] dark:text-white placeholder:text-[#8E8E93] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-y-auto overscroll-contain flex-1 p-2 pb-[max(1.75rem,calc(env(safe-area-inset-bottom,0px)+1rem))] space-y-2">
              {filtered.map((region) => (
                <div key={region.country} className="space-y-0.5">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.04em] text-[#8E8E93]">
                    {pickLocalized(region.name, locale)} ({region.country})
                  </div>
                  {region.cities.map((city) => {
                    const active = value.includes(city.slug) || value.includes('ALL') || value.includes(region.country === 'TJ' ? 'ALL_TJ' : 'ALL_UZ');
                    return (
                      <button
                        key={city.slug}
                        type="button"
                        onClick={() => toggle(city.slug)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-left cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0F8A43]/[0.1] dark:bg-[#34D399]/[0.15] text-[#0F8A43] dark:text-[#34D399]'
                            : 'hover:bg-[#F2F2F7] dark:hover:bg-white/[0.08] text-[#111114] dark:text-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[14px] font-medium truncate">
                            {pickLocalized(city.name, locale)}
                          </div>
                          <div className="text-[11px] text-[#8E8E93] truncate">{city.region}</div>
                        </div>
                        {active && <Check className="w-4 h-4 shrink-0" strokeWidth={2} />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
