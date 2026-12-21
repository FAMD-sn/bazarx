interface IconProps {
  className?: string;
}

/** Crisp 1.75px stroke catalog grid icon */
export function CatalogGridIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.75" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.75" stroke="currentColor" strokeWidth="1.75" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.75" stroke="currentColor" strokeWidth="1.75" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.75" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

/** Clean 1.75px stroke 0% Commission icon */
export function ZeroCommissionIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#F0F1F4" />
      <path d="M14 26L26 14" stroke="#111111" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="15" cy="15.5" r="2.75" stroke="#111111" strokeWidth="1.75" />
      <circle cx="25" cy="24.5" r="2.75" stroke="#111111" strokeWidth="1.75" />
    </svg>
  );
}

/** Clean 1.75px stroke Verified Shield icon */
export function VerifiedShieldIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#F0F1F4" />
      <path
        d="M20 9.5l-8.5 3.4v7.4c0 5.5 3.6 9.8 8.5 11.4 4.9-1.6 8.5-5.9 8.5-11.4v-7.4L20 9.5z"
        stroke="#111111"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 20.5l2.5 2.5 4.8-5.1"
        stroke="#0F8A43"
        strokeWidth="1.85"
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
      <rect width="40" height="40" rx="11" fill="#F0F1F4" />
      <path
        d="M12.5 13h15a2 2 0 012 2v9a2 2 0 01-2 2H18l-5.5 4.5V26h-.0a2 2 0 01-2-2v-9a2 2 0 012-2z"
        stroke="#111111"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M16 19.5h8" stroke="#111111" strokeWidth="1.75" strokeLinecap="round" />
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

/** Clean 1.75px monochrome category line icons */
export function CategoryCustomIcon({ slug, className = 'w-5 h-5' }: { slug: string; className?: string }) {
  switch (slug) {
    case 'electronics':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="4.5" width="13" height="9.5" rx="1.8" stroke="currentColor" strokeWidth="1.75" />
          <path d="M2 17h15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <rect x="16" y="8" width="5.5" height="11.5" rx="1.4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      );
    case 'wardrobe':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 4.5L12 7l3.5-2.5L20 7.5l-2.3 3.2-1.7-.7V19.5H8V10l-1.7.7L4 7.5l4.5-3z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 11.2L12 4l8.5 7.2V19a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 19v-7.8z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M9.5 20.5v-6.5h5v6.5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
      );
    case 'beauty-health-sport':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0112 7.8a3.9 3.9 0 017 2.6C19 15.6 12 20 12 20z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'family-leisure':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4.2l2.3 4.7 5.2.8-3.8 3.6.9 5.2-4.6-2.4-4.6 2.4.9-5.2-3.8-3.6 5.2-.8L12 4.2z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'classifieds':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.75" />
          <path d="M7.5 9.5h9M7.5 13h6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    default:
      return <CatalogGridIcon className={className} />;
  }
}
