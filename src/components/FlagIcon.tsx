import { Globe } from 'lucide-react';
import type { CountryCode, CurrencyCode, Locale } from '../lib/types';

export type FlagCode = 'ru' | 'tg' | 'uz' | 'en' | 'all';

export function flagCodeForLocale(locale: Locale): FlagCode {
  if (locale === 'ru') return 'ru';
  if (locale === 'tg') return 'tg';
  if (locale === 'uz-Latn' || locale === 'uz-Cyrl') return 'uz';
  return 'en';
}

export function flagCodeForCountry(country: CountryCode | 'ALL'): FlagCode {
  if (country === 'UZ') return 'uz';
  if (country === 'TJ') return 'tg';
  return 'all';
}

export function flagCodeForCurrency(currency: CurrencyCode): FlagCode {
  return currency === 'UZS' ? 'uz' : 'tg';
}

interface FlagIconProps {
  code: FlagCode;
  size?: number;
  className?: string;
}

/**
 * Crisp circular inline SVG flag icons (never relies on inconsistent OS emoji glyphs).
 */
export function FlagIcon({ code, size = 16, className = '' }: FlagIconProps) {
  if (code === 'all') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.12] text-[#111111] dark:text-white ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Globe style={{ width: Math.round(size * 0.68), height: Math.round(size * 0.68) }} strokeWidth={1.9} />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`inline-block shrink-0 rounded-full object-cover ring-1 ring-black/[0.1] dark:ring-white/[0.18] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={`bz-flag-clip-${code}`}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#bz-flag-clip-${code})`}>
        {code === 'ru' && (
          <>
            <rect width="24" height="8" y="0" fill="#FFFFFF" />
            <rect width="24" height="8" y="8" fill="#1C57B8" />
            <rect width="24" height="8" y="16" fill="#D52B1E" />
          </>
        )}
        {code === 'uz' && (
          <>
            <rect width="24" height="7.5" y="0" fill="#0099B5" />
            <rect width="24" height="1" y="7.5" fill="#CE1126" />
            <rect width="24" height="7" y="8.5" fill="#FFFFFF" />
            <rect width="24" height="1" y="15.5" fill="#CE1126" />
            <rect width="24" height="7.5" y="16.5" fill="#1EB53A" />
            <circle cx="6.2" cy="3.8" r="2.1" fill="#FFFFFF" />
            <circle cx="6.9" cy="3.8" r="1.75" fill="#0099B5" />
            <circle cx="10.2" cy="2.9" r="0.45" fill="#FFFFFF" />
            <circle cx="11.7" cy="2.9" r="0.45" fill="#FFFFFF" />
            <circle cx="10.2" cy="4.4" r="0.45" fill="#FFFFFF" />
            <circle cx="11.7" cy="4.4" r="0.45" fill="#FFFFFF" />
            <circle cx="13.2" cy="4.4" r="0.45" fill="#FFFFFF" />
          </>
        )}
        {code === 'tg' && (
          <>
            <rect width="24" height="6.8" y="0" fill="#CC0000" />
            <rect width="24" height="10.4" y="6.8" fill="#FFFFFF" />
            <rect width="24" height="6.8" y="17.2" fill="#006600" />
            <path d="M9.6 13.6h4.8l-.6-2.4-1.8 1.2-1.8-1.2-.6 2.4z" fill="#F8C300" />
            <circle cx="12" cy="9.2" r="0.55" fill="#F8C300" />
            <circle cx="10.3" cy="9.8" r="0.5" fill="#F8C300" />
            <circle cx="13.7" cy="9.8" r="0.5" fill="#F8C300" />
            <rect x="9.5" y="14.2" width="5" height="0.7" rx="0.35" fill="#F8C300" />
          </>
        )}
        {code === 'en' && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4.4" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2.2" />
            <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6.4" />
            <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.8" />
          </>
        )}
      </g>
    </svg>
  );
}
