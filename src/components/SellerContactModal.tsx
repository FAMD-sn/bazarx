import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { getUxCopy } from '../lib/sellerLandingI18n';
import type { StoreSummary } from '../lib/types';
import { ContactChannels, type ContactChannelKind } from './ContactChannels';

interface SellerContactModalProps {
  open: boolean;
  onClose: () => void;
  store: StoreSummary;
  productId: string;
  prefillText: string;
  onOpenChat: () => void;
  onChannelClick?: (channel: ContactChannelKind) => void;
}

export function SellerContactModal({
  open,
  onClose,
  store,
  productId,
  prefillText,
  onOpenChat,
  onChannelClick,
}: SellerContactModalProps) {
  const { locale } = useApp();
  const ux = getUxCopy(locale);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onAndroidBack = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('bazarx:android-back', onAndroidBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bazarx:android-back', onAndroidBack);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ux.contactSellerTitle}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#16161B] p-5 sm:p-6 shadow-2xl space-y-4 bz-enter pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-[18px] font-extrabold text-[#111111] dark:text-white leading-tight">
              {ux.contactSellerTitle}
            </h2>
            <p className="mt-1 text-[13px] text-[#6E737D] dark:text-[#A1A1AA]">
              <span className="font-semibold text-[#111111] dark:text-white">{store.name}</span> · {ux.contactSellerSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white hover:bg-[#E5E7EB] dark:hover:bg-white/[0.18] cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <ContactChannels
          contacts={store.contacts}
          productId={productId}
          prefillText={prefillText}
          onChannelClick={(ch) => {
            onChannelClick?.(ch);
          }}
          onOpenChat={() => {
            onClose();
            onOpenChat();
          }}
          showHeading={false}
          showNote
        />
      </div>
    </div>
  );
}
