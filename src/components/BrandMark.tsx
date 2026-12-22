export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="9" fill="#111111" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
      <path
        d="M11 9.5h7.4c3 0 4.8 1.5 4.8 3.9 0 1.5-.8 2.6-2.2 3.2 1.8.5 2.9 1.8 2.9 3.6 0 2.7-2.1 4.3-5.3 4.3H11v-15zm3.8 5.6h2.9c1.1 0 1.7-.5 1.7-1.3 0-.9-.6-1.3-1.7-1.3h-2.9v2.6zm0 6.4h3.3c1.2 0 1.8-.5 1.8-1.5 0-.9-.6-1.5-1.8-1.5h-3.3v3z"
        fill="#FFFFFF"
      />
      <circle cx="26.5" cy="10.2" r="2.2" fill="#FF2E4C" />
    </svg>
  );
}
