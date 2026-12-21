import crypto from 'node:crypto';
import { hmacHex, timingSafeStringEqual } from './auth.ts';
import type { ManualPaymentOrder } from './types.ts';

export interface TelegramConfigStatus {
  botConfigured: boolean;
  botUsername: string | null;
  webhookSecretConfigured: boolean;
  moderatorCount: number;
  alifCardConfigured: boolean;
  alifCardMask: string | null;
  alifCardHolder: string | null;
  pollingActive: boolean;
  webhookActive: boolean;
  mode: 'webhook' | 'polling' | 'unconfigured' | 'idle';
}

export interface TelegramDiagnostics {
  botConfigured: boolean;
  botOk: boolean;
  botUsername: string | null;
  botFirstName: string | null;
  webhookSecretConfigured: boolean;
  moderatorCount: number;
  pollingActive: boolean;
  webhookUrl: string | null;
  pendingUpdateCount: number;
  lastErrorMessage: string | null;
  lastPollError: string | null;
  mode: 'webhook' | 'polling' | 'unconfigured' | 'idle';
  suggestedWebhookUrl: string | null;
}

let cachedBotUsername: string | null = null;
let cachedBotFirstName: string | null = null;
let pollingActive = false;
let pollingAbort = false;
let webhookActiveUrl: string | null = null;
let lastPollError: string | null = null;
let pollOffset = 0;

function getBotToken(): string {
  return process.env.TELEGRAM_BOT_TOKEN?.trim() || '';
}

export function getTelegramConfig(): TelegramConfigStatus {
  const token = getBotToken();
  const envUsername = process.env.TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, '') || '';
  const username = envUsername || cachedBotUsername || '';
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || '';
  const modIds = getModeratorChatIds();
  const cardRaw = (process.env.ALIF_CARD_NUMBER?.trim() || '').replace(/\D/g, '');
  const cardHolder = process.env.ALIF_CARD_HOLDER?.trim() || '';

  const mask =
    cardRaw.length >= 12
      ? `${cardRaw.slice(0, 4)} •••• •••• ${cardRaw.slice(-4)}`
      : null;

  const botConfigured = token.length > 10;
  const webhookActive = Boolean(webhookActiveUrl);
  const mode: TelegramConfigStatus['mode'] = !botConfigured
    ? 'unconfigured'
    : webhookActive
      ? 'webhook'
      : pollingActive
        ? 'polling'
        : 'idle';

  return {
    botConfigured,
    botUsername: username || null,
    webhookSecretConfigured: webhookSecret.length >= 12,
    moderatorCount: modIds.length,
    alifCardConfigured: cardRaw.length >= 12,
    alifCardMask: mask,
    alifCardHolder: cardHolder || null,
    pollingActive,
    webhookActive,
    mode,
  };
}

export function getAlifCardDetailsForActiveOrder(): {
  configured: boolean;
  cardNumberFormatted: string | null;
  cardMask: string;
  holderName: string;
} {
  const raw = (process.env.ALIF_CARD_NUMBER?.trim() || '').replace(/\D/g, '');
  const holder = process.env.ALIF_CARD_HOLDER?.trim() || '';
  if (raw.length < 12) {
    return {
      configured: false,
      cardNumberFormatted: null,
      cardMask: 'NOT_CONFIGURED',
      holderName: holder || 'Configure ALIF_CARD_NUMBER in server Secrets',
    };
  }
  const formatted = raw.replace(/(.{4})/g, '$1 ').trim();
  return {
    configured: true,
    cardNumberFormatted: formatted,
    cardMask: `${raw.slice(0, 4)} •••• •••• ${raw.slice(-4)}`,
    holderName: holder || 'BAZARX Recipient',
  };
}

export function getModeratorChatIds(): string[] {
  const raw = process.env.TELEGRAM_MODERATOR_CHAT_IDS?.trim() || '';
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^-?\d+$/.test(s));
}

export function verifyTelegramWebhookSecret(headerValue?: string): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || '';
  if (!expected || !headerValue) return false;
  return timingSafeStringEqual(expected, headerValue.trim());
}

export function buildSignedCallbackData(
  action: 'pay_ok' | 'pay_no' | 'biz_ok' | 'biz_no',
  targetId: string
): string {
  const sig = hmacHex(`${action}:${targetId}`).slice(0, 12);
  return `${action}:${targetId}:${sig}`;
}

export function verifySignedCallbackData(data: string): {
  valid: boolean;
  action?: 'pay_ok' | 'pay_no' | 'biz_ok' | 'biz_no';
  targetId?: string;
} {
  const parts = data.split(':');
  if (parts.length !== 3) return { valid: false };
  const [action, targetId, sig] = parts;
  if (!['pay_ok', 'pay_no', 'biz_ok', 'biz_no'].includes(action)) {
    return { valid: false };
  }
  const expected = hmacHex(`${action}:${targetId}`).slice(0, 12);
  if (!timingSafeStringEqual(expected, sig)) return { valid: false };
  return {
    valid: true,
    action: action as 'pay_ok' | 'pay_no' | 'biz_ok' | 'biz_no',
    targetId,
  };
}

export async function telegramApiCall(
  method: string,
  body: Record<string, unknown> = {}
): Promise<{ ok: boolean; result?: unknown; description?: string }> {
  const token = getBotToken();
  if (!token) {
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN not configured' };
  }
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return (await res.json()) as { ok: boolean; result?: unknown; description?: string };
}

export async function resolveBotIdentity(): Promise<{
  ok: boolean;
  username: string | null;
  firstName: string | null;
  error?: string;
}> {
  const token = getBotToken();
  if (!token) {
    return { ok: false, username: null, firstName: null, error: 'TELEGRAM_BOT_TOKEN not configured' };
  }
  try {
    const info = await telegramApiCall('getMe');
    if (info.ok && info.result && typeof info.result === 'object') {
      const r = info.result as { username?: string; first_name?: string };
      cachedBotUsername = r.username || cachedBotUsername;
      cachedBotFirstName = r.first_name || cachedBotFirstName;
      return { ok: true, username: cachedBotUsername, firstName: cachedBotFirstName };
    }
    return {
      ok: false,
      username: cachedBotUsername,
      firstName: cachedBotFirstName,
      error: info.description || 'Failed to resolve Telegram bot identity',
    };
  } catch (err) {
    return {
      ok: false,
      username: cachedBotUsername,
      firstName: cachedBotFirstName,
      error: err instanceof Error ? err.message : 'Network error calling getMe',
    };
  }
}

export async function getTelegramDiagnostics(publicBaseUrl?: string): Promise<TelegramDiagnostics> {
  const cfg = getTelegramConfig();
  const suggestedWebhookUrl = publicBaseUrl
    ? `${publicBaseUrl.replace(/\/$/, '')}/api/telegram/webhook`
    : process.env.APP_URL
      ? `${process.env.APP_URL.replace(/\/$/, '')}/api/telegram/webhook`
      : null;

  if (!cfg.botConfigured) {
    return {
      botConfigured: false,
      botOk: false,
      botUsername: null,
      botFirstName: null,
      webhookSecretConfigured: cfg.webhookSecretConfigured,
      moderatorCount: cfg.moderatorCount,
      pollingActive: false,
      webhookUrl: null,
      pendingUpdateCount: 0,
      lastErrorMessage: 'TELEGRAM_BOT_TOKEN is not set in server Secrets.',
      lastPollError: null,
      mode: 'unconfigured',
      suggestedWebhookUrl,
    };
  }

  const me = await resolveBotIdentity();
  let webhookUrl: string | null = null;
  let pendingUpdateCount = 0;
  let lastErrorMessage: string | null = me.ok ? null : me.error || null;

  try {
    const wh = await telegramApiCall('getWebhookInfo');
    if (wh.ok && wh.result && typeof wh.result === 'object') {
      const info = wh.result as {
        url?: string;
        pending_update_count?: number;
        last_error_message?: string;
      };
      webhookUrl = info.url?.trim() || null;
      webhookActiveUrl = webhookUrl;
      pendingUpdateCount = info.pending_update_count || 0;
      if (info.last_error_message) {
        lastErrorMessage = info.last_error_message;
      }
    }
  } catch (err) {
    lastErrorMessage = err instanceof Error ? err.message : 'Failed to inspect webhook info';
  }

  const mode: TelegramDiagnostics['mode'] = webhookUrl
    ? 'webhook'
    : pollingActive
      ? 'polling'
      : 'idle';

  return {
    botConfigured: true,
    botOk: me.ok,
    botUsername: me.username || cfg.botUsername,
    botFirstName: me.firstName,
    webhookSecretConfigured: cfg.webhookSecretConfigured,
    moderatorCount: cfg.moderatorCount,
    pollingActive,
    webhookUrl,
    pendingUpdateCount,
    lastErrorMessage,
    lastPollError,
    mode,
    suggestedWebhookUrl,
  };
}

export async function registerTelegramWebhook(publicUrl: string): Promise<{
  ok: boolean;
  webhookUrl?: string;
  description?: string;
}> {
  const token = getBotToken();
  if (!token) {
    return { ok: false, description: 'TELEGRAM_BOT_TOKEN is not configured.' };
  }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || '';
  if (secret.length < 12) {
    return {
      ok: false,
      description: 'TELEGRAM_WEBHOOK_SECRET (min 12 chars) must be set in Secrets before registering webhook.',
    };
  }
  const cleaned = publicUrl.replace(/\/$/, '');
  if (!cleaned.startsWith('https://')) {
    return { ok: false, description: 'Telegram requires an HTTPS public URL for webhooks.' };
  }
  const webhookUrl = `${cleaned}/api/telegram/webhook`;
  const res = await telegramApiCall('setWebhook', {
    url: webhookUrl,
    secret_token: secret,
    allowed_updates: ['message', 'callback_query'],
  });
  if (res.ok) {
    webhookActiveUrl = webhookUrl;
    pollingAbort = true;
    pollingActive = false;
    return { ok: true, webhookUrl };
  }
  return { ok: false, description: res.description || 'Telegram rejected setWebhook request.' };
}

export function stopTelegramPolling() {
  pollingAbort = true;
  pollingActive = false;
}

export async function startTelegramPolling(
  onUpdate: (update: Record<string, unknown>) => Promise<void>
) {
  const token = getBotToken();
  if (!token || process.env.TELEGRAM_POLLING === 'false') {
    return;
  }
  if (pollingActive) return;

  // Check if a webhook is already active; if so, do not conflict with getUpdates
  try {
    const wh = await telegramApiCall('getWebhookInfo');
    if (wh.ok && wh.result && typeof wh.result === 'object') {
      const info = wh.result as { url?: string };
      if (info.url && info.url.trim().length > 0) {
        webhookActiveUrl = info.url.trim();
        console.log(`Telegram bot using active webhook: ${webhookActiveUrl}`);
        return;
      }
    }
  } catch (err) {
    lastPollError = err instanceof Error ? err.message : 'Unable to check webhook state';
  }

  pollingAbort = false;
  pollingActive = true;
  lastPollError = null;
  console.log('Telegram bot getUpdates polling started (no active webhook configured).');

  const loop = async () => {
    while (!pollingAbort && getBotToken()) {
      try {
        const res = await telegramApiCall('getUpdates', {
          offset: pollOffset,
          timeout: 20,
          allowed_updates: ['message', 'callback_query'],
        });
        if (!res.ok) {
          lastPollError = res.description || 'getUpdates failed';
          // 409 means webhook was registered elsewhere — stop polling cleanly
          if (res.description && /conflict|webhook/i.test(res.description)) {
            pollingActive = false;
            return;
          }
          await new Promise((r) => setTimeout(r, 4000));
          continue;
        }
        lastPollError = null;
        const updates = Array.isArray(res.result)
          ? (res.result as Array<Record<string, unknown>>)
          : [];
        for (const u of updates) {
          const id = typeof u.update_id === 'number' ? u.update_id : undefined;
          if (id !== undefined && id >= pollOffset) {
            pollOffset = id + 1;
          }
          try {
            await onUpdate(u);
          } catch (err) {
            console.error('Telegram polled update handler error:', err);
          }
        }
      } catch (err) {
        lastPollError = err instanceof Error ? err.message : 'Polling network error';
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
    pollingActive = false;
  };

  loop().catch(() => {
    pollingActive = false;
  });
}

export async function downloadTelegramPhotoAsBuffer(
  fileId: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const token = getBotToken();
  if (!token) return null;
  const info = await telegramApiCall('getFile', { file_id: fileId });
  const filePath = (info.result as { file_path?: string } | undefined)?.file_path;
  if (!info.ok || !filePath) return null;
  const fileUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;
  const res = await fetch(fileUrl);
  if (!res.ok) return null;
  const arr = await res.arrayBuffer();
  const buffer = Buffer.from(arr);
  const lower = filePath.toLowerCase();
  const mimeType = lower.endsWith('.png')
    ? 'image/png'
    : lower.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
  return { buffer, mimeType };
}

export async function notifyModeratorsOfPayment(
  order: ManualPaymentOrder,
  storeName: string,
  userEmail: string,
  userPhone?: string
) {
  const mods = getModeratorChatIds();
  if (mods.length === 0 || !getBotToken()) return;

  const flagsLine =
    order.fraudFlags.length > 0 ? order.fraudFlags.join(', ') : 'NONE';
  const ocrLine = order.ocrAnalysis
    ? `OCR: ${order.ocrAnalysis.extractedAmount ?? '?'} ${order.ocrAnalysis.extractedCurrency ?? ''} | TxID: ${order.ocrAnalysis.extractedTxId ?? '—'} | Risk: ${order.fraudScore}/100`
    : `Risk: ${order.fraudScore}/100 (OCR unavailable or disabled)`;

  const caption = [
    `💳 BAZARX PAYMENT REVIEW`,
    `Order: ${order.orderCode}`,
    `Store: ${storeName} (${userEmail})`,
    `TG Phone: ${userPhone || 'Not verified'}`,
    `Purpose: ${order.purpose} — ${order.description}`,
    `Expected: ${order.exactAmountTjs.toFixed(2)} TJS (~$${order.amountUsd})`,
    `Claimed TxID: ${order.claimedTxId || '—'}`,
    `Hash: ${(order.receiptSha256 || '').slice(0, 14)}…`,
    ocrLine,
    `Flags: ${flagsLine}`,
  ].join('\n');

  const replyMarkup = {
    inline_keyboard: [
      [
        {
          text: '✅ Подтвердить и активировать',
          callback_data: buildSignedCallbackData('pay_ok', order.id),
        },
        {
          text: '❌ Отклонить',
          callback_data: buildSignedCallbackData('pay_no', order.id),
        },
      ],
    ],
  };

  for (const chatId of mods) {
    try {
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text: caption,
        reply_markup: replyMarkup,
      });
    } catch {
      // Non-fatal notification error
    }
  }
}

export async function notifyModeratorsOfBusiness(
  businessId: string,
  legalName: string,
  storeName: string,
  country: string,
  city: string,
  regNum: string,
  telegramPhone?: string,
  telegramVerified?: boolean
) {
  const mods = getModeratorChatIds();
  if (mods.length === 0 || !getBotToken()) return;

  const text = [
    `🏪 BAZARX BUSINESS REGISTRATION`,
    `Legal: ${legalName}`,
    `Store: ${storeName}`,
    `Reg #: ${regNum}`,
    `Location: ${country} / ${city}`,
    `Telegram: ${telegramVerified ? `VERIFIED (${telegramPhone})` : 'UNVERIFIED'}`,
  ].join('\n');

  const replyMarkup = {
    inline_keyboard: [
      [
        {
          text: '✅ Активировать магазин',
          callback_data: buildSignedCallbackData('biz_ok', businessId),
        },
        {
          text: '❌ Отклонить',
          callback_data: buildSignedCallbackData('biz_no', businessId),
        },
      ],
    ],
  };

  for (const chatId of mods) {
    try {
      await telegramApiCall('sendMessage', {
        chat_id: chatId,
        text,
        reply_markup: replyMarkup,
      });
    } catch {
      // Non-fatal
    }
  }
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function generateOrderCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = 'BX-';
  for (let i = 0; i < 6; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}
