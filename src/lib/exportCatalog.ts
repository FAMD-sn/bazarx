import writeXlsxFile, { type Row } from 'write-excel-file/browser';
import type { ProductItem } from './types';

function csvEscape(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  if (/[",;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportCatalogJson(payload: Record<string, unknown>, dateTag: string) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, `bazarx-catalog-${dateTag}.json`);
}

function flattenProducts(products: ProductItem[]) {
  return products.map((p) => {
    const ru = p.translations?.ru;
    const specs = (ru?.specs || []).map((s) => `${s.key}: ${s.value}`).join(' | ');
    return {
      sku: p.sku || '',
      title: ru?.title || p.brand || '',
      brand: p.brand || '',
      model: p.model || '',
      price: Number(p.price) || 0,
      currency: p.currency || 'TJS',
      condition: p.condition || 'NEW',
      availability: p.availability || 'IN_STOCK',
      status: p.moderationStatus || '',
      active: p.isActive ? 'YES' : 'NO',
      views: Number(p.viewsCount) || 0,
      contacts: Number(p.contactClicks) || 0,
      favorites: Number(p.favoriteCount) || 0,
      rating: Number(p.avgRating) || 0,
      reviews: Number(p.reviewCount) || 0,
      city: p.city || '',
      country: p.country || '',
      specs,
      description: (ru?.description || '').replace(/\r?\n/g, ' '),
      createdAt: p.createdAt ? p.createdAt.slice(0, 10) : '',
    };
  });
}

export function exportCatalogCsv(products: ProductItem[], dateTag: string) {
  const rows = flattenProducts(products);
  const headers = [
    'SKU',
    'Title',
    'Brand',
    'Model',
    'Price',
    'Currency',
    'Condition',
    'Availability',
    'Moderation Status',
    'Active',
    'Views',
    'Contact Clicks',
    'Favorites',
    'Avg Rating',
    'Reviews',
    'City',
    'Country',
    'Specs',
    'Description',
    'Created At',
  ];
  const lines = [
    headers.map(csvEscape).join(';'),
    ...rows.map((r) =>
      [
        r.sku,
        r.title,
        r.brand,
        r.model,
        r.price,
        r.currency,
        r.condition,
        r.availability,
        r.status,
        r.active,
        r.views,
        r.contacts,
        r.favorites,
        r.rating,
        r.reviews,
        r.city,
        r.country,
        r.specs,
        r.description,
        r.createdAt,
      ]
        .map(csvEscape)
        .join(';')
    ),
  ];
  // UTF-8 BOM guarantees Cyrillic opens cleanly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  triggerDownload(blob, `bazarx-catalog-${dateTag}.csv`);
}

export async function exportCatalogExcel(products: ProductItem[], dateTag: string) {
  const rows = flattenProducts(products);
  const headerRow: Row = [
    'SKU',
    'Название',
    'Бренд',
    'Модель',
    'Цена',
    'Валюта',
    'Состояние',
    'Наличие',
    'Статус',
    'Активен',
    'Просмотры',
    'Клики контактов',
    'Избранное',
    'Рейтинг',
    'Отзывы',
    'Город',
    'Страна',
    'Характеристики',
    'Описание',
    'Дата',
  ].map((value) => ({
    value,
    fontWeight: 'bold' as const,
    backgroundColor: '#F0F1F4',
  }));

  const dataRows: Row[] = rows.map((r) => [
    { value: r.sku, type: String },
    { value: r.title, type: String },
    { value: r.brand, type: String },
    { value: r.model, type: String },
    { value: r.price, type: Number },
    { value: r.currency, type: String },
    { value: r.condition, type: String },
    { value: r.availability, type: String },
    { value: r.status, type: String },
    { value: r.active, type: String },
    { value: r.views, type: Number },
    { value: r.contacts, type: Number },
    { value: r.favorites, type: Number },
    { value: r.rating, type: Number },
    { value: r.reviews, type: Number },
    { value: r.city, type: String },
    { value: r.country, type: String },
    { value: r.specs, type: String },
    { value: r.description, type: String },
    { value: r.createdAt, type: String },
  ]);

  const columns = [
    { width: 16 },
    { width: 32 },
    { width: 16 },
    { width: 20 },
    { width: 14 },
    { width: 9 },
    { width: 13 },
    { width: 13 },
    { width: 16 },
    { width: 10 },
    { width: 11 },
    { width: 14 },
    { width: 11 },
    { width: 9 },
    { width: 9 },
    { width: 14 },
    { width: 8 },
    { width: 36 },
    { width: 42 },
    { width: 12 },
  ];

  await writeXlsxFile([headerRow, ...dataRows], {
    columns,
    sheet: 'BAZARX Catalog',
  }).toFile(`bazarx-catalog-${dateTag}.xlsx`);
}
