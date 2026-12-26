import type { Category, CountryCode, CurrencyCode, Locale, Product, Store } from './types.ts';

export interface SearchSuggestionItem {
  text: string;
  kind: 'query' | 'category' | 'brand' | 'store';
  count?: number;
  slug?: string;
}

export interface SearchSuggestProductPreview {
  id: string;
  slug: string;
  sku: string;
  title: string;
  price: number;
  currency: CurrencyCode;
  image: string | null;
}

export interface SearchSuggestResponse {
  query: string;
  correctedQuery?: string;
  suggestions: SearchSuggestionItem[];
  products: SearchSuggestProductPreview[];
}

// Common marketplace vocabulary across RU, TG, UZ (Latn/Cyrl) and EN so autocomplete
// behaves like Google Search for everyday terms even before hundreds of SKUs exist.
const MULTILINGUAL_TERMS: Record<string, string[]> = {
  ru: [
    'роутер', 'wi-fi роутер', 'роутер tp-link', 'роутер xiaomi', 'роутер с сим картой', 'роутер 5 ггц',
    'репитер', 'маршрутизатор', 'модем', 'сетевой кабель', 'коммутатор', 'флешка', 'жесткий диск', 'ssd диск',
    'телефон', 'смартфон', 'iphone', 'samsung', 'xiaomi', 'redmi', 'honor', 'чехол для телефона', 'защитное стекло',
    'зарядка', 'быстрая зарядка', 'повербанк', 'кабель type-c', 'держатель для телефона',
    'ноутбук', 'игровой ноутбук', 'macbook', 'сумка для ноутбука', 'подставка для ноутбука', 'планшет', 'монитор',
    'клавиатура', 'мышь беспроводная', 'веб-камера', 'принтер', 'картридж', 'колонка', 'умная колонка',
    'наушники', 'беспроводные наушники', 'airpods', 'гарнитура', 'микрофон', 'штатив', 'кольцевая лампа',
    'телевизор', 'смарт тв', 'приставка', 'проектор', 'антенна', 'пульт для телевизора', 'кронштейн',
    'часы', 'смарт часы', 'apple watch', 'фитнес браслет', 'ремешок для часов', 'будильник',
    'холодильник', 'стиральная машина', 'пылесос', 'робот пылесос', 'кондиционер', 'обогреватель', 'вентилятор',
    'утюг', 'отпариватель', 'микроволновка', 'духовка', 'плита газовая', 'блендер', 'миксер', 'мясорубка',
    'кофеварка', 'кофемашина', 'чайник электрический', 'термос', 'тостер', 'мультиварка', 'соковыжималка',
    'посудомойка', 'вытяжка', 'увлажнитель воздуха', 'очиститель воздуха', 'фен', 'плойка', 'выпрямитель волос',
    'триммер', 'машинка для стрижки', 'эпилятор', 'электробритва', 'весы напольные', 'весы кухонные',
    'кастрюля', 'сковорода', 'набор посуды', 'тарелки', 'кружка', 'стаканы', 'столовые приборы', 'ножи кухонные',
    'контейнер для еды', 'бутылка для воды', 'чайник заварочный', 'казан', 'мантоварка', 'форма для запекания',
    'куртка', 'пуховик', 'пальто', 'ветровка', 'жилетка', 'худи', 'свитшот', 'свитер', 'кофта', 'кардиган',
    'футболка', 'рубашка', 'поло', 'джинсы', 'брюки', 'шорты', 'спортивный костюм', 'платье', 'юбка', 'блузка',
    'костюм мужской', 'пиджак', 'пижама', 'домашняя одежда', 'халат', 'нижнее белье', 'носки', 'шапка', 'шарф',
    'перчатки', 'ремень', 'кепка', 'бейсболка', 'зонт', 'солнцезащитные очки',
    'кроссовки', 'кеды', 'ботинки', 'сапоги', 'туфли', 'лоферы', 'сандалии', 'шлепанцы', 'тапочки', 'угги',
    'рюкзак', 'сумка', 'сумка женская', 'сумка через плечо', 'кошелек', 'портмоне', 'чемодан', 'дорожная сумка',
    'косметика', 'крем для лица', 'крем для рук', 'сыворотка', 'тоник', 'пенка для умывания', 'маска для лица',
    'шампунь', 'бальзам для волос', 'масло для волос', 'парфюм', 'духи', 'туалетная вода', 'дезодорант',
    'помада', 'тушь для ресниц', 'тональный крем', 'пудра', 'тени для век', 'гель для душа', 'мыло', 'зубная паста',
    'зубная щетка', 'электрическая зубная щетка', 'расческа', 'зеркало косметическое', 'маникюрный набор',
    'диван', 'кресло', 'стул', 'стол письменный', 'стол кухонный', 'шкаф', 'комод', 'тумба', 'кровать', 'матрас',
    'подушка', 'одеяло', 'постельное белье', 'плед', 'покрывало', 'шторы', 'тюль', 'ковер', 'зеркало', 'лампа настольная',
    'светильник', 'люстра', 'светодиодная лента', 'полка', 'вешалка', 'корзина для белья', 'органайзер', 'полотенце',
    'коляска', 'автокресло', 'кроватка детская', 'стульчик для кормления', 'подгузники', 'детская одежда',
    'игрушки', 'конструктор', 'лего', 'кукла', 'машинка на пульте', 'мягкая игрушка', 'самокат', 'велосипед',
    'инструменты', 'шуруповерт', 'дрель', 'перфоратор', 'болгарка', 'набор ключей', 'отвертка', 'рулетка', 'уровень',
    'лестница', 'удлинитель', 'розетка', 'выключатель', 'лампочка', 'батарейки', 'скотч', 'клей', 'краска',
    'автотовары', 'видеорегистратор', 'компрессор автомобильный', 'пылесос автомобильный', 'автомагнитола',
    'коврики в авто', 'чехлы на сиденья', 'ароматизатор в авто', 'моторное масло', 'незамерзайка', 'домкрат',
    'гантели', 'коврик для йоги', 'турник', 'скакалка', 'мяч футбольный', 'термобелье', 'палатка', 'спальный мешок',
    'фонарик', 'рыболовные снасти', 'удочка', 'тетрадь', 'ручка', 'блокнот', 'рюкзак школьный', 'пенал',
    'чай', 'кофе', 'мед', 'орехи', 'сухофрукты', 'специи', 'витамины', 'протеин', 'омега 3', 'корм для кошек', 'корм для собак',
  ],
  tg: [
    'роутер', 'вайфай роутер', 'телефон', 'смартфон', 'ноутбук', 'планшет', 'наушник', 'телевизор',
    'яхдон', 'мошинаи ҷомашӯӣ', 'чангкашак', 'кондитсионер', 'дарзмол', 'чойник', 'блендер',
    'куртка', 'пойафзол', 'кроссовка', 'курта', 'шим', 'либос', 'сумка', 'рюкзак', 'соат',
    'косметика', 'аттр', 'шампунь', 'крем', 'диван', 'миз', 'курсӣ', 'кӯрпа', 'болишт', 'қолин',
    'бозича', 'аробачаи кӯдакон', 'асбобҳо', 'дрел', 'автомол', 'витаминҳо',
  ],
  'uz-Latn': [
    'router', 'wi-fi router', 'modem', 'telefon', 'smartfon', 'noutbuk', 'planshet', 'quloqchin', 'televizor',
    'muzlatgich', 'kir yuvish mashinasi', 'changyutgich', 'konditsioner', 'dazmol', 'choynak', 'blender',
    'mikroto‘lqinli pech', 'kurtka', 'krossovka', 'oyoq kiyim', 'futbolka', 'ko‘ylak', 'shim', 'jinsi',
    'sumka', 'ryukzak', 'soat', 'smart soat', 'kosmetika', 'atir', 'shampun', 'krem', 'divan', 'stol', 'stul',
    'gilam', 'parda', 'o‘yinchoqlar', 'bolalar kiyimi', 'asboblar', 'drel', 'avto', 'videoregistrator',
  ],
  'uz-Cyrl': [
    'роутер', 'телефон', 'смартфон', 'ноутбук', 'планшет', 'қулоқчин', 'телевизор',
    'музлатгич', 'кир ювиш машинаси', 'чангютгич', 'кондиционер', 'дазмол', 'чойнак', 'блендер',
    'куртка', 'кроссовка', 'оёқ кийим', 'футболка', 'кўйлак', 'шим', 'жинси',
    'сумка', 'рюкзак', 'соат', 'косметика', 'атир', 'шампунь', 'крем', 'диван', 'стол', 'стул',
    'гилам', 'парда', 'ўйинчоқлар', 'асбоблар', 'дрел', 'видеорегистратор',
  ],
  en: [
    'router', 'wi-fi router', 'mesh router', 'tp-link router', 'modem', 'network switch', 'ethernet cable',
    'phone', 'smartphone', 'iphone', 'samsung galaxy', 'phone case', 'screen protector', 'charger', 'power bank',
    'laptop', 'gaming laptop', 'macbook', 'tablet', 'monitor', 'keyboard', 'wireless mouse', 'webcam', 'printer',
    'headphones', 'wireless earbuds', 'airpods', 'bluetooth speaker', 'microphone', 'tripod', 'ring light',
    'tv', 'smart tv', 'projector', 'smartwatch', 'fitness tracker', 'refrigerator', 'washing machine',
    'vacuum cleaner', 'robot vacuum', 'air conditioner', 'heater', 'fan', 'iron', 'microwave', 'blender',
    'coffee maker', 'electric kettle', 'hair dryer', 'trimmer', 'jacket', 'hoodie', 'sweater', 't-shirt',
    'shirt', 'jeans', 'dress', 'sneakers', 'boots', 'shoes', 'backpack', 'bag', 'wallet', 'suitcase',
    'perfume', 'skincare', 'shampoo', 'sofa', 'chair', 'desk', 'bed', 'mattress', 'pillow', 'curtains',
    'stroller', 'toys', 'lego', 'power drill', 'tools', 'dash cam', 'dumbbells', 'yoga mat', 'bicycle',
  ],
};

// RU <-> EN keyboard layout maps (so "hjent" -> "роутер"!)
const EN_TO_RU_MAP: Record<string, string> = {
  q: 'й', w: 'ц', e: 'у', r: 'к', t: 'е', y: 'н', u: 'г', i: 'ш', o: 'щ', p: 'з', '[': 'х', ']': 'ъ',
  a: 'ф', s: 'ы', d: 'в', f: 'а', g: 'п', h: 'р', j: 'о', k: 'л', l: 'д', ';': 'ж', "'": 'э',
  z: 'я', x: 'ч', c: 'с', v: 'м', b: 'и', n: 'т', m: 'ь', ',': 'б', '.': 'ю',
};
const RU_TO_EN_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(EN_TO_RU_MAP).map(([en, ru]) => [ru, en])
);

const CYR_TO_LAT_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  қ: 'q', ғ: 'g', ҳ: 'h', ў: 'o', ҷ: 'j', ӣ: 'i', ӯ: 'u',
};

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'`‘’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function swapKeyboardLayout(input: string): string {
  const hasCyr = /[а-яёқғҳўҷӣӯ]/i.test(input);
  const map = hasCyr ? RU_TO_EN_MAP : EN_TO_RU_MAP;
  let out = '';
  for (const ch of input.toLowerCase()) {
    out += map[ch] ?? ch;
  }
  return out;
}

function transliterateCyrToLat(input: string): string {
  let out = '';
  for (const ch of input.toLowerCase()) {
    out += CYR_TO_LAT_MAP[ch] ?? ch;
  }
  return out;
}

function boundedEditDistance(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    let minInRow = dp[0];
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
      if (dp[j] < minInRow) minInRow = dp[j];
    }
    if (minInRow > maxDist) return maxDist + 1;
  }
  return dp[n];
}

function scoreTerm(candidateRaw: string, queryNorm: string, queryLat: string): number {
  const cand = normalize(candidateRaw);
  if (!cand || cand.length < 2) return 0;

  if (cand === queryNorm) return 1000;
  if (cand.startsWith(queryNorm)) {
    // Shorter clean completions rank higher (e.g. "роутер" above "роутер tp-link archer...")
    return 900 - Math.min(cand.length - queryNorm.length, 60);
  }
  const words = cand.split(/[\s,/\-()]+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    if (words[i].startsWith(queryNorm)) {
      return 760 - i * 20 - Math.min(cand.length, 60);
    }
  }
  if (cand.includes(queryNorm)) {
    return 560 - Math.min(cand.length, 60);
  }

  // Transliteration match (e.g., typing "router" matches "роутер" and vice versa)
  if (queryLat.length >= 2) {
    const candLat = transliterateCyrToLat(cand);
    if (candLat.startsWith(queryLat)) {
      return 640 - Math.min(candLat.length - queryLat.length, 50);
    }
    const latWords = candLat.split(/[\s,/\-()]+/).filter(Boolean);
    if (latWords.some((w) => w.startsWith(queryLat))) {
      return 520 - Math.min(candLat.length, 50);
    }
  }

  // Fuzzy match for typos when user typed >= 3 chars (e.g. "руотер" -> "роутер")
  if (queryNorm.length >= 3) {
    const maxDist = queryNorm.length >= 6 ? 2 : 1;
    const prefix = cand.slice(0, queryNorm.length);
    const dPref = boundedEditDistance(prefix, queryNorm, maxDist);
    if (dPref <= maxDist) {
      return 430 - dPref * 60 - Math.min(cand.length, 40);
    }
    for (const w of words) {
      if (w.length < queryNorm.length - 1) continue;
      const dWord = boundedEditDistance(w.slice(0, queryNorm.length), queryNorm, maxDist);
      if (dWord <= maxDist) {
        return 380 - dWord * 60 - Math.min(cand.length, 40);
      }
    }
  }

  return 0;
}

interface CatalogPhraseEntry {
  text: string;
  count: number;
  kind: 'query' | 'brand';
}

interface CachedIndex {
  stamp: string;
  createdAt: number;
  phrases: CatalogPhraseEntry[];
}

let cachedIndex: CachedIndex | null = null;
const INDEX_TTL_MS = 30_000;

function getCatalogPhraseIndex(products: Product[], locale: Locale): CatalogPhraseEntry[] {
  const stamp = `${locale}:${products.length}`;
  if (cachedIndex && cachedIndex.stamp === stamp && Date.now() - cachedIndex.createdAt < INDEX_TTL_MS) {
    return cachedIndex.phrases;
  }

  const counts = new Map<string, CatalogPhraseEntry>();
  const bump = (raw: string, kind: 'query' | 'brand') => {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (clean.length < 2 || clean.length > 64) return;
    const key = normalize(clean);
    if (!key || /^\d+$/.test(key)) return;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { text: clean, count: 1, kind });
    }
  };

  for (const p of products) {
    if (!p.isActive || p.moderationStatus !== 'APPROVED') continue;
    if (p.brand && p.brand.length >= 2) bump(p.brand, 'brand');
    const locTitle = p.translations[locale]?.title || p.translations.ru?.title || '';
    if (locTitle) {
      // Add concise 1-to-3 word phrases from real product titles
      const words = locTitle
        .replace(/[.,;:!?()[\]{}"'«»/\\|]+/g, ' ')
        .split(/\s+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 3 && !/^\d+$/.test(w));
      for (const w of words.slice(0, 8)) {
        bump(w.toLowerCase(), 'query');
      }
      if (words.length >= 2) {
        bump(`${words[0]} ${words[1]}`.toLowerCase(), 'query');
      }
      if (words.length >= 3) {
        bump(`${words[0]} ${words[1]} ${words[2]}`.toLowerCase(), 'query');
      }
      if (locTitle.length <= 52) {
        bump(locTitle, 'query');
      }
    }
    // Also index Russian title words when viewer uses another locale so RU queries still match
    if (locale !== 'ru' && p.translations.ru?.title) {
      const ruWords = p.translations.ru.title
        .replace(/[.,;:!?()[\]{}"'«»/\\|]+/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !/^\d+$/.test(w));
      for (const w of ruWords.slice(0, 5)) bump(w.toLowerCase(), 'query');
      if (ruWords.length >= 2) bump(`${ruWords[0]} ${ruWords[1]}`.toLowerCase(), 'query');
    }
  }

  const phrases = Array.from(counts.values());
  cachedIndex = { stamp, createdAt: Date.now(), phrases };
  return phrases;
}

export function buildSearchSuggestions(params: {
  rawQuery: string;
  locale: Locale;
  country?: CountryCode | '';
  city?: string;
  products: Product[];
  categories: Category[];
  stores: Store[];
}): SearchSuggestResponse {
  const { rawQuery, locale, country, city, products, categories, stores } = params;
  const trimmed = rawQuery.trim().slice(0, 80);
  const queryNorm = normalize(trimmed);

  const activeProducts = products.filter((p) => {
    if (!p.isActive || p.moderationStatus !== 'APPROVED') return false;
    if (country && (country === 'UZ' || country === 'TJ') && p.country !== country) return false;
    if (city && p.city !== city) return false;
    return true;
  });

  if (!queryNorm) {
    // Return popular quick suggestions derived from active catalog + locale defaults
    const catCount = new Map<string, number>();
    for (const p of activeProducts) {
      catCount.set(p.categoryId, (catCount.get(p.categoryId) || 0) + 1);
    }
    const topCats = categories
      .filter((c) => !c.parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .slice(0, 5)
      .map((c) => {
        const cnt = catCount.get(c.id) || 0;
        return {
          text: c.name[locale] || c.name.ru,
          kind: 'category' as const,
          slug: c.slug,
          count: cnt > 0 ? cnt : undefined,
        };
      });
    const defaults = (MULTILINGUAL_TERMS[locale] || MULTILINGUAL_TERMS.ru)
      .slice(0, 3)
      .map((text) => ({ text, kind: 'query' as const }));
    const featuredProducts = [...activeProducts]
      .sort((a, b) => b.viewsCount - a.viewsCount)
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        sku: p.sku,
        title: p.translations[locale]?.title || p.translations.ru?.title || '',
        price: p.price,
        currency: p.currency,
        image: p.images?.[0] || null,
      }));
    return {
      query: trimmed,
      suggestions: [...topCats, ...defaults].slice(0, 8),
      products: featuredProducts,
    };
  }

  const queryLat = transliterateCyrToLat(queryNorm);
  const swapped = swapKeyboardLayout(trimmed);
  const swappedNorm = normalize(swapped);
  const shouldTrySwapped = swappedNorm.length >= 2 && swappedNorm !== queryNorm;

  const bestByKey = new Map<string, { item: SearchSuggestionItem; score: number }>();
  let usedSwappedCount = 0;

  const consider = (
    item: SearchSuggestionItem,
    bonus: number,
    textOverride?: string
  ) => {
    const label = (textOverride ?? item.text).trim();
    const key = normalize(label);
    if (!key) return;
    let sc = scoreTerm(label, queryNorm, queryLat);
    let fromSwap = false;
    if (sc === 0 && shouldTrySwapped) {
      const swapScore = scoreTerm(label, swappedNorm, transliterateCyrToLat(swappedNorm));
      if (swapScore > 0) {
        sc = swapScore - 30;
        fromSwap = true;
      }
    }
    if (sc <= 0) return;
    if (fromSwap) usedSwappedCount += 1;
    const totalScore = sc + bonus;
    const existing = bestByKey.get(key);
    if (!existing || totalScore > existing.score) {
      bestByKey.set(key, {
        item: { ...item, text: label },
        score: totalScore,
      });
    }
  };

  // 1. Real catalog phrases & brands (highest priority boost when matching real stock)
  const catalogPhrases = getCatalogPhraseIndex(activeProducts, locale);
  for (const entry of catalogPhrases) {
    const stockBoost = Math.min(entry.count * 18, 120) + (entry.kind === 'brand' ? 35 : 65);
    consider(
      { text: entry.text, kind: entry.kind, count: entry.count },
      stockBoost
    );
  }

  // 2. Categories across current locale + Russian fallback
  const categoryCountMap = new Map<string, number>();
  for (const p of activeProducts) {
    categoryCountMap.set(p.categoryId, (categoryCountMap.get(p.categoryId) || 0) + 1);
    if (p.subcategoryId) {
      categoryCountMap.set(p.subcategoryId, (categoryCountMap.get(p.subcategoryId) || 0) + 1);
    }
  }
  for (const c of categories) {
    const localized = c.name[locale] || c.name.ru;
    const cnt = categoryCountMap.get(c.id) || 0;
    const bonus = 80 + Math.min(cnt * 8, 60);
    consider({ text: localized, kind: 'category', slug: c.slug, count: cnt > 0 ? cnt : undefined }, bonus);
    if (locale !== 'ru' && c.name.ru && scoreTerm(c.name.ru, queryNorm, queryLat) > 0) {
      consider(
        { text: localized, kind: 'category', slug: c.slug, count: cnt > 0 ? cnt : undefined },
        bonus - 10,
        c.name.ru
      );
    }
  }

  // 3. Verified stores
  for (const s of stores) {
    if (s.verificationStatus !== 'VERIFIED') continue;
    consider({ text: s.name, kind: 'store', slug: s.slug }, 55);
  }

  // 4. Multilingual marketplace dictionary (so "роу" -> "роутер" works for every everyday word)
  const orderedLocales: Locale[] = [
    locale,
    'ru',
    'en',
    'uz-Latn',
    'tg',
    'uz-Cyrl',
  ].filter((v, i, a) => a.indexOf(v as Locale) === i) as Locale[];

  for (let i = 0; i < orderedLocales.length; i++) {
    const locKey = orderedLocales[i];
    const terms = MULTILINGUAL_TERMS[locKey] || [];
    const locPenalty = i === 0 ? 15 : i === 1 ? 0 : -45;
    for (const term of terms) {
      consider({ text: term, kind: 'query' }, locPenalty);
    }
  }

  const ranked = Array.from(bestByKey.values())
    .sort((a, b) => b.score - a.score || a.item.text.length - b.item.text.length)
    .slice(0, 8)
    .map((x) => x.item);

  // Top matching live product previews (up to 6, matching two-column search panel)
  const productMatches = activeProducts
    .map((p) => {
      const title = p.translations[locale]?.title || p.translations.ru?.title || '';
      const haystack = `${title} ${p.translations.ru?.title || ''} ${p.brand} ${p.model} ${p.sku}`;
      let sc = scoreTerm(haystack, queryNorm, queryLat);
      if (sc === 0 && shouldTrySwapped) {
        sc = scoreTerm(haystack, swappedNorm, transliterateCyrToLat(swappedNorm));
      }
      return { p, title, sc };
    })
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc || b.p.viewsCount - a.p.viewsCount)
    .slice(0, 6)
    .map(({ p, title }) => ({
      id: p.id,
      slug: p.slug,
      sku: p.sku,
      title,
      price: p.price,
      currency: p.currency,
      image: p.images?.[0] || null,
    }));

  const correctedQuery =
    shouldTrySwapped && usedSwappedCount > 0 && ranked.length > 0 && scoreTerm(ranked[0].text, queryNorm, queryLat) === 0
      ? swapped
      : undefined;

  return {
    query: trimmed,
    correctedQuery,
    suggestions: ranked,
    products: productMatches,
  };
}
