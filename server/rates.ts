// Live Exchange Rate sync via Frankfurter v2 API (no API key required)
// Docs: https://api.frankfurter.dev/v2/openapi.json

const FRANKFURTER_V2_URL = 'https://api.frankfurter.dev/v2/rates?base=USD&quotes=UZS,TJS';

export interface LiveRatesResult {
  usdToUzs: number;
  usdToTjs: number;
  uzsPerTjs: number;
  date: string;
  fetchedAt: string;
  source: 'FRANKFURTER_V2';
}

interface FrankfurterRateRow {
  date?: string;
  base?: string;
  quote?: string;
  rate?: number;
}

export async function fetchFrankfurterRates(): Promise<LiveRatesResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(FRANKFURTER_V2_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Frankfurter API HTTP ${res.status}`);
    }
    const payload = (await res.json()) as unknown;

    let usdToUzs = 0;
    let usdToTjs = 0;
    let latestDate = new Date().toISOString().slice(0, 10);

    // Handle v2 array format: [{ date, base, quote, rate }]
    if (Array.isArray(payload)) {
      for (const item of payload as FrankfurterRateRow[]) {
        if (!item || typeof item.rate !== 'number' || !Number.isFinite(item.rate) || item.rate <= 0) {
          continue;
        }
        if (item.quote === 'UZS') {
          usdToUzs = item.rate;
          if (item.date) latestDate = item.date;
        } else if (item.quote === 'TJS') {
          usdToTjs = item.rate;
          if (item.date) latestDate = item.date;
        }
      }
    } else if (payload && typeof payload === 'object' && 'rates' in payload) {
      // Fallback compatibility if response wraps rates object
      const wrapped = payload as { date?: string; rates?: Record<string, number> };
      if (wrapped.date) latestDate = wrapped.date;
      if (typeof wrapped.rates?.UZS === 'number') usdToUzs = wrapped.rates.UZS;
      if (typeof wrapped.rates?.TJS === 'number') usdToTjs = wrapped.rates.TJS;
    }

    if (usdToUzs <= 0 || usdToTjs <= 0) {
      throw new Error('Frankfurter v2 response did not include valid UZS and TJS quotes');
    }

    return {
      usdToUzs: Number(usdToUzs.toFixed(2)),
      usdToTjs: Number(usdToTjs.toFixed(4)),
      uzsPerTjs: Number((usdToUzs / usdToTjs).toFixed(2)),
      date: latestDate,
      fetchedAt: new Date().toISOString(),
      source: 'FRANKFURTER_V2',
    };
  } finally {
    clearTimeout(timeout);
  }
}
