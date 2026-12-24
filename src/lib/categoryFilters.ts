import type { Locale, LocalizedText } from './types';

export interface CategoryFilterOption {
  value: string;
  label: LocalizedText;
}

export interface CategoryFilterGroup {
  key: string;
  label: LocalizedText;
  options: CategoryFilterOption[];
}

const opt = (
  value: string,
  ru: string,
  tg: string,
  uzLatn: string,
  uzCyrl: string,
  en: string
): CategoryFilterOption => ({
  value,
  label: { ru, tg, 'uz-Latn': uzLatn, 'uz-Cyrl': uzCyrl, en },
});

const COLOR_GROUP: CategoryFilterGroup = {
  key: 'color',
  label: { ru: 'Цвет', tg: 'Ранг', 'uz-Latn': 'Rang', 'uz-Cyrl': 'Ранг', en: 'Color' },
  options: [
    opt('черный', 'Чёрный', 'Сиёҳ', 'Qora', 'Қора', 'Black'),
    opt('белый', 'Белый', 'Сафед', 'Oq', 'Оқ', 'White'),
    opt('серый', 'Серый', 'Хокистарӣ', 'Kulrang', 'Кулранг', 'Grey'),
    opt('синий', 'Синий', 'Кабуд', 'Ko‘k', 'Кўк', 'Blue'),
    opt('красный', 'Красный', 'Сурх', 'Qizil', 'Қизил', 'Red'),
    opt('зеленый', 'Зелёный', 'Сабз', 'Yashil', 'Яшил', 'Green'),
    opt('бежевый', 'Бежевый', 'Беж', 'Bej', 'Беж', 'Beige'),
  ],
};

const WARDROBE_FILTERS: CategoryFilterGroup[] = [
  {
    key: 'size',
    label: { ru: 'Размер одежды', tg: 'Андозаи либос', 'uz-Latn': 'Kiyim o‘lchami', 'uz-Cyrl': 'Кийим ўлчами', en: 'Size' },
    options: [
      opt('XS', 'XS', 'XS', 'XS', 'XS', 'XS'),
      opt('S', 'S', 'S', 'S', 'S', 'S'),
      opt('M', 'M', 'M', 'M', 'M', 'M'),
      opt('L', 'L', 'L', 'L', 'L', 'L'),
      opt('XL', 'XL', 'XL', 'XL', 'XL', 'XL'),
      opt('XXL', 'XXL', 'XXL', 'XXL', 'XXL', 'XXL'),
    ],
  },
  {
    key: 'material',
    label: { ru: 'Материал', tg: 'Мавод', 'uz-Latn': 'Material', 'uz-Cyrl': 'Материал', en: 'Material' },
    options: [
      opt('хлопок', 'Хлопок', 'Пахта', 'Paxta', 'Пахта', 'Cotton'),
      opt('кожа', 'Кожа', 'Чарм', 'Teri', 'Тери', 'Leather'),
      opt('шерсть', 'Шерсть', 'Пашм', 'Jun', 'Жун', 'Wool'),
      opt('лен', 'Лён', 'Катон', 'Zig‘ir', 'Зиғир', 'Linen'),
      opt('полиэстер', 'Полиэстер', 'Полиэстер', 'Poliester', 'Полиэстер', 'Polyester'),
    ],
  },
  {
    key: 'season',
    label: { ru: 'Сезон', tg: 'Мавсим', 'uz-Latn': 'Mavsum', 'uz-Cyrl': 'Мавсум', en: 'Season' },
    options: [
      opt('лето', 'Лето', 'Тобистон', 'Yoz', 'Ёз', 'Summer'),
      opt('зима', 'Зима', 'Зимистон', 'Qish', 'Қиш', 'Winter'),
      opt('демисезон', 'Весна / Осень', 'Баҳор / Тирамоҳ', 'Bahor / Kuz', 'Баҳор / Куз', 'Spring / Fall'),
    ],
  },
  COLOR_GROUP,
];

const FOOTWEAR_FILTERS: CategoryFilterGroup[] = [
  {
    key: 'shoeSize',
    label: { ru: 'Размер обуви', tg: 'Андозаи пойафзол', 'uz-Latn': 'Poyabzal o‘lchami', 'uz-Cyrl': 'Пояфзал ўлчами', en: 'Shoe size' },
    options: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'].map((s) =>
      opt(s, s, s, s, s, s)
    ),
  },
  WARDROBE_FILTERS[1],
  WARDROBE_FILTERS[2],
  COLOR_GROUP,
];

const ELECTRONICS_FILTERS: CategoryFilterGroup[] = [
  {
    key: 'storage',
    label: { ru: 'Память', tg: 'Хотира', 'uz-Latn': 'Xotira', 'uz-Cyrl': 'Хотира', en: 'Storage' },
    options: [
      opt('64', '64 ГБ', '64 ГБ', '64 GB', '64 ГБ', '64 GB'),
      opt('128', '128 ГБ', '128 ГБ', '128 GB', '128 ГБ', '128 GB'),
      opt('256', '256 ГБ', '256 ГБ', '256 GB', '256 ГБ', '256 GB'),
      opt('512', '512 ГБ', '512 ГБ', '512 GB', '512 ГБ', '512 GB'),
      opt('1TB', '1 ТБ', '1 ТБ', '1 TB', '1 ТБ', '1 TB'),
    ],
  },
  {
    key: 'ram',
    label: { ru: 'ОЗУ (RAM)', tg: 'ОЗУ (RAM)', 'uz-Latn': 'Operativ xotira', 'uz-Cyrl': 'Оператив хотира', en: 'RAM' },
    options: [
      opt('4GB', '4 ГБ', '4 ГБ', '4 GB', '4 ГБ', '4 GB'),
      opt('8GB', '8 ГБ', '8 ГБ', '8 GB', '8 ГБ', '8 GB'),
      opt('16GB', '16 ГБ', '16 ГБ', '16 GB', '16 ГБ', '16 GB'),
      opt('32GB', '32 ГБ', '32 ГБ', '32 GB', '32 ГБ', '32 GB'),
    ],
  },
  COLOR_GROUP,
];

const HOME_FILTERS: CategoryFilterGroup[] = [
  {
    key: 'material',
    label: { ru: 'Материал', tg: 'Мавод', 'uz-Latn': 'Material', 'uz-Cyrl': 'Материал', en: 'Material' },
    options: [
      opt('дерево', 'Дерево', 'Чӯб', 'Yog‘och', 'Ёғоч', 'Wood'),
      opt('металл', 'Металл', 'Металл', 'Metall', 'Металл', 'Metal'),
      opt('пластик', 'Пластик', 'Пластик', 'Plastik', 'Пластик', 'Plastic'),
      opt('стекло', 'Стекло', 'Шиша', 'Shisha', 'Шиша', 'Glass'),
      opt('хлопок', 'Текстиль', 'Матоъ', 'Tekstil', 'Текстил', 'Textile'),
    ],
  },
  COLOR_GROUP,
];

const BEAUTY_FILTERS: CategoryFilterGroup[] = [
  {
    key: 'type',
    label: { ru: 'Тип / назначение', tg: 'Навъ', 'uz-Latn': 'Turi', 'uz-Cyrl': 'Тури', en: 'Type' },
    options: [
      opt('увлажнение', 'Увлажнение', 'Намноккунӣ', 'Namlantirish', 'Намлантириш', 'Hydration'),
      opt('очищение', 'Очищение', 'Тозакунӣ', 'Tozalash', 'Тозалаш', 'Cleansing'),
      opt('аромат', 'Парфюм', 'Атр', 'Atir', 'Атир', 'Fragrance'),
      opt('унисекс', 'Унисекс', 'Унисекс', 'Uniseks', 'Унисекс', 'Unisex'),
    ],
  },
  {
    key: 'volume',
    label: { ru: 'Объём', tg: 'Ҳаҷм', 'uz-Latn': 'Hajmi', 'uz-Cyrl': 'Ҳажми', en: 'Volume' },
    options: [
      opt('30', '30 мл', '30 мл', '30 ml', '30 мл', '30 ml'),
      opt('50', '50 мл', '50 мл', '50 ml', '50 мл', '50 ml'),
      opt('100', '100 мл', '100 мл', '100 ml', '100 мл', '100 ml'),
      opt('250', '250 мл', '250 мл', '250 ml', '250 мл', '250 ml'),
    ],
  },
];

export function getDynamicFiltersForCategory(
  categorySlug: string,
  subcategorySlug?: string
): CategoryFilterGroup[] {
  const cat = (categorySlug || '').toLowerCase();
  const sub = (subcategorySlug || '').toLowerCase();
  if (cat === 'wardrobe') {
    if (sub === 'footwear') return FOOTWEAR_FILTERS;
    return WARDROBE_FILTERS;
  }
  if (cat === 'electronics') return ELECTRONICS_FILTERS;
  if (cat === 'home') return HOME_FILTERS;
  if (cat === 'beauty-health-sport') {
    if (sub === 'sports') return [WARDROBE_FILTERS[0], COLOR_GROUP];
    return BEAUTY_FILTERS;
  }
  if (cat === 'family-leisure') {
    return [
      {
        key: 'age',
        label: { ru: 'Возраст', tg: 'Синну сол', 'uz-Latn': 'Yosh', 'uz-Cyrl': 'Ёш', en: 'Age group' },
        options: [
          opt('3+', '3+', '3+', '3+', '3+', '3+'),
          opt('6+', '6+', '6+', '6+', '6+', '6+'),
          opt('12+', '12+', '12+', '12+', '12+', '12+'),
          opt('взрослые', 'Для взрослых', 'Барои калонсолон', 'Kattalar uchun', 'Катталар учун', 'Adults'),
        ],
      },
      COLOR_GROUP,
    ];
  }
  return [];
}

export function getPopularBrandsForCategory(categorySlug: string): string[] {
  switch (categorySlug) {
    case 'electronics':
      return ['Apple', 'Samsung', 'Xiaomi', 'Lenovo', 'HP', 'LG', 'Sony', 'Asus'];
    case 'wardrobe':
      return ['Nike', 'Adidas', 'Zara', 'Puma', 'New Balance', 'LC Waikiki'];
    case 'home':
      return ['IKEA', 'Artel', 'Philips', 'Bosch', 'Tefal'];
    case 'beauty-health-sport':
      return ['La Roche-Posay', 'Dior', 'Chanel', 'Nike', 'Nivea', 'L’Oréal'];
    default:
      return [];
  }
}

export function serializeAttrFilters(selected: Record<string, string[]>): string {
  return Object.entries(selected)
    .filter(([, vals]) => vals.length > 0)
    .map(([k, vals]) => `${k}:${vals.join(',')}`)
    .join('|');
}

export function getConditionLabel(cond: string, locale: Locale): string {
  if (cond === 'NEW') {
    return locale === 'ru'
      ? 'Новый'
      : locale === 'tg'
        ? 'Нав'
        : locale === 'uz-Latn'
          ? 'Yangi'
          : locale === 'uz-Cyrl'
            ? 'Янги'
            : 'New';
  }
  if (cond === 'OPEN_BOX') {
    return locale === 'ru'
      ? 'Открытая коробка'
      : locale === 'tg'
        ? 'Қуттии кушода'
        : locale === 'uz-Latn'
          ? 'Ochilgan quti'
          : locale === 'uz-Cyrl'
            ? 'Очилган қути'
            : 'Open box';
  }
  return locale === 'ru'
    ? 'Б/у / восст.'
    : locale === 'tg'
      ? 'Истифодашуда'
      : locale === 'uz-Latn'
        ? 'Ishlatilgan'
        : locale === 'uz-Cyrl'
          ? 'Ишлатилган'
          : 'Refurbished';
}
