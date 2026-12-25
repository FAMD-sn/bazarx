import bxLogoUrl from '../assets/images/logo_bx_mark.png';

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <img
      src={bxLogoUrl}
      alt="BAZARX"
      className={`shrink-0 object-contain select-none ${className}`}
      draggable={false}
    />
  );
}
