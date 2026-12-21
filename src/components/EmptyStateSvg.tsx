export function EmptyStateSvg({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <rect width="80" height="80" rx="20" fill="#F0F1F4" />
      <path
        d="M28 31v-4c0-6.6 5.4-12 12-12s12 5.4 12 12v4"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="21"
        y="31"
        width="38"
        height="31"
        rx="7"
        fill="#FFFFFF"
        stroke="#D1D5DB"
        strokeWidth="1.75"
      />
      <path d="M32 45h16M35 51h10" stroke="#9CA3AF" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
