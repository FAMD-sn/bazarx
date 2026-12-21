import { GoogleGenAI } from '@google/genai';
import type { Category, Locale, Product } from './types.ts';

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

function parseJsonObject<T>(text: string | undefined): T {
  if (!text) throw new Error('Empty AI response');
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as T;
    }
    throw new Error('AI response was not valid JSON');
  }
}

export interface TranslationResult {
  translations: Record<
    Locale,
    {
      title: string;
      description: string;
      specs: Array<{ key: string; value: string }>;
    }
  >;
}

export async function translateProductFields(input: {
  sourceLocale: Locale;
  title: string;
  description: string;
  specs: Array<{ key: string; value: string }>;
  brand: string;
  model: string;
  sku: string;
}): Promise<TranslationResult> {
  const ai = getClient();
  if (!ai) {
    throw new Error('AI_UNAVAILABLE');
  }

  const schema = {
    type: 'object',
    properties: {
      translations: {
        type: 'object',
        properties: {
          ru: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { key: { type: 'string' }, value: { type: 'string' } },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['title', 'description', 'specs'],
          },
          tg: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { key: { type: 'string' }, value: { type: 'string' } },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['title', 'description', 'specs'],
          },
          'uz-Latn': {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { key: { type: 'string' }, value: { type: 'string' } },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['title', 'description', 'specs'],
          },
          'uz-Cyrl': {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { key: { type: 'string' }, value: { type: 'string' } },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['title', 'description', 'specs'],
          },
          en: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              specs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: { key: { type: 'string' }, value: { type: 'string' } },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['title', 'description', 'specs'],
          },
        },
        required: ['ru', 'tg', 'uz-Latn', 'uz-Cyrl', 'en'],
      },
    },
    required: ['translations'],
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are a precision e-commerce catalog translator for Uzbekistan and Tajikistan. Translate strictly into ALL five locales: ru (Russian), tg (Tajik Cyrillic), uz-Latn (Uzbek Latin script ONLY), uz-Cyrl (Uzbek Cyrillic script ONLY), and en (English). Preserve brand names, model names, SKU codes, units, and numeric technical specifications verbatim.',
    input: JSON.stringify({
      sourceLocale: input.sourceLocale,
      preserveVerbatim: { brand: input.brand, model: input.model, sku: input.sku },
      title: input.title,
      description: input.description,
      specs: input.specs,
    }),
    response_format: schema,
    store: false,
  });

  return parseJsonObject<TranslationResult>(interaction.output_text);
}

export interface ModerationVerdict {
  decision: 'APPROVED' | 'PENDING_MANUAL_REVIEW' | 'REJECTED';
  riskScore: number;
  reasons: string[];
}

export async function moderateProductListing(input: {
  title: string;
  description: string;
  brand: string;
  categoryName: string;
  price: number;
  currency: string;
}): Promise<ModerationVerdict> {
  const ai = getClient();
  if (!ai) {
    throw new Error('AI_UNAVAILABLE');
  }

  const schema = {
    type: 'object',
    properties: {
      decision: {
        type: 'string',
        enum: ['APPROVED', 'PENDING_MANUAL_REVIEW', 'REJECTED'],
      },
      riskScore: { type: 'number' },
      reasons: { type: 'array', items: { type: 'string' } },
    },
    required: ['decision', 'riskScore', 'reasons'],
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are a marketplace trust-and-safety moderator for BAZARX (Uzbekistan & Tajikistan). Screen for prohibited items (weapons, drugs, counterfeit fraud, phishing, scams, illegal services, explicit adult content, spam). Return APPROVED for legitimate retail products, PENDING_MANUAL_REVIEW if ambiguous or unusual pricing/claims, REJECTED for clearly prohibited or fraudulent listings. Risk score is 0-100.',
    input: JSON.stringify(input),
    response_format: schema,
    store: false,
  });

  return parseJsonObject<ModerationVerdict>(interaction.output_text);
}

export interface AiSearchResult {
  matchedProductIds: string[];
  explanation: string;
  suggestedCategorySlug?: string;
}

export async function runAiCatalogSearch(input: {
  query: string;
  locale: Locale;
  products: Product[];
  categories: Category[];
}): Promise<AiSearchResult> {
  const ai = getClient();
  if (!ai) {
    throw new Error('AI_UNAVAILABLE');
  }

  const catalogDigest = input.products.slice(0, 60).map((p) => ({
    id: p.id,
    sku: p.sku,
    title: p.translations[input.locale]?.title || p.translations.ru.title,
    brand: p.brand,
    model: p.model,
    price: p.price,
    currency: p.currency,
    country: p.country,
    city: p.city,
    categoryId: p.categoryId,
    description: (p.translations[input.locale]?.description || p.translations.ru.description).slice(0, 140),
  }));

  const categoriesDigest = input.categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name[input.locale] || c.name.ru,
  }));

  const schema = {
    type: 'object',
    properties: {
      matchedProductIds: { type: 'array', items: { type: 'string' } },
      explanation: { type: 'string' },
      suggestedCategorySlug: { type: 'string' },
    },
    required: ['matchedProductIds', 'explanation'],
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are the BAZARX AI search engine. Given a buyer query (possibly in Russian, Tajik, Uzbek Latin, Uzbek Cyrillic, English, or transliteration), select ONLY real product IDs present in the provided catalogDigest that best match intent, budget, city/country, or category. NEVER invent product IDs or prices. Write a concise explanation (1-2 sentences) in the requested locale explaining why these items match.',
    input: JSON.stringify({
      query: input.query,
      responseLocale: input.locale,
      categories: categoriesDigest,
      catalogDigest,
    }),
    response_format: schema,
    store: false,
  });

  const parsed = parseJsonObject<AiSearchResult>(interaction.output_text);
  const validIds = new Set(input.products.map((p) => p.id));
  parsed.matchedProductIds = (parsed.matchedProductIds || []).filter((id) => validIds.has(id));
  return parsed;
}

export interface CatalogAssistantResult {
  reply: string;
  recommendedProductIds: string[];
  recommendedCategorySlugs: string[];
}

export async function runCatalogAssistant(input: {
  message: string;
  locale: Locale;
  products: Product[];
  categories: Category[];
}): Promise<CatalogAssistantResult> {
  const ai = getClient();
  if (!ai) {
    throw new Error('AI_UNAVAILABLE');
  }

  const catalogDigest = input.products.slice(0, 50).map((p) => ({
    id: p.id,
    sku: p.sku,
    title: p.translations[input.locale]?.title || p.translations.ru.title,
    price: `${p.price} ${p.currency}`,
    city: p.city,
    country: p.country,
  }));

  const categoriesDigest = input.categories.map((c) => ({
    slug: c.slug,
    name: c.name[input.locale] || c.name.ru,
  }));

  const schema = {
    type: 'object',
    properties: {
      reply: { type: 'string' },
      recommendedProductIds: { type: 'array', items: { type: 'string' } },
      recommendedCategorySlugs: { type: 'array', items: { type: 'string' } },
    },
    required: ['reply', 'recommendedProductIds', 'recommendedCategorySlugs'],
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are the BAZARX catalog consultant. Remind buyers when relevant that BAZARX charges 0% commission and connects buyers directly to verified stores (no fake checkout). Only reference real product IDs and category slugs from the provided JSON. Respond clearly and concisely in the requested locale.',
    input: JSON.stringify({
      userMessage: input.message,
      locale: input.locale,
      categories: categoriesDigest,
      products: catalogDigest,
    }),
    response_format: schema,
    store: false,
  });

  const parsed = parseJsonObject<CatalogAssistantResult>(interaction.output_text);
  const validPids = new Set(input.products.map((p) => p.id));
  const validSlugs = new Set(input.categories.map((c) => c.slug));
  parsed.recommendedProductIds = (parsed.recommendedProductIds || []).filter((id) => validPids.has(id));
  parsed.recommendedCategorySlugs = (parsed.recommendedCategorySlugs || []).filter((s) => validSlugs.has(s));
  return parsed;
}

export interface ReceiptOcrOutput {
  extractedAmount?: number;
  extractedCurrency?: string;
  extractedDate?: string;
  extractedTxId?: string;
  extractedRecipientLast4?: string;
  bankName?: string;
  manipulationHints: string[];
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
}

export async function analyzePaymentReceipt(input: {
  imageDataUrl: string;
  expectedAmountTjs: number;
  expectedCardLast4?: string;
  orderCode: string;
}): Promise<ReceiptOcrOutput> {
  const ai = getClient();
  if (!ai) {
    throw new Error('AI_UNAVAILABLE');
  }

  const match = input.imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) {
    throw new Error('INVALID_RECEIPT_IMAGE');
  }
  const [, mimeType, base64Data] = match;

  const schema = {
    type: 'object',
    properties: {
      extractedAmount: { type: 'number' },
      extractedCurrency: { type: 'string' },
      extractedDate: { type: 'string' },
      extractedTxId: { type: 'string' },
      extractedRecipientLast4: { type: 'string' },
      bankName: { type: 'string' },
      manipulationHints: { type: 'array', items: { type: 'string' } },
      confidence: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
      summary: { type: 'string' },
    },
    required: ['manipulationHints', 'confidence', 'summary'],
  };

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction:
      'You are an anti-fraud bank receipt reviewer assisting human moderators for Alif Bank / Tajikistan & Uzbekistan card transfers. Extract visible transfer details accurately (amount, currency, date/time, transaction/RRN/receipt ID, recipient card last 4 digits, bank name). Flag ANY visual anomalies suggesting editing, font mismatch, cropping, blurry amount, or status not "Success/Выполнено". Never invent values you cannot clearly read. Your analysis is strictly advisory.',
    input: [
      {
        type: 'text',
        text: `Analyze this transfer receipt for order ${input.orderCode}. Expected exact amount: ${input.expectedAmountTjs.toFixed(2)} TJS. Expected recipient card last 4 digits: ${input.expectedCardLast4 || 'unknown'}.`,
      },
      {
        type: 'image',
        mime_type: mimeType,
        data: base64Data,
      },
    ],
    response_format: schema,
    store: false,
  });

  return parseJsonObject<ReceiptOcrOutput>(interaction.output_text);
}

