import { useMemo, useState } from 'react';
import { Plus, X } from './BazarIcons';
import {
  OTHER_VALUE,
  type CategoryFilterGroup,
  getPopularBrandsForCategory,
  getPopularModelsForBrand,
} from '../lib/categoryFilters';
import { pickLocalized } from '../lib/i18n';
import type { Locale } from '../lib/types';

function colorSwatchStyle(hex?: string): string {
  if (!hex) return '';
  if (hex === 'transparent') return 'bg-white border border-dashed border-black/35';
  if (hex === '#conic') return 'bg-gradient-to-tr from-rose-500 via-amber-400 to-sky-500';
  return '';
}

function getCopy(locale: Locale) {
  if (locale === 'en') {
    return {
      brand: 'Brand',
      model: 'Model',
      chooseBrand: 'Choose brand…',
      chooseModel: 'Choose model…',
      other: 'Other (type manually)',
      customBrandPlaceholder: 'Enter brand name',
      customModelPlaceholder: 'Enter model name',
      customAttrPlaceholder: 'Enter value…',
      addCustom: 'Add',
      specsHeading: 'Product characteristics',
      specsSub: 'Shown as filters for buyers in this category',
      extraHeading: 'Additional characteristics',
      extraKey: 'Parameter',
      extraVal: 'Value',
      addRow: 'Add parameter',
    };
  }
  if (locale === 'tg') {
    return {
      brand: 'Бренд',
      model: 'Модел',
      chooseBrand: 'Брендро интихоб кунед…',
      chooseModel: 'Моделро интихоб кунед…',
      other: 'Дигар (дастӣ нависед)',
      customBrandPlaceholder: 'Номи брендро ворид кунед',
      customModelPlaceholder: 'Номи моделро ворид кунед',
      customAttrPlaceholder: 'Арзишро ворид кунед…',
      addCustom: 'Илова',
      specsHeading: 'Хусусиятҳои мол',
      specsSub: 'Барои харидорон ҳамчун филтр нишон дода мешавад',
      extraHeading: 'Хусусиятҳои иловагӣ',
      extraKey: 'Параметр',
      extraVal: 'Арзиш',
      addRow: 'Иловаи параметр',
    };
  }
  if (locale === 'uz-Latn') {
    return {
      brand: 'Brend',
      model: 'Model',
      chooseBrand: 'Brendni tanlang…',
      chooseModel: 'Modelni tanlang…',
      other: 'Boshqa (qo‘lda yozish)',
      customBrandPlaceholder: 'Brend nomini kiriting',
      customModelPlaceholder: 'Model nomini kiriting',
      customAttrPlaceholder: 'Qiymat kiriting…',
      addCustom: 'Qo‘shish',
      specsHeading: 'Mahsulot xususiyatlari',
      specsSub: 'Xaridorlar uchun filtr sifatida ko‘rsatiladi',
      extraHeading: 'Qo‘shimcha xususiyatlar',
      extraKey: 'Parametr',
      extraVal: 'Qiymat',
      addRow: 'Parametr qo‘shish',
    };
  }
  if (locale === 'uz-Cyrl') {
    return {
      brand: 'Бренд',
      model: 'Модел',
      chooseBrand: 'Брендни танланг…',
      chooseModel: 'Моделни танланг…',
      other: 'Бошқа (қўлда ёзиш)',
      customBrandPlaceholder: 'Бренд номини киритинг',
      customModelPlaceholder: 'Модел номини киритинг',
      customAttrPlaceholder: 'Қиймат киритинг…',
      addCustom: 'Қўшиш',
      specsHeading: 'Маҳсулот хусусиятлари',
      specsSub: 'Харидорлар учун фильтр сифатида кўрсатилади',
      extraHeading: 'Қўшимча хусусиятлар',
      extraKey: 'Параметр',
      extraVal: 'Қиймат',
      addRow: 'Параметр қўшиш',
    };
  }
  return {
    brand: 'Бренд *',
    model: 'Модель *',
    chooseBrand: 'Выберите бренд…',
    chooseModel: 'Выберите модель…',
    other: 'Другое (указать вручную)',
    customBrandPlaceholder: 'Введите название бренда',
    customModelPlaceholder: 'Введите модель',
    customAttrPlaceholder: 'Своё значение…',
    addCustom: 'Добавить',
    specsHeading: 'Характеристики товара',
    specsSub: 'Покупатели смогут фильтровать по ним в этой категории',
    extraHeading: 'Дополнительные характеристики',
    extraKey: 'Параметр',
    extraVal: 'Значение',
    addRow: 'Добавить параметр',
  };
}

interface BrandModelFieldsProps {
  categorySlug: string;
  subcategorySlug?: string;
  subsubcategorySlug?: string;
  brand: string;
  model: string;
  onBrandChange: (val: string) => void;
  onModelChange: (val: string) => void;
  locale: Locale;
}

export function BrandModelPickerFields({
  categorySlug,
  subcategorySlug,
  subsubcategorySlug,
  brand,
  model,
  onBrandChange,
  onModelChange,
  locale,
}: BrandModelFieldsProps) {
  const c = getCopy(locale);
  const brandOptions = useMemo(
    () => getPopularBrandsForCategory(categorySlug, subcategorySlug, subsubcategorySlug),
    [categorySlug, subcategorySlug, subsubcategorySlug]
  );
  const modelOptions = useMemo(() => getPopularModelsForBrand(brand), [brand]);

  const [customBrandMode, setCustomBrandMode] = useState(
    () => Boolean(brand) && !brandOptions.includes(brand)
  );
  const [customModelMode, setCustomModelMode] = useState(
    () => Boolean(model) && modelOptions.length > 0 && !modelOptions.includes(model)
  );

  const brandSelectVal = customBrandMode
    ? OTHER_VALUE
    : brandOptions.includes(brand)
      ? brand
      : brand
        ? OTHER_VALUE
        : '';

  const modelSelectVal = customModelMode
    ? OTHER_VALUE
    : modelOptions.includes(model)
      ? model
      : model && modelOptions.length > 0
        ? OTHER_VALUE
        : '';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#111111] dark:text-[#E4E4E7]">
          {c.brand}
        </label>
        {brandOptions.length > 0 ? (
          <>
            <select
              value={brandSelectVal}
              onChange={(e) => {
                const v = e.target.value;
                if (v === OTHER_VALUE) {
                  setCustomBrandMode(true);
                  if (brandOptions.includes(brand)) onBrandChange('');
                } else {
                  setCustomBrandMode(false);
                  onBrandChange(v);
                }
              }}
              className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF] dark:focus:border-[#0A84FF]"
            >
              <option value="">{c.chooseBrand}</option>
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value={OTHER_VALUE}>{c.other}</option>
            </select>
            {(customBrandMode || (brand && !brandOptions.includes(brand))) && (
              <input
                type="text"
                required
                maxLength={80}
                value={brand}
                onChange={(e) => onBrandChange(e.target.value.slice(0, 80))}
                placeholder={c.customBrandPlaceholder}
                className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3.5 py-2 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
              />
            )}
          </>
        ) : (
          <input
            type="text"
            required
            maxLength={80}
            value={brand}
            onChange={(e) => onBrandChange(e.target.value.slice(0, 80))}
            placeholder={c.customBrandPlaceholder}
            className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
          />
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#111111] dark:text-[#E4E4E7]">
          {c.model}
        </label>
        {modelOptions.length > 0 ? (
          <>
            <select
              value={modelSelectVal}
              onChange={(e) => {
                const v = e.target.value;
                if (v === OTHER_VALUE) {
                  setCustomModelMode(true);
                  if (modelOptions.includes(model)) onModelChange('');
                } else {
                  setCustomModelMode(false);
                  onModelChange(v);
                }
              }}
              className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF] dark:focus:border-[#0A84FF]"
            >
              <option value="">{c.chooseModel}</option>
              {modelOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value={OTHER_VALUE}>{c.other}</option>
            </select>
            {(customModelMode || (model && !modelOptions.includes(model))) && (
              <input
                type="text"
                required
                maxLength={120}
                value={model}
                onChange={(e) => onModelChange(e.target.value.slice(0, 120))}
                placeholder={c.customModelPlaceholder}
                className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3.5 py-2 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
              />
            )}
          </>
        ) : (
          <input
            type="text"
            required
            maxLength={120}
            value={model}
            onChange={(e) => onModelChange(e.target.value.slice(0, 120))}
            placeholder={c.customModelPlaceholder}
            className="w-full rounded-xl border border-black/[0.1] dark:border-white/[0.14] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-3.5 py-2.5 text-sm text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
          />
        )}
      </div>
    </div>
  );
}

interface GuidedSpecsEditorProps {
  groups: CategoryFilterGroup[];
  values: Record<string, string[]>;
  onChange: (next: Record<string, string[]>) => void;
  extraSpecs: Array<{ key: string; value: string }>;
  onExtraSpecsChange: (next: Array<{ key: string; value: string }>) => void;
  locale: Locale;
}

export function GuidedSpecsEditor({
  groups,
  values,
  onChange,
  extraSpecs,
  onExtraSpecsChange,
  locale,
}: GuidedSpecsEditorProps) {
  const c = getCopy(locale);
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [openCustom, setOpenCustom] = useState<Record<string, boolean>>({});

  const toggleMulti = (groupKey: string, val: string) => {
    const curr = values[groupKey] || [];
    const next = curr.includes(val) ? curr.filter((x) => x !== val) : [...curr, val];
    onChange({ ...values, [groupKey]: next });
  };

  const setSingle = (groupKey: string, val: string) => {
    onChange({ ...values, [groupKey]: val ? [val] : [] });
  };

  const addCustomValue = (group: CategoryFilterGroup) => {
    const raw = (customInputs[group.key] || '').trim().slice(0, 60);
    if (!raw) return;
    if (group.multi) {
      const curr = values[group.key] || [];
      if (!curr.includes(raw)) {
        onChange({ ...values, [group.key]: [...curr, raw] });
      }
    } else {
      onChange({ ...values, [group.key]: [raw] });
    }
    setCustomInputs((prev) => ({ ...prev, [group.key]: '' }));
    if (!group.multi) {
      setOpenCustom((prev) => ({ ...prev, [group.key]: false }));
    }
  };

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.1] bg-[#FAFAFC] dark:bg-white/[0.03] p-4 space-y-4">
      <div className="space-y-0.5">
        <h3 className="text-[13.5px] font-bold text-[#111111] dark:text-white">
          {c.specsHeading}
        </h3>
        <p className="text-[11.5px] text-[#6E737D] dark:text-[#98989D]">
          {c.specsSub}
        </p>
      </div>

      <div className="space-y-3.5">
        {groups.map((group) => {
          const selected = values[group.key] || [];
          const presetValues = new Set(group.options.map((o) => o.value));
          const customSelected = selected.filter((v) => !presetValues.has(v));

          return (
            <div key={group.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[12px] font-semibold text-[#111111] dark:text-[#E4E4E7]">
                  {pickLocalized(group.label, locale)}
                </label>
                {group.allowCustom && (
                  <button
                    type="button"
                    onClick={() =>
                      setOpenCustom((prev) => ({ ...prev, [group.key]: !prev[group.key] }))
                    }
                    className="text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline cursor-pointer"
                  >
                    {c.other}
                  </button>
                )}
              </div>

              {group.multi ? (
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((opt) => {
                    const active = selected.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => toggleMulti(group.key, opt.value)}
                        className={`inline-flex items-center gap-1.5 rounded-[9px] border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                            : 'border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] text-[#374151] dark:text-[#E4E4E7] hover:border-black/25'
                        }`}
                      >
                        {group.isColor && opt.colorHex && (
                          <span
                            className={`h-3 w-3 rounded-full shrink-0 border border-black/15 ${colorSwatchStyle(opt.colorHex)}`}
                            style={
                              opt.colorHex !== 'transparent' && opt.colorHex !== '#conic'
                                ? { backgroundColor: opt.colorHex }
                                : undefined
                            }
                          />
                        )}
                        <span>{pickLocalized(opt.label, locale)}</span>
                      </button>
                    );
                  })}
                  {customSelected.map((cv) => (
                    <button
                      key={cv}
                      type="button"
                      onClick={() => toggleMulti(group.key, cv)}
                      className="inline-flex items-center gap-1 rounded-[9px] border border-[#007AFF] bg-[#007AFF] px-2.5 py-1.5 text-[12px] font-medium text-white cursor-pointer"
                    >
                      <span>{cv}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              ) : (
                <select
                  value={
                    selected[0] && presetValues.has(selected[0])
                      ? selected[0]
                      : selected[0]
                        ? OTHER_VALUE
                        : ''
                  }
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === OTHER_VALUE) {
                      setOpenCustom((prev) => ({ ...prev, [group.key]: true }));
                    } else {
                      setSingle(group.key, v);
                      setOpenCustom((prev) => ({ ...prev, [group.key]: false }));
                    }
                  }}
                  className="w-full rounded-xl border border-black/[0.09] dark:border-white/[0.12] bg-white dark:bg-[#2C2C2E] px-3 py-2 text-[13px] text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
                >
                  <option value="">—</option>
                  {group.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {pickLocalized(opt.label, locale)}
                    </option>
                  ))}
                  {group.allowCustom && (
                    <option value={OTHER_VALUE}>
                      {selected[0] && !presetValues.has(selected[0])
                        ? `${selected[0]} (${c.other})`
                        : c.other}
                    </option>
                  )}
                </select>
              )}

              {group.allowCustom && openCustom[group.key] && (
                <div className="flex items-center gap-2 pt-0.5">
                  <input
                    type="text"
                    maxLength={60}
                    value={customInputs[group.key] || ''}
                    onChange={(e) =>
                      setCustomInputs((prev) => ({
                        ...prev,
                        [group.key]: e.target.value.slice(0, 60),
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomValue(group);
                      }
                    }}
                    placeholder={c.customAttrPlaceholder}
                    className="flex-1 rounded-lg border border-black/[0.12] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-3 py-1.5 text-[12.5px] text-[#111111] dark:text-white outline-none focus:border-[#007AFF]"
                  />
                  <button
                    type="button"
                    onClick={() => addCustomValue(group)}
                    className="rounded-lg bg-[#111111] dark:bg-white px-3 py-1.5 text-[12px] font-bold text-white dark:text-[#111111] cursor-pointer"
                  >
                    {c.addCustom}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Optional extra key-value rows */}
      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]">
            {c.extraHeading}
          </span>
          {extraSpecs.length < 8 && (
            <button
              type="button"
              onClick={() => onExtraSpecsChange([...extraSpecs, { key: '', value: '' }])}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {c.addRow}
            </button>
          )}
        </div>
        {extraSpecs.map((row, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={60}
              value={row.key}
              onChange={(e) => {
                const next = [...extraSpecs];
                next[idx] = { ...row, key: e.target.value.slice(0, 60) };
                onExtraSpecsChange(next);
              }}
              placeholder={c.extraKey}
              className="w-2/5 rounded-lg border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[12px] text-[#111111] dark:text-white outline-none"
            />
            <input
              type="text"
              maxLength={120}
              value={row.value}
              onChange={(e) => {
                const next = [...extraSpecs];
                next[idx] = { ...row, value: e.target.value.slice(0, 120) };
                onExtraSpecsChange(next);
              }}
              placeholder={c.extraVal}
              className="flex-1 rounded-lg border border-black/[0.1] dark:border-white/[0.14] bg-white dark:bg-[#1C1C1E] px-2.5 py-1.5 text-[12px] text-[#111111] dark:text-white outline-none"
            />
            <button
              type="button"
              onClick={() => onExtraSpecsChange(extraSpecs.filter((_, i) => i !== idx))}
              aria-label="Remove"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#8E8E93] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] hover:text-red-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
