const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  // Tajik & Uzbek Cyrillic extensions
  ҳ: 'h', қ: 'q', ғ: 'g', ҷ: 'j', ӣ: 'i', ӯ: 'u', ў: 'o',
};

export function transliterateToLatin(input: string): string {
  return input
    .toLowerCase()
    .split('')
    .map((ch) => CYRILLIC_TO_LATIN[ch] ?? ch)
    .join('');
}

export function makeShortSlug(text: string, maxLen = 30): string {
  const clean = transliterateToLatin(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
  return clean || 'item';
}

/**
 * Returns the shortest stable internal route for a product.
 * Uses clean ASCII SKU when available (e.g. /p/OLAX-MT30) and falls back
 * to a compact slug or ID. Existing /product/:slug links remain supported.
 */
export function getProductPath(product: {
  slug?: string;
  sku?: string;
  id: string;
}): string {
  const rawSku = (product.sku || '').trim();
  if (rawSku && /^[a-zA-Z0-9_-]{2,28}$/.test(rawSku)) {
    return `/p/${rawSku}`;
  }
  const rawSlug = (product.slug || '').trim();
  if (rawSlug && /^[a-zA-Z0-9_-]{1,36}$/.test(rawSlug)) {
    return `/p/${rawSlug}`;
  }
  return `/p/${encodeURIComponent(product.id)}`;
}

/**
 * Builds a clean, short shareable absolute URL (respecting Vite BASE_URL such as /bazarx/).
 */
export function getShortProductUrl(product: {
  slug?: string;
  sku?: string;
  id: string;
}): string {
  const rel = getProductPath(product);
  if (typeof window === 'undefined') return rel;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  return `${window.location.origin}${base}${rel}`;
}
