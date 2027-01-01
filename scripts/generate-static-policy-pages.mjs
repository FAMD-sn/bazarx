import fs from 'node:fs';
import path from 'node:path';

const SITE_ORIGIN = 'https://bazarx.dorosfamd.com';
const DEFAULT_API_BASE = 'https://bazarx-api.onrender.com';
const API_BASE = (process.env.VITE_API_BASE_URL || DEFAULT_API_BASE).trim().replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function stripTags(str) {
  return String(str ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function truncate(str, max = 158) {
  const clean = stripTags(str);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function isSafeSegment(seg) {
  return typeof seg === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(seg);
}

function isSafeAbsoluteImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /^https:\/\/[^\s"'<>]+$/i.test(url.trim());
}

/**
 * Replaces the full <div id="root">...</div> block using balanced div scanning,
 * so nested <div> tags inside #root never leave broken trailing markup.
 */
function replaceRootInnerHtml(html, innerHtml) {
  const markerMatch = /<div\s+id=["']root["']\s*>/i.exec(html);
  if (!markerMatch) return html;

  const startIdx = markerMatch.index;
  const contentStart = startIdx + markerMatch[0].length;
  let depth = 1;
  const tagRegex = /<\/?div\b[^>]*>/gi;
  tagRegex.lastIndex = contentStart;

  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) {
        return `${html.slice(0, startIdx)}<div id="root">${innerHtml}</div>${html.slice(tagRegex.lastIndex)}`;
      }
    } else if (!match[0].endsWith('/>')) {
      depth += 1;
    }
  }

  return html;
}

function setMetaTag(html, attrName, attrValue, content) {
  const escaped = escapeHtml(content);
  const re = new RegExp(
    `<meta\\s+${attrName}="${attrValue}"\\s+content="[\\s\\S]*?"\\s*/?>`,
    'i',
  );
  if (re.test(html)) {
    return html.replace(re, `<meta ${attrName}="${attrValue}" content="${escaped}" />`);
  }
  return html.replace(
    '</head>',
    `    <meta ${attrName}="${attrValue}" content="${escaped}" />\n  </head>`,
  );
}

function buildStaticPage({
  title,
  description,
  canonicalPath,
  ogImage = `${SITE_ORIGIN}/pwa-512x512.png`,
  ogImageAlt = title,
  ogType = 'website',
  keywords,
  jsonLd,
  bodyHtml,
}) {
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === '/' ? '/' : canonicalPath}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = setMetaTag(html, 'name', 'description', description);
  if (keywords) {
    html = setMetaTag(html, 'name', 'keywords', keywords);
  }
  html = setMetaTag(html, 'property', 'og:type', ogType);
  html = setMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = setMetaTag(html, 'property', 'og:title', title);
  html = setMetaTag(html, 'property', 'og:description', description);
  html = setMetaTag(html, 'property', 'og:image', ogImage);
  html = setMetaTag(html, 'property', 'og:image:alt', ogImageAlt);
  html = setMetaTag(html, 'name', 'twitter:title', title);
  html = setMetaTag(html, 'name', 'twitter:description', description);
  html = setMetaTag(html, 'name', 'twitter:image', ogImage);

  // Sync canonical link
  if (/<link\s+rel="canonical"/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    );
  }

  // Sync hreflang links to the page's own URL so Google sees self-referencing alternates
  html = html.replace(
    /(<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href=")[^"]*(")/gi,
    `$1${escapeHtml(canonicalUrl)}$2`,
  );

  if (jsonLd) {
    const safeJson = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `    <script id="bazarx-dynamic-jsonld" type="application/ld+json">${safeJson}</script>\n  </head>`,
    );
  }

  html = replaceRootInnerHtml(html, bodyHtml);
  return html;
}

function writeRouteHtml(routePath, html) {
  const cleanRel = routePath.replace(/^\/+|\/+$/g, '');
  if (!cleanRel) return;

  // Flat file for HTTP 200 without trailing slash (/for-sellers, /catalog, /p/SKU)
  const flatPath = path.join(distDir, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(flatPath), { recursive: true });
  fs.writeFileSync(flatPath, html, 'utf8');

  // Directory index for HTTP 200 with trailing slash (/for-sellers/, /catalog/, /p/SKU/)
  const dirPath = path.join(distDir, cleanRel);
  fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, 'index.html'), html, 'utf8');
}

const CATEGORIES = [
  { slug: 'electronics', name: 'Техника и электроника', parent: null, desc: 'Смартфоны, ноутбуки, бытовая техника, роутеры и аксессуары в Узбекистане и Таджикистане.' },
  { slug: 'smartphones', name: 'Смартфоны и гаджеты', parent: 'electronics', desc: 'Купить смартфоны, планшеты, смарт-часы и гаджеты в Ташкенте, Самарканде, Душанбе и Худжанде.' },
  { slug: 'laptops', name: 'Ноутбуки и ПК', parent: 'electronics', desc: 'Ноутбуки, компьютеры, мониторы и комплектующие от проверенных магазинов UZ и TJ.' },
  { slug: 'tech-accessories', name: 'Электроника и аксессуары', parent: 'electronics', desc: 'Наушники, зарядки, Wi-Fi роутеры, кабели и чехлы с прямым контактом продавца.' },
  { slug: 'appliances', name: 'Бытовая техника', parent: 'electronics', desc: 'Крупная и мелкая бытовая техника для дома и кухни в Узбекистане и Таджикистане.' },

  { slug: 'wardrobe', name: 'Гардероб', parent: null, desc: 'Одежда, обувь, сумки, аксессуары и украшения от магазинов UZ и TJ.' },
  { slug: 'clothing', name: 'Одежда', parent: 'wardrobe', desc: 'Мужская, женская и детская одежда на BAZARX (БазарХ / BozorX) в UZS и TJS.' },
  { slug: 'footwear', name: 'Обувь', parent: 'wardrobe', desc: 'Кроссовки, туфли, ботинки и сезонная обувь в Ташкенте, Душанбе и Худжанде.' },
  { slug: 'accessories-jewelry', name: 'Аксессуары и украшения', parent: 'wardrobe', desc: 'Часы, очки, сумки, ремни и украшения от проверенных продавцов.' },

  { slug: 'home', name: 'Дом и хозяйство', parent: null, desc: 'Товары для дома, мебель, бытовая химия, сад и огород на маркетплейсе BAZARX.' },
  { slug: 'home-goods', name: 'Товары для дома', parent: 'home', desc: 'Посуда, текстиль, декор и хозяйственные товары для уюта дома.' },
  { slug: 'furniture', name: 'Мебель', parent: 'home', desc: 'Диваны, шкафы, столы, стулья и мебель для дома и офиса в UZ и TJ.' },
  { slug: 'household-chemicals', name: 'Бытовая химия', parent: 'home', desc: 'Средства для уборки, стирки и ухода за домом в Узбекистане и Таджикистане.' },
  { slug: 'garden', name: 'Сад и огород', parent: 'home', desc: 'Инструменты, инвентарь и товары для сада, двора и дачи.' },

  { slug: 'beauty-health-sport', name: 'Красота, здоровье и спорт', parent: null, desc: 'Косметика, парфюмерия, товары для здоровья и спорттовары на BAZARX.' },
  { slug: 'beauty', name: 'Красота и косметика', parent: 'beauty-health-sport', desc: 'Уходовая и декоративная косметика, парфюмерия и аксессуары в UZ и TJ.' },
  { slug: 'health', name: 'Товары для здоровья', parent: 'beauty-health-sport', desc: 'Витамины, уход, массажёры и приборы для здоровья от проверенных магазинов.' },
  { slug: 'sports', name: 'Спортивные товары', parent: 'beauty-health-sport', desc: 'Тренажёры, экипировка, велосипеды и товары для фитнеса и спорта.' },

  { slug: 'family-leisure', name: 'Семья, досуг и прочее', parent: null, desc: 'Игрушки, книги, канцтовары, зоотовары, еда и продукты в Узбекистане и Таджикистане.' },
  { slug: 'toys', name: 'Игрушки', parent: 'family-leisure', desc: 'Развивающие, мягкие и детские игрушки на маркетплейсе BAZARX.' },
  { slug: 'books', name: 'Книги', parent: 'family-leisure', desc: 'Художественные, учебные и детские книги в Ташкенте, Душанбе и Худжанде.' },
  { slug: 'stationery', name: 'Канцтовары', parent: 'family-leisure', desc: 'Школьные и офисные принадлежности, тетради, рюкзаки и наборы.' },
  { slug: 'pets', name: 'Зоотовары', parent: 'family-leisure', desc: 'Корма, аксессуары и уход для кошек, собак и домашних питомцев.' },
  { slug: 'food', name: 'Еда и продукты', parent: 'family-leisure', desc: 'Продукты питания, напитки, сухофрукты и сладости от местных продавцов.' },

  { slug: 'classifieds', name: 'Объявления', parent: null, desc: 'Транспорт, квартиры, жильё и услуги от продавцов и мастеров Узбекистана и Таджикистана.' },
  { slug: 'transport', name: 'Транспорт', parent: 'classifieds', desc: 'Автомобили, мотоциклы, запчасти и автоаксессуары в UZ и TJ.' },
  { slug: 'apartments', name: 'Квартиры и жильё', parent: 'classifieds', desc: 'Продажа и аренда квартир, домов и коммерческой недвижимости.' },
  { slug: 'services', name: 'Услуги', parent: 'classifieds', desc: 'Ремонт, доставка, обучение и бытовые услуги в Ташкенте, Душанбе и Худжанде.' },
];

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.slug, c]));

const wrapperStyle =
  'max-width:860px;margin:0 auto;padding:40px 20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.6;color:#111111;background:#FFFFFF;';
const h1Style = 'font-size:28px;font-weight:800;margin:0 0 12px;line-height:1.25;';
const h2Style = 'font-size:19px;font-weight:700;margin:24px 0 8px;';
const mutedStyle = 'color:#555B66;font-size:14px;';
const cardStyle =
  'border:1px solid #E5E7EB;border-radius:12px;padding:16px 20px;margin:16px 0;background:#F8F9FB;';
const navLinkStyle = 'color:#007AFF;text-decoration:none;';

function getProductKey(product) {
  const rawSku = String(product.sku || '').trim();
  if (rawSku && /^[a-zA-Z0-9_-]{2,28}$/.test(rawSku)) return rawSku;
  const rawSlug = String(product.slug || '').trim();
  if (rawSlug && /^[a-zA-Z0-9_-]{1,36}$/.test(rawSlug)) return rawSlug;
  return String(product.id || '').trim();
}

function getLocalizedText(obj, fallback = '') {
  if (!obj || typeof obj !== 'object') return fallback;
  return obj.ru || obj.en || obj['uz-Latn'] || obj.tg || obj['uz-Cyrl'] || fallback;
}

function getProductRu(product) {
  const tr = product?.translations;
  if (!tr || typeof tr !== 'object') {
    return { title: String(product?.brand || 'Товар').trim(), description: '' };
  }
  const lang = tr.ru || tr.en || tr['uz-Latn'] || tr.tg || tr['uz-Cyrl'] || {};
  return {
    title: String(lang.title || product?.brand || 'Товар').trim(),
    description: String(lang.description || '').trim(),
  };
}

const CITY_NAMES_RU = {
  tashkent: 'Ташкент',
  samarkand: 'Самарканд',
  bukhara: 'Бухара',
  fergana: 'Фергана',
  dushanbe: 'Душанбе',
  khujand: 'Худжанд',
  bokhtar: 'Бохтар',
  khorog: 'Хорог',
};

const CITY_PREPOSITIONAL_RU = {
  tashkent: 'Ташкенте',
  samarkand: 'Самарканде',
  bukhara: 'Бухаре',
  fergana: 'Фергане',
  andijan: 'Андижане',
  namangan: 'Намангане',
  nukus: 'Нукусе',
  dushanbe: 'Душанбе',
  khujand: 'Худжанде',
  bokhtar: 'Бохтаре',
  kulob: 'Кулябе',
  khorog: 'Хороге',
  istaravshan: 'Истаравшане',
  panjakent: 'Пенджикенте',
  tursunzoda: 'Турсунзаде',
};

function formatCityName(city) {
  const raw = String(city || '').trim();
  if (!raw) return '';
  return CITY_NAMES_RU[raw.toLowerCase()] || raw;
}

function formatCityInRu(city) {
  const raw = String(city || '').trim();
  if (!raw) return '';
  return CITY_PREPOSITIONAL_RU[raw.toLowerCase()] || formatCityName(raw);
}

function formatCountryInRu(countryCode) {
  if (countryCode === 'UZ') return 'Узбекистане';
  if (countryCode === 'TJ') return 'Таджикистане';
  return 'Узбекистане и Таджикистане';
}

function formatPrice(amount, currency) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '';
  const formatted = new Intl.NumberFormat('ru-RU').format(Math.round(num));
  if (currency === 'UZS') return `${formatted} soʻm`;
  if (currency === 'TJS') return `${formatted} сом.`;
  return `${formatted} ${currency || ''}`.trim();
}

function mapAvailabilitySchema(avail) {
  if (avail === 'OUT_OF_STOCK') return 'https://schema.org/OutOfStock';
  if (avail === 'PREORDER') return 'https://schema.org/PreOrder';
  if (avail === 'LIMITED') return 'https://schema.org/LimitedAvailability';
  return 'https://schema.org/InStock';
}

function availabilityLabelRu(avail) {
  if (avail === 'OUT_OF_STOCK') return 'Нет в наличии';
  if (avail === 'PREORDER') return 'Под заказ';
  if (avail === 'LIMITED') return 'Мало в наличии';
  return 'В наличии';
}

const GOOGLE_PRODUCT_TAXONOMY = {
  electronics: 'Electronics',
  smartphones: 'Electronics > Communications > Telephony > Mobile Phones',
  'smartphones-apple': 'Electronics > Communications > Telephony > Mobile Phones',
  'smartphones-android': 'Electronics > Communications > Telephony > Mobile Phones',
  'button-phones': 'Electronics > Communications > Telephony > Mobile Phones',
  tablets: 'Electronics > Computers > Tablet Computers',
  smartwatches: 'Electronics > Electronics Accessories > Wearable Technology > Smart Watches',
  laptops: 'Electronics > Computers > Laptops',
  notebooks: 'Electronics > Computers > Laptops',
  'gaming-pcs': 'Electronics > Computers > Desktop Computers',
  monitors: 'Electronics > Video > Computer Monitors',
  'pc-components': 'Electronics > Computers > Computer Components',
  'mice-keyboards': 'Electronics > Electronics Accessories > Computer Components > Input Devices',
  'tech-accessories': 'Electronics > Electronics Accessories',
  'phone-cases-glass': 'Electronics > Communications > Telephony > Mobile Phone Accessories > Mobile Phone Cases',
  'chargers-powerbanks': 'Electronics > Electronics Accessories > Power > Power Adapters & Chargers',
  'headphones-earbuds': 'Electronics > Audio > Audio Components > Headphones & Headsets',
  'phone-holders': 'Electronics > Communications > Telephony > Mobile Phone Accessories > Mobile Phone Stands',
  'smartphone-microphones': 'Electronics > Audio > Audio Components > Microphones',
  'cables-adapters': 'Electronics > Electronics Accessories > Cables',
  'tripods-selfie-sticks': 'Cameras & Optics > Camera & Optic Accessories > Tripods & Monopods',
  'routers-wifi': 'Electronics > Networking > Routers',
  'memory-cards-flash': 'Electronics > Computers > Data Storage > Memory Cards',
  'portable-speakers': 'Electronics > Audio > Audio Components > Speakers',
  'car-accessories-tech': 'Vehicles & Parts > Vehicle Parts & Accessories > Vehicle Electronics',
  appliances: 'Home & Garden > Household Appliances',
  'kitchen-appliances': 'Home & Garden > Kitchen & Dining > Kitchen Appliances',
  'washing-machines': 'Home & Garden > Household Appliances > Laundry Appliances > Washing Machines',
  'vacuums-cleaning': 'Home & Garden > Household Appliances > Vacuums',
  'climate-control': 'Home & Garden > Household Appliances > Climate Control Appliances',
  wardrobe: 'Apparel & Accessories',
  clothing: 'Apparel & Accessories > Clothing',
  'mens-clothing': 'Apparel & Accessories > Clothing',
  'womens-clothing': 'Apparel & Accessories > Clothing',
  'kids-clothing': 'Apparel & Accessories > Clothing',
  outerwear: 'Apparel & Accessories > Clothing > Outerwear',
  sportswear: 'Apparel & Accessories > Clothing > Activewear',
  footwear: 'Apparel & Accessories > Shoes',
  sneakers: 'Apparel & Accessories > Shoes',
  boots: 'Apparel & Accessories > Shoes',
  'classic-shoes': 'Apparel & Accessories > Shoes',
  'sandals-slippers': 'Apparel & Accessories > Shoes',
  'accessories-jewelry': 'Apparel & Accessories > Clothing Accessories',
  watches: 'Apparel & Accessories > Jewelry > Watches',
  eyewear: 'Apparel & Accessories > Clothing Accessories > Sunglasses',
  'bags-backpacks': 'Luggage & Bags > Backpacks',
  'jewelry-bijouterie': 'Apparel & Accessories > Jewelry',
  home: 'Home & Garden',
  'home-goods': 'Home & Garden > Household Supplies',
  tableware: 'Home & Garden > Kitchen & Dining > Tableware',
  'home-textile': 'Home & Garden > Linens & Bedding',
  decor: 'Home & Garden > Decor',
  lighting: 'Home & Garden > Lighting',
  furniture: 'Furniture',
  'sofas-armchairs': 'Furniture > Sofas',
  'beds-mattresses': 'Furniture > Beds & Accessories',
  'tables-chairs': 'Furniture > Tables',
  'cabinets-storage': 'Furniture > Cabinets & Storage',
  'household-chemicals': 'Home & Garden > Household Supplies > Household Cleaning Supplies',
  'cleaning-supplies': 'Home & Garden > Household Supplies > Household Cleaning Supplies',
  'laundry-detergents': 'Home & Garden > Household Supplies > Laundry Supplies > Laundry Detergent',
  garden: 'Home & Garden > Lawn & Garden',
  'garden-tools': 'Home & Garden > Lawn & Garden > Gardening',
  'seeds-plants': 'Home & Garden > Plants',
  'beauty-health-sport': 'Health & Beauty',
  beauty: 'Health & Beauty > Personal Care > Cosmetics',
  skincare: 'Health & Beauty > Personal Care > Cosmetics > Skin Care',
  makeup: 'Health & Beauty > Personal Care > Cosmetics > Makeup',
  perfumes: 'Health & Beauty > Personal Care > Cosmetics > Perfume & Cologne',
  haircare: 'Health & Beauty > Personal Care > Hair Care',
  health: 'Health & Beauty > Health Care',
  'vitamins-supplements': 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements',
  'health-devices': 'Health & Beauty > Health Care > Biometric Monitors',
  sports: 'Sporting Goods',
  'fitness-equipment': 'Sporting Goods > Exercise & Fitness',
  'bicycles-scooters': 'Sporting Goods > Outdoor Recreation > Cycling > Bicycles',
  toys: 'Toys & Games > Toys',
  'kids-toys': 'Toys & Games > Toys',
  'board-games': 'Toys & Games > Games > Board Games',
  books: 'Media > Books',
  'fiction-books': 'Media > Books',
  'business-books': 'Media > Books',
  stationery: 'Office Supplies',
  'school-supplies': 'Office Supplies > General Office Supplies',
  'office-supplies': 'Office Supplies > General Office Supplies',
  pets: 'Animals & Pet Supplies',
  'pet-food': 'Animals & Pet Supplies > Pet Supplies > Pet Food',
  'pet-accessories': 'Animals & Pet Supplies > Pet Supplies',
  food: 'Food, Beverages & Tobacco > Food Items',
  'sweets-snacks': 'Food, Beverages & Tobacco > Food Items > Snack Foods',
  'tea-coffee': 'Food, Beverages & Tobacco > Beverages > Tea & Infusions',
  transport: 'Vehicles & Parts > Vehicles',
  cars: 'Vehicles & Parts > Vehicles > Motor Vehicles > Cars, Trucks & Vans',
  'auto-parts': 'Vehicles & Parts > Vehicle Parts & Accessories',
};

function resolveGoogleProductCategory(...slugs) {
  for (const raw of slugs) {
    const slug = String(raw || '').trim().toLowerCase();
    if (slug && GOOGLE_PRODUCT_TAXONOMY[slug]) {
      return GOOGLE_PRODUCT_TAXONOMY[slug];
    }
  }
  return undefined;
}

function mapItemConditionSchema(condition) {
  if (condition === 'OPEN_BOX') return 'https://schema.org/UsedCondition';
  if (condition === 'REFURBISHED') return 'https://schema.org/RefurbishedCondition';
  return 'https://schema.org/NewCondition';
}

function getPriceValidUntilIso() {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 365);
  return date.toISOString().slice(0, 10);
}

function resolveMerchantCountry(country, currency) {
  if (country === 'UZ') return 'UZ';
  if (country === 'TJ') return 'TJ';
  return currency === 'UZS' ? 'UZ' : 'TJ';
}

function breadcrumbHtml(items) {
  return `<nav aria-label="Breadcrumb" style="${mutedStyle};margin-bottom:16px;">${items
    .map((item, idx) =>
      idx === items.length - 1
        ? `<span>${escapeHtml(item.name)}</span>`
        : `<a href="${escapeHtml(item.path)}" style="${navLinkStyle}">${escapeHtml(item.name)}</a>`,
    )
    .join(' / ')}</nav>`;
}

function breadcrumbJsonLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_ORIGIN}${item.path === '/' ? '/' : item.path}`,
    })),
  };
}

async function fetchJsonWithRetry(url, timeoutMs = 15000, retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'BAZARX-SEO-Builder/1.0',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 2500));
    } finally {
      clearTimeout(timer);
    }
  }
}

async function fetchLiveMarketplaceData() {
  const products = [];
  let stores = [];

  if (!API_BASE) {
    console.log('SEO builder: no API_BASE configured, skipping live products/stores fetch.');
    return { products, stores };
  }

  try {
    const storesData = await fetchJsonWithRetry(`${API_BASE}/api/stores`, 18000, 2);
    if (Array.isArray(storesData?.items)) {
      stores = storesData.items.filter((s) => s && s.slug && isSafeSegment(s.slug));
    }
  } catch (err) {
    console.warn(`SEO builder: could not fetch stores from ${API_BASE}/api/stores (${err.message}).`);
  }

  try {
    const maxPages = 250; // up to 15,000 active products per build
    for (let page = 1; page <= maxPages; page += 1) {
      const data = await fetchJsonWithRetry(
        `${API_BASE}/api/products?limit=60&page=${page}&sort=newest`,
        18000,
        page === 1 ? 2 : 1,
      );
      const items = Array.isArray(data?.items) ? data.items : [];
      for (const item of items) {
        if (item && item.id) products.push(item);
      }
      const totalPages = Number(data?.totalPages || 1);
      if (page >= totalPages || items.length === 0) break;
    }
  } catch (err) {
    console.warn(`SEO builder: could not fetch products from ${API_BASE}/api/products (${err.message}).`);
  }

  console.log(`SEO builder: fetched ${products.length} products and ${stores.length} verified stores from ${API_BASE}`);
  return { products, stores };
}

function renderProductLinksList(items, limit = 30) {
  if (!items.length) return '';
  const slice = items.slice(0, limit);
  return `<ul style="padding-left:20px;margin:12px 0;">${slice
    .map((p) => {
      const key = getProductKey(p);
      const { title: titleStr } = getProductRu(p);
      const price = formatPrice(p.price, p.currency);
      const cityLabel = formatCityName(p.city);
      const city = cityLabel ? ` · ${escapeHtml(cityLabel)}` : '';
      return `<li style="margin:6px 0;"><a href="/p/${encodeURIComponent(key)}" style="${navLinkStyle}">${escapeHtml(titleStr)}</a>${price ? ` — <strong>${escapeHtml(price)}</strong>` : ''}${city}</li>`;
    })
    .join('')}</ul>`;
}

function renderCategoryNavList() {
  const parents = CATEGORIES.filter((c) => !c.parent);
  return `<ul style="padding-left:20px;margin:12px 0;">${parents
    .map((parent) => {
      const children = CATEGORIES.filter((c) => c.parent === parent.slug);
      const subLinks = children
        .map((ch) => `<a href="/category/${ch.slug}" style="${navLinkStyle}">${escapeHtml(ch.name)}</a>`)
        .join(', ');
      return `<li style="margin:8px 0;"><strong><a href="/category/${parent.slug}" style="${navLinkStyle}">${escapeHtml(parent.name)}</a></strong>${subLinks ? `: ${subLinks}` : ''}</li>`;
    })
    .join('')}</ul>`;
}

function buildSitemapXml(entries) {
  const seen = new Set();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ];

  for (const entry of entries) {
    if (seen.size >= 45000) break; // stay safely under Google's 50,000 URL per-sitemap limit
    const loc = `${SITE_ORIGIN}${entry.path === '/' ? '/' : entry.path}`;
    if (seen.has(loc)) continue;
    seen.add(loc);
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(loc)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(entry.lastmod || TODAY)}</lastmod>`);
    if (entry.changefreq) lines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
    if (entry.priority) lines.push(`    <priority>${escapeXml(entry.priority)}</priority>`);
    if (Array.isArray(entry.images)) {
      for (const img of entry.images.slice(0, 5)) {
        if (!isSafeAbsoluteImageUrl(img.url)) continue;
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${escapeXml(img.url)}</image:loc>`);
        if (img.title) lines.push(`      <image:title>${escapeXml(truncate(img.title, 100))}</image:title>`);
        lines.push('    </image:image>');
      }
    }
    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const { products, stores } = await fetchLiveMarketplaceData();

  const sitemapEntries = [
    { path: '/', lastmod: TODAY, changefreq: 'daily', priority: '1.0' },
  ];

  // Group products by category slug for internal linking
  const productsByCategory = new Map();
  const productsByStoreId = new Map();
  for (const p of products) {
    for (const slug of [p.categorySlug, p.subcategorySlug, p.subsubcategorySlug]) {
      if (!slug) continue;
      if (!productsByCategory.has(slug)) productsByCategory.set(slug, []);
      productsByCategory.get(slug).push(p);
    }
    if (p.storeId) {
      if (!productsByStoreId.has(p.storeId)) productsByStoreId.set(p.storeId, []);
      productsByStoreId.get(p.storeId).push(p);
    }
  }

  // 1. Core marketing & utility pages (real HTTP 200)
  const corePages = [
    {
      route: '/catalog',
      priority: '0.9',
      changefreq: 'daily',
      title: 'Каталог товаров — BAZARX (Bazar X / BozorX) UZ и TJ',
      description:
        'Каталог товаров проверенных магазинов BAZARX (Bazar X) в Узбекистане (UZS) и Таджикистане (TJS). Поиск, цены, отзывы и прямой чат с продавцами.',
      keywords:
        'каталог bazarx, bazar x, bazarx catalog, bozorx, базарх каталог, купить товары узбекистан, купить товары таджикистан, маркетплейс каталог',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          breadcrumbJsonLd([
            { name: 'BAZARX', path: '/' },
            { name: 'Каталог', path: '/catalog' },
          ]),
          {
            '@type': 'CollectionPage',
            name: 'Каталог товаров BAZARX (Bazar X)',
            url: `${SITE_ORIGIN}/catalog`,
            description: 'Все категории и товары проверенных магазинов Узбекистана и Таджикистана.',
          },
        ],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml([{ name: 'BAZARX', path: '/' }, { name: 'Каталог', path: '/catalog' }])}
  <h1 style="${h1Style}">Каталог товаров BAZARX (Bazar X / BozorX)</h1>
  <p>Выбирайте товары из проверенных магазинов Узбекистана (UZS) и Таджикистана (TJS). Прямая связь с продавцами без комиссии с продаж.</p>
  <h2 style="${h2Style}">Категории каталога</h2>
  ${renderCategoryNavList()}
  ${products.length > 0 ? `<h2 style="${h2Style}">Актуальные товары</h2>${renderProductLinksList(products, 120)}` : ''}
  <p style="${mutedStyle}"><a href="/for-sellers" style="${navLinkStyle}">Открыть магазин бесплатно</a> · <a href="/guide" style="${navLinkStyle}">Инструкция</a> · <a href="/app" style="${navLinkStyle}">Приложение</a></p>
</main>`,
    },
    {
      route: '/for-sellers',
      priority: '0.85',
      changefreq: 'weekly',
      title: 'Открыть магазин на BAZARX (Bazar X) — 0% комиссии',
      description:
        'Начните продавать на маркетплейсе BAZARX (Bazar X / BozorX) в Узбекистане и Таджикистане. 0% комиссии, прямой контакт с покупателями в чате.',
      keywords:
        'продавцам bazarx, bazar x, открыть магазин узбекистан, открыть магазин таджикистан, продавать онлайн душанбе, продавать онлайн ташкент, маркетплейс без комиссии',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          breadcrumbJsonLd([
            { name: 'BAZARX', path: '/' },
            { name: 'Продавцам', path: '/for-sellers' },
          ]),
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Сколько стоит открыть магазин на BAZARX?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Подать заявку и открыть магазин на BAZARX можно бесплатно. Комиссия с продаж составляет 0%.',
                },
              },
              {
                '@type': 'Question',
                name: 'Кто может продавать на BAZARX?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Продавать могут компании (ИП, ООО, МЧЖ, ҶДММ) и частные продавцы из Узбекистана и Таджикистана после быстрой проверки заявки.',
                },
              },
            ],
          },
        ],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml([{ name: 'BAZARX', path: '/' }, { name: 'Для продавцов', path: '/for-sellers' }])}
  <h1 style="${h1Style}">Откройте магазин на BAZARX — 0% комиссии с продаж</h1>
  <p>Размещайте товары и получайте обращения покупателей из Узбекистана и Таджикистана напрямую в чат, Telegram, WhatsApp или по телефону.</p>
  <section style="${cardStyle}">
    <h2 style="font-size:18px;font-weight:700;margin:0 0 8px;">Почему продавцы выбирают BAZARX (BozorX)</h2>
    <ul style="padding-left:20px;margin:0;">
      <li><strong>0% комиссии с продаж</strong> — покупатель договаривается и оплачивает напрямую вам.</li>
      <li><strong>Аудитория UZ и TJ</strong> — Ташкент, Самарканд, Бухара, Душанбе, Худжанд и другие города.</li>
      <li><strong>Простая модерация и поддержка</strong> — удобный кабинет продавца и уведомления о сообщениях.</li>
      <li><strong>Мультивалютный каталог</strong> — автоматический пересчёт цен между UZS и TJS.</li>
    </ul>
  </section>
  <h2 style="${h2Style}">Как начать продавать</h2>
  <ol style="padding-left:20px;">
    <li>Создайте аккаунт на BAZARX и заполните заявку магазина.</li>
    <li>Пройдите проверку модератора.</li>
    <li>Добавьте товары с фото, ценами и способами связи.</li>
  </ol>
  <p style="${mutedStyle}"><a href="/catalog" style="${navLinkStyle}">Смотреть каталог</a> · <a href="/guide" style="${navLinkStyle}">Инструкция</a> · <a href="/legal" style="${navLinkStyle}">Условия использования</a></p>
</main>`,
    },
    {
      route: '/guide',
      priority: '0.75',
      changefreq: 'monthly',
      title: 'Инструкция — BAZARX (Bazar X / BozorX)',
      description:
        'Инструкция для покупателей и продавцов маркетплейса BAZARX (Bazar X): как искать товары, связываться с продавцами, оставлять отзывы и открыть магазин.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          breadcrumbJsonLd([
            { name: 'BAZARX', path: '/' },
            { name: 'Инструкция', path: '/guide' },
          ]),
        ],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml([{ name: 'BAZARX', path: '/' }, { name: 'Инструкция', path: '/guide' }])}
  <h1 style="${h1Style}">Инструкция по использованию BAZARX</h1>
  <h2 style="${h2Style}">Для покупателей</h2>
  <ol style="padding-left:20px;">
    <li>Найдите товар через умный поиск или откройте <a href="/catalog" style="${navLinkStyle}">каталог категорий</a>.</li>
    <li>Сравните цены в UZS и TJS, проверьте рейтинг магазина и отзывы покупателей.</li>
    <li>Нажмите «Связаться с продавцом» и выберите удобный канал: чат BAZARX, Telegram, WhatsApp или звонок.</li>
    <li>После покупки оставьте честный отзыв о товаре или магазине.</li>
  </ol>
  <h2 style="${h2Style}">Для продавцов</h2>
  <ol style="padding-left:20px;">
    <li>Перейдите на страницу <a href="/for-sellers" style="${navLinkStyle}">Для продавцов</a> и подайте заявку.</li>
    <li>После подтверждения добавляйте товары с качественными фото, описанием и актуальными ценами.</li>
    <li>Оперативно отвечайте на сообщения покупателей в чате и мессенджерах.</li>
  </ol>
  <p style="${mutedStyle}">Поддержка: <a href="mailto:dorosfamd@gmail.com" style="${navLinkStyle}">dorosfamd@gmail.com</a></p>
</main>`,
    },
    {
      route: '/app',
      priority: '0.85',
      changefreq: 'weekly',
      title: 'Скачать приложение BAZARX (Bazar X) — Android и iOS',
      description:
        'Официальное приложение BAZARX (Bazar X) для покупок и продаж в Узбекистане и Таджикистане. Уведомления о сообщениях, быстрый поиск и каталог.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          breadcrumbJsonLd([
            { name: 'BAZARX', path: '/' },
            { name: 'Приложение', path: '/app' },
          ]),
          {
            '@type': 'MobileApplication',
            name: 'BAZARX (Bazar X) — Маркетплейс UZ и TJ',
            alternateName: ['BazarX', 'Bazar X', 'BozorX', 'БазарХ'],
            operatingSystem: 'ANDROID',
            applicationCategory: 'ShoppingApplication',
            url: `${SITE_ORIGIN}/app`,
            downloadUrl: 'https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        ],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml([{ name: 'BAZARX', path: '/' }, { name: 'Приложение', path: '/app' }])}
  <h1 style="${h1Style}">Приложение BAZARX для Android и iPhone</h1>
  <p>Установите официальное мобильное приложение BAZARX (<code>com.dorosfamd.marketplace</code>) или добавьте веб-приложение (PWA) на главный экран для мгновенного доступа к каталогу Узбекистана и Таджикистана.</p>
  <section style="${cardStyle}">
    <p style="margin:0;"><strong>Google Play (Android):</strong> <a href="https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace" style="${navLinkStyle}">BAZARX в Google Play</a></p>
  </section>
  <p style="${mutedStyle}"><a href="/catalog" style="${navLinkStyle}">Перейти в каталог</a> · <a href="/for-sellers" style="${navLinkStyle}">Для продавцов</a> · <a href="/privacy" style="${navLinkStyle}">Политика конфиденциальности</a></p>
</main>`,
    },
    {
      route: '/delete-account',
      priority: '0.3',
      changefreq: 'yearly',
      title: 'Удаление аккаунта и данных — BAZARX (Account Deletion)',
      description:
        'Инструкция по полному и частичному удалению аккаунта и пользовательских данных в маркетплейсе BAZARX (com.dorosfamd.marketplace).',
      bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code></p>
  <h1 style="${h1Style}">Удаление аккаунта и данных BAZARX</h1>
  <p>Вы можете полностью и навсегда удалить свой аккаунт BAZARX и все связанные данные с сервера (включая облачную базу и хранилище фотографий), а также очистить локальный кэш на устройстве.</p>
  <section style="${cardStyle}">
    <h2 style="font-size:17px;font-weight:700;margin:0 0 8px;">Как запросить удаление аккаунта (пошагово)</h2>
    <ol style="padding-left:20px;margin:0;">
      <li>Войдите в свой аккаунт в приложении <strong>BAZARX</strong> или на этой странице.</li>
      <li>Откройте раздел <strong>«Мой аккаунт»</strong> → нажмите <strong>«Удалить аккаунт навсегда»</strong>.</li>
      <li>Введите текущий пароль и слово <strong>DELETE</strong> для подтверждения. Удаление выполняется <strong>мгновенно</strong>.</li>
      <li>Если доступа к аккаунту нет, отправьте запрос с вашей почты на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> — мы удалим аккаунт и данные вручную в течение <strong>48 часов</strong>.</li>
    </ol>
  </section>
  <h2 style="${h2Style}">Частичное удаление данных без удаления аккаунта</h2>
  <p>Вы можете очистить локальный кэш, корзину, избранное и историю просмотров на устройстве, удалить отдельные товары/фотографии в кабинете продавца или написать на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> с запросом удалить конкретные данные без удаления учётной записи (срок обработки — до 48 часов).</p>
  <h2 style="${h2Style}">Какие данные удаляются и сроки хранения</h2>
  <ul style="padding-left:20px;">
    <li><strong>Удаляются безвозвратно (мгновенно / до 48 ч по email):</strong> профиль пользователя, имя, email, хэш пароля, активные сессии, статус верификации Telegram, подписки на push-уведомления, магазин, товары и фотографии товаров в облачном хранилище, чаты, сообщения, отзывы, уведомления, избранное, корзина и локальный кэш.</li>
    <li><strong>Что не хранится после удаления:</strong> персональные данные, фотографии и переписки удалённого аккаунта не сохраняются в рекламных или архивных базах. Технические журналы запросов сервера автоматически очищаются провайдером хостинга по стандартному циклу ротации.</li>
  </ul>
  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />
  <h2 style="${h2Style}">BAZARX Account &amp; Data Deletion (English)</h2>
  <p>To permanently delete your <strong>BAZARX</strong> account (<code>com.dorosfamd.marketplace</code>) and associated data:</p>
  <ol style="padding-left:20px;">
    <li>Sign in to the BAZARX app or web app and go to <strong>Account</strong>.</li>
    <li>Tap <strong>Delete account permanently</strong>, enter your password, and type <strong>DELETE</strong> to confirm (processed immediately).</li>
    <li>If you cannot sign in, email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> from your registered address — manual deletion is completed within <strong>48 hours</strong>.</li>
  </ol>
  <p><strong>Deleted data:</strong> user profile, email, password hash, sessions, Telegram verification, push subscriptions, store, listings and cloud-stored product photos, chats, messages, reviews, notifications, cart, favorites, and device cache. Deleted user records are not retained for long-term storage.</p>
  <p><strong>Partial data deletion without deleting your account:</strong> clear local cache/cart/history on your device, delete individual listings/photos in your seller dashboard, or email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a>.</p>
  <p style="${mutedStyle}">Contact: <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> · <a href="/privacy">Privacy Policy / Политика конфиденциальности</a></p>
</main>`,
    },
    {
      route: '/privacy',
      priority: '0.4',
      changefreq: 'yearly',
      title: 'Политика конфиденциальности — BAZARX (Privacy Policy)',
      description:
        'Политика конфиденциальности маркетплейса BAZARX (com.dorosfamd.marketplace): сбор, защита, хранение и удаление пользовательских данных.',
      bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code> · Обновлено: декабрь 2026</p>
  <h1 style="${h1Style}">Политика конфиденциальности BAZARX</h1>
  <p>Мы уважаем вашу приватность и объясняем простым языком, какие данные использует маркетплейс <strong>BAZARX</strong> (веб-сайт и Android-приложение), зачем они нужны и как удалить их навсегда.</p>
  <h2 style="${h2Style}">1. Какие данные собираются</h2>
  <p>При регистрации: имя, email, выбранная страна/город и хэшированный пароль. Для продавцов: данные магазина, контакты и фотографии товаров. Для работы чата и уведомлений: статус верификации Telegram и идентификаторы push-уведомлений. Для гостей без аккаунта: избранное, корзина и история просмотров сохраняются локально на устройстве.</p>
  <h2 style="${h2Style}">2. Зачем используются данные</h2>
  <p>Данные применяются исключительно для работы маркетплейса: показа товаров и контактов продавцов, защиты от спама и мошенничества, отправки уведомлений о статусе магазина, оплаты и сообщений.</p>
  <h2 style="${h2Style}">3. Передача третьим лицам</h2>
  <p>Мы не продаём персональные данные рекламодателям. Используется защищённая облачная инфраструктура (Firebase / Render) и Telegram Bot API (только при добровольном подтверждении Telegram).</p>
  <h2 style="${h2Style}">4. Безопасность</h2>
  <p>Все данные передаются по зашифрованному соединению HTTPS/WSS. Пароли хэшируются с солью, сессии защищены HttpOnly cookie и проверкой источника запросов.</p>
  <h2 style="${h2Style}">5. Удаление аккаунта и данных</h2>
  <p>Вы можете навсегда удалить аккаунт и данные в разделе «Мой аккаунт» или по ссылке <a href="/delete-account">/delete-account</a>, либо написать на <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> (до 48 часов).</p>
  <h2 style="${h2Style}">6. Дети</h2>
  <p>BAZARX не предназначен для лиц младше 13 лет. Мы не собираем осознанно персональные данные детей.</p>
  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />
  <h2 style="${h2Style}">Privacy Policy Summary (English)</h2>
  <p><strong>BAZARX</strong> (<code>com.dorosfamd.marketplace</code>) collects account info (name, email, hashed password, country/city), optional Telegram verification status for chat, push tokens, and seller store/listing data solely to operate the marketplace, prevent abuse, and deliver notifications. All data is transmitted over HTTPS/TLS. We do not sell personal data. To delete your account and data permanently, visit <a href="/delete-account">Delete Account</a> or email <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a>.</p>
</main>`,
    },
    {
      route: '/legal',
      priority: '0.4',
      changefreq: 'yearly',
      title: 'Условия использования — BAZARX (Terms of Use)',
      description:
        'Условия использования маркетплейса BAZARX (com.dorosfamd.marketplace): правила площадки, ответственность продавцов, реклама и контакты.',
      bodyHtml: `
<main style="${wrapperStyle}">
  <p style="${mutedStyle}"><strong>BAZARX</strong> · Android package: <code>com.dorosfamd.marketplace</code> · Обновлено: декабрь 2026</p>
  <h1 style="${h1Style}">Условия использования BAZARX</h1>
  <p>Простым языком о том, как работает площадка <strong>BAZARX</strong>, за что мы отвечаем и как защищаем удобство пользователей.</p>
  <h2 style="${h2Style}">1. Роль площадки и 0% комиссии</h2>
  <p>BAZARX — информационный каталог и площадка для прямого общения покупателей и продавцов из Узбекистана и Таджикистана. Мы берём 0% комиссии с продаж, не принимаем оплату за товары и не выступаем стороной сделки.</p>
  <h2 style="${h2Style}">2. Ответственность за публикации и сделки</h2>
  <p>Информацию о товарах, ценах, наличии, гарантиях и доставке размещают сами продавцы. BAZARX не несёт юридической или финансовой ответственности за соответствие товаров описанию, сроки доставки, возвраты и переводы между покупателем и продавцом.</p>
  <h2 style="${h2Style}">3. Качество и модерация</h2>
  <p>Мы проверяем заявки магазинов, проводим модерацию объявлений, принимаем жалобы на нарушения и оперативно ограничиваем недобросовестных продавцов.</p>
  <h2 style="${h2Style}">4. Типы продавцов</h2>
  <p>Открыть магазин на BAZARX можно как компания (ИП, ООО, МЧЖ, ҶДММ и др.) или как физическое лицо с указанием достоверных данных.</p>
  <h2 style="${h2Style}">5. Реклама и платные услуги платформы</h2>
  <p>Платные продвижения проходят проверку и помечаются отметкой «Реклама» / «Спонсировано». Вопросы возврата рассматриваются только по неоказанным цифровым услугам самой площадки BAZARX.</p>
  <hr style="border:none;border-top:1px solid #E5E7EB;margin:32px 0;" />
  <h2 style="${h2Style}">Terms of Use Summary (English)</h2>
  <p><strong>BAZARX</strong> (<code>com.dorosfamd.marketplace</code>) is an informational marketplace connecting buyers and sellers directly in Uzbekistan and Tajikistan with 0% sales commission. Product details, pricing, delivery, and transactions happen directly between buyers and independent sellers. Paid promotions and subscriptions are digital platform services and are labeled as sponsored. Contact: <a href="mailto:dorosfamd@gmail.com">dorosfamd@gmail.com</a> · <a href="/privacy">Privacy Policy</a> · <a href="/delete-account">Delete Account</a></p>
</main>`,
    },
  ];

  for (const page of corePages) {
    const html = buildStaticPage({
      title: page.title,
      description: page.description,
      canonicalPath: page.route,
      keywords: page.keywords,
      jsonLd: page.jsonLd,
      bodyHtml: page.bodyHtml,
    });
    writeRouteHtml(page.route, html);
    sitemapEntries.push({
      path: page.route,
      lastmod: TODAY,
      changefreq: page.changefreq,
      priority: page.priority,
    });
  }

  // 2. All category & subcategory pages (real HTTP 200)
  for (const cat of CATEGORIES) {
    const route = `/category/${cat.slug}`;
    const parent = cat.parent ? CATEGORY_MAP.get(cat.parent) : null;
    const children = CATEGORIES.filter((c) => c.parent === cat.slug);
    const catProducts = productsByCategory.get(cat.slug) || [];

    const crumbs = [{ name: 'BAZARX', path: '/' }, { name: 'Каталог', path: '/catalog' }];
    if (parent) crumbs.push({ name: parent.name, path: `/category/${parent.slug}` });
    crumbs.push({ name: cat.name, path: route });

    const siblingCats = parent
      ? CATEGORIES.filter((c) => c.parent === parent.slug && c.slug !== cat.slug)
      : CATEGORIES.filter((c) => !c.parent && c.slug !== cat.slug);
    const listItems = catProducts.length > 0
      ? catProducts.slice(0, 30).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: getProductRu(p).title,
          url: `${SITE_ORIGIN}/p/${encodeURIComponent(getProductKey(p))}`,
        }))
      : children.map((ch, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: ch.name,
          url: `${SITE_ORIGIN}/category/${ch.slug}`,
        }));

    const html = buildStaticPage({
      title: `${cat.name} — купить на BAZARX (Bazar X / BozorX)`,
      description: `${cat.desc} Сравнивайте цены в UZS и TJS, читайте отзывы и связывайтесь с продавцами напрямую на BAZARX (Bazar X / BozorX / БазарХ).`,
      canonicalPath: route,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          breadcrumbJsonLd(crumbs),
          {
            '@type': 'CollectionPage',
            name: `${cat.name} — BAZARX (Bazar X)`,
            description: cat.desc,
            url: `${SITE_ORIGIN}${route}`,
            ...(listItems.length > 0
              ? {
                  mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: listItems.length,
                    itemListElement: listItems,
                  },
                }
              : {}),
          },
        ],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml(crumbs)}
  <h1 style="${h1Style}">${escapeHtml(cat.name)} — BAZARX (Bazar X / BozorX)</h1>
  <p>${escapeHtml(cat.desc)}</p>
  ${
    children.length > 0
      ? `<h2 style="${h2Style}">Подкатегории</h2><ul style="padding-left:20px;">${children
          .map(
            (ch) =>
              `<li style="margin:6px 0;"><a href="/category/${ch.slug}" style="${navLinkStyle}">${escapeHtml(ch.name)}</a> — ${escapeHtml(ch.desc)}</li>`,
          )
          .join('')}</ul>`
      : ''
  }
  ${
    catProducts.length > 0
      ? `<h2 style="${h2Style}">Актуальные товары (${catProducts.length})</h2>${renderProductLinksList(catProducts, 80)}`
      : `<section style="${cardStyle}"><p style="margin:0;">Раздел «${escapeHtml(cat.name)}» пополняется проверенными магазинами Узбекистана и Таджикистана. Откройте <a href="/catalog" style="${navLinkStyle}">полный каталог BAZARX</a> для поиска и фильтров или <a href="/for-sellers" style="${navLinkStyle}">разместите свои товары бесплатно (0% комиссии)</a>.</p></section>`
  }
  <section style="${cardStyle}">
    <h2 style="font-size:17px;font-weight:700;margin:0 0 8px;">Покупки в разделе «${escapeHtml(cat.name)}» на BAZARX (Bazar X)</h2>
    <p style="margin:0 0 8px;">Маркетплейс BAZARX (также ищут как BazarX, Bazar X, BozorX, Bozor X, БазарХ, БозорХ) объединяет магазины Узбекистана (Ташкент, Самарканд, Бухара, Фергана — цены в UZS) и Таджикистана (Душанбе, Худжанд, Бохтар, Хорог — цены в TJS).</p>
    <p style="margin:0;">Комиссия с продаж составляет <strong>0%</strong>: сравнивайте предложения, уточняйте наличие и договаривайтесь о доставке напрямую с продавцом через чат, Telegram, WhatsApp или телефон.</p>
  </section>
  ${
    siblingCats.length > 0
      ? `<h2 style="${h2Style}">${parent ? `Другие разделы в «${escapeHtml(parent.name)}»` : 'Другие категории'}</h2><p style="${mutedStyle}">${siblingCats
          .map((s) => `<a href="/category/${s.slug}" style="${navLinkStyle}">${escapeHtml(s.name)}</a>`)
          .join(' · ')}</p>`
      : ''
  }
  <p style="${mutedStyle}"><a href="/catalog" style="${navLinkStyle}">Все категории</a> · <a href="/for-sellers" style="${navLinkStyle}">Для продавцов (0%)</a> · <a href="/guide" style="${navLinkStyle}">Инструкция</a> · <a href="/app" style="${navLinkStyle}">Приложение</a></p>
</main>`,
    });

    writeRouteHtml(route, html);
    sitemapEntries.push({
      path: route,
      lastmod: TODAY,
      changefreq: 'daily',
      priority: cat.parent ? '0.7' : '0.8',
    });
  }

  // 3. Verified store pages (real HTTP 200)
  for (const store of stores) {
    const route = `/store/${store.slug}`;
    const storeProducts = productsByStoreId.get(store.id) || [];
    const cityLabel = formatCityName(store.city);
    const storeTitle = `${store.name} — магазин на BAZARX${cityLabel ? ` (${cityLabel})` : ''}`;
    const countryLabel = store.country === 'UZ' ? 'Узбекистан' : store.country === 'TJ' ? 'Таджикистан' : '';
    const rawDesc =
      (typeof store.description === 'string'
        ? store.description
        : getLocalizedText(store.description, '')) ||
      `Проверенный магазин ${store.name} на маркетплейсе BAZARX.`;
    const metaDesc = truncate(
      `${rawDesc} ${cityLabel ? `Город: ${cityLabel}. ` : ''}${countryLabel ? `${countryLabel}. ` : ''}Товаров: ${store.productCount ?? storeProducts.length}. Прямая связь с продавцом.`,
      158,
    );
    const storeImage = isSafeAbsoluteImageUrl(store.logoUrl)
      ? store.logoUrl.trim()
      : `${SITE_ORIGIN}/pwa-512x512.png`;

    const crumbs = [
      { name: 'BAZARX', path: '/' },
      { name: 'Каталог', path: '/catalog' },
      { name: store.name, path: route },
    ];

    const storeSchema = {
      '@type': 'Store',
      name: store.name,
      description: rawDesc,
      url: `${SITE_ORIGIN}${route}`,
      image: storeImage,
      ...(store.city || countryLabel
        ? {
            address: {
              '@type': 'PostalAddress',
              ...(store.address ? { streetAddress: store.address } : {}),
              ...(store.city ? { addressLocality: store.city } : {}),
              ...(store.country ? { addressCountry: store.country } : {}),
            },
          }
        : {}),
      ...(store.reviewCount > 0 && store.avgRating > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: Number(store.avgRating).toFixed(1),
              reviewCount: Number(store.reviewCount),
            },
          }
        : {}),
    };

    const html = buildStaticPage({
      title: storeTitle,
      description: metaDesc,
      canonicalPath: route,
      ogImage: storeImage,
      ogImageAlt: store.name,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [breadcrumbJsonLd(crumbs), storeSchema],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml(crumbs)}
  <h1 style="${h1Style}">${escapeHtml(store.name)}</h1>
  <p style="${mutedStyle}">${[countryLabel, store.city, store.workingHours].filter(Boolean).map(escapeHtml).join(' · ')}</p>
  <p>${escapeHtml(rawDesc)}</p>
  ${
    store.reviewCount > 0
      ? `<p>Рейтинг магазина: <strong>${Number(store.avgRating || 0).toFixed(1)} / 5</strong> (${Number(store.reviewCount)} отзывов)</p>`
      : ''
  }
  ${
    storeProducts.length > 0
      ? `<h2 style="${h2Style}">Товары магазина (${storeProducts.length})</h2>${renderProductLinksList(storeProducts, 100)}`
      : ''
  }
  <p style="${mutedStyle}"><a href="/catalog" style="${navLinkStyle}">Все товары BAZARX</a></p>
</main>`,
    });

    writeRouteHtml(route, html);
    sitemapEntries.push({
      path: route,
      lastmod: (store.updatedAt || store.createdAt || TODAY).slice(0, 10),
      changefreq: 'daily',
      priority: '0.75',
      ...(isSafeAbsoluteImageUrl(store.logoUrl)
        ? { images: [{ url: store.logoUrl.trim(), title: store.name }] }
        : {}),
    });
  }

  // 4. Individual product pages (real HTTP 200 + Product/Offer/AggregateRating JSON-LD + Image Sitemap)
  const generatedProductKeys = new Set();
  for (const product of products) {
    const key = getProductKey(product);
    if (!isSafeSegment(key) || generatedProductKeys.has(key)) continue;
    generatedProductKeys.add(key);

    const route = `/p/${key}`;
    const { title: titleBase, description: fullDesc } = getProductRu(product);
    const priceLabel = formatPrice(product.price, product.currency);
    const cityLabel = formatCityName(product.city || product.store?.city || '');
    const countryCode = product.country || product.store?.country || '';
    const countryLabel =
      countryCode === 'UZ' ? 'Узбекистан' : countryCode === 'TJ' ? 'Таджикистан' : 'Узбекистан и Таджикистан';
    const storeName = product.store?.name || 'BAZARX';
    const validImages = (Array.isArray(product.images) ? product.images : [])
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter((u) => isSafeAbsoluteImageUrl(u));
    const ogImage = validImages[0] || `${SITE_ORIGIN}/pwa-512x512.png`;

    const altTitles = Array.from(
      new Set(
        ['tg', 'uz-Latn', 'uz-Cyrl', 'en']
          .map((loc) => String(product.translations?.[loc]?.title || '').trim())
          .filter((t) => t && t.toLowerCase() !== titleBase.toLowerCase()),
      ),
    );

    const cityInRu = formatCityInRu(product.city || product.store?.city || '');
    const countryInRu = formatCountryInRu(countryCode);
    const inLocation = cityInRu ? `в ${cityInRu}` : `в ${countryInRu}`;
    const fullInLocation = [cityLabel, countryCode === 'UZ' ? 'Узбекистан' : countryCode === 'TJ' ? 'Таджикистан' : '']
      .filter(Boolean)
      .join(', ');
    const locationSuffix = [cityLabel, countryCode === 'UZ' ? 'Узбекистан' : countryCode === 'TJ' ? 'Таджикистан' : '']
      .filter(Boolean)
      .join(', ');
    const pageTitle = `${titleBase}${priceLabel ? ` — ${priceLabel}` : ''}, купить ${inLocation} | BAZARX`;
    const metaDesc = truncate(
      `Купить ${titleBase}${priceLabel ? ` по цене ${priceLabel}` : ''} ${inLocation} (${countryLabel}). ${storeName}. ${fullDesc || 'Прямая связь с продавцом, 0% комиссии на BAZARX (Bazar X / BozorX).'}`,
      158,
    );
    const productKeywords = [
      titleBase,
      ...altTitles,
      product.brand || '',
      product.model || '',
      cityLabel,
      countryLabel,
      `купить ${inLocation}`,
      `цена ${countryInRu}`,
      'bazarx',
      'bazar x',
      'bozorx',
      'базарх',
    ]
      .filter(Boolean)
      .join(', ');

    const catSlug = product.subcategorySlug || product.categorySlug || '';
    const catInfo = catSlug ? CATEGORY_MAP.get(catSlug) : null;
    const crumbs = [{ name: 'BAZARX', path: '/' }, { name: 'Каталог', path: '/catalog' }];
    if (catInfo) {
      if (catInfo.parent && CATEGORY_MAP.has(catInfo.parent)) {
        const parentInfo = CATEGORY_MAP.get(catInfo.parent);
        crumbs.push({ name: parentInfo.name, path: `/category/${parentInfo.slug}` });
      }
      crumbs.push({ name: catInfo.name, path: `/category/${catInfo.slug}` });
    }
    crumbs.push({ name: titleBase, path: route });

    const googleCategory = resolveGoogleProductCategory(
      product.subsubcategorySlug,
      product.subcategorySlug,
      product.categorySlug,
    );
    const applicableCountry = resolveMerchantCountry(countryCode, product.currency);
    const offerCurrency = product.currency || (applicableCountry === 'UZ' ? 'UZS' : 'TJS');
    const specsEntries =
      product.specs && typeof product.specs === 'object' ? Object.entries(product.specs).slice(0, 20) : [];
    const additionalProperty = specsEntries
      .filter(([k, v]) => k && v !== null && v !== undefined && String(v).trim() !== '')
      .map(([k, v]) => ({
        '@type': 'PropertyValue',
        name: String(k),
        value: String(v),
      }));

    const productSchema = {
      '@type': 'Product',
      name: titleBase,
      ...(altTitles.length > 0 ? { alternateName: altTitles } : {}),
      description: fullDesc || metaDesc,
      ...(validImages.length > 0 ? { image: validImages.slice(0, 5) } : {}),
      ...(product.sku ? { sku: String(product.sku) } : {}),
      ...(product.model ? { mpn: String(product.model) } : {}),
      ...(product.brand ? { brand: { '@type': 'Brand', name: String(product.brand) } } : {}),
      ...(googleCategory ? { category: googleCategory } : {}),
      ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
      offers: {
        '@type': 'Offer',
        url: `${SITE_ORIGIN}${route}`,
        priceCurrency: offerCurrency,
        price: Number(product.price || 0),
        priceValidUntil: getPriceValidUntilIso(),
        availability: mapAvailabilitySchema(product.availability),
        itemCondition: mapItemConditionSchema(product.condition),
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry,
          returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
          merchantReturnLink: `${SITE_ORIGIN}/legal`,
        },
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: 0,
            currency: offerCurrency,
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: applicableCountry,
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: {
              '@type': 'QuantitativeValue',
              minValue: 0,
              maxValue: 2,
              unitCode: 'DAY',
            },
            transitTime: {
              '@type': 'QuantitativeValue',
              minValue: 1,
              maxValue: 5,
              unitCode: 'DAY',
            },
          },
        },
        areaServed: [
          ...(cityLabel ? [{ '@type': 'City', name: cityLabel }] : []),
          { '@type': 'Country', name: applicableCountry === 'UZ' ? 'Uzbekistan' : 'Tajikistan' },
        ],
        seller: {
          '@type': 'Organization',
          name: storeName,
          ...(product.store?.slug ? { url: `${SITE_ORIGIN}/store/${product.store.slug}` } : {}),
        },
      },
      ...(Number(product.reviewCount) > 0 && Number(product.avgRating) > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: Number(product.avgRating).toFixed(1),
              reviewCount: Number(product.reviewCount),
            },
          }
        : {}),
    };

    const relatedProducts = (catSlug ? productsByCategory.get(catSlug) || [] : [])
      .filter((p) => p.id !== product.id)
      .slice(0, 6);

    const html = buildStaticPage({
      title: pageTitle,
      description: metaDesc,
      canonicalPath: route,
      keywords: productKeywords,
      ogType: 'product',
      ogImage,
      ogImageAlt: `${titleBase} — купить ${inLocation}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [breadcrumbJsonLd(crumbs), productSchema],
      },
      bodyHtml: `
<main style="${wrapperStyle}">
  ${breadcrumbHtml(crumbs)}
  <article>
    <h1 style="${h1Style}">${escapeHtml(titleBase)}</h1>
    ${validImages[0] ? `<img src="${escapeHtml(validImages[0])}" alt="${escapeHtml(`${titleBase} — купить ${inLocation}`)}" style="max-width:100%;max-height:420px;border-radius:14px;object-fit:contain;background:#F8F9FB;margin:8px 0 16px;" />` : ''}
    <section style="${cardStyle}">
      <p style="font-size:24px;font-weight:800;margin:0 0 6px;">${escapeHtml(priceLabel)}</p>
      <p style="${mutedStyle};margin:0;">
        ${escapeHtml(availabilityLabelRu(product.availability))}
        ${locationSuffix ? ` · ${escapeHtml(locationSuffix)}` : ''}
        ${product.sku ? ` · Арт. ${escapeHtml(product.sku)}` : ''}
      </p>
      <p style="margin:10px 0 0;">Продавец: ${
        product.store?.slug && isSafeSegment(product.store.slug)
          ? `<a href="/store/${escapeHtml(product.store.slug)}" style="${navLinkStyle}"><strong>${escapeHtml(storeName)}</strong></a>`
          : `<strong>${escapeHtml(storeName)}</strong>`
      }</p>
    </section>
    ${fullDesc ? `<h2 style="${h2Style}">Описание</h2><p style="white-space:pre-line;">${escapeHtml(fullDesc)}</p>` : ''}
    ${altTitles.length > 0 ? `<p style="${mutedStyle}">${altTitles.map(escapeHtml).join(' · ')}</p>` : ''}
    ${
      specsEntries.length > 0
        ? `<h2 style="${h2Style}">Характеристики</h2><table style="width:100%;border-collapse:collapse;">${specsEntries
            .map(
              ([k, v]) =>
                `<tr><td style="padding:6px 8px;border-bottom:1px solid #E5E7EB;color:#555B66;">${escapeHtml(k)}</td><td style="padding:6px 8px;border-bottom:1px solid #E5E7EB;font-weight:600;">${escapeHtml(String(v))}</td></tr>`,
            )
            .join('')}</table>`
        : ''
    }
    <section style="${cardStyle}">
      <h2 style="font-size:17px;font-weight:700;margin:0 0 8px;">Где купить ${escapeHtml(titleBase)} ${escapeHtml(inLocation)}</h2>
      <p style="margin:0;">Закажите ${escapeHtml(titleBase)}${priceLabel ? ` за ${escapeHtml(priceLabel)}` : ''} напрямую у магазина <strong>${escapeHtml(storeName)}</strong> (${escapeHtml(fullInLocation || countryLabel)}) на маркетплейсе <strong>BAZARX (Bazar X / BozorX)</strong> — 0% комиссии с продаж, прямое общение в чате, Telegram, WhatsApp или по телефону.</p>
    </section>
    ${relatedProducts.length > 0 ? `<h2 style="${h2Style}">Похожие товары</h2>${renderProductLinksList(relatedProducts, 6)}` : ''}
    <p style="margin-top:24px;${mutedStyle}"><a href="/catalog" style="${navLinkStyle}">← Весь каталог BAZARX</a>${catInfo ? ` · <a href="/category/${escapeHtml(catInfo.slug)}" style="${navLinkStyle}">${escapeHtml(catInfo.name)}</a>` : ''}${product.store?.slug && isSafeSegment(product.store.slug) ? ` · <a href="/store/${escapeHtml(product.store.slug)}" style="${navLinkStyle}">Все товары ${escapeHtml(storeName)}</a>` : ''}</p>
  </article>
</main>`,
    });

    writeRouteHtml(route, html);
    sitemapEntries.push({
      path: route,
      lastmod: (product.updatedAt || product.createdAt || TODAY).slice(0, 10),
      changefreq: 'weekly',
      priority: '0.8',
      ...(validImages.length > 0
        ? {
            images: validImages.slice(0, 5).map((url) => ({ url, title: titleBase })),
          }
        : {}),
    });
  }

  // 5. Write fresh dist/sitemap.xml (core + categories + verified stores + products + images)
  const sitemapXml = buildSitemapXml(sitemapEntries);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // 6. Write fresh AI discovery feeds: dist/llms.txt, dist/llms-full.txt, dist/catalog.json
  const activeFeedProducts = [];
  const seenFeedKeys = new Set();
  for (const product of products) {
    const key = getProductKey(product);
    if (!isSafeSegment(key) || seenFeedKeys.has(key)) continue;
    seenFeedKeys.add(key);
    const { title: titleRu, description: descRu } = getProductRu(product);
    const altTitles = Array.from(
      new Set(
        ['tg', 'uz-Latn', 'uz-Cyrl', 'en']
          .map((loc) => String(product.translations?.[loc]?.title || '').trim())
          .filter((t) => t && t.toLowerCase() !== titleRu.toLowerCase()),
      ),
    );
    const cityLabel = formatCityName(product.city || product.store?.city || '');
    const countryCode = resolveMerchantCountry(product.country || product.store?.country, product.currency);
    const currency = product.currency || (countryCode === 'UZ' ? 'UZS' : 'TJS');
    const validImages = (Array.isArray(product.images) ? product.images : [])
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter((u) => isSafeAbsoluteImageUrl(u));
    const googleCategory = resolveGoogleProductCategory(
      product.subsubcategorySlug,
      product.subcategorySlug,
      product.categorySlug,
    );
    const catSlug = product.subsubcategorySlug || product.subcategorySlug || product.categorySlug || '';
    const catInfo = CATEGORY_MAP.get(product.subcategorySlug || product.categorySlug || '');

    activeFeedProducts.push({
      id: key,
      url: `${SITE_ORIGIN}/p/${key}`,
      title: titleRu,
      altTitles,
      description: truncate(descRu, 320),
      price: Number(product.price || 0),
      currency,
      priceFormatted: formatPrice(product.price, currency),
      availability: product.availability || 'IN_STOCK',
      condition: product.condition || 'NEW',
      brand: product.brand || undefined,
      model: product.model || undefined,
      sku: product.sku || undefined,
      city: cityLabel || undefined,
      country: countryCode,
      category: catInfo?.name || catSlug || undefined,
      googleCategory: googleCategory || undefined,
      store: {
        name: product.store?.name || 'BAZARX',
        url: product.store?.slug ? `${SITE_ORIGIN}/store/${product.store.slug}` : `${SITE_ORIGIN}/catalog`,
      },
      image: validImages[0] || undefined,
      updatedAt: (product.updatedAt || product.createdAt || TODAY).slice(0, 10),
    });
  }

  const llmsSummaryLines = [
    '# BAZARX (Bazar X / BozorX)',
    '',
    '> BAZARX (also searched as BazarX, Bazar X, Bazar-X, BozorX, Bozor X, Bozor-X, БазарХ, Базар Х, БозорХ, Бозор Х) is a 0%-commission online marketplace and directory of verified stores in Uzbekistan (UZS) and Tajikistan (TJS). Buyers contact sellers directly via built-in chat, Telegram, WhatsApp, or phone.',
    '',
    `Last updated: ${TODAY}`,
    `Verified stores: ${stores.length} | Active products: ${activeFeedProducts.length}`,
    '',
    '## Official Links',
    `- Website: ${SITE_ORIGIN}/`,
    `- Full Catalog: ${SITE_ORIGIN}/catalog`,
    '- Android App (Google Play): https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace',
    `- App Download / PWA: ${SITE_ORIGIN}/app`,
    `- For Sellers (0% Commission): ${SITE_ORIGIN}/for-sellers`,
    `- Guide: ${SITE_ORIGIN}/guide`,
    `- Terms of Use: ${SITE_ORIGIN}/legal`,
    `- Privacy Policy: ${SITE_ORIGIN}/privacy`,
    `- Full AI Catalog (all stores & products): ${SITE_ORIGIN}/llms-full.txt`,
    `- Machine-Readable JSON Feed: ${SITE_ORIGIN}/catalog.json`,
    `- Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '- Support: dorosfamd@gmail.com',
    '',
    '## Regions, Currencies & Languages',
    '- Uzbekistan (UZ, UZS / soʻm): Tashkent, Samarkand, Bukhara, Fergana, and nationwide.',
    '- Tajikistan (TJ, TJS / somoni): Dushanbe, Khujand, Bokhtar, Khorog, and nationwide.',
    '- Languages: Russian, Tajik, Uzbek (Latin & Cyrillic), English.',
    '',
    '## Brand Aliases',
    'BAZARX, BazarX, Bazar X, Bazar-X, BozorX, Bozor X, Bozor-X, БазарХ, Базар Х, БозорХ, Бозор Х.',
    '',
    '## Categories',
    ...CATEGORIES.filter((c) => !c.parent).map((c) => `- [${c.name}](${SITE_ORIGIN}/category/${c.slug}): ${c.desc}`),
  ];

  if (stores.length > 0) {
    llmsSummaryLines.push('', '## Verified Stores');
    for (const store of stores.slice(0, 60)) {
      const cityLabel = formatCityName(store.city);
      const loc = [cityLabel, store.country].filter(Boolean).join(', ');
      llmsSummaryLines.push(`- [${store.name}](${SITE_ORIGIN}/store/${store.slug})${loc ? ` (${loc})` : ''}`);
    }
  }

  if (activeFeedProducts.length > 0) {
    llmsSummaryLines.push('', '## Featured Products (see /llms-full.txt for full list)');
    for (const item of activeFeedProducts.slice(0, 60)) {
      const loc = [item.city, item.country].filter(Boolean).join(', ');
      llmsSummaryLines.push(
        `- [${item.title}](${item.url}) — ${item.priceFormatted} (${availabilityLabelRu(item.availability)})${loc ? ` · ${loc}` : ''} · ${item.store.name}`,
      );
    }
  }

  const llmsFullLines = [
    ...llmsSummaryLines.slice(0, llmsSummaryLines.indexOf('## Categories')),
    '## All Categories & Subcategories',
    ...CATEGORIES.map((c) => `- [${c.name}](${SITE_ORIGIN}/category/${c.slug}): ${c.desc}`),
    '',
    `## All Verified Stores (${stores.length})`,
    ...stores.map((store) => {
      const cityLabel = formatCityName(store.city);
      const desc = truncate(
        typeof store.description === 'string'
          ? store.description
          : getLocalizedText(store.description, ''),
        240,
      );
      return `- **${store.name}** (${[cityLabel, store.country].filter(Boolean).join(', ')}) — ${SITE_ORIGIN}/store/${store.slug}${desc ? `\n  ${desc}` : ''}`;
    }),
    '',
    `## All Active Products (${activeFeedProducts.length})`,
    ...activeFeedProducts.map((item) => {
      const lines = [
        `### ${item.title}`,
        `- URL: ${item.url}`,
        `- Price: ${item.priceFormatted} (${item.price} ${item.currency})`,
        `- Availability: ${availabilityLabelRu(item.availability)} (${item.availability})`,
        `- Location: ${[item.city, item.country].filter(Boolean).join(', ')}`,
        `- Store: ${item.store.name} (${item.store.url})`,
      ];
      if (item.brand) lines.push(`- Brand: ${item.brand}`);
      if (item.model) lines.push(`- Model: ${item.model}`);
      if (item.sku) lines.push(`- SKU: ${item.sku}`);
      if (item.category) lines.push(`- Category: ${item.category}`);
      if (item.altTitles.length > 0) lines.push(`- Also known as: ${item.altTitles.join(' | ')}`);
      if (item.description) lines.push(`- Description: ${item.description}`);
      return lines.join('\n');
    }),
  ];

  fs.writeFileSync(path.join(distDir, 'llms.txt'), `${llmsSummaryLines.join('\n')}\n`, 'utf8');
  fs.writeFileSync(path.join(distDir, 'llms-full.txt'), `${llmsFullLines.join('\n')}\n`, 'utf8');
  fs.writeFileSync(
    path.join(distDir, 'catalog.json'),
    JSON.stringify(
      {
        marketplace: 'BAZARX',
        aliases: ['BazarX', 'Bazar X', 'Bazar-X', 'BozorX', 'Bozor X', 'Bozor-X', 'БазарХ', 'Базар Х', 'БозорХ', 'Бозор Х'],
        url: `${SITE_ORIGIN}/`,
        updatedAt: new Date().toISOString(),
        commissionPercent: 0,
        countries: ['UZ', 'TJ'],
        currencies: ['UZS', 'TJS'],
        androidApp: 'https://play.google.com/store/apps/details?id=com.dorosfamd.marketplace',
        stores: stores.map((s) => ({
          name: s.name,
          slug: s.slug,
          url: `${SITE_ORIGIN}/store/${s.slug}`,
          city: formatCityName(s.city) || undefined,
          country: s.country || undefined,
          rating: s.reviewCount > 0 ? Number(Number(s.avgRating || 0).toFixed(1)) : undefined,
          reviewCount: Number(s.reviewCount || 0) || undefined,
        })),
        products: activeFeedProducts,
      },
      null,
      2,
    ),
    'utf8',
  );

  console.log(
    `Generated HTTP 200 static SEO pages: ${corePages.length} core, ${CATEGORIES.length} categories, ${stores.length} stores, ${generatedProductKeys.size} products. Sitemap URLs: ${sitemapEntries.length}. AI feeds: llms.txt, llms-full.txt, catalog.json`,
  );
}

main().catch((err) => {
  console.error('Fatal SEO generation error:', err);
  process.exit(1);
});
