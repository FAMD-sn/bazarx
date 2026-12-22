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
      `Hello!${params.orderCode ? ` Order ${params.orderCode} on BAZARX` : ' Order inquiry on BAZARX'}`,
      `Product: ${params.title}`,
      `SKU: ${params.sku}`,
      `Qty: ${params.quantity} × ${params.unitPrice.toLocaleString('en-US')} ${params.currency} = ${total.toLocaleString('en-US')} ${params.currency}`,
      ...(params.cityLabel ? [`Delivery city: ${params.cityLabel}`] : []),
      ...(params.comment?.trim() ? [`Note: ${params.comment.trim()}`] : []),
      ...(params.productUrl ? [`Link: ${params.productUrl}`] : []),
    ].join('\n');
  }
  return [
    `Здравствуйте!${params.orderCode ? ` Хочу оформить заказ ${params.orderCode} на BAZARX` : ' Хочу оформить заказ на BAZARX'}`,
    `Товар: ${params.title}`,
    `Артикул товара: ${params.sku}`,
    `Количество: ${params.quantity} шт. × ${params.unitPrice.toLocaleString('ru-RU')} ${params.currency} = ${total.toLocaleString('ru-RU')} ${params.currency}`,
    ...(params.cityLabel ? [`Город доставки: ${params.cityLabel}`] : []),
    ...(params.comment?.trim() ? [`Комментарий: ${params.comment.trim()}`] : []),
    ...(params.productUrl ? [`Ссылка: ${params.productUrl}`] : []),
  ].join('\n');
}
