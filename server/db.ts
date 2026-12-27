import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { generateSkuPrefix, hashPassword, hashToken } from './auth.ts';
import { buildAllRegions } from './cities.ts';
import { buildLevel3Categories } from './taxonomyLevel3.ts';
import {
  initFirebaseAdmin,
  isFirebaseConfigured,
  loadDatabaseFromFirestore,
  syncDatabaseToFirestore,
} from './firebase.ts';
import type {
  AdFormatConfig,
  AuditLog,
  Category,
  DailyReadQuota,
  DatabaseSchema,
  Locale,
  NotificationItem,
  NotificationType,
  Product,
  RegionInfo,
  StoreSubscription,
  SubscriptionPlan,
  User,
} from './types.ts';

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'bazarx-db.json');

export function createId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

const CYR_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  ҳ: 'h', қ: 'q', ғ: 'g', ҷ: 'j', ӣ: 'i', ӯ: 'u', ў: 'o',
};

export function slugify(text: string): string {
  const latin = text
    .toLowerCase()
    .split('')
    .map((ch) => CYR_MAP[ch] ?? ch)
    .join('');
  const base = latin
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
    .replace(/-+$/g, '');
  return base || 'item';
}

function buildRegions(): RegionInfo[] {
  return buildAllRegions();
}

// Exact 6 top-level categories requested by BAZARX product spec
function buildCategories(): Category[] {
  return [
    // 1. Техника и электроника
    {
      id: 'cat_electronics',
      slug: 'electronics',
      iconKey: 'electronics',
      parentId: null,
      sortOrder: 1,
      name: {
        ru: 'Техника и электроника',
        tg: 'Техника ва электроника',
        'uz-Latn': 'Texnika va elektronika',
        'uz-Cyrl': 'Техника ва электроника',
        en: 'Electronics & Appliances',
      },
    },
    {
      id: 'sub_smartphones',
      slug: 'smartphones',
      iconKey: 'smartphone',
      parentId: 'cat_electronics',
      sortOrder: 1,
      name: {
        ru: 'Смартфоны и гаджеты',
        tg: 'Смартфонҳо ва гаҷетҳо',
        'uz-Latn': 'Smartfonlar va gadjetlar',
        'uz-Cyrl': 'Смартфонлар ва гаджетлар',
        en: 'Smartphones & Gadgets',
      },
    },
    {
      id: 'sub_laptops',
      slug: 'laptops',
      iconKey: 'laptop',
      parentId: 'cat_electronics',
      sortOrder: 2,
      name: {
        ru: 'Ноутбуки и ПК',
        tg: 'Ноутбукҳо ва компютерҳо',
        'uz-Latn': 'Noutbuklar va kompyuterlar',
        'uz-Cyrl': 'Ноутбуклар ва компьютерлар',
        en: 'Laptops & PCs',
      },
    },
    {
      id: 'sub_tech_accessories',
      slug: 'tech-accessories',
      iconKey: 'headphones',
      parentId: 'cat_electronics',
      sortOrder: 3,
      name: {
        ru: 'Электроника и аксессуары',
        tg: 'Электроника ва лавозимот',
        'uz-Latn': 'Elektronika va aksessuarlar',
        'uz-Cyrl': 'Электроника ва аксессуарлар',
        en: 'Electronics & Accessories',
      },
    },
    {
      id: 'sub_appliances',
      slug: 'appliances',
      iconKey: 'coffee',
      parentId: 'cat_electronics',
      sortOrder: 4,
      name: {
        ru: 'Бытовая техника',
        tg: 'Техникаи маишӣ',
        'uz-Latn': 'Maishiy texnika',
        'uz-Cyrl': 'Маиший техника',
        en: 'Home Appliances',
      },
    },

    // 2. Гардероб
    {
      id: 'cat_wardrobe',
      slug: 'wardrobe',
      iconKey: 'wardrobe',
      parentId: null,
      sortOrder: 2,
      name: {
        ru: 'Гардероб',
        tg: 'Гардероб',
        'uz-Latn': 'Garderob',
        'uz-Cyrl': 'Гардероб',
        en: 'Wardrobe & Fashion',
      },
    },
    {
      id: 'sub_clothing',
      slug: 'clothing',
      iconKey: 'shirt',
      parentId: 'cat_wardrobe',
      sortOrder: 1,
      name: {
        ru: 'Одежда',
        tg: 'Либос',
        'uz-Latn': 'Kiyim-kechak',
        'uz-Cyrl': 'Кийим-кечак',
        en: 'Clothing',
      },
    },
    {
      id: 'sub_footwear',
      slug: 'footwear',
      iconKey: 'footprints',
      parentId: 'cat_wardrobe',
      sortOrder: 2,
      name: {
        ru: 'Обувь',
        tg: 'Пойафзол',
        'uz-Latn': 'Poyabzal',
        'uz-Cyrl': 'Пояфзал',
        en: 'Footwear',
      },
    },
    {
      id: 'sub_accessories_jewelry',
      slug: 'accessories-jewelry',
      iconKey: 'gem',
      parentId: 'cat_wardrobe',
      sortOrder: 3,
      name: {
        ru: 'Аксессуары и украшения',
        tg: 'Лавозимот ва ороишот',
        'uz-Latn': 'Aksessuarlar va taqinchoqlar',
        'uz-Cyrl': 'Аксессуарлар ва тақинчоқлар',
        en: 'Accessories & Jewelry',
      },
    },

    // 3. Дом и хозяйство
    {
      id: 'cat_home',
      slug: 'home',
      iconKey: 'home',
      parentId: null,
      sortOrder: 3,
      name: {
        ru: 'Дом и хозяйство',
        tg: 'Хона ва хоҷагӣ',
        'uz-Latn': 'Uy va xoʻjalik',
        'uz-Cyrl': 'Уй ва хўжалик',
        en: 'Home & Garden',
      },
    },
    {
      id: 'sub_home_goods',
      slug: 'home-goods',
      iconKey: 'lamp',
      parentId: 'cat_home',
      sortOrder: 1,
      name: {
        ru: 'Товары для дома',
        tg: 'Молҳо барои хона',
        'uz-Latn': 'Uy uchun tovarlar',
        'uz-Cyrl': 'Уй учун товарлар',
        en: 'Home Goods',
      },
    },
    {
      id: 'sub_furniture',
      slug: 'furniture',
      iconKey: 'armchair',
      parentId: 'cat_home',
      sortOrder: 2,
      name: {
        ru: 'Мебель',
        tg: 'Мебел',
        'uz-Latn': 'Mebel',
        'uz-Cyrl': 'Мебел',
        en: 'Furniture',
      },
    },
    {
      id: 'sub_household_chemicals',
      slug: 'household-chemicals',
      iconKey: 'spray',
      parentId: 'cat_home',
      sortOrder: 3,
      name: {
        ru: 'Бытовая химия',
        tg: 'Химияи маишӣ',
        'uz-Latn': 'Maishiy kimyo',
        'uz-Cyrl': 'Маиший кимё',
        en: 'Household Chemicals',
      },
    },
    {
      id: 'sub_garden',
      slug: 'garden',
      iconKey: 'sprout',
      parentId: 'cat_home',
      sortOrder: 4,
      name: {
        ru: 'Сад и огород',
        tg: 'Боғ ва полиз',
        'uz-Latn': 'Bogʻ va tomorqa',
        'uz-Cyrl': 'Боғ ва томорқа',
        en: 'Garden & Outdoor',
      },
    },

    // 4. Красота, здоровье и спорт
    {
      id: 'cat_beauty_health_sport',
      slug: 'beauty-health-sport',
      iconKey: 'beauty-sport',
      parentId: null,
      sortOrder: 4,
      name: {
        ru: 'Красота, здоровье и спорт',
        tg: 'Зебоӣ, саломатӣ ва варзиш',
        'uz-Latn': 'Goʻzallik, salomatlik va sport',
        'uz-Cyrl': 'Гўзаллик, саломатлик ва спорт',
        en: 'Beauty, Health & Sport',
      },
    },
    {
      id: 'sub_beauty',
      slug: 'beauty',
      iconKey: 'sparkles',
      parentId: 'cat_beauty_health_sport',
      sortOrder: 1,
      name: {
        ru: 'Красота',
        tg: 'Зебоӣ ва косметика',
        'uz-Latn': 'Goʻzallik va kosmetika',
        'uz-Cyrl': 'Гўзаллик ва косметика',
        en: 'Beauty & Cosmetics',
      },
    },
    {
      id: 'sub_health',
      slug: 'health',
      iconKey: 'heart-pulse',
      parentId: 'cat_beauty_health_sport',
      sortOrder: 2,
      name: {
        ru: 'Товары для здоровья',
        tg: 'Молҳо барои саломатӣ',
        'uz-Latn': 'Salomatlik tovarlari',
        'uz-Cyrl': 'Саломатлик товарлари',
        en: 'Health Products',
      },
    },
    {
      id: 'sub_sports',
      slug: 'sports',
      iconKey: 'dumbbell',
      parentId: 'cat_beauty_health_sport',
      sortOrder: 3,
      name: {
        ru: 'Спортивные товары',
        tg: 'Молҳои варзишӣ',
        'uz-Latn': 'Sport tovarlari',
        'uz-Cyrl': 'Спорт товарлари',
        en: 'Sporting Goods',
      },
    },

    // 5. Семья, досуг и прочее
    {
      id: 'cat_family_leisure',
      slug: 'family-leisure',
      iconKey: 'family-leisure',
      parentId: null,
      sortOrder: 5,
      name: {
        ru: 'Семья, досуг и прочее',
        tg: 'Оила, истироҳат ва дигарҳо',
        'uz-Latn': 'Oila, dam olish va boshqalar',
        'uz-Cyrl': 'Оила, дам олиш ва бошқалар',
        en: 'Family, Leisure & More',
      },
    },
    {
      id: 'sub_toys',
      slug: 'toys',
      iconKey: 'toy',
      parentId: 'cat_family_leisure',
      sortOrder: 1,
      name: {
        ru: 'Игрушки',
        tg: 'Бозичаҳо',
        'uz-Latn': 'Oʻyinchoqlar',
        'uz-Cyrl': 'Ўйинчоқлар',
        en: 'Toys',
      },
    },
    {
      id: 'sub_books',
      slug: 'books',
      iconKey: 'book',
      parentId: 'cat_family_leisure',
      sortOrder: 2,
      name: {
        ru: 'Книги',
        tg: 'Китобҳо',
        'uz-Latn': 'Kitoblar',
        'uz-Cyrl': 'Китоблар',
        en: 'Books',
      },
    },
    {
      id: 'sub_stationery',
      slug: 'stationery',
      iconKey: 'pen',
      parentId: 'cat_family_leisure',
      sortOrder: 3,
      name: {
        ru: 'Канцтовары',
        tg: 'Асбобҳои канселярӣ',
        'uz-Latn': 'Kanselyariya tovarlari',
        'uz-Cyrl': 'Канцелярия товарлари',
        en: 'Stationery',
      },
    },
    {
      id: 'sub_pets',
      slug: 'pets',
      iconKey: 'paw',
      parentId: 'cat_family_leisure',
      sortOrder: 4,
      name: {
        ru: 'Зоотовары',
        tg: 'Молҳо барои ҳайвонот',
        'uz-Latn': 'Hayvonlar uchun tovarlar',
        'uz-Cyrl': 'Ҳайвонлар учун товарлар',
        en: 'Pet Supplies',
      },
    },
    {
      id: 'sub_food',
      slug: 'food',
      iconKey: 'apple',
      parentId: 'cat_family_leisure',
      sortOrder: 5,
      name: {
        ru: 'Еда и продукты',
        tg: 'Хӯрок ва маҳсулот',
        'uz-Latn': 'Oziq-ovqat',
        'uz-Cyrl': 'Озиқ-овқат',
        en: 'Food & Grocery',
      },
    },

    // 6. Объявления (нетоварные категории)
    {
      id: 'cat_classifieds',
      slug: 'classifieds',
      iconKey: 'classifieds',
      parentId: null,
      sortOrder: 6,
      name: {
        ru: 'Объявления',
        tg: 'Эълонҳо',
        'uz-Latn': 'Eʼlonlar',
        'uz-Cyrl': 'Эълонлар',
        en: 'Classifieds',
      },
    },
    {
      id: 'sub_transport',
      slug: 'transport',
      iconKey: 'car',
      parentId: 'cat_classifieds',
      sortOrder: 1,
      name: {
        ru: 'Транспорт',
        tg: 'Нақлиёт',
        'uz-Latn': 'Transport',
        'uz-Cyrl': 'Транспорт',
        en: 'Transport',
      },
    },
    {
      id: 'sub_apartments',
      slug: 'apartments',
      iconKey: 'building',
      parentId: 'cat_classifieds',
      sortOrder: 2,
      name: {
        ru: 'Квартиры и жильё',
        tg: 'Хонаҳо ва манзил',
        'uz-Latn': 'Kvartiralar va uy-joy',
        'uz-Cyrl': 'Квартиралар ва уй-жой',
        en: 'Apartments & Real Estate',
      },
    },
    {
      id: 'sub_services',
      slug: 'services',
      iconKey: 'wrench',
      parentId: 'cat_classifieds',
      sortOrder: 3,
      name: {
        ru: 'Услуги',
        tg: 'Хизматрасониҳо',
        'uz-Latn': 'Xizmatlar',
        'uz-Cyrl': 'Хизматлар',
        en: 'Services',
      },
    },
    ...buildLevel3Categories(),
  ];
}

function buildPlans(): SubscriptionPlan[] {
  return [
    {
      id: 'plan_starter',
      code: 'STARTER',
      name: {
        ru: 'STARTER',
        tg: 'STARTER',
        'uz-Latn': 'STARTER',
        'uz-Cyrl': 'STARTER',
        en: 'STARTER',
      },
      priceUsdMonthly: 15,
      maxActiveProducts: 20,
      trialDays: 7,
      isActive: true,
      features: [
        {
          ru: 'До 20 активных товаров одновременно',
          tg: 'То 20 моли фаъол дар як вақт',
          'uz-Latn': 'Bir vaqtda 20 tagacha faol mahsulot',
          'uz-Cyrl': 'Бир вақтда 20 тагача фаол маҳсулот',
          en: 'Up to 20 active products simultaneously',
        },
        {
          ru: '7-дневный пробный период для проверенного бизнеса',
          tg: 'Давраи озмоишии 7-рӯза барои тиҷорати тасдиқшуда',
          'uz-Latn': 'Tasdiqlangan biznes uchun 7 kunlik sinov',
          'uz-Cyrl': 'Тасдиқланган бизнес учун 7 кунлик синов',
          en: '7-day trial per verified business',
        },
        {
          ru: '0% комиссии с продаж и прямой чат',
          tg: '0% комиссия аз фурӯш ва чати мустақим',
          'uz-Latn': "Sotuvdan 0% komissiya va to'g'ridan-to'g'ri chat",
          'uz-Cyrl': 'Сотувдан 0% комиссия ва тўғридан-тўғри чат',
          en: '0% sales commission and direct chat',
        },
      ],
    },
    {
      id: 'plan_growth',
      code: 'GROWTH',
      name: { ru: 'GROWTH', tg: 'GROWTH', 'uz-Latn': 'GROWTH', 'uz-Cyrl': 'GROWTH', en: 'GROWTH' },
      priceUsdMonthly: 29,
      maxActiveProducts: 100,
      trialDays: 0,
      isActive: true,
      features: [
        {
          ru: 'До 100 активных товаров',
          tg: 'То 100 моли фаъол',
          'uz-Latn': '100 tagacha faol mahsulot',
          'uz-Cyrl': '100 тагача фаол маҳсулот',
          en: 'Up to 100 active products',
        },
        {
          ru: 'Расширенная аналитика и резервная копия JSON',
          tg: 'Таҳлили васеъ ва нусхаи эҳтиётии JSON',
          'uz-Latn': 'Kengaytirilgan tahlil va JSON zaxira',
          'uz-Cyrl': 'Кенгайтирилган таҳлил ва JSON захира',
          en: 'Extended analytics & JSON backup',
        },
      ],
    },
    {
      id: 'plan_pro',
      code: 'PRO',
      name: { ru: 'PRO', tg: 'PRO', 'uz-Latn': 'PRO', 'uz-Cyrl': 'PRO', en: 'PRO' },
      priceUsdMonthly: 49,
      maxActiveProducts: 300,
      trialDays: 0,
      isActive: true,
      features: [
        {
          ru: 'До 300 активных товаров',
          tg: 'То 300 моли фаъол',
          'uz-Latn': '300 tagacha faol mahsulot',
          'uz-Cyrl': '300 тагача фаол маҳсулот',
          en: 'Up to 300 active products',
        },
        {
          ru: 'Приоритетная ручная модерация',
          tg: 'Модератсияи афзалиятноки дастӣ',
          'uz-Latn': 'Ustuvor qoʻlda moderatsiya',
          'uz-Cyrl': 'Устувор қўлда модерация',
          en: 'Priority manual moderation',
        },
      ],
    },
    {
      id: 'plan_business',
      code: 'BUSINESS',
      name: { ru: 'BUSINESS', tg: 'BUSINESS', 'uz-Latn': 'BUSINESS', 'uz-Cyrl': 'BUSINESS', en: 'BUSINESS' },
      priceUsdMonthly: 99,
      maxActiveProducts: 1000,
      trialDays: 0,
      isActive: true,
      features: [
        {
          ru: 'До 1000 активных товаров',
          tg: 'То 1000 моли фаъол',
          'uz-Latn': '1000 tagacha faol mahsulot',
          'uz-Cyrl': '1000 тагача фаол маҳсулот',
          en: 'Up to 1000 active products',
        },
        {
          ru: 'Мульти-филиалы и менеджер каталога',
          tg: 'Чанд филиал ва менеҷери каталог',
          'uz-Latn': 'Koʻp filialli katalog menejeri',
          'uz-Cyrl': 'Кўп филиалли каталог менежери',
          en: 'Multi-branch catalog management',
        },
      ],
    },
    {
      id: 'plan_enterprise',
      code: 'ENTERPRISE',
      name: { ru: 'ENTERPRISE', tg: 'ENTERPRISE', 'uz-Latn': 'ENTERPRISE', 'uz-Cyrl': 'ENTERPRISE', en: 'ENTERPRISE' },
      priceUsdMonthly: 240,
      maxActiveProducts: 5000,
      trialDays: 0,
      isActive: true,
      features: [
        {
          ru: 'Индивидуальные лимиты до 5000 товаров',
          tg: 'Ҳадди инфиродӣ то 5000 мол',
          'uz-Latn': '5000 tagacha individual limit',
          'uz-Cyrl': '5000 тагача индивидуал лимит',
          en: 'Custom quota up to 5000 products',
        },
        {
          ru: 'Персональный SLA и экспорт данных',
          tg: 'SLA-и инфиродӣ ва содироти маълумот',
          'uz-Latn': "Shaxsiy SLA va ma'lumot eksporti",
          'uz-Cyrl': 'Шахсий SLA ва маълумот экспорти',
          en: 'Dedicated SLA and data export',
        },
      ],
    },
  ];
}

function buildAdFormats(): AdFormatConfig[] {
  return [
    {
      id: 'VIP_PRODUCT',
      priceUsdPerDay: 6,
      maxSlots: 4,
      minDays: 1,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'VIP-товар',
        tg: 'Моли VIP',
        'uz-Latn': 'VIP mahsulot',
        'uz-Cyrl': 'VIP маҳсулот',
        en: 'VIP Product',
      },
      description: {
        ru: 'Закрепление товара в верхнем блоке витрины с пометкой «Реклама».',
        tg: 'Ҷойгиркунии мол дар қисми болоӣ бо нишони «Реклама».',
        'uz-Latn': 'Mahsulotni vitrina yuqorisida «Reklama» belgisi bilan koʻrsatish.',
        'uz-Cyrl': 'Маҳсулотни витрина юқорисида «Реклама» белгиси билан кўрсатиш.',
        en: 'Pinned in the upper showcase grid with an explicit Ad disclosure.',
      },
    },
    {
      id: 'FEATURED_STORE',
      priceUsdPerDay: 12,
      maxSlots: 3,
      minDays: 3,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'Рекомендуемый магазин',
        tg: 'Мағозаи тавсияшуда',
        'uz-Latn': 'Tavsiya etilgan doʻkon',
        'uz-Cyrl': 'Тавсия этилган дўкон',
        en: 'Featured Store',
      },
      description: {
        ru: 'Выделение проверенного магазина в блоке официальных брендов.',
        tg: 'Нишон додани мағозаи тасдиқшуда дар бахши брендҳо.',
        'uz-Latn': 'Tasdiqlangan doʻkonni rasmiy brendlar blokida ajratish.',
        'uz-Cyrl': 'Тасдиқланган дўконни расмий брендлар блокида ажратиш.',
        en: 'Highlights a verified storefront in the official stores strip.',
      },
    },
    {
      id: 'TOP_SEARCH',
      priceUsdPerDay: 5,
      maxSlots: 4,
      minDays: 1,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'Топ поиска',
        tg: 'Болои ҷустуҷӯ',
        'uz-Latn': 'Qidiruv topi',
        'uz-Cyrl': 'Қидирув топи',
        en: 'Top Search',
      },
      description: {
        ru: 'Приоритетная позиция в релевантных поисковых запросах.',
        tg: 'Мавқеи афзалиятнок дар ҷустуҷӯи мувофиқ.',
        'uz-Latn': 'Mos qidiruv soʻrovlarida ustuvor joylashuv.',
        'uz-Cyrl': 'Мос қидирув сўровларида устувор жойлашув.',
        en: 'Priority placement in matching search results.',
      },
    },
    {
      id: 'CATEGORY_BANNER',
      priceUsdPerDay: 9,
      maxSlots: 2,
      minDays: 3,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'Баннер в категории',
        tg: 'Баннери категория',
        'uz-Latn': 'Kategoriya banneri',
        'uz-Cyrl': 'Категория баннери',
        en: 'Category Banner',
      },
      description: {
        ru: 'Заметный промо-баннер в верхней части страницы категории.',
        tg: 'Баннери промо дар болои саҳифаи категория.',
        'uz-Latn': 'Kategoriya sahifasining yuqorisida promo banner.',
        'uz-Cyrl': 'Категория саҳифасининг юқорисида промо баннер.',
        en: 'Prominent promo banner at the top of a category view.',
      },
    },
    {
      id: 'HOMEPAGE_PROMOTION',
      priceUsdPerDay: 18,
      maxSlots: 1,
      minDays: 1,
      maxDays: 14,
      isActive: true,
      name: {
        ru: 'Продвижение на главной',
        tg: 'Таблиғ дар саҳифаи асосӣ',
        'uz-Latn': 'Bosh sahifada reklama',
        'uz-Cyrl': 'Бош саҳифада реклама',
        en: 'Homepage Promotion',
      },
      description: {
        ru: 'Эксклюзивный слот показа коллекции на главной странице BAZARX.',
        tg: 'Ҷои истисноии намоиш дар саҳифаи асосии BAZARX.',
        'uz-Latn': 'BAZARX bosh sahifasida eksklyuziv joy.',
        'uz-Cyrl': 'BAZARX бош саҳифасида эксклюзив жой.',
        en: 'Exclusive featured slot on the BAZARX home showcase.',
      },
    },
    {
      id: 'REGIONAL_PROMOTION',
      priceUsdPerDay: 7,
      maxSlots: 3,
      minDays: 3,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'Региональное продвижение',
        tg: 'Таблиғи минтақавӣ',
        'uz-Latn': 'Mintaqaviy reklama',
        'uz-Cyrl': 'Минтақавий реклама',
        en: 'Regional Promotion',
      },
      description: {
        ru: 'Таргетинг показов по Узбекистану (UZ) или Таджикистану (TJ).',
        tg: 'Намоиш барои Ӯзбекистон (UZ) ё Тоҷикистон (TJ).',
        'uz-Latn': "O'zbekiston (UZ) yoki Tojikiston (TJ) bo'yicha ko'rsatish.",
        'uz-Cyrl': 'Ўзбекистон (UZ) ёки Тожикистон (TJ) бўйича кўрсатиш.',
        en: 'Country-targeted visibility for Uzbekistan or Tajikistan.',
      },
    },
    {
      id: 'FLASH_SPOTLIGHT',
      priceUsdPerDay: 10,
      maxSlots: 2,
      minDays: 1,
      maxDays: 7,
      isActive: true,
      name: {
        ru: 'Короткий фокус (Spotlight)',
        tg: 'Фокуси кӯтоҳ (Spotlight)',
        'uz-Latn': 'Qisqa fokus (Spotlight)',
        'uz-Cyrl': 'Қисқа фокус (Spotlight)',
        en: 'Flash Spotlight',
      },
      description: {
        ru: 'Короткая кампания запуска новинки на 1–7 дней.',
        tg: 'Маъракаи кӯтоҳ барои маҳсулоти нав барои 1–7 рӯз.',
        'uz-Latn': 'Yangi mahsulot uchun 1–7 kunlik qisqa reklama.',
        'uz-Cyrl': 'Янги маҳсулот учун 1–7 кунлик қисқа реклама.',
        en: 'Short 1–7 day spotlight campaign for new product launches.',
      },
    },
    {
      id: 'SPONSORED_COLLECTION',
      priceUsdPerDay: 15,
      maxSlots: 2,
      minDays: 3,
      maxDays: 30,
      isActive: true,
      name: {
        ru: 'Спонсированная подборка',
        tg: 'Маҷмӯаи сарпарастӣ',
        'uz-Latn': 'Homiylik toʻplami',
        'uz-Cyrl': 'Ҳомийлик тўплами',
        en: 'Sponsored Collection',
      },
      description: {
        ru: 'Подборка товаров магазина с явной маркировкой «Спонсировано».',
        tg: 'Маҷмӯаи молҳои мағоза бо нишони «Спонсировано».',
        'uz-Latn': "«Homiylik» belgisi bilan do'kon mahsulotlari to'plami.",
        'uz-Cyrl': '«Ҳомийлик» белгиси билан дўкон маҳсулотлари тўплами.',
        en: 'Curated store collection with explicit Sponsored disclosure.',
      },
    },
  ];
}

// Clean production database — ZERO fake/demo users, stores, products, ads, or subscriptions.
function buildCleanDb(): DatabaseSchema {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const users: User[] = [];
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
  if (envAdminEmail && envAdminPass && envAdminPass.length >= 8) {
    const { hash, salt } = hashPassword(envAdminPass);
    users.push({
      id: 'usr_super_admin',
      email: envAdminEmail,
      name: 'BAZARX Admin',
      passwordHash: hash,
      passwordSalt: salt,
      role: 'SUPER_ADMIN',
      preferredLocale: 'ru',
      preferredCountry: 'TJ',
      preferredCity: 'dushanbe',
      preferredCurrency: 'TJS',
      telegramVerified: false,
      blockedUserIds: [],
      favoriteProductIds: [],
      favoriteStoreIds: [],
      savedForContactIds: [],
      recentlyViewedIds: [],
      createdAt: now,
    });
  }

  const auditLogs: AuditLog[] = [
    {
      id: 'aud_clean_init',
      actorId: 'system',
      actorEmail: 'system@bazarx.local',
      actorRole: 'SUPER_ADMIN',
      action: 'CLEAN_DB_INITIALIZED',
      targetType: 'SYSTEM',
      targetId: 'bazarx',
      summary: 'Initialized clean BAZARX database with 6 marketplace categories and zero demo records.',
      createdAt: now,
    },
  ];

  const envRate = Number(process.env.EXCHANGE_RATE_UZS_PER_TJS);
  const uzsPerTjs = Number.isFinite(envRate) && envRate > 0 ? envRate : 1185;

  return {
    users,
    businesses: [],
    stores: [],
    categories: buildCategories(),
    products: [],
    plans: buildPlans(),
    subscriptions: [],
    adFormats: buildAdFormats(),
    adBookings: [],
    paymentOrders: [],
    orderInquiries: [],
    telegramVerifications: [],
    conversations: [],
    messages: [],
    reports: [],
    auditLogs,
    financialLedger: [],
    notifications: [],
    pushSubscriptions: [],
    dailyReadQuotas: [],
    reviews: [],
    reviewRateEvents: [],
    refreshSessions: [],
    regions: buildRegions(),
    settings: {
      platformCommissionPercent: 0,
      uzsPerTjs,
      usdToUzs: 12_850,
      usdToTjs: 10.84,
      exchangeRateDate: today,
      exchangeRateUpdatedAt: now,
      exchangeRateSource: envRate > 0 ? 'ENV_OVERRIDE' : 'APPROXIMATE_DEFAULT',
      aiModerationEnabled: true,
      aiReceiptOcrEnabled: true,
      requireTelegramVerificationForSellers: true,
      defaultLocale: 'ru',
    },
    sessions: [],
  };
}

class BazarxDatabase {
  public data: DatabaseSchema;
  private syncTimer: ReturnType<typeof setTimeout> | null = null;
  private initDone = false;
  private lastQuotaPruneDay = '';

  constructor() {
    this.data = this.loadOrSeed();
    this.migrateDefaults();
    this.syncAdminFromEnv();
    this.backfillSkus();
  }

  public async init(): Promise<void> {
    if (this.initDone) return;
    this.initDone = true;
    const enabled = initFirebaseAdmin();
    if (!enabled) {
      return;
    }
    try {
      const remote = await loadDatabaseFromFirestore();
      if (remote && Array.isArray(remote.products) && Array.isArray(remote.stores)) {
        this.data = remote;
        this.migrateDefaults();
        this.syncAdminFromEnv();
        this.backfillSkus();
        this.persistData(this.data);
        await syncDatabaseToFirestore(this.data);
      } else {
        // First boot on empty Firestore: upload clean schema + existing real records
        await syncDatabaseToFirestore(this.data);
      }
    } catch (err) {
      console.error('Firebase Firestore init load error (falling back to local snapshot):', err instanceof Error ? err.message : err);
    }
  }

  private scheduleFirestoreSync(delayMs = 350) {
    if (!isFirebaseConfigured()) return;
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      this.syncTimer = null;
      void syncDatabaseToFirestore(this.data);
    }, delayMs);
  }

  public async flushFirestoreSync(): Promise<void> {
    if (this.syncTimer) {
      clearTimeout(this.syncTimer);
      this.syncTimer = null;
    }
    if (isFirebaseConfigured()) {
      await syncDatabaseToFirestore(this.data);
    }
  }

  private migrateDefaults() {
    let changed = false;
    if (!Array.isArray(this.data.paymentOrders)) {
      this.data.paymentOrders = [];
      changed = true;
    }
    if (!Array.isArray(this.data.orderInquiries)) {
      this.data.orderInquiries = [];
      changed = true;
    }
    if (!Array.isArray(this.data.telegramVerifications)) {
      this.data.telegramVerifications = [];
      changed = true;
    }
    if (!Array.isArray(this.data.notifications)) {
      this.data.notifications = [];
      changed = true;
    }
    if (!Array.isArray(this.data.pushSubscriptions)) {
      this.data.pushSubscriptions = [];
      changed = true;
    }
    if (!Array.isArray(this.data.dailyReadQuotas)) {
      this.data.dailyReadQuotas = [];
      changed = true;
    }
    if (!Array.isArray(this.data.reviews)) {
      this.data.reviews = [];
      changed = true;
    }
    if (!Array.isArray(this.data.reviewRateEvents)) {
      this.data.reviewRateEvents = [];
      changed = true;
    }
    if (!Array.isArray(this.data.refreshSessions)) {
      this.data.refreshSessions = [];
      changed = true;
    }
    const cutoffDay = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
    const freshQuotas = this.data.dailyReadQuotas.filter((q) => q && q.day >= cutoffDay);
    if (freshQuotas.length !== this.data.dailyReadQuotas.length) {
      this.data.dailyReadQuotas = freshQuotas;
      changed = true;
    }
    const twoHoursAgo = Date.now() - 2 * 3_600_000;
    const freshReviewEvents = this.data.reviewRateEvents.filter((e) => e && e.createdAt >= twoHoursAgo);
    if (freshReviewEvents.length !== this.data.reviewRateEvents.length) {
      this.data.reviewRateEvents = freshReviewEvents;
      changed = true;
    }
    // Prune expired sessions and cap audit logs & notifications to keep Firestore reads/storage minimal
    const nowIso = new Date().toISOString();
    const freshSessions = (this.data.sessions || []).filter((s) => s.expiresAt > nowIso);
    if (freshSessions.length !== (this.data.sessions || []).length) {
      this.data.sessions = freshSessions;
      changed = true;
    }
    const freshRefresh = (this.data.refreshSessions || []).filter((s) => s && s.expiresAt > nowIso);
    if (freshRefresh.length !== (this.data.refreshSessions || []).length) {
      this.data.refreshSessions = freshRefresh;
      changed = true;
    }
    if (this.data.auditLogs && this.data.auditLogs.length > 300) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 300);
      changed = true;
    }
    if (this.data.notifications && this.data.notifications.length > 500) {
      this.data.notifications = this.data.notifications.slice(0, 500);
      changed = true;
    }
    if (Array.isArray(this.data.messages) && this.data.messages.length > 0) {
      const msgCutoffIso = new Date(Date.now() - 14 * 86_400_000).toISOString();
      const freshMessages = this.data.messages.filter((m) => m && m.createdAt >= msgCutoffIso);
      if (freshMessages.length !== this.data.messages.length) {
        this.data.messages = freshMessages;
        changed = true;
      }
    }
    // Keep full TJ/UZ city directory synced for all searchable pickers
    const totalCities = this.data.regions.reduce((acc, r) => acc + r.cities.length, 0);
    if (totalCities < 60) {
      this.data.regions = buildRegions();
      changed = true;
    }
    for (const s of this.data.stores) {
      if (!Array.isArray(s.deliveryCities)) {
        s.deliveryCities = s.city ? [s.city] : [];
        changed = true;
      }
    }
    if (this.data.settings.aiReceiptOcrEnabled === undefined) {
      this.data.settings.aiReceiptOcrEnabled = true;
      changed = true;
    }
    if (this.data.settings.requireTelegramVerificationForSellers === undefined) {
      this.data.settings.requireTelegramVerificationForSellers = true;
      changed = true;
    }

    // Purge any legacy demo-seeded records so the catalog stays 100% real
    const demoStoreIds = new Set(
      this.data.stores.filter((s) => s.isDemoSeed).map((s) => s.id)
    );
    const demoOwnerIds = new Set(
      this.data.stores.filter((s) => s.isDemoSeed).map((s) => s.ownerUserId)
    );
    if (demoStoreIds.size > 0 || this.data.products.some((p) => p.isDemoSeed)) {
      this.data.products = this.data.products.filter(
        (p) => !p.isDemoSeed && !demoStoreIds.has(p.storeId)
      );
      this.data.stores = this.data.stores.filter((s) => !s.isDemoSeed);
      this.data.businesses = this.data.businesses.filter((b) => !demoOwnerIds.has(b.ownerUserId));
      this.data.subscriptions = this.data.subscriptions.filter(
        (sub) => !demoStoreIds.has(sub.storeId)
      );
      this.data.adBookings = this.data.adBookings.filter((ad) => !demoStoreIds.has(ad.storeId));
      this.data.users = this.data.users.filter(
        (u) => !u.email.endsWith('@bazarx-demo.local')
      );
      changed = true;
    }

    // Upgrade categories to exact 6-category 3-level taxonomy if outdated
    const topSlugs = new Set(
      this.data.categories.filter((c) => !c.parentId).map((c) => c.slug)
    );
    const hasLevel3 = this.data.categories.some((c) => c.id.startsWith('ssub_'));
    if (
      topSlugs.size !== 6 ||
      !topSlugs.has('wardrobe') ||
      !topSlugs.has('beauty-health-sport') ||
      !topSlugs.has('family-leisure') ||
      !topSlugs.has('classifieds') ||
      !hasLevel3
    ) {
      this.data.categories = buildCategories();
      changed = true;
    }

    for (const u of this.data.users) {
      if (u.telegramVerified === undefined) {
        u.telegramVerified = false;
        changed = true;
      }
    }
    if (changed) this.save();
  }

  public syncAdminFromEnv() {
    const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
    if (!envAdminEmail || !envAdminPass || envAdminPass.length < 8) return;

    const existing = this.data.users.find((u) => u.email === envAdminEmail);
    const { hash, salt } = hashPassword(envAdminPass);
    if (existing) {
      existing.role = 'SUPER_ADMIN';
      existing.passwordHash = hash;
      existing.passwordSalt = salt;
    } else {
      this.data.users.push({
        id: 'usr_super_admin',
        email: envAdminEmail,
        name: 'BAZARX Admin',
        passwordHash: hash,
        passwordSalt: salt,
        role: 'SUPER_ADMIN',
        preferredLocale: 'ru',
        preferredCountry: 'TJ',
        preferredCity: 'dushanbe',
        preferredCurrency: 'TJS',
        telegramVerified: false,
        blockedUserIds: [],
        favoriteProductIds: [],
        favoriteStoreIds: [],
        savedForContactIds: [],
        recentlyViewedIds: [],
        createdAt: new Date().toISOString(),
      });
    }
    this.save();
  }

  public allocateUniqueAmountTjs(baseTjs: number): { uniqueTiyin: number; exactAmountTjs: number } {
    const nowMs = Date.now();
    const openAmounts = new Set(
      this.data.paymentOrders
        .filter(
          (o) =>
            (o.status === 'AWAITING_TRANSFER' || o.status === 'AWAITING_REVIEW') &&
            new Date(o.expiresAt).getTime() > nowMs
        )
        .map((o) => o.exactAmountTjs.toFixed(2))
    );

    const roundedBase = Math.max(1, Math.floor(baseTjs));
    for (let attempt = 0; attempt < 99; attempt++) {
      const tiyin = crypto.randomInt(1, 99);
      const candidate = Number((roundedBase + tiyin / 100).toFixed(2));
      if (!openAmounts.has(candidate.toFixed(2))) {
        return { uniqueTiyin: tiyin, exactAmountTjs: candidate };
      }
    }
    const fallbackTiyin = crypto.randomInt(1, 99);
    return {
      uniqueTiyin: fallbackTiyin,
      exactAmountTjs: Number((roundedBase + 1 + fallbackTiyin / 100).toFixed(2)),
    };
  }

  private loadOrSeed(): DatabaseSchema {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(raw) as DatabaseSchema;
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.stores)) {
          return parsed;
        }
      } catch {
        // Fall through to clean DB
      }
    }
    const clean = buildCleanDb();
    this.persistData(clean);
    return clean;
  }

  private persistData(data: DatabaseSchema) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, DB_PATH);
  }

  public save() {
    this.persistData(this.data);
    this.scheduleFirestoreSync(350);
  }

  /**
   * Coalesces high-frequency non-critical updates (such as view counters)
   * into at most one Firestore sync per 30 seconds to minimize write bills.
   */
  public saveLazy(delayMs = 30_000) {
    this.persistData(this.data);
    if (!this.syncTimer) {
      this.scheduleFirestoreSync(delayMs);
    }
  }

  public backfillSkus() {
    let changed = false;
    for (const store of this.data.stores) {
      if (!store.skuPrefix) {
        const owner = this.data.users.find((u) => u.id === store.ownerUserId);
        store.skuPrefix = generateSkuPrefix(owner?.email || store.slug);
        changed = true;
      }
      if (!store.nextSkuNumber || store.nextSkuNumber < 1) {
        store.nextSkuNumber = 1;
        changed = true;
      }
      const storeProducts = this.data.products.filter((p) => p.storeId === store.id);
      for (const product of storeProducts) {
        if (!product.sku) {
          product.sku = `${store.skuPrefix}${store.nextSkuNumber}`;
          store.nextSkuNumber += 1;
          changed = true;
        } else {
          const m = product.sku.match(new RegExp(`^${store.skuPrefix}(\\d+)$`));
          if (m) {
            const num = Number(m[1]);
            if (num >= store.nextSkuNumber) {
              store.nextSkuNumber = num + 1;
              changed = true;
            }
          }
        }
      }
    }
    if (changed) this.save();
  }

  public allocateNextSku(storeId: string): string {
    const store = this.data.stores.find((s) => s.id === storeId);
    if (!store) throw new Error('Store not found');
    const sku = `${store.skuPrefix}${store.nextSkuNumber}`;
    store.nextSkuNumber += 1;
    this.save();
    return sku;
  }

  public generateOrderCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    for (let attempt = 0; attempt < 25; attempt++) {
      const bytes = crypto.randomBytes(6);
      let suffix = '';
      for (let i = 0; i < 6; i++) {
        suffix += alphabet[bytes[i] % alphabet.length];
      }
      const code = `BX-${suffix}`;
      if (
        !this.data.orderInquiries.some((o) => o.orderCode === code) &&
        !this.data.paymentOrders.some((o) => o.orderCode === code)
      ) {
        return code;
      }
    }
    return `BX-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  }

  public getUserByToken = (rawToken: string): User | undefined => {
    const tokenHash = hashToken(rawToken);
    const now = Date.now();
    const session = this.data.sessions.find((s) => s.tokenHash === tokenHash);
    if (!session) return undefined;
    if (new Date(session.expiresAt).getTime() < now) {
      this.data.sessions = this.data.sessions.filter((s) => s.tokenHash !== tokenHash);
      this.save();
      return undefined;
    }
    return this.data.users.find((u) => u.id === session.userId);
  };

  public createSession(userId: string, tokenHash: string) {
    const expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
    const now = Date.now();
    this.data.sessions = this.data.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now
    );
    this.data.sessions.push({ tokenHash, userId, expiresAt });
    this.save();
    return expiresAt;
  }

  public removeSession(rawToken: string) {
    const tokenHash = hashToken(rawToken);
    this.data.sessions = this.data.sessions.filter((s) => s.tokenHash !== tokenHash);
    this.save();
  }

  public createRefreshSession(userId: string, tokenHash: string, userAgentHash?: string) {
    const now = Date.now();
    const expiresAt = new Date(now + 365 * 86_400_000).toISOString();
    const createdAt = new Date(now).toISOString();
    if (!Array.isArray(this.data.refreshSessions)) this.data.refreshSessions = [];
    this.data.refreshSessions = this.data.refreshSessions.filter(
      (s) => s && new Date(s.expiresAt).getTime() > now
    );
    // Keep at most 10 active device sessions per user
    const others = this.data.refreshSessions.filter((s) => s.userId !== userId);
    const mine = this.data.refreshSessions
      .filter((s) => s.userId === userId)
      .slice(-9);
    this.data.refreshSessions = [
      ...others,
      ...mine,
      { tokenHash, userId, expiresAt, createdAt, userAgentHash },
    ];
    this.save();
    return expiresAt;
  }

  public rotateRefreshSession(
    oldRawToken: string,
    newTokenHash: string,
    userAgentHash?: string
  ): { user: User; expiresAt: string; rotated: boolean } | undefined {
    if (!Array.isArray(this.data.refreshSessions)) return undefined;
    const oldHash = hashToken(oldRawToken);
    const now = Date.now();
    const idx = this.data.refreshSessions.findIndex((s) => s && s.tokenHash === oldHash);
    if (idx < 0) return undefined;
    const existing = this.data.refreshSessions[idx];
    if (new Date(existing.expiresAt).getTime() < now) {
      this.data.refreshSessions.splice(idx, 1);
      this.save();
      return undefined;
    }
    const user = this.data.users.find((u) => u.id === existing.userId);
    if (!user) {
      this.data.refreshSessions.splice(idx, 1);
      this.save();
      return undefined;
    }
    const expiresAt = new Date(now + 365 * 86_400_000).toISOString();
    const createdAtMs = existing.createdAt ? new Date(existing.createdAt).getTime() : 0;
    const shouldRotateHash = !Number.isFinite(createdAtMs) || now - createdAtMs >= 6 * 3_600_000;
    this.data.refreshSessions[idx] = {
      tokenHash: shouldRotateHash ? newTokenHash : existing.tokenHash,
      userId: user.id,
      expiresAt,
      createdAt: shouldRotateHash ? new Date(now).toISOString() : existing.createdAt,
      userAgentHash: userAgentHash || existing.userAgentHash,
    };
    this.save();
    return { user, expiresAt, rotated: shouldRotateHash };
  }

  public removeRefreshSession(rawToken: string) {
    if (!Array.isArray(this.data.refreshSessions)) return;
    const tokenHash = hashToken(rawToken);
    const before = this.data.refreshSessions.length;
    this.data.refreshSessions = this.data.refreshSessions.filter((s) => s.tokenHash !== tokenHash);
    if (this.data.refreshSessions.length !== before) {
      this.save();
    }
  }

  public deleteUserAccountPermanently(userId: string): {
    deleted: boolean;
    deletedStores: number;
    deletedProducts: number;
    deletedImageUrls: string[];
  } {
    const targetUser = this.data.users.find((u) => u.id === userId);
    if (!targetUser) {
      return { deleted: false, deletedStores: 0, deletedProducts: 0, deletedImageUrls: [] };
    }

    const ownedStoreIds = new Set(
      this.data.stores.filter((s) => s.ownerUserId === userId).map((s) => s.id)
    );
    const ownedProducts = this.data.products.filter(
      (p) => p.ownerUserId === userId || ownedStoreIds.has(p.storeId)
    );
    const ownedProductIds = new Set(ownedProducts.map((p) => p.id));
    const deletedImageUrls = ownedProducts.flatMap((p) =>
      Array.isArray(p.images) ? p.images : []
    );

    const removedConvIds = new Set(
      this.data.conversations
        .filter((c) => {
          const rec = c as unknown as {
            buyerId?: string;
            sellerId?: string;
            buyerUserId?: string;
            sellerUserId?: string;
            storeId?: string;
            participantIds?: string[];
          };
          return (
            rec.buyerId === userId ||
            rec.sellerId === userId ||
            rec.buyerUserId === userId ||
            rec.sellerUserId === userId ||
            (rec.storeId && ownedStoreIds.has(rec.storeId)) ||
            (Array.isArray(rec.participantIds) && rec.participantIds.includes(userId))
          );
        })
        .map((c) => c.id)
    );

    // Purge user & all related records
    this.data.users = this.data.users.filter((u) => u.id !== userId);
    this.data.sessions = this.data.sessions.filter((s) => s.userId !== userId);
    if (Array.isArray(this.data.refreshSessions)) {
      this.data.refreshSessions = this.data.refreshSessions.filter((s) => s.userId !== userId);
    }
    this.data.businesses = this.data.businesses.filter((b) => b.ownerUserId !== userId);
    this.data.stores = this.data.stores.filter((s) => s.ownerUserId !== userId);
    this.data.products = this.data.products.filter((p) => !ownedProductIds.has(p.id));
    this.data.subscriptions = this.data.subscriptions.filter((s) => !ownedStoreIds.has(s.storeId));
    this.data.adBookings = this.data.adBookings.filter(
      (b) => !ownedStoreIds.has(b.storeId) && (!b.productId || !ownedProductIds.has(b.productId))
    );
    this.data.paymentOrders = this.data.paymentOrders.filter(
      (o) => o.userId !== userId && !ownedStoreIds.has(o.storeId)
    );
    this.data.orderInquiries = this.data.orderInquiries.filter(
      (o) => o.buyerUserId !== userId && !ownedStoreIds.has(o.storeId)
    );
    this.data.telegramVerifications = this.data.telegramVerifications.filter(
      (t) => t.userId !== userId
    );
    this.data.conversations = this.data.conversations.filter((c) => !removedConvIds.has(c.id));
    this.data.messages = this.data.messages.filter((m) => {
      const rec = m as unknown as { conversationId?: string; senderId?: string; senderUserId?: string };
      return (
        !removedConvIds.has(rec.conversationId || '') &&
        rec.senderId !== userId &&
        rec.senderUserId !== userId
      );
    });
    if (Array.isArray(this.data.reviews)) {
      this.data.reviews = this.data.reviews.filter(
        (r) => r.userId !== userId && !ownedProductIds.has(r.productId)
      );
    }
    this.data.notifications = this.data.notifications.filter((n) => n.userId !== userId);
    this.data.pushSubscriptions = this.data.pushSubscriptions.filter((p) => p.userId !== userId);
    this.data.reports = this.data.reports.filter((r) => {
      const rec = r as unknown as { reporterUserId?: string; targetId?: string };
      return (
        rec.reporterUserId !== userId &&
        !ownedProductIds.has(rec.targetId || '') &&
        !ownedStoreIds.has(rec.targetId || '')
      );
    });

    // Clean deleted product IDs from other users' saved lists
    if (ownedProductIds.size > 0 || ownedStoreIds.size > 0) {
      for (const u of this.data.users) {
        if (ownedProductIds.size > 0) {
          u.favoriteProductIds = (u.favoriteProductIds || []).filter((id) => !ownedProductIds.has(id));
          u.savedForContactIds = (u.savedForContactIds || []).filter((id) => !ownedProductIds.has(id));
          u.recentlyViewedIds = (u.recentlyViewedIds || []).filter((id) => !ownedProductIds.has(id));
        }
        if (ownedStoreIds.size > 0) {
          u.favoriteStoreIds = (u.favoriteStoreIds || []).filter((id) => !ownedStoreIds.has(id));
        }
        u.blockedUserIds = (u.blockedUserIds || []).filter((id) => id !== userId);
      }
    }

    this.save();
    return {
      deleted: true,
      deletedStores: ownedStoreIds.size,
      deletedProducts: ownedProductIds.size,
      deletedImageUrls,
    };
  }

  public checkAndRecordReviewRateLimit(
    ipHash: string,
    limit = 5,
    windowMs = 3_600_000
  ): { allowed: boolean; remaining: number; retryAfterSec: number } {
    if (!Array.isArray(this.data.reviewRateEvents)) {
      this.data.reviewRateEvents = [];
    }
    const now = Date.now();
    const cutoff = now - windowMs;
    this.data.reviewRateEvents = this.data.reviewRateEvents.filter((e) => e && e.createdAt >= cutoff);
    const recentForIp = this.data.reviewRateEvents
      .filter((e) => e.ipHash === ipHash)
      .sort((a, b) => a.createdAt - b.createdAt);
    if (recentForIp.length >= limit) {
      const oldest = recentForIp[0].createdAt;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }
    this.data.reviewRateEvents.push({
      id: createId('rre'),
      ipHash,
      createdAt: now,
    });
    this.save();
    return { allowed: true, remaining: Math.max(0, limit - recentForIp.length - 1), retryAfterSec: 0 };
  }

  public getProductReviewStats(productId: string): { avgRating: number; reviewCount: number } {
    const list = (this.data.reviews || []).filter((r) => r.productId === productId);
    if (list.length === 0) return { avgRating: 0, reviewCount: 0 };
    const sum = list.reduce((acc, r) => acc + r.rating, 0);
    return { avgRating: Math.round((sum / list.length) * 10) / 10, reviewCount: list.length };
  }

  public getStoreReviewStats(storeId: string): {
    avgRating: number;
    reviewCount: number;
    directReviewCount: number;
    productReviewCount: number;
  } {
    const storeProductIds = new Set(
      this.data.products.filter((p) => p.storeId === storeId).map((p) => p.id)
    );
    const direct = (this.data.storeReviews || []).filter((r) => r.storeId === storeId);
    const fromProducts = (this.data.reviews || []).filter((r) => storeProductIds.has(r.productId));
    const totalCount = direct.length + fromProducts.length;
    if (totalCount === 0) {
      return { avgRating: 0, reviewCount: 0, directReviewCount: 0, productReviewCount: 0 };
    }
    const sum =
      direct.reduce((acc, r) => acc + r.rating, 0) +
      fromProducts.reduce((acc, r) => acc + r.rating, 0);
    return {
      avgRating: Math.round((sum / totalCount) * 10) / 10,
      reviewCount: totalCount,
      directReviewCount: direct.length,
      productReviewCount: fromProducts.length,
    };
  }

  public logAudit(
    actor: Pick<User, 'id' | 'email' | 'role'>,
    action: string,
    targetType: string,
    targetId: string,
    summary: string
  ) {
    this.data.auditLogs.unshift({
      id: createId('aud'),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      targetType,
      targetId,
      summary,
      createdAt: new Date().toISOString(),
    });
    if (this.data.auditLogs.length > 300) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 300);
    }
    this.save();
  }

  public addNotification(
    userId: string,
    payload: { type: NotificationType; title: string; body: string; url: string }
  ): NotificationItem {
    const item: NotificationItem = {
      id: createId('ntf'),
      userId,
      type: payload.type,
      title: payload.title.slice(0, 120),
      body: payload.body.slice(0, 360),
      url: payload.url || '/',
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.data.notifications.unshift(item);
    // Keep at most 40 notifications per user and 500 globally to minimize Firestore usage
    let userCount = 0;
    this.data.notifications = this.data.notifications
      .filter((n) => {
        if (n.userId !== userId) return true;
        userCount += 1;
        return userCount <= 40;
      })
      .slice(0, 500);
    this.save();
    return item;
  }

  public getStoreQuota(storeId: string): {
    plan: SubscriptionPlan | undefined;
    subscription: StoreSubscription | undefined;
    activeCount: number;
    maxActive: number;
    canPublishMore: boolean;
  } {
    const sub = this.data.subscriptions
      .filter((s) => s.storeId === storeId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];

    const plan = sub
      ? this.data.plans.find((p) => p.id === sub.planId)
      : this.data.plans.find((p) => p.code === 'STARTER');

    const isSubValid =
      sub &&
      (sub.status === 'ACTIVE' || sub.status === 'TRIAL') &&
      new Date(sub.expiresAt).getTime() > Date.now();

    const maxActive = isSubValid ? plan?.maxActiveProducts || 20 : 0;
    const activeCount = this.data.products.filter(
      (p) => p.storeId === storeId && p.isActive && p.moderationStatus === 'APPROVED'
    ).length;

    return {
      plan,
      subscription: sub,
      activeCount,
      maxActive,
      canPublishMore: activeCount < maxActive,
    };
  }

  public checkAdSlotAvailability(
    formatId: string,
    country: string,
    startDate: string,
    endDate: string
  ): { available: boolean; maxSlots: number; overlapping: number } {
    const fmt = this.data.adFormats.find((f) => f.id === formatId);
    if (!fmt) return { available: false, maxSlots: 0, overlapping: 0 };

    const overlapping = this.data.adBookings.filter((b) => {
      if (b.formatId !== formatId) return false;
      if (b.status !== 'APPROVED' && b.status !== 'ACTIVE' && b.status !== 'PENDING_REVIEW') {
        return false;
      }
      const countryOverlap =
        b.country === 'ALL' || country === 'ALL' || b.country === country;
      if (!countryOverlap) return false;
      return !(b.endDate < startDate || b.startDate > endDate);
    }).length;

    return {
      available: overlapping < fmt.maxSlots,
      maxSlots: fmt.maxSlots,
      overlapping,
    };
  }

  public consumeDailyReadQuota(
    keys: string[],
    amount: number,
    limit = 1000
  ): { allowed: boolean; remaining: number; resetAt: string; retryAfterSec: number } {
    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    const nextMidnight = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)
    );
    const resetAt = nextMidnight.toISOString();
    const retryAfterSec = Math.max(1, Math.ceil((nextMidnight.getTime() - now.getTime()) / 1000));
    const charge = Math.max(0, Math.floor(amount));

    if (!Array.isArray(this.data.dailyReadQuotas)) {
      this.data.dailyReadQuotas = [];
    }

    if (this.lastQuotaPruneDay !== day) {
      this.lastQuotaPruneDay = day;
      const cutoffDay = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10);
      this.data.dailyReadQuotas = this.data.dailyReadQuotas.filter((q) => q && q.day >= cutoffDay);
    }

    const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
    const matching: DailyReadQuota[] = [];
    let currentMax = 0;

    for (const rawKey of uniqueKeys) {
      const id = `dq_${day}_${rawKey}`;
      const existing = this.data.dailyReadQuotas.find((q) => q.id === id);
      if (existing) {
        if (existing.count > currentMax) currentMax = existing.count;
        matching.push(existing);
      } else {
        matching.push({ id, day, key: rawKey, count: 0, updatedAt: now.toISOString() });
      }
    }

    if (currentMax + charge > limit) {
      return {
        allowed: false,
        remaining: Math.max(0, limit - currentMax),
        resetAt,
        retryAfterSec,
      };
    }

    if (charge > 0) {
      let nextMax = 0;
      const nowIso = now.toISOString();
      const existingIds = new Set(this.data.dailyReadQuotas.map((q) => q.id));
      for (const rec of matching) {
        rec.count += charge;
        rec.updatedAt = nowIso;
        if (rec.count > nextMax) nextMax = rec.count;
        if (!existingIds.has(rec.id)) {
          this.data.dailyReadQuotas.push(rec);
          existingIds.add(rec.id);
        }
      }
      if (nextMax >= Math.max(1, limit - 50)) {
        this.save();
      } else {
        this.saveLazy(15_000);
      }
      return {
        allowed: true,
        remaining: Math.max(0, limit - nextMax),
        resetAt,
        retryAfterSec,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - currentMax),
      resetAt,
      retryAfterSec,
    };
  }

  public getPublicProductText(product: Product, locale: Locale) {
    return product.translations[locale] || product.translations.ru || product.translations.en;
  }
}

export const db = new BazarxDatabase();
