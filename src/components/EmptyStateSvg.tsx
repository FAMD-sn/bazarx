import parcelIcon from '../assets/images/icon3d_empty_parcel_1798397404650.jpg';
import chatIcon from '../assets/images/icon3d_direct_chat_1798397404823.jpg';
import shieldIcon from '../assets/images/icon3d_verified_shield_1798397404950.jpg';

export type EmptyStateVariant = 'parcel' | 'chat' | 'shield';

interface EmptyStateSvgProps {
  className?: string;
  variant?: EmptyStateVariant;
}

const VARIANT_SRC: Record<EmptyStateVariant, string> = {
  parcel: parcelIcon,
  chat: chatIcon,
  shield: shieldIcon,
};

export function EmptyStateSvg({ className = 'w-20 h-20', variant = 'parcel' }: EmptyStateSvgProps) {
  return (
    <div
      className={`overflow-hidden rounded-[22%] bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.1] shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={VARIANT_SRC[variant]}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
