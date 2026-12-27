import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Loader2, Save, X } from './BazarIcons';
import { pickLocalized } from '../lib/i18n';
import {
  buildSpecsFromGuidedAttrs,
  extractGuidedAttrsFromSpecs,
  getDynamicFiltersForCategory,
} from '../lib/categoryFilters';
import { compressImageToDataUrl } from '../lib/media';
import type { Category, Locale, ProductItem } from '../lib/types';
import { clampText } from '../lib/usePersistentDraft';
import { BrandModelPickerFields, GuidedSpecsEditor } from './GuidedSpecsEditor';

interface EditProductModalProps {
  product: ProductItem;
  categories: Category[];
  locale: Locale;
  apiFetch: <T>(path: string, init?: RequestInit) => Promise<T>;
  toast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  onClose: () => void;
  onSaved: (updated: ProductItem) => void;
}

const MAX_IMAGES = 6;
const TITLE_MAX = 160;
const DESC_MAX = 3000;

export function EditProductModal({
  product,
  categories,
  locale,
  apiFetch,
  toast,
  onClose,
  onSaved,
}: EditProductModalProps) {
  const origTx =
    product.translations[product.originalLocale] ||
    product.translations[locale] ||
    product.translations.ru ||
    product.translations.en;

  const [title, setTitle] = useState(origTx?.title || '');
  const [description, setDescription] = useState(origTx?.description || '');
  const [brand, setBrand] = useState(product.brand || '');
  const [model, setModel] = useState(product.model || '');
  const [price, setPrice] = useState(String(product.price || ''));
  const [categoryId, setCategoryId] = useState(product.categoryId || '');
  const [subcategoryId, setSubcategoryId] = useState(product.subcategoryId || '');
  const [subsubcategoryId, setSubsubcategoryId] = useState(product.subsubcategoryId || '');
  const [availability, setAvailability] = useState<ProductItem['availability']>(
    product.availability || 'IN_STOCK'
  );
  const [condition, setCondition] = useState<ProductItem['condition']>(
    product.condition || 'NEW'
  );
  const [isActive, setIsActive] = useState(Boolean(product.isActive));
  const [images, setImages] = useState<string[]>(() => [...(product.images || [])]);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [descWarning, setDescWarning] = useState(false);
  const [titleWarning, setTitleWarning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pickingImage, setPickingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topCategories = useMemo(
    () => categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder),
    [categories]
  );
  const subCategories = useMemo(
    () =>
      categories
        .filter((c) => c.parentId === categoryId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories, categoryId]
  );
  const subSubCategories = useMemo(
    () =>
      categories
        .filter((c) => c.parentId === subcategoryId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories, subcategoryId]
  );

  const activeCatSlug = useMemo(
    () => categories.find((c) => c.id === categoryId)?.slug || '',
    [categories, categoryId]
  );
  const activeSubSlug = useMemo(
    () => categories.find((c) => c.id === subcategoryId)?.slug || '',
    [categories, subcategoryId]
  );
  const activeSubSubSlug = useMemo(
    () => categories.find((c) => c.id === subsubcategoryId)?.slug || '',
    [categories, subsubcategoryId]
  );
  const specGroups = useMemo(
    () => getDynamicFiltersForCategory(activeCatSlug, activeSubSlug, activeSubSubSlug),
    [activeCatSlug, activeSubSlug, activeSubSubSlug]
  );

  const initialExtracted = useMemo(
    () => extractGuidedAttrsFromSpecs(specGroups, origTx?.specs || []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [guidedAttrs, setGuidedAttrs] = useState<Record<string, string[]>>(initialExtracted.attrs);
  const [extraSpecs, setExtraSpecs] = useState<Array<{ key: string; value: string }>>(
    initialExtracted.extra
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, saving]);

  const handleCategoryChange = (nextCatId: string) => {
    setCategoryId(nextCatId);
    const belongs = categories.some((c) => c.id === subcategoryId && c.parentId === nextCatId);
    if (!belongs) {
      setSubcategoryId('');
      setSubsubcategoryId('');
      setGuidedAttrs({});
    }
  };
  const handleSubcategoryChange = (nextSubId: string) => {
    setSubcategoryId(nextSubId);
    const belongs = categories.some((c) => c.id === subsubcategoryId && c.parentId === nextSubId);
    if (!belongs) setSubsubcategoryId('');
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    const slotsLeft = MAX_IMAGES - images.length;
    if (slotsLeft <= 0) {
      toast(`Можно добавить максимум ${MAX_IMAGES} фото.`, 'info');
      return;
    }
    setPickingImage(true);
    setError(null);
    try {
      const added: string[] = [];
      for (const file of files.slice(0, slotsLeft)) {
        const compressed = await compressImageToDataUrl(file, 1000, 0.78);
        added.push(compressed);
      }
      setImages((prev) => [...prev, ...added].slice(0, MAX_IMAGES));
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Не удалось обработать изображение.',
        'error'
      );
    } finally {
      setPickingImage(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanBrand = brand.trim();
    const cleanModel = model.trim();
    const numPrice = Number(price);

    if (cleanTitle.length < 3) {
      setError('Название товара должно содержать минимум 3 символа.');
      return;
    }
    if (cleanDesc.length < 10) {
      setError('Описание должно содержать минимум 10 символов.');
      return;
    }
    if (!cleanBrand || !cleanModel) {
      setError('Укажите бренд и модель товара.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError('Укажите корректную положительную цену.');
      return;
    }
    if (images.length === 0) {
      setError('Добавьте хотя бы одно фото товара.');
      return;
    }

    const compiledSpecs = buildSpecsFromGuidedAttrs(specGroups, guidedAttrs, locale, extraSpecs);
    setSaving(true);
    try {
      const res = await apiFetch<{ product: ProductItem }>(
        `/api/seller/products/${product.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: cleanTitle,
            description: cleanDesc,
            brand: cleanBrand,
            model: cleanModel,
            price: numPrice,
            categoryId: categoryId || undefined,
            subcategoryId: subcategoryId || null,
            subsubcategoryId: subsubcategoryId || null,
            specs: compiledSpecs,
            availability,
            condition,
            isActive,
            images,
          }),
        }
      );

      if (res.product.moderationStatus === 'REJECTED') {
        toast(
          `Товар сохранён, но отклонён модерацией: ${res.product.aiModerationNote || 'проверьте описание и цену'}`,
          'error'
        );
      } else {
        toast('Товар успешно обновлён.', 'success');
      }
      onSaved(res.product);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить изменения.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Редактировать товар"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1C1C1E] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.08] px-5 py-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-[#111111] dark:text-white truncate">
              Редактировать товар
            </h2>
            <p className="text-xs font-mono text-[#6E737D] dark:text-[#98989D] mt-0.5">
              Артикул: {product.sku} · {product.currency}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#6E737D] hover:text-[#111111] disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {/* Photos */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#111111]">
                Фотографии ({images.length}/{MAX_IMAGES})
              </label>
              <span className="text-[11px] text-[#6E737D]">
                Новые фото загрузятся только после «Сохранить»
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {images.map((src, idx) => (
                <div
                  key={`${idx}-${src.slice(0, 24)}`}
                  className="relative aspect-square overflow-hidden rounded-xl border border-black/[0.08] bg-[#F5F5F7]"
                >
                  {failedSrcs[src] ? (
                    <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-[#8C919B] px-1 text-center">
                      Ошибка фото
                    </div>
                  ) : (
                    <img
                      src={src}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
                      }
                      className="h-full w-full object-contain p-1"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="Удалить фото"
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/[0.2] bg-[#F5F5F7] text-[#6E737D] hover:border-[#111111] hover:text-[#111111] transition">
                  {pickingImage ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5" />
                      <span className="text-[10px] font-semibold">Добавить</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={pickingImage || saving}
                    onChange={handleAddImages}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#111111]">Название товара *</label>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  title.length >= TITLE_MAX ? 'text-red-600 font-bold' : 'text-[#8C919B]'
                }`}
              >
                {title.length}/{TITLE_MAX}
              </span>
            </div>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                const { value, truncated } = clampText(e.target.value, TITLE_MAX);
                setTitle(value);
                setTitleWarning(truncated);
              }}
              className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              placeholder="Например: iPhone 15 Pro 256GB"
            />
            {titleWarning && (
              <p className="text-[11px] text-amber-600 font-medium">
                Максимум {TITLE_MAX} символов — лишний текст обрезан автоматически.
              </p>
            )}
          </div>

          {/* Brand & Model presets + Other */}
          <BrandModelPickerFields
            categorySlug={activeCatSlug}
            subcategorySlug={activeSubSlug}
            subsubcategorySlug={activeSubSubSlug}
            brand={brand}
            model={model}
            onBrandChange={setBrand}
            onModelChange={setModel}
            locale={locale}
          />

          {/* Price / Availability / Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111]">
                Цена ({product.currency}) *
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#111111] outline-none focus:border-[#111111]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111]">Наличие</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as ProductItem['availability'])}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              >
                <option value="IN_STOCK">В наличии</option>
                <option value="LIMITED">Мало в наличии</option>
                <option value="PREORDER">Под заказ</option>
                <option value="OUT_OF_STOCK">Нет в наличии</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111]">Состояние</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductItem['condition'])}
                className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
              >
                <option value="NEW">Новый</option>
                <option value="OPEN_BOX">Открытая коробка</option>
                <option value="REFURBISHED">Восстановленный</option>
              </select>
            </div>
          </div>

          {/* 3-level Category / Subcategory / Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111] dark:text-[#E4E4E7]">Категория</label>
              <select
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
              >
                {topCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {pickLocalized(cat.name, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111] dark:text-[#E4E4E7]">Подкатегория</label>
              <select
                value={subcategoryId}
                onChange={(e) => handleSubcategoryChange(e.target.value)}
                disabled={subCategories.length === 0}
                className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF] disabled:opacity-50"
              >
                <option value="">Без подкатегории</option>
                {subCategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {pickLocalized(sub.name, locale)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111111] dark:text-[#E4E4E7]">Тип товара</label>
              <select
                value={subsubcategoryId}
                onChange={(e) => setSubsubcategoryId(e.target.value)}
                disabled={subSubCategories.length === 0}
                className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF] disabled:opacity-50"
              >
                <option value="">Не указано</option>
                {subSubCategories.map((ssub) => (
                  <option key={ssub.id} value={ssub.id}>
                    {pickLocalized(ssub.name, locale)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guided Category-Specific Characteristics */}
          {specGroups.length > 0 && (
            <GuidedSpecsEditor
              groups={specGroups}
              values={guidedAttrs}
              onChange={setGuidedAttrs}
              extraSpecs={extraSpecs}
              onExtraSpecsChange={setExtraSpecs}
              locale={locale}
            />
          )}

          {/* Description */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#111111]">Описание *</label>
              <span
                className={`text-[11px] font-mono tabular-nums ${
                  description.length >= DESC_MAX ? 'text-red-600 font-bold' : 'text-[#8C919B]'
                }`}
              >
                {description.length}/{DESC_MAX}
              </span>
            </div>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => {
                const { value, truncated } = clampText(e.target.value, DESC_MAX);
                setDescription(value);
                setDescWarning(truncated);
              }}
              className="w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] resize-y"
              placeholder="Подробно опишите характеристики, комплектацию и условия доставки…"
            />
            {descWarning && (
              <p className="text-[11px] text-amber-600 font-medium">
                Максимум {DESC_MAX} символов — лишний текст обрезан автоматически.
              </p>
            )}
          </div>

          {/* Active toggle */}
          <label className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-4 py-3 cursor-pointer">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#111111]">Показывать в каталоге</p>
              <p className="text-[11px] text-[#6E737D]">
                {product.moderationStatus === 'APPROVED'
                  ? 'Выключите, чтобы временно скрыть товар без удаления.'
                  : 'Товар станет виден покупателям после одобрения проверки.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              disabled={product.moderationStatus !== 'APPROVED'}
              className="h-5 w-5 rounded accent-[#111111] disabled:opacity-50"
            />
          </label>

          {/* Footer actions inside form so Enter submits */}
          <div className="sticky -bottom-4 -mx-5 flex items-center justify-end gap-2 border-t border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] px-5 py-3.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-4 py-2.5 text-xs font-bold text-[#111111] dark:text-white hover:bg-[#E8E9EC] disabled:opacity-50 cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving || pickingImage}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Сохраняю…
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Сохранить изменения
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
