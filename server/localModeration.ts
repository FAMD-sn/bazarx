import type { CurrencyCode, ModerationStatus } from './types.ts';

export interface LocalModerationVerdict {
  decision: Extract<ModerationStatus, 'APPROVED' | 'REJECTED'>;
  riskScore: number;
  reasons: string[];
  summary: string;
}

const BANNED_PATTERNS: Array<{ re: RegExp; reason: string; weight: number }> = [
  {
    re: /\b(оружие|пистолет|автомат|патрон|взрывчат|наркотик|героин|кокаин|спайс|закладк|гашиш|амфетамин)\b/i,
    reason: 'Обнаружены запрещённые категории товаров',
    weight: 90,
  },
  {
    re: /\b(weapon|gun|firearm|ammunition|explosive|cocaine|heroin|meth|narcotic|illegal drug|fake passport|counterfeit money)\b/i,
    reason: 'Prohibited item category detected',
    weight: 90,
  },
  {
    re: /\b(фальшив\w*\s+купюр|поддельн\w*\s+паспорт|купить\s+права|взлом\s+аккаунт|обналичивание|кардинг|дамп\s+карт)\b/i,
    reason: 'Подозрение на мошенничество или незаконные услуги',
    weight: 90,
  },
  {
    re: /\b(казино|ставк\w*\s+на\s+спорт|лёгкий\s+заработок|быстрый\s+доход\s+без\s+вложений|финансовая\s+пирамида)\b/i,
    reason: 'Признаки спама или запрещённой рекламы',
    weight: 75,
  },
  {
    re: /\b(силоҳ|таппонча|нашъа|қалбакӣ\s+шиноснома|қимор)\b/i,
    reason: 'Молҳои манъшуда ошкор шуданд',
    weight: 90,
  },
  {
    re: /\b(qurol|narkotik|qalbaki\s+pasport|qimor|қурол|наркотик|қалбаки\s+паспорт|қимор)\b/i,
    reason: "Taqiqlangan mahsulot toifasi aniqlandi",
    weight: 90,
  },
];

const SUSPICIOUS_LINK_RE = /(bit\.ly|tinyurl\.com|t\.me\/joinchat|whatsapp\.com\/chat)/i;

export function runLocalProductModeration(input: {
  title: string;
  description: string;
  brand: string;
  model: string;
  price: number;
  currency: CurrencyCode;
  imagesCount: number;
}): LocalModerationVerdict {
  const reasons: string[] = [];
  let riskScore = 0;

  const combined = `${input.title} ${input.description} ${input.brand} ${input.model}`;

  for (const rule of BANNED_PATTERNS) {
    if (rule.re.test(combined)) {
      riskScore += rule.weight;
      reasons.push(rule.reason);
    }
  }

  if (SUSPICIOUS_LINK_RE.test(input.description)) {
    riskScore += 35;
    reasons.push('В описании обнаружена сокращённая или пригласительная ссылка');
  }

  const trimmedTitle = input.title.trim();
  const trimmedDesc = input.description.trim();

  if (trimmedTitle.length < 3) {
    riskScore += 75;
    reasons.push('Слишком короткое название товара');
  }
  if (trimmedDesc.length < 10) {
    riskScore += 75;
    reasons.push('Описание товара должно содержать минимум 10 символов');
  }
  if (!Number.isFinite(input.price) || input.price <= 0) {
    riskScore += 80;
    reasons.push('Некорректная цена товара');
  }
  if (input.imagesCount <= 0) {
    riskScore += 80;
    reasons.push('Добавьте хотя бы одну фотографию товара');
  }

  // Flag excessive repeated spam characters (e.g. "!!!!!!!!!!" or "aaaaaaaa")
  if (/(.)\1{8,}/.test(combined)) {
    riskScore += 25;
    reasons.push('Избыточные повторяющиеся символы в тексте');
  }

  riskScore = Math.min(100, riskScore);

  if (riskScore >= 70) {
    return {
      decision: 'REJECTED',
      riskScore,
      reasons,
      summary: `Отклонено автоматической проверкой (${riskScore}/100): ${reasons.join('; ')}`,
    };
  }

  return {
    decision: 'APPROVED',
    riskScore,
    reasons: reasons.length > 0 ? reasons : ['Проверка пройдена без нарушений'],
    summary:
      reasons.length > 0
        ? `Одобрено автоматически (${riskScore}/100). Замечания: ${reasons.join('; ')}`
        : `Одобрено автоматически системой (риск ${riskScore}/100)`,
  };
}

function isSafeHttpString(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeTelegramUrl(input?: string | null): string | undefined {
  const val = (input || '').trim();
  if (!val) return undefined;
  if (/^https?:\/\//i.test(val) && isSafeHttpString(val)) {
    const parsed = new URL(val);
    if (/(^|\.)(t\.me|telegram\.me)$/i.test(parsed.hostname)) {
      return `https://t.me${parsed.pathname}`;
    }
    return undefined;
  }
  if (/^\+?\d[\d\s\-()]{6,}$/.test(val)) {
    const digits = val.replace(/\D/g, '');
    return digits.length >= 7 ? `https://t.me/+${digits}` : undefined;
  }
  const cleanHandle = val.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, '');
  return cleanHandle.length >= 3 ? `https://t.me/${cleanHandle}` : undefined;
}

export function normalizeWhatsAppUrl(input?: string | null): string | undefined {
  const val = (input || '').trim();
  if (!val) return undefined;
  if (/^https?:\/\//i.test(val) && isSafeHttpString(val)) {
    const parsed = new URL(val);
    if (/(^|\.)(wa\.me|api\.whatsapp\.com|whatsapp\.com)$/i.test(parsed.hostname)) {
      return parsed.toString();
    }
    return undefined;
  }
  const digits = val.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 ? `https://wa.me/${digits}` : undefined;
}

export function normalizeInstagramUrl(input?: string | null): string | undefined {
  const val = (input || '').trim();
  if (!val) return undefined;
  if (/^https?:\/\//i.test(val) && isSafeHttpString(val)) {
    const parsed = new URL(val);
    if (/(^|\.)instagram\.com$/i.test(parsed.hostname)) {
      return `https://instagram.com${parsed.pathname}`;
    }
    return undefined;
  }
  const handle = val.replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '');
  return handle.length >= 1 && handle.length <= 40 ? `https://instagram.com/${handle}` : undefined;
}

export function normalizeTikTokUrl(input?: string | null): string | undefined {
  const val = (input || '').trim();
  if (!val) return undefined;
  if (/^https?:\/\//i.test(val) && isSafeHttpString(val)) {
    const parsed = new URL(val);
    if (/(^|\.)tiktok\.com$/i.test(parsed.hostname)) {
      return `https://www.tiktok.com${parsed.pathname}`;
    }
    return undefined;
  }
  const handle = val.replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '');
  return handle.length >= 2 && handle.length <= 40
    ? `https://www.tiktok.com/@${handle}`
    : undefined;
}

export function normalizeWebsiteUrl(input?: string | null): string | undefined {
  const val = (input || '').trim();
  if (!val) return undefined;
  const candidate = /^https?:\/\//i.test(val) ? val : `https://${val}`;
  return isSafeHttpString(candidate) ? candidate : undefined;
}
