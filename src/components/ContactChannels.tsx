import { Check, Copy, Globe, Instagram, MessageCircle, MessageSquare, Music2, Phone, Send } from './BazarIcons';
import { useState } from 'react';
import { apiUrl } from '../lib/api';
import { useApp } from '../lib/appContext';
import { buildSafeExternalHref, buildSafeTelHref, extractHandlePreview } from '../lib/contacts';
import { isNativePlatform, openExternalUrl } from '../lib/native';
import { ordT } from '../lib/orderI18n';
import { buildPrefilledTelegramUrl, buildPrefilledWhatsAppUrl } from '../lib/orderMessage';
import type { StoreSummary } from '../lib/types';
import { uxT } from '../lib/uxI18n';

export type ContactChannelKind =
  | 'CHAT'
  | 'TELEGRAM'
  | 'WHATSAPP'
  | 'INSTAGRAM'
  | 'TIKTOK'
  | 'PHONE'
  | 'WEBSITE';

interface ContactChannelsProps {
  contacts?: StoreSummary['contacts'];
  productId?: string;
  prefillText?: string;
  onChannelClick?: (channel: ContactChannelKind) => void;
  onOpenChat?: () => void;
  compact?: boolean;
  showHeading?: boolean;
  showNote?: boolean;
  showPhoneCopy?: boolean;
}

export function ContactChannels({
  contacts,
  productId,
  prefillText,
  onChannelClick,
  onOpenChat,
  compact = false,
  showHeading = false,
  showNote = false,
  showPhoneCopy = true,
}: ContactChannelsProps) {
  const { locale, toast } = useApp();
  const [copied, setCopied] = useState(false);

  const trackClick = (channel: ContactChannelKind, copyOrderForSocial = false) => {
    if (copyOrderForSocial && prefillText) {
      navigator.clipboard?.writeText(prefillText).catch(() => {});
      toast(ordT(locale, 'orderSocialCopiedToast'), 'success');
    }
    if (onChannelClick) {
      onChannelClick(channel);
    } else if (productId) {
      fetch(apiUrl(`/api/products/${productId}/contact-click`), {
        method: 'POST',
        keepalive: true,
      }).catch(() => {});
    }
  };

  const handleExternalClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    channel: ContactChannelKind,
    copyOrderForSocial = false,
  ) => {
    trackClick(channel, copyOrderForSocial);
    if (isNativePlatform()) {
      e.preventDefault();
      void openExternalUrl(href);
    }
  };

  const telHref = buildSafeTelHref(contacts?.phone);
  const rawTelegram = buildSafeExternalHref(contacts?.telegram);
  const rawWhatsapp = buildSafeExternalHref(contacts?.whatsapp);
  const telegramHref = prefillText
    ? buildPrefilledTelegramUrl(rawTelegram || undefined, prefillText) || rawTelegram
    : rawTelegram;
  const whatsappHref = prefillText
    ? buildPrefilledWhatsAppUrl(rawWhatsapp || undefined, prefillText) || rawWhatsapp
    : rawWhatsapp;
  const instagramHref = buildSafeExternalHref(contacts?.instagram);
  const tiktokHref = buildSafeExternalHref(contacts?.tiktok);
  const websiteHref = buildSafeExternalHref(contacts?.website);

  const hasAnyExternal = Boolean(
    telHref || telegramHref || whatsappHref || instagramHref || tiktokHref || websiteHref,
  );

  const handleCopyPhone = async () => {
    if (!contacts?.phone) return;
    try {
      await navigator.clipboard.writeText(contacts.phone);
      setCopied(true);
      toast(uxT(locale, 'chPhoneCopied'), 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast(contacts.phone, 'info');
    }
  };

  const btnSize = compact ? 'h-9 px-3 text-[12px]' : 'h-11 px-3.5 text-[13px]';

  return (
    <div className="space-y-2.5">
      {showHeading && (
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-bold text-[#111114] dark:text-white">{uxT(locale, 'channelsHeading')}</h3>
        </div>
      )}

      <div className={`grid gap-2 ${compact ? 'flex flex-wrap' : 'grid-cols-2'}`}>
        {onOpenChat && (
          <button
            type="button"
            onClick={() => {
              onOpenChat();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#007AFF] dark:bg-[#0A84FF] font-semibold text-white hover:bg-[#0066D6] dark:hover:bg-[#409CFF] transition-colors cursor-pointer ${btnSize} ${
              !compact && !telHref ? 'col-span-2' : ''
            }`}
          >
            <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chChat')}</span>
          </button>
        )}

        {telHref && contacts?.phone && (
          <a
            href={telHref}
            onClick={(e) => handleExternalClick(e, telHref, 'PHONE', false)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] font-semibold text-[#111114] dark:text-white hover:bg-[#E5E5EA] dark:hover:bg-[#3A3A3C] transition-colors ${btnSize}`}
          >
            <Phone className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate tabular-nums">{compact ? uxT(locale, 'chCall') : contacts.phone}</span>
          </a>
        )}

        {telegramHref && (
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleExternalClick(e, telegramHref, 'TELEGRAM', false)}
            title={extractHandlePreview(telegramHref)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#229ED9] font-semibold text-white hover:bg-[#1B8CC2] transition-colors ${btnSize}`}
          >
            <Send className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chTelegram')}</span>
          </a>
        )}

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleExternalClick(e, whatsappHref, 'WHATSAPP', false)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#16A34A] font-semibold text-white hover:bg-[#15803D] transition-colors ${btnSize}`}
          >
            <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chWhatsApp')}</span>
          </a>
        )}

        {instagramHref && (
          <a
            href={instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleExternalClick(e, instagramHref, 'INSTAGRAM', true)}
            title={extractHandlePreview(instagramHref)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#3A3A3C] transition-colors ${btnSize}`}
          >
            <Instagram className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chInstagram')}</span>
          </a>
        )}

        {tiktokHref && (
          <a
            href={tiktokHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleExternalClick(e, tiktokHref, 'TIKTOK', true)}
            title={extractHandlePreview(tiktokHref)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#3A3A3C] transition-colors ${btnSize}`}
          >
            <Music2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chTikTok')}</span>
          </a>
        )}

        {websiteHref && (
          <a
            href={websiteHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleExternalClick(e, websiteHref, 'WEBSITE', true)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] font-semibold text-[#111114] dark:text-white hover:bg-[#F2F2F7] dark:hover:bg-[#3A3A3C] transition-colors ${btnSize}`}
          >
            <Globe className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{uxT(locale, 'chWebsite')}</span>
          </a>
        )}
      </div>

      {!hasAnyExternal && !onOpenChat && (
        <p className="text-[12px] text-[#6E737D] dark:text-[#98989D]">{uxT(locale, 'chNoChannels')}</p>
      )}

      {showPhoneCopy && telHref && contacts?.phone && !compact && (
        <button
          type="button"
          onClick={handleCopyPhone}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6E737D] dark:text-[#AEAEB2] hover:text-[#111114] dark:hover:text-white cursor-pointer transition-colors"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#0F8A43] dark:text-[#34D399]" strokeWidth={2} />
          ) : (
            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>{copied ? uxT(locale, 'chPhoneCopied') : uxT(locale, 'chCopyPhone')}</span>
        </button>
      )}

      {showNote && <p className="text-[12px] text-[#8E8E93]">{uxT(locale, 'channelsNote')}</p>}
    </div>
  );
}
