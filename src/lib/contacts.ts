import type { StoreSummary } from './types';

export function buildSafeTelHref(phone?: string): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^\d+]/g, '');
  if (cleaned.replace(/\D/g, '').length < 7) return null;
  return `tel:${cleaned}`;
}

export function buildSafeExternalHref(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

export function extractHandlePreview(url?: string): string {
  if (!url) return '';
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/^\/+|\/+$/g, '');
    if (!path) return u.hostname.replace(/^www\./, '');
    return path.startsWith('@') || path.startsWith('+') ? path : `@${path}`;
  } catch {
    return url;
  }
}

export function countStoreChannels(contacts?: StoreSummary['contacts']): number {
  if (!contacts) return 0;
  let count = 0;
  if (buildSafeTelHref(contacts.phone)) count += 1;
  if (buildSafeExternalHref(contacts.telegram)) count += 1;
  if (buildSafeExternalHref(contacts.whatsapp)) count += 1;
  if (buildSafeExternalHref(contacts.instagram)) count += 1;
  if (buildSafeExternalHref(contacts.tiktok)) count += 1;
  if (buildSafeExternalHref(contacts.website)) count += 1;
  return count;
}
