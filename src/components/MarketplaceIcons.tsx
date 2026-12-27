interface IconProps {
  className?: string;
}

/** Crisp 1.75px duotone catalog grid mark */
export function CatalogGridIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="3.5"
        width="7"
        height="7"
        rx="2"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <rect
        x="13.5"
        y="13.5"
        width="7"
        height="7"
        rx="2"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
      />
    </svg>
  );
}

/** Clean 1.75px stroke 0% Commission icon */
export function ZeroCommissionIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="currentColor" fillOpacity="0.06" />
      <path d="M14 26L26 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="15" cy="15.5" r="2.75" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.12" />
      <circle cx="25" cy="24.5" r="2.75" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.12" />
    </svg>
  );
}

/** Clean 1.75px stroke Verified Shield icon */
export function VerifiedShieldIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="currentColor" fillOpacity="0.06" />
      <path
        d="M20 9.5l-8.5 3.4v7.4c0 5.5 3.6 9.8 8.5 11.4 4.9-1.6 8.5-5.9 8.5-11.4v-7.4L20 9.5z"
        stroke="currentColor"
        fill="currentColor"
        fillOpacity="0.09"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 20.5l2.5 2.5 4.8-5.1"
        stroke="#0F8A43"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Clean 1.75px stroke Direct Chat icon */
export function DirectChatIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="currentColor" fillOpacity="0.06" />
      <path
        d="M12.5 13h15a2 2 0 012 2v9a2 2 0 01-2 2H18l-5.5 4.5V26a2 2 0 01-2-2v-9a2 2 0 012-2z"
        stroke="currentColor"
        fill="currentColor"
        fillOpacity="0.09"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M16 19.5h8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Official Telegram Plane icon (flat #229ED9) */
export function TelegramPlaneIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#229ED9" />
      <path
        d="M17.2 7.4L5.8 11.8c-.7.3-.7.9-.1 1.1l2.9.9 6.7-4.2c.3-.2.6-.1.3.2l-5.4 4.9-.2 3c.3 0 .4-.1.6-.3l1.4-1.4 2.9 2.2c.5.3.9.1 1.1-.5l1.9-9.1c.2-.8-.3-1.1-.7-.9z"
        fill="white"
      />
    </svg>
  );
}

/** Bespoke quick-action icons for Catalog top cards */
export function QuickAllIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.2" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.9" cy="16.9" r="3.6" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function QuickStockIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 9.2L12 4.5l7.5 4.7v6.6L12 20.5l-7.5-4.7V9.2z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M4.5 9.2L12 13.8l7.5-4.6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9.5 11.4l1.6 1.5 3.2-3.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0" />
      <circle cx="17.8" cy="17.5" r="3.8" fill="currentColor" />
      <path d="M16.1 17.5l1.2 1.2 2.4-2.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function QuickSellerIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 9.5L6.2 4.8h11.6l1.7 4.7"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M4 9.5a2.6 2.6 0 005.2 0 2.6 2.6 0 005.6 0 2.6 2.6 0 005.2 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M5.5 12.2v6.6a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5v-6.6" stroke="currentColor" strokeWidth="1.7" />
      <rect x="9.8" y="14.5" width="4.4" height="5.8" rx="0.9" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Custom duotone Apple-HIG department marks (dark-mode safe) */
export function CategoryCustomIcon({ slug, className = 'w-5 h-5' }: { slug: string; className?: string }) {
  switch (slug) {
    case 'electronics':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.8" y="4.8" width="13.2" height="9.6" rx="2.1" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <path d="M2 17.5h12.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="15.2" y="8.2" width="6" height="11.3" rx="1.8" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="18.2" cy="17.1" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'wardrobe':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 4.4c1 1.6 2.2 2.4 3.5 2.4s2.5-.8 3.5-2.4l4.7 3-2.2 3.5-2-.9v9.2a1.3 1.3 0 01-1.3 1.3H9.3A1.3 1.3 0 018 19.2V10l-2 .9L3.8 7.4l4.7-3z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 6.8v3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 11.2L12 4l8.5 7.2v7.8a1.8 1.8 0 01-1.8 1.8H5.3a1.8 1.8 0 01-1.8-1.8v-7.8z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M9.6 20.8v-5.8a1 1 0 011-1h2.8a1 1 0 011 1v5.8" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9.5 10.2h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'beauty-health-sport':
    case 'beauty-sport':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20.2s-7.2-4.5-7.2-9.8A4.1 4.1 0 0112 7.5a4.1 4.1 0 017.2 2.9c0 5.3-7.2 9.8-7.2 9.8z"
            fill="currentColor"
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 9.8l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8.8-1.8z" fill="currentColor" />
        </svg>
      );
    case 'family-leisure':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.8l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3.8z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'classifieds':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <path d="M7.5 9.2h9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M7.5 13h5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="16.2" cy="14.5" r="1.7" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    default:
      return <CatalogGridIcon className={className} />;
  }
}

/**
 * Bespoke custom duotone SVG marks for every BazarX catalog subcategory.
 * Replaces generic icon-font glyphs with a cohesive crafted visual set.
 */
export function SubcategoryCustomIcon({ iconKey, className = 'w-[20px] h-[20px]' }: { iconKey?: string; className?: string }) {
  switch (iconKey) {
    case 'smartphone':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <rect x="9.5" y="5.1" width="5" height="1.4" rx="0.7" fill="currentColor" />
          <path d="M10.2 18.2h3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="11" rx="2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <path d="M2.2 17.5h19.6a.9.9 0 01-.8 1.3H3a.9.9 0 01-.8-1.3z" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M8.5 9.5h7M8.5 12.2h4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'headphones':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 14v-2a7.5 7.5 0 0115 0v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="3.5" y="13" width="4.4" height="6.8" rx="2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
          <rect x="16.1" y="13" width="4.4" height="6.8" rx="2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="12" cy="4.6" r="1" fill="currentColor" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="4.2" width="15" height="15.8" rx="2.6" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8 9h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8.8 12h6.4l-.6 4.4a1.4 1.4 0 01-1.4 1.2h-2.4a1.4 1.4 0 01-1.4-1.2L8.8 12z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="10.2" cy="6.6" r="0.9" fill="currentColor" />
          <circle cx="13.8" cy="6.6" r="0.9" fill="currentColor" />
        </svg>
      );
    case 'shirt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 4.2C9.4 5.7 10.6 6.5 12 6.5s2.6-.8 3.5-2.3l4.7 3-2.2 3.6-2-.9v9.4a1.2 1.2 0 01-1.2 1.2H9.2A1.2 1.2 0 018 19.3V9.9l-2 .9-2.2-3.6 4.7-3z"
            fill="currentColor"
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 6.5v13.8" stroke="currentColor" strokeWidth="1.35" strokeDasharray="2 2.2" opacity="0.55" />
        </svg>
      );
    case 'footprints':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 15.8v-4.2l2.3-3.1c.6-.8 1.8-.6 2.2.3.9 2 2.8 3.4 5.2 3.9l4.3.9c1.9.4 3 1.6 3 3.2v.4a1.4 1.4 0 01-1.4 1.4H4.9a1.4 1.4 0 01-1.4-1.4z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M3.5 16h17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          <path d="M10.4 10.6l1.8-.9M12.6 12l1.6-.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'gem':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.2 4.8h9.6l3.7 4.9L12 19.8 3.5 9.7l3.7-4.9z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M3.5 9.7h17M8.8 9.7L12 19.8l3.2-10.1" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" opacity="0.75" />
          <path d="M9.6 4.8L8.8 9.7M14.4 4.8l.8 4.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5.5 13c0-4.2 2.9-7.5 6.5-7.5s6.5 3.3 6.5 7.5H5.5z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 13v5.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.5 19.3h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 3.2v2.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'armchair':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6.2 10.5V7.8A2.8 2.8 0 019 5h6a2.8 2.8 0 012.8 2.8v2.7" fill="currentColor" fillOpacity="0.13" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M4.2 11a1.8 1.8 0 011.8-1.8h.2a1.8 1.8 0 011.8 1.8v2.5h8V11a1.8 1.8 0 011.8-1.8h.2a1.8 1.8 0 011.8 1.8v4.8a2.2 2.2 0 01-2.2 2.2H6.4a2.2 2.2 0 01-2.2-2.2V11z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M6.5 18.2V20M17.5 18.2V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'spray':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6.5" y="9" width="8.5" height="11.5" rx="2.4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8.5 9V6.5h4.5V9M10.7 6.5V4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.7 4.5h3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="17.8" cy="4.2" r="0.9" fill="currentColor" />
          <circle cx="19.6" cy="6.6" r="0.8" fill="currentColor" opacity="0.7" />
          <circle cx="17.4" cy="7.4" r="0.7" fill="currentColor" opacity="0.55" />
        </svg>
      );
    case 'sprout':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20v-8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M8 20h8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path
            d="M12 12.2C7.4 12.2 4.8 9.2 4.8 5c4.2 0 7.2 2.6 7.2 7.2z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M12 13.8c4.4 0 7-2.6 7-6.6-4 0-7 2.4-7 6.6z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sparkles':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9L11 4z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M18.2 3.8l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z"
            fill="currentColor"
          />
          <circle cx="17.8" cy="18.2" r="1.4" fill="currentColor" fillOpacity="0.65" />
        </svg>
      );
    case 'heart-pulse':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20s-7.2-4.4-7.2-9.6A4.1 4.1 0 0112 7.5a4.1 4.1 0 017.2 2.9C19.2 15.6 12 20 12 20z"
            fill="currentColor"
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M7.6 12.2h2.2l1.2-2.2 2 4.2 1.2-2h2.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'dumbbell':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M8.5 12h7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <rect x="4.8" y="6.8" width="3.5" height="10.4" rx="1.4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
          <rect x="15.7" y="6.8" width="3.5" height="10.4" rx="1.4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
          <path d="M3 9.2v5.6M21 9.2v5.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'toy':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="7" width="17" height="11" rx="4.8" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.7" />
          <path d="M8.5 10.7v3.6M6.7 12.5h3.6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="15.2" cy="11.3" r="1.05" fill="currentColor" />
          <circle cx="17.5" cy="13.5" r="1.05" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 5.6A2 2 0 016.5 4h5v15.4h-5a2 2 0 00-2 1.1V5.6z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M19.5 5.6A2 2 0 0017.5 4h-5v15.4h5a2 2 0 012 1.1V5.6z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 4v15.4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.8 4.4l3.8 3.8L8.8 19l-4.6 1 1-4.6L15.8 4.4z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M13.6 6.6l3.8 3.8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 20h7.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'paw':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="6.2" cy="10.2" rx="1.8" ry="2.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="10.1" cy="6.8" rx="1.8" ry="2.4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="14.3" cy="6.8" rx="1.8" ry="2.4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="18" cy="10.2" rx="1.8" ry="2.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M12 12c-3 0-5.4 2.7-4.9 5.3.3 1.5 1.8 2.2 3.1 1.8.6-.2 1.2-.3 1.8-.3s1.2.1 1.8.3c1.3.4 2.8-.3 3.1-1.8.5-2.6-1.9-5.3-4.9-5.3z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 7.5c-1.8-1-4.8-1-6.2 1.4-1.6 2.8-.9 8.1 2.2 10.6 1.2.9 2.4.8 3.3.3.5-.3.9-.3 1.4 0 .9.5 2.1.6 3.3-.3 3.1-2.5 3.8-7.8 2.2-10.6-1.4-2.4-4.4-2.4-6.2-1.4z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 7.2c0-2 1.1-3.3 2.8-3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M12.2 5.4c1.6-.2 3-.1 3.7-1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.2 11.4L6.4 6.2A2 2 0 018.2 5h7.6a2 2 0 011.8 1.2l2.2 5.2"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="3" y="11" width="18" height="6.2" rx="2.1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="7.4" cy="14.1" r="1.05" fill="currentColor" />
          <circle cx="16.6" cy="14.1" r="1.05" fill="currentColor" />
          <path d="M6 17.2v2M18 17.2v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'building':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="3.8" width="10.2" height="16.4" rx="1.8" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.7" />
          <path d="M14.7 10.2h3.4a1.4 1.4 0 011.4 1.4v8.6H14.7" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <path d="M7.6 8h1.8M11 8h.7M7.6 11.5h1.8M11 11.5h.7M9.6 20.2v-3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'wrench':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.7 6.3a4.2 4.2 0 00-5.4 5.4l-5.1 5.1a1.9 1.9 0 002.7 2.7l5.1-5.1a4.2 4.2 0 005.4-5.4l-2.6 2.6-2.7-2.7 2.6-2.6z"
            fill="currentColor"
            fillOpacity="0.17"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="5.9" cy="18.1" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'electronics':
    case 'wardrobe':
    case 'home':
    case 'beauty-sport':
    case 'family-leisure':
    case 'classifieds':
      return <CategoryCustomIcon slug={iconKey} className={className} />;
    default:
      return <CatalogGridIcon className={className} />;
  }
}
