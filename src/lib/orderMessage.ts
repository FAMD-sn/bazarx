import type { CurrencyCode, Locale } from './types';

export function buildPrefilledTelegramUrl(rawUrl: string | undefined, messageText: string): string | null {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.hostname.endsWith('t.me') || u.hostname.endsWith('telegram.me')) {
      u.searchParams.set('text', messageText);
    }
    return u.toString();
  } catch {
    return null;
  }
}

export function buildPrefilledWhatsAppUrl(rawUrl: string | undefined, messageText: string): string | null {
  if (!rawUrl) return null;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.hostname.endsWith('wa.me') || u.hostname.endsWith('whatsapp.com')) {
      u.searchParams.set('text', messageText);
    }
    return u.toString();
  } catch {
    return null;
  }
}

export function buildClientOrderDraft(params: {
  orderCode?: string;
  title: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  currency: CurrencyCode;
  cityLabel?: string;
  comment?: string;
  productUrl?: string;
  locale: Locale;
}): string {
  const total = params.quantity * params.unitPrice;
  if (params.locale === 'en') {
    return [
      params.orderCode
        ? `Order ${params.orderCode} · BAZARX`
        : 'Order inquiry · BAZARX',
      '',
      `Product: ${params.title}`,
      `SKU: ${params.sku}`,
      `Total: ${params.quantity} × ${params.unitPrice.toLocaleString('en-US')} = ${total.toLocaleString('en-US')} ${params.currency}`,
      ...(params.cityLabel ? [`City: ${params.cityLabel}`] : []),
      ...(params.comment?.trim() ? [`Note: ${params.comment.trim()}`] : []),
      ...(params.productUrl ? ['', params.productUrl] : []),
    ].join('\n');
  }
  return [
    params.orderCode
      ? `Заказ ${params.orderCode} · BAZARX`
      : 'Заявка на заказ · BAZARX',
    '',
    `Товар: ${params.title}`,
    `Артикул: ${params.sku}`,
    `Сумма: ${params.quantity} шт. × ${params.unitPrice.toLocaleString('ru-RU')} = ${total.toLocaleString('ru-RU')} ${params.currency}`,
    ...(params.cityLabel ? [`Город: ${params.cityLabel}`] : []),
    ...(params.comment?.trim() ? [`Комментарий: ${params.comment.trim()}`] : []),
    ...(params.productUrl ? ['', params.productUrl] : []),
  ].join('\n');
}
