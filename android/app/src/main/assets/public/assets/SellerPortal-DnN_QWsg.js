import { B as Sparkles, C as LOCALE_OPTIONS, D as t, E as pickLocalized, F as X, J as Plus, L as Trash2, O as useApp, S as TelegramPlaneIcon, T as formatMoney, W as ShieldCheck, Y as Phone, a as Pagination, b as getUxCopy, c as SearchableCitySelect, d as ordT, ft as createLucideIcon, ht as Link, l as getCityLabel, mt as require_jsx_runtime, n as uxStatusLabel, nt as Copy, ot as ChevronDown, q as RefreshCw, r as uxT, s as DeliveryCitiesPicker, t as ContactChannels, tt as Download, u as ordStatusLabel, vt as require_react, w as formatDate, yt as __toESM, z as Store } from "./index-Cfvm4k6A.js";
import { t as TriangleAlert } from "./triangle-alert-DJhDNyng.js";
import { n as Building2, t as CreditCard } from "./credit-card-CLPQIamr.js";
import { t as CircleCheck } from "./circle-check-ByA96VFI.js";
import { t as ExternalLink } from "./external-link-8MnPWubP.js";
import { n as ImagePlus, t as compressImageToDataUrl } from "./media-BEbv1WmC.js";
import { t as LoaderCircle } from "./loader-circle-B9DwwpTy.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronUp = createLucideIcon("chevron-up", [["path", {
	d: "m18 15-6-6-6 6",
	key: "153udz"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pencil = createLucideIcon("pencil", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}], ["path", {
	d: "m15 5 4 4",
	key: "1mk7zo"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Save = createLucideIcon("save", [
	["path", {
		d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
		key: "1c8476"
	}],
	["path", {
		d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
		key: "1ydtos"
	}],
	["path", {
		d: "M7 3v4a1 1 0 0 0 1 1h7",
		key: "t51u73"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Upload = createLucideIcon("upload", [
	["path", {
		d: "M12 3v12",
		key: "1x0j5s"
	}],
	["path", {
		d: "m17 8-5-5-5 5",
		key: "7q97r8"
	}],
	["path", {
		d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
		key: "ih7n3h"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var UserCheck = createLucideIcon("user-check", [
	["path", {
		d: "m16 11 2 2 4-4",
		key: "9rsbq5"
	}],
	["path", {
		d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
		key: "1yyitq"
	}],
	["circle", {
		cx: "9",
		cy: "7",
		r: "4",
		key: "nufk8"
	}]
]);
// src/lib/usePersistentDraft.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function readDraft(key) {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
	} catch {}
	return null;
}
function writeDraft(key, data) {
	if (typeof window === "undefined") return false;
	try {
		window.localStorage.setItem(key, JSON.stringify(data));
		return true;
	} catch {
		return false;
	}
}
function removeDraft(key) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.removeItem(key);
	} catch {}
}
/**
* Persists a form draft object in localStorage with debounced writes.
* Safe for private mode, quota errors, and SSR.
*/
function useDraftSaver(key, data, enabled = true) {
	const [savedAt, setSavedAt] = import_react.useState(null);
	const firstRunRef = import_react.useRef(true);
	import_react.useEffect(() => {
		if (!enabled) return;
		if (firstRunRef.current) {
			firstRunRef.current = false;
			return;
		}
		const timer = window.setTimeout(() => {
			if (writeDraft(key, data)) setSavedAt(Date.now());
		}, 300);
		return () => window.clearTimeout(timer);
	}, [
		key,
		enabled,
		JSON.stringify(data)
	]);
	return {
		savedAt,
		clear: import_react.useCallback(() => {
			removeDraft(key);
			setSavedAt(null);
		}, [key])
	};
}
/**
* Clamps a string to maxLen and tells the caller if truncation happened.
*/
function clampText(raw, maxLen) {
	if (raw.length > maxLen) return {
		value: raw.slice(0, maxLen),
		truncated: true
	};
	return {
		value: raw,
		truncated: false
	};
}
// src/components/EditProductModal.tsx
var import_jsx_runtime = require_jsx_runtime();
var MAX_IMAGES = 6;
var TITLE_MAX = 160;
var DESC_MAX = 3e3;
var BRAND_MAX = 80;
var MODEL_MAX = 120;
function EditProductModal({ product, categories, locale, apiFetch, toast, onClose, onSaved }) {
	const origTx = product.translations[product.originalLocale] || product.translations[locale] || product.translations.ru || product.translations.en;
	const [title, setTitle] = import_react.useState(origTx?.title || "");
	const [description, setDescription] = import_react.useState(origTx?.description || "");
	const [brand, setBrand] = import_react.useState(product.brand || "");
	const [model, setModel] = import_react.useState(product.model || "");
	const [price, setPrice] = import_react.useState(String(product.price || ""));
	const [categoryId, setCategoryId] = import_react.useState(product.categoryId || "");
	const [subcategoryId, setSubcategoryId] = import_react.useState(product.subcategoryId || "");
	const [availability, setAvailability] = import_react.useState(product.availability || "IN_STOCK");
	const [condition, setCondition] = import_react.useState(product.condition || "NEW");
	const [isActive, setIsActive] = import_react.useState(Boolean(product.isActive));
	const [images, setImages] = import_react.useState(() => [...product.images || []]);
	const [failedSrcs, setFailedSrcs] = import_react.useState({});
	const [descWarning, setDescWarning] = import_react.useState(false);
	const [titleWarning, setTitleWarning] = import_react.useState(false);
	const [saving, setSaving] = import_react.useState(false);
	const [pickingImage, setPickingImage] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const topCategories = import_react.useMemo(() => categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder), [categories]);
	const subCategories = import_react.useMemo(() => categories.filter((c) => c.parentId === categoryId).sort((a, b) => a.sortOrder - b.sortOrder), [categories, categoryId]);
	import_react.useEffect(() => {
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKeyDown = (e) => {
			if (e.key === "Escape" && !saving) onClose();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [onClose, saving]);
	const handleCategoryChange = (nextCatId) => {
		setCategoryId(nextCatId);
		if (!categories.some((c) => c.id === subcategoryId && c.parentId === nextCatId)) setSubcategoryId("");
	};
	const handleAddImages = async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0) return;
		const slotsLeft = MAX_IMAGES - images.length;
		if (slotsLeft <= 0) {
			toast(`Можно добавить максимум ${MAX_IMAGES} фото.`, "info");
			return;
		}
		setPickingImage(true);
		setError(null);
		try {
			const added = [];
			for (const file of files.slice(0, slotsLeft)) {
				const compressed = await compressImageToDataUrl(file, 1e3, .78);
				added.push(compressed);
			}
			setImages((prev) => [...prev, ...added].slice(0, MAX_IMAGES));
		} catch (err) {
			toast(err instanceof Error ? err.message : "Не удалось обработать изображение.", "error");
		} finally {
			setPickingImage(false);
		}
	};
	const handleRemoveImage = (index) => {
		setImages((prev) => prev.filter((_, idx) => idx !== index));
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		const cleanTitle = title.trim();
		const cleanDesc = description.trim();
		const cleanBrand = brand.trim();
		const cleanModel = model.trim();
		const numPrice = Number(price);
		if (cleanTitle.length < 3) {
			setError("Название товара должно содержать минимум 3 символа.");
			return;
		}
		if (cleanDesc.length < 10) {
			setError("Описание должно содержать минимум 10 символов.");
			return;
		}
		if (!cleanBrand || !cleanModel) {
			setError("Укажите бренд и модель товара.");
			return;
		}
		if (!Number.isFinite(numPrice) || numPrice <= 0) {
			setError("Укажите корректную положительную цену.");
			return;
		}
		if (images.length === 0) {
			setError("Добавьте хотя бы одно фото товара.");
			return;
		}
		setSaving(true);
		try {
			const res = await apiFetch(`/api/seller/products/${product.id}`, {
				method: "PATCH",
				body: JSON.stringify({
					title: cleanTitle,
					description: cleanDesc,
					brand: cleanBrand,
					model: cleanModel,
					price: numPrice,
					categoryId: categoryId || void 0,
					subcategoryId: subcategoryId || null,
					availability,
					condition,
					isActive,
					images
				})
			});
			if (res.product.moderationStatus === "REJECTED") toast(`Товар сохранён, но отклонён модерацией: ${res.product.aiModerationNote || "проверьте описание и цену"}`, "error");
			else toast("Товар успешно обновлён.", "success");
			onSaved(res.product);
			onClose();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Не удалось сохранить изменения.");
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4",
		onClick: () => {
			if (!saving) onClose();
		},
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Редактировать товар",
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-black/[0.08] bg-white shadow-2xl overflow-hidden",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-3 border-b border-black/[0.08] px-5 py-4 shrink-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-extrabold text-[#111111] truncate",
						children: "Редактировать товар"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs font-mono text-[#6E737D] mt-0.5",
						children: [
							"Артикул: ",
							product.sku,
							" · ",
							product.currency
						]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					disabled: saving,
					onClick: onClose,
					"aria-label": "Закрыть",
					className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#6E737D] hover:text-[#111111] disabled:opacity-50 cursor-pointer",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handleSubmit,
				className: "flex-1 overflow-y-auto px-5 py-4 space-y-4",
				children: [
					error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700",
						children: error
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "text-xs font-bold text-[#111111]",
								children: [
									"Фотографии (",
									images.length,
									"/",
									MAX_IMAGES,
									")"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[11px] text-[#6E737D]",
								children: "Новые фото загрузятся только после «Сохранить»"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-3 sm:grid-cols-6 gap-2.5",
							children: [images.map((src, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "relative aspect-square overflow-hidden rounded-xl border border-black/[0.08] bg-[#F5F5F7]",
								children: [failedSrcs[src] ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex h-full w-full items-center justify-center text-[10px] font-semibold text-[#8C919B] px-1 text-center",
									children: "Ошибка фото"
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src,
									alt: "",
									referrerPolicy: "no-referrer",
									onError: () => setFailedSrcs((prev) => prev[src] ? prev : {
										...prev,
										[src]: true
									}),
									className: "h-full w-full object-contain p-1"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => handleRemoveImage(idx),
									"aria-label": "Удалить фото",
									className: "absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600 cursor-pointer",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-3.5 w-3.5" })
								})]
							}, `${idx}-${src.slice(0, 24)}`)), images.length < MAX_IMAGES && /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-black/[0.2] bg-[#F5F5F7] text-[#6E737D] hover:border-[#111111] hover:text-[#111111] transition",
								children: [pickingImage ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(ImagePlus, { className: "h-5 w-5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[10px] font-semibold",
									children: "Добавить"
								})] }), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "file",
									accept: "image/jpeg,image/png,image/webp",
									multiple: true,
									disabled: pickingImage || saving,
									onChange: handleAddImages,
									className: "hidden"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "text-xs font-bold text-[#111111]",
									children: "Название товара *"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: `text-[11px] font-mono tabular-nums ${title.length >= TITLE_MAX ? "text-red-600 font-bold" : "text-[#8C919B]"}`,
									children: [
										title.length,
										"/",
										TITLE_MAX
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								required: true,
								value: title,
								onChange: (e) => {
									const { value, truncated } = clampText(e.target.value, TITLE_MAX);
									setTitle(value);
									setTitleWarning(truncated);
								},
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
								placeholder: "Например: iPhone 15 Pro 256GB"
							}),
							titleWarning && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] text-amber-600 font-medium",
								children: [
									"Максимум ",
									TITLE_MAX,
									" символов — лишний текст обрезан автоматически."
								]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-xs font-bold text-[#111111]",
								children: "Бренд *"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								required: true,
								value: brand,
								onChange: (e) => setBrand(clampText(e.target.value, BRAND_MAX).value),
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
								placeholder: "Apple"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-xs font-bold text-[#111111]",
								children: "Модель *"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "text",
								required: true,
								value: model,
								onChange: (e) => setModel(clampText(e.target.value, MODEL_MAX).value),
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
								placeholder: "A3102"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "text-xs font-bold text-[#111111]",
									children: [
										"Цена (",
										product.currency,
										") *"
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "number",
									required: true,
									min: "0.01",
									step: "any",
									value: price,
									onChange: (e) => setPrice(e.target.value),
									className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#111111] outline-none focus:border-[#111111]"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "text-xs font-bold text-[#111111]",
									children: "Наличие"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
									value: availability,
									onChange: (e) => setAvailability(e.target.value),
									className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "IN_STOCK",
											children: "В наличии"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "LIMITED",
											children: "Мало в наличии"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "PREORDER",
											children: "Под заказ"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "OUT_OF_STOCK",
											children: "Нет в наличии"
										})
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "text-xs font-bold text-[#111111]",
									children: "Состояние"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
									value: condition,
									onChange: (e) => setCondition(e.target.value),
									className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "NEW",
											children: "Новый"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "OPEN_BOX",
											children: "Открытая коробка"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "REFURBISHED",
											children: "Восстановленный"
										})
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-xs font-bold text-[#111111]",
								children: "Категория"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: categoryId,
								onChange: (e) => handleCategoryChange(e.target.value),
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]",
								children: topCategories.map((cat) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: cat.id,
									children: pickLocalized(cat.name, locale)
								}, cat.id))
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-xs font-bold text-[#111111]",
								children: "Подкатегория"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: subcategoryId,
								onChange: (e) => setSubcategoryId(e.target.value),
								disabled: subCategories.length === 0,
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] disabled:opacity-50",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "",
									children: "Без подкатегории"
								}), subCategories.map((sub) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: sub.id,
									children: pickLocalized(sub.name, locale)
								}, sub.id))]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "text-xs font-bold text-[#111111]",
									children: "Описание *"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: `text-[11px] font-mono tabular-nums ${description.length >= DESC_MAX ? "text-red-600 font-bold" : "text-[#8C919B]"}`,
									children: [
										description.length,
										"/",
										DESC_MAX
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
								required: true,
								rows: 5,
								value: description,
								onChange: (e) => {
									const { value, truncated } = clampText(e.target.value, DESC_MAX);
									setDescription(value);
									setDescWarning(truncated);
								},
								className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111] resize-y",
								placeholder: "Подробно опишите характеристики, комплектацию и условия доставки…"
							}),
							descWarning && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] text-amber-600 font-medium",
								children: [
									"Максимум ",
									DESC_MAX,
									" символов — лишний текст обрезан автоматически."
								]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-4 py-3 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-bold text-[#111111]",
								children: "Показывать в каталоге"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-[#6E737D]",
								children: product.moderationStatus === "APPROVED" ? "Выключите, чтобы временно скрыть товар без удаления." : "Товар станет виден покупателям после одобрения проверки."
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: isActive,
							onChange: (e) => setIsActive(e.target.checked),
							disabled: product.moderationStatus !== "APPROVED",
							className: "h-5 w-5 rounded accent-[#111111] disabled:opacity-50"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "sticky -bottom-4 -mx-5 flex items-center justify-end gap-2 border-t border-black/[0.08] bg-white px-5 py-3.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							disabled: saving,
							onClick: onClose,
							className: "rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-4 py-2.5 text-xs font-bold text-[#111111] hover:bg-[#E8E9EC] disabled:opacity-50 cursor-pointer",
							children: "Отмена"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: saving || pickingImage,
							className: "inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer",
							children: saving ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), "Сохраняю…"] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Save, { className: "h-3.5 w-3.5" }), "Сохранить изменения"] })
						})]
					})
				]
			})]
		})
	});
}
// node_modules/fflate/esm/browser.js
var ch2 = {};
var wk = (function(c, id, msg, cb) {
	var w = new Worker(ch2[id] || (ch2[id] = URL.createObjectURL(new Blob([c + ";addEventListener(\"error\",function(e){e=e.error;postMessage({$e$:[e.message,e.code,e.stack]})})"], { type: "text/javascript" }))));
	w.onmessage = function(e) {
		var d = e.data, ed = d.$e$;
		if (ed) {
			var err = new Error(ed[0]);
			err["code"] = ed[1];
			err.stack = ed[2];
			cb(err, null);
		} else cb(null, d);
	};
	w.postMessage(msg);
	return w;
});
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0,
	0,
	0,
	0
]);
var fdeb = new u8([
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13,
	0,
	0
]);
var clim = new u8([
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
]);
var freb = function(eb, start) {
	var b = new u16(31);
	for (var i = 0; i < 31; ++i) b[i] = start += 1 << eb[i - 1];
	var r = new i32(b[30]);
	for (var i = 1; i < 30; ++i) for (var j = b[i]; j < b[i + 1]; ++j) r[j] = j - b[i] << 5 | i;
	return {
		b,
		r
	};
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
_b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (var i = 0; i < 32768; ++i) {
	var x = (i & 43690) >> 1 | (i & 21845) << 1;
	x = (x & 52428) >> 2 | (x & 13107) << 2;
	x = (x & 61680) >> 4 | (x & 3855) << 4;
	rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var hMap = (function(cd, mb, r) {
	var s = cd.length;
	var i = 0;
	var l = new u16(mb);
	for (; i < s; ++i) if (cd[i]) ++l[cd[i] - 1];
	var le = new u16(mb);
	for (i = 1; i < mb; ++i) le[i] = le[i - 1] + l[i - 1] << 1;
	var co;
	if (r) {
		co = new u16(1 << mb);
		var rvb = 15 - mb;
		for (i = 0; i < s; ++i) if (cd[i]) {
			var sv = i << 4 | cd[i];
			var r_1 = mb - cd[i];
			var v = le[cd[i] - 1]++ << r_1;
			for (var m = v | (1 << r_1) - 1; v <= m; ++v) co[rev[v] >> rvb] = sv;
		}
	} else {
		co = new u16(s);
		for (i = 0; i < s; ++i) if (cd[i]) co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
	}
	return co;
});
var flt = new u8(288);
for (var i = 0; i < 144; ++i) flt[i] = 8;
for (var i = 144; i < 256; ++i) flt[i] = 9;
for (var i = 256; i < 280; ++i) flt[i] = 7;
for (var i = 280; i < 288; ++i) flt[i] = 8;
var fdt = new u8(32);
for (var i = 0; i < 32; ++i) fdt[i] = 5;
var flm = /*#__PURE__*/ hMap(flt, 9, 0);
var fdm = /*#__PURE__*/ hMap(fdt, 5, 0);
var shft = function(p) {
	return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
	if (s == null || s < 0) s = 0;
	if (e == null || e > v.length) e = v.length;
	return new u8(v.subarray(s, e));
};
var ec = [
	"unexpected EOF",
	"invalid block type",
	"invalid length/literal",
	"invalid distance",
	"stream finished",
	"no stream handler",
	,
	"no callback",
	"invalid UTF-8 data",
	"invalid extra field",
	"date not in range 1980-2099",
	"filename too long",
	"stream finishing",
	"invalid zip data",
	"comment too long"
];
var err = function(ind, msg, nt) {
	var e = new Error(msg || ec[ind]);
	e.code = ind;
	if (Error.captureStackTrace) Error.captureStackTrace(e, err);
	if (!nt) throw e;
	return e;
};
var wbits = function(d, p, v) {
	v <<= p & 7;
	var o = p / 8 | 0;
	d[o] |= v;
	d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
	v <<= p & 7;
	var o = p / 8 | 0;
	d[o] |= v;
	d[o + 1] |= v >> 8;
	d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
	var t = [];
	for (var i = 0; i < d.length; ++i) if (d[i]) t.push({
		s: i,
		f: d[i]
	});
	var s = t.length;
	var t2 = t.slice();
	if (s <= 1) {
		var c = s && t[0].s;
		var v = new u8(c + 1);
		v[c] = 1;
		return {
			t: v,
			l: 1
		};
	}
	t.sort(function(a, b) {
		return a.f - b.f;
	});
	t.push({
		s: -1,
		f: 25001
	});
	var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
	t[0] = {
		s: -1,
		f: l.f + r.f,
		l,
		r
	};
	while (i1 != s - 1) {
		l = t[t[i0].f < t[i2].f ? i0++ : i2++];
		r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
		t[i1++] = {
			s: -1,
			f: l.f + r.f,
			l,
			r
		};
	}
	var maxSym = t2[0].s;
	for (var i = 1; i < s; ++i) if (t2[i].s > maxSym) maxSym = t2[i].s;
	var tr = new u16(maxSym + 1);
	var mbt = ln(t[i1 - 1], tr, 0);
	if (mbt > mb) {
		var i = 0, dt = 0;
		var lft = mbt - mb, cst = 1 << lft;
		t2.sort(function(a, b) {
			return tr[b.s] - tr[a.s] || a.f - b.f;
		});
		for (; i < s; ++i) {
			var i2_1 = t2[i].s;
			if (tr[i2_1] > mb) {
				dt += cst - (1 << mbt - tr[i2_1]);
				tr[i2_1] = mb;
			} else break;
		}
		dt >>= lft;
		while (dt > 0) {
			var i2_2 = t2[i].s;
			if (tr[i2_2] < mb) dt -= 1 << mb - tr[i2_2]++ - 1;
			else ++i;
		}
		for (; i >= 0 && dt; --i) {
			var i2_3 = t2[i].s;
			if (tr[i2_3] == mb) {
				--tr[i2_3];
				++dt;
			}
		}
		mbt = mb;
	}
	return {
		t: new u8(tr),
		l: mbt
	};
};
var ln = function(n, l, d) {
	return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
	var s = c.length;
	while (s && !c[--s]);
	var cl = new u16(++s);
	var cli = 0, cln = c[0], cls = 1;
	var w = function(v) {
		cl[cli++] = v;
	};
	for (var i = 1; i <= s; ++i) if (c[i] == cln && i != s) ++cls;
	else {
		if (!cln && cls > 2) {
			for (; cls > 138; cls -= 138) w(32754);
			if (cls > 2) {
				w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
				cls = 0;
			}
		} else if (cls > 3) {
			w(cln), --cls;
			for (; cls > 6; cls -= 6) w(8304);
			if (cls > 2) w(cls - 3 << 5 | 8208), cls = 0;
		}
		while (cls--) w(cln);
		cls = 1;
		cln = c[i];
	}
	return {
		c: cl.subarray(0, cli),
		n: s
	};
};
var clen = function(cf, cl) {
	var l = 0;
	for (var i = 0; i < cl.length; ++i) l += cf[i] * cl[i];
	return l;
};
var wfblk = function(out, pos, dat) {
	var s = dat.length;
	var o = shft(pos + 2);
	out[o] = s;
	out[o + 1] = s >> 8;
	out[o + 2] = out[o] ^ 255;
	out[o + 3] = out[o + 1] ^ 255;
	for (var i = 0; i < s; ++i) out[o + i + 4] = dat[i];
	return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
	wbits(out, p++, final);
	++lf[256];
	var _a = hTree(lf, 15), dlt = _a.t, mlb = _a.l;
	var _b = hTree(df, 15), ddt = _b.t, mdb = _b.l;
	var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
	var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
	var lcfreq = new u16(19);
	for (var i = 0; i < lclt.length; ++i) ++lcfreq[lclt[i] & 31];
	for (var i = 0; i < lcdt.length; ++i) ++lcfreq[lcdt[i] & 31];
	var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
	var nlcc = 19;
	for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc);
	var flen = bl + 5 << 3;
	var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
	var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
	if (bs >= 0 && flen <= ftlen && flen <= dtlen) return wfblk(out, p, dat.subarray(bs, bs + bl));
	var lm, ll, dm, dl;
	wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
	if (dtlen < ftlen) {
		lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
		var llm = hMap(lct, mlcb, 0);
		wbits(out, p, nlc - 257);
		wbits(out, p + 5, ndc - 1);
		wbits(out, p + 10, nlcc - 4);
		p += 14;
		for (var i = 0; i < nlcc; ++i) wbits(out, p + 3 * i, lct[clim[i]]);
		p += 3 * nlcc;
		var lcts = [lclt, lcdt];
		for (var it = 0; it < 2; ++it) {
			var clct = lcts[it];
			for (var i = 0; i < clct.length; ++i) {
				var len = clct[i] & 31;
				wbits(out, p, llm[len]), p += lct[len];
				if (len > 15) wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12;
			}
		}
	} else lm = flm, ll = flt, dm = fdm, dl = fdt;
	for (var i = 0; i < li; ++i) {
		var sym = syms[i];
		if (sym > 255) {
			var len = sym >> 18 & 31;
			wbits16(out, p, lm[len + 257]), p += ll[len + 257];
			if (len > 7) wbits(out, p, sym >> 23 & 31), p += fleb[len];
			var dst = sym & 31;
			wbits16(out, p, dm[dst]), p += dl[dst];
			if (dst > 3) wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
		} else wbits16(out, p, lm[sym]), p += ll[sym];
	}
	wbits16(out, p, lm[256]);
	return p + ll[256];
};
var deo = /*#__PURE__*/ new i32([
	65540,
	131080,
	131088,
	131104,
	262176,
	1048704,
	1048832,
	2114560,
	2117632
]);
var et = /*#__PURE__*/ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
	var s = st.z == null ? dat.length : st.z;
	var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
	var w = o.subarray(pre, o.length - post);
	var lst = st.l;
	var pos = (st.r || 0) & 7, wi = st.w || 0;
	if (lvl) {
		if (pos) w[0] = st.r >> 3;
		var opt = deo[lvl - 1];
		var n = opt >> 13, c = opt & 8191;
		var msk_1 = (1 << plvl) - 1;
		var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
		var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
		var hsh = function(i) {
			return (dat[i] ^ dat[i + 1] << bs1_1 ^ dat[i + 2] << bs2_1) & msk_1;
		};
		var syms = new i32(25e3);
		var lf = new u16(288), df = new u16(32);
		var lc_1 = 0, eb = 0, i = st.i || 0, li = 0, bs = wi;
		for (; i + 2 < s; ++i) {
			var hv = hsh(i);
			var imod = i & 32767, pimod = head[hv];
			prev[imod] = pimod;
			head[hv] = imod;
			if (wi <= i) {
				var rem = s - i;
				if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
					pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
					li = lc_1 = eb = 0, bs = i;
					for (var j = 0; j < 286; ++j) lf[j] = 0;
					for (var j = 0; j < 30; ++j) df[j] = 0;
				}
				var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
				if (rem > 2 && hv == hsh(i - dif)) {
					var maxn = Math.min(n, rem) - 1;
					var maxd = Math.min(32767, i);
					var ml = Math.min(258, rem);
					while (dif <= maxd && --ch_1 && imod != pimod) {
						if (dat[i + l] == dat[i + l - dif]) {
							var nl = 0;
							for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl);
							if (nl > l) {
								l = nl, d = dif;
								if (nl > maxn) break;
								var mmd = Math.min(dif, nl - 2);
								var md = 0;
								for (var j = 0; j < mmd; ++j) {
									var ti = i - dif + j & 32767;
									var cd = ti - prev[ti] & 32767;
									if (cd > md) md = cd, pimod = ti;
								}
							}
						}
						imod = pimod, pimod = prev[imod];
						dif += imod - pimod & 32767;
					}
				}
				if (d) {
					syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
					var lin = revfl[l] & 31, din = revfd[d] & 31;
					eb += fleb[lin] + fdeb[din];
					++lf[257 + lin];
					++df[din];
					wi = i + l;
					++lc_1;
				} else {
					syms[li++] = dat[i];
					++lf[dat[i]];
				}
			}
		}
		for (i = Math.max(i, wi); i < s; ++i) {
			syms[li++] = dat[i];
			++lf[dat[i]];
		}
		pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
		if (!lst) {
			st.r = pos & 7 | w[pos / 8 | 0] << 3;
			pos -= 7;
			st.h = head, st.p = prev, st.i = i;
		}
	} else {
		var z = Math.max(s, wi + lst);
		for (var i = wi; i < z; i += 65535) {
			var e = i + 65535;
			if (e >= s) {
				w[pos / 8 | 0] = lst;
				e = s;
			}
			pos = wfblk(w, pos + 1, dat.subarray(i, e));
		}
		st.i = s;
	}
	return slc(o, 0, pre + shft(pos) + post);
};
var crct = /*#__PURE__*/ (function() {
	var t = /* @__PURE__ */ new Int32Array(256);
	for (var i = 0; i < 256; ++i) {
		var c = i, k = 9;
		while (--k) c = (c & 1 && -306674912) ^ c >>> 1;
		t[i] = c;
	}
	return t;
})();
var crc = function() {
	var c = -1;
	return {
		p: function(d) {
			var cr = c;
			for (var i = 0; i < d.length; ++i) cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
			c = cr;
		},
		d: function() {
			return ~c;
		}
	};
};
var dopt = function(dat, opt, pre, post, st) {
	if (!st) {
		st = { l: 1 };
		if (opt.dictionary) {
			var dict = opt.dictionary.subarray(-32768);
			var newDat = new u8(dict.length + dat.length);
			newDat.set(dict);
			newDat.set(dat, dict.length);
			dat = newDat;
			st.w = dict.length;
		}
	}
	return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
	var o = {};
	for (var k in a) o[k] = a[k];
	for (var k in b) o[k] = b[k];
	return o;
};
var wcln = function(fn, fnStr, td) {
	var dt = fn();
	var st = fn.toString();
	var ks = st.slice(st.indexOf("[") + 1, st.lastIndexOf("]")).replace(/\s+/g, "").split(",");
	for (var i = 0; i < dt.length; ++i) {
		var v = dt[i], k = ks[i];
		if (typeof v == "function") {
			fnStr += ";" + k + "=";
			var st_1 = v.toString();
			if (v.prototype) {
				if (st_1.indexOf("[native code]") != -1) {
					var spInd = st_1.indexOf(" ", 8) + 1;
					fnStr += st_1.slice(spInd, st_1.indexOf("(", spInd));
				} else {
					fnStr += st_1;
					for (var t in v.prototype) fnStr += ";" + k + ".prototype." + t + "=" + v.prototype[t].toString();
				}
			} else fnStr += st_1;
		} else td[k] = v;
	}
	return fnStr;
};
var ch = [];
var wrkr = function(fns, init, exec, id, cb) {
	if (!ch[id]) {
		var fnStr = "", td_1 = {};
		for (var i = 0; i < fns.length; ++i) fnStr = wcln(fns[i], fnStr, td_1);
		ch[id] = {
			c: fnStr,
			e: td_1
		};
	}
	var td = mrg({}, ch[id].e);
	return wk(ch[id].c + ";$x$=" + exec.toString() + ";onmessage=function(e){for(var k in e.data)self[k]=e.data[k];" + init + "}", id, td, cb);
};
var bDflt = function() {
	return [
		u8,
		u16,
		i32,
		fleb,
		fdeb,
		clim,
		revfl,
		revfd,
		flm,
		flt,
		fdm,
		fdt,
		rev,
		deo,
		et,
		hMap,
		wbits,
		wbits16,
		hTree,
		ln,
		lc,
		clen,
		wfblk,
		wblk,
		shft,
		slc,
		dflt,
		dopt,
		deflateSync,
		pbf
	];
};
var pbf = function(msg) {
	return postMessage(msg, [msg.buffer]);
};
var cbify = function(dat, opts, fns, exec, id, cb) {
	var w = wrkr(fns, "onmessage=$x$", exec, id, function(err, dat) {
		w.terminate();
		cb(err, dat);
	});
	w.postMessage([dat, opts], opts.consume ? [dat.buffer] : []);
	return function() {
		w.terminate();
	};
};
var wbytes = function(d, b, v) {
	for (; v; ++b) d[b] = v, v >>>= 8;
};
var wbytes8 = function(d, b, v) {
	for (; v; ++b) v -= d[b] = v % 256, v /= 256;
};
function deflate(data, opts, cb) {
	if (!cb) cb = opts, opts = {};
	if (typeof cb != "function") err(7);
	return cbify(data, opts, [bDflt], function(ev) {
		return pbf(deflateSync(ev.data[0], ev.data[1]));
	}, 0, cb);
}
/**
* Compresses data with DEFLATE without any wrapper
* @param data The data to compress
* @param opts The compression options
* @returns The deflated version of the data
*/
function deflateSync(data, opts) {
	return dopt(data, opts || {}, 0, 0);
}
var fltn = function(d, p, t, o) {
	for (var k in d) {
		var val = d[k], n = p + k, op = o;
		if (Array.isArray(val)) op = mrg(o, val[1]), val = val[0];
		if (ArrayBuffer.isView(val)) t[n] = [val, op];
		else {
			t[n += "/"] = [new u8(0), op];
			fltn(val, n, t, o);
		}
	}
};
var te = typeof TextEncoder != "undefined" && /*#__PURE__*/ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /*#__PURE__*/ new TextDecoder();
try {
	td.decode(et, { stream: true });
} catch (e) {}
/**
* Converts a string into a Uint8Array for use with compression/decompression methods
* @param str The string to encode
* @param latin1 Whether or not to interpret the data as Latin-1. This should
*               not need to be true unless decoding a binary string.
* @returns The string encoded in UTF-8/Latin-1 binary
*/
function strToU8(str, latin1) {
	if (latin1) {
		var ar_1 = new u8(str.length);
		for (var i = 0; i < str.length; ++i) ar_1[i] = str.charCodeAt(i);
		return ar_1;
	}
	if (te) return te.encode(str);
	var l = str.length;
	var ar = new u8(str.length + (str.length >> 1));
	var ai = 0;
	var w = function(v) {
		ar[ai++] = v;
	};
	for (var i = 0; i < l; ++i) {
		if (ai + 5 > ar.length) {
			var n = new u8(ai + 8 + (l - i << 1));
			n.set(ar);
			ar = n;
		}
		var c = str.charCodeAt(i);
		if (c < 128 || latin1) w(c);
		else if (c < 2048) w(192 | c >> 6), w(128 | c & 63);
		else if (c > 55295 && c < 57344) c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
		else w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
	}
	return slc(ar, 0, ai);
}
var exfl = function(ex) {
	var le = 0;
	if (ex) for (var k in ex) {
		var l = ex[k].length;
		le += l + 4;
	}
	if (le > 65535) err(9);
	return le;
};
var z64es = function(su, sc, lh) {
	return Math.max(su, sc, lh) > 0xffffffff ? lh < 0 ? 20 : 28 : 0;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
	var fl = fn.length, col = co && co.length;
	var ex = f.extra, su = f.size;
	if (ex && ex[1]) err(9);
	wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
	if (ce >= 0) d[b++] = 20, d[b++] = f.os;
	d[b] = 20, b += 2;
	d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
	d[b++] = f.compression, d[b++] = f.compression >> 8;
	var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
	if (y < 0 || y > 119) err(10);
	wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
	if (c >= 0) {
		var z64s = z64es(su, c, ce);
		if (z64s) {
			var z64e = new u8(z64s - 4);
			ex = mrg(ex || {}, { 1: z64e });
			wbytes8(z64e, 0, su);
			wbytes8(z64e, 8, c);
			if (ce >= 0) {
				wbytes8(z64e, 16, ce);
				ce = 0xffffffff;
			}
			su = c = 0xffffffff;
		}
		wbytes(d, b, f.crc);
		wbytes(d, b + 4, c);
		wbytes(d, b + 8, su);
	}
	wbytes(d, b + 12, fl);
	wbytes(d, b + 14, exfl(ex)), b += 16;
	if (ce >= 0) {
		wbytes(d, b, col);
		wbytes(d, b + 6, f.attrs);
		wbytes(d, b + 10, ce), b += 14;
	}
	d.set(fn, b);
	b += fl;
	for (var k in ex) {
		var exf = ex[k], l = exf.length;
		wbytes(d, b, +k);
		wbytes(d, b + 2, l);
		d.set(exf, b + 4), b += 4 + l;
	}
	if (col) d.set(co, b), b += col;
	return b;
};
var zfl = function(c, e) {
	return c > 65535 || e > 0xffffffff ? 98 : 22;
};
var wzf = function(o, b, p, c, d, e) {
	if (c > 65535 || e > 0xffffffff) {
		wbytes(o, b, 0x6064b50);
		o[b + 4] = 44;
		o[b + 12] = o[b + 14] = 45;
		wbytes8(o, b + 24, c);
		wbytes8(o, b + 32, c);
		wbytes8(o, b + 40, d);
		wbytes8(o, b + 48, e);
		wbytes(o, b + 56, 0x7064b50);
		wbytes8(o, b + 64, b + p);
		o[b + 72] = 1;
		c = 65535, d = e = 0xffffffff, b += 76;
	}
	wbytes(o, b, 0x6054b50);
	wbytes(o, b + 8, c);
	wbytes(o, b + 10, c);
	wbytes(o, b + 12, d);
	wbytes(o, b + 16, e);
};
function zip(data, opts, cb) {
	if (!cb) cb = opts, opts = {};
	if (typeof cb != "function") err(7);
	var r = Object.create(null);
	fltn(data, "", r, opts);
	var k = Object.keys(r);
	var lft = k.length, o = 0, tot = 0;
	var slft = lft, files = new Array(lft);
	var term = [];
	var tAll = function() {
		for (var i = 0; i < term.length; ++i) term[i]();
	};
	var cbd = function(a, b) {
		mt(function() {
			cb(a, b);
		});
	};
	mt(function() {
		cbd = cb;
	});
	var cbf = function() {
		var out = new u8(tot + zfl(slft, o)), oe = o, cdl = tot - o;
		for (var i = 0; i < slft; ++i) {
			var f = files[i];
			try {
				out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
				o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
			} catch (e) {
				return cbd(e, null);
			}
		}
		wzf(out, o, 0, files.length, cdl, oe);
		cbd(null, out);
	};
	if (!lft) cbf();
	var _loop_1 = function(i) {
		var fn = k[i];
		var _a = r[fn], file = _a[0], p = _a[1];
		var c = crc(), size = file.length;
		c.p(file);
		var f = strToU8(fn), s = f.length;
		var com = p.comment, m = com && strToU8(com), ms = m ? m.length : 0;
		var exl;
		var compression = p.level == 0 ? 0 : 8;
		var cbl = function(e, d) {
			if (e) {
				i = slft;
				tAll();
				cbd(e, null);
			} else {
				var l = d.length;
				files[i] = mrg(p, {
					size,
					crc: c.d(),
					c: d,
					f,
					m,
					u: s != fn.length || m && com.length != ms,
					o,
					compression
				});
				var linc = 30 + s + exl + z64es(size, l, -1) + l;
				tot += linc + 46 + s + exl + z64es(size, l, o) + ms;
				o += linc;
				if (!--lft) cbf();
			}
		};
		try {
			exl = exfl(p.extra);
			if (s > 65535) err(11);
			if (ms > 65535) err(15);
			if (!compression) cbl(null, file);
			else if (size < 16e4) mt(function() {
				try {
					cbl(null, deflateSync(file, p));
				} catch (e) {
					cbl(e, null);
				}
			});
			else term.push(deflate(file, p, cbl));
		} catch (e) {
			cbl(e, null);
		}
		out_i_1 = i;
	};
	var out_i_1;
	for (var i = 0; i < slft; ++i) {
		_loop_1(i);
		i = out_i_1;
	}
	return tAll;
}
/**
* Synchronously creates a ZIP file. Prefer using `zip` for better performance
* with more than one file.
* @param data The directory structure for the ZIP archive
* @param opts The main options, merged with per-file options
* @returns The generated ZIP archive
*/
function zipSync(data, opts) {
	if (!opts) opts = {};
	var r = Object.create(null);
	var files = [];
	fltn(data, "", r, opts);
	var o = 0;
	var tot = 0;
	for (var fn in r) {
		var _a = r[fn], file = _a[0], p = _a[1];
		var compression = p.level == 0 ? 0 : 8;
		var f = strToU8(fn), s = f.length;
		var com = p.comment, m = com && strToU8(com), ms = m ? m.length : 0;
		var exl = exfl(p.extra);
		if (s > 65535) err(11);
		if (ms > 65535) err(15);
		var d = compression ? deflateSync(file, p) : file, l = d.length;
		var c = crc();
		c.p(file);
		files.push(mrg(p, {
			size: file.length,
			crc: c.d(),
			c: d,
			f,
			m,
			u: s != fn.length || m && com.length != ms,
			o,
			compression
		}));
		var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
		tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
		o += linc;
	}
	var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
	for (var i = 0; i < files.length; ++i) {
		var f = files[i];
		out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
		o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
	}
	wzf(out, o, 0, files.length, cdl, oe);
	return out;
}
var mt = typeof queueMicrotask == "function" ? queueMicrotask : typeof setTimeout == "function" ? setTimeout : function(fn) {
	fn();
};
// node_modules/write-excel-file/modules/zip/zipToArrayBuffer.js
/**
* Creates a `*.zip` file from a map of files.
* @param  {Record<string,Uint8Array>} files
* @return {Promise<ArrayBuffer>} Promise of `*.zip` file data.
*/
function zipToArrayBuffer(files) {
	return zipAsync(files).then(function(uint8Array) {
		return uint8Array.buffer;
	});
}
function zipAsync(files) {
	return new Promise(function(resolve, reject) {
		zip(files, function(error, uint8Array) {
			if (error) reject(error);
			else resolve(uint8Array);
		});
	});
}
// node_modules/write-excel-file/modules/zip/zipToArrayBufferSync.js
/**
* Creates a `*.zip` file from a map of files.
* @param  {Record<string,Uint8Array>} files
* @return {ArrayBuffer} `*.zip` file data.
*/
function zipToArrayBufferSync(files) {
	return zipSync(files).buffer;
}
// node_modules/write-excel-file/modules/export/convertFilesContentToUint8Arrays.js
/**
* Converts `files` values to `Uint8Array`s.
* @param {Record<string,any>} files
* @param {function} convertFileContentToUint8Array
* @returns {Promise<Record<string,Uint8Array>>}
*/
function convertFilesContentToUint8Arrays(files, convertFileContentToUint8Array) {
	var convertedFiles = {};
	return Promise.all(Object.keys(files).map(function(key) {
		if (files[key] instanceof Uint8Array) convertedFiles[key] = files[key];
		else if (typeof files[key] === "string") convertedFiles[key] = convertStringToUint8Array(files[key]);
		else return convertFileContentToUint8Array(files[key]).then(function(uint8Array) {
			convertedFiles[key] = uint8Array;
		});
	})).then(function() {
		return convertedFiles;
	});
}
function convertStringToUint8Array(string) {
	return strToU8(string);
}
// node_modules/write-excel-file/modules/export/convertArrayBufferToXlsxBlob.js
function convertArrayBufferToXlsxBlob(arrayBuffer) {
	return new Blob([arrayBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
// node_modules/write-excel-file/modules/xlsx/helpers/features/getAdditionalContent.js
function _createForOfIteratorHelperLoose$14(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$17(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$17(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$17(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$17(r, a) : void 0;
	}
}
function _arrayLikeToArray$17(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function getAdditionalContent(fileName, features, sheetOptions, properties) {
	var content = "";
	for (var _iterator = _createForOfIteratorHelperLoose$14(features), _step; !(_step = _iterator()).done;) {
		var feature = _step.value;
		var transform = feature.files && feature.files.transform && feature.files.transform[fileName];
		if (transform && transform.insert) {
			var insertedContent = transform.insert(sheetOptions, properties);
			if (insertedContent) content += insertedContent;
		}
	}
	return content;
}
// node_modules/write-excel-file/modules/xlsx/helpers/features/transformContent.js
function _createForOfIteratorHelperLoose$13(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$16(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$16(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$16(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$16(r, a) : void 0;
	}
}
function _arrayLikeToArray$16(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function transformContent(content, fileName, features, sheetOptions, properties) {
	for (var _iterator = _createForOfIteratorHelperLoose$13(features), _step; !(_step = _iterator()).done;) {
		var feature = _step.value;
		var transform = feature.files && feature.files.transform && feature.files.transform[fileName];
		if (transform && transform.transform) content = transform.transform(content, sheetOptions, properties);
	}
	return content;
}
// node_modules/write-excel-file/modules/xml/escapeXmlSpecialCharacters.js
/**
* Escapes a string for including it in XML markup: replaces ">" with "&gt;", etc.
* https://en.wikipedia.org/wiki/Character_encodings_in_HTML#HTML_character_references
* @param  {string} string
* @param  {boolean} options.isAttributeValue — Pass `true` if an XML attribute value is being escaped. Pass `false` otherwise.
* @return {string}
*/
function escapeXmlSpecialCharacters(string, _ref) {
	var isAttributeValue = _ref.isAttributeValue;
	string = replaceAll(string, "&", "&amp;");
	string = replaceAll(string, ">", "&gt;");
	string = replaceAll(string, "<", "&lt;");
	if (isAttributeValue) {
		string = replaceAll(string, "'", "&apos;");
		string = replaceAll(string, "\"", "&quot;");
	}
	return string;
}
function replaceAll(string, replacedSubstring, replacementSubstring) {
	if (string.replaceAll) return string.replaceAll(replacedSubstring, replacementSubstring);
	return string.replace(new RegExp(replacedSubstring, "g"), replacementSubstring);
}
// node_modules/write-excel-file/modules/xml/removeInvalidXmlCharacters.js
var INVALID_CHARACTERS = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\0-\x08\x0B\f\x0E-\x1F\uD800-\uDFFF\uFFFD\uFFFE\uFFFF]/g;
var DISCOURAGED_CHARACTERS = /* @__PURE__ */ new RegExp("([\\x7F-\\x84]|[\\x86-\\x9F]|[\\uFDD0-\\uFDEF]|(?:\\uD83F[\\uDFFE\\uDFFF])|(?:\\uD87F[\\uDFFE\\uDFFF])|(?:\\uD8BF[\\uDFFE\\uDFFF])|(?:\\uD8FF[\\uDFFE\\uDFFF])|(?:\\uD93F[\\uDFFE\\uDFFF])|(?:\\uD97F[\\uDFFE\\uDFFF])|(?:\\uD9BF[\\uDFFE\\uDFFF])|(?:\\uD9FF[\\uDFFE\\uDFFF])|(?:\\uDA3F[\\uDFFE\\uDFFF])|(?:\\uDA7F[\\uDFFE\\uDFFF])|(?:\\uDABF[\\uDFFE\\uDFFF])|(?:\\uDAFF[\\uDFFE\\uDFFF])|(?:\\uDB3F[\\uDFFE\\uDFFF])|(?:\\uDB7F[\\uDFFE\\uDFFF])|(?:\\uDBBF[\\uDFFE\\uDFFF])|(?:\\uDBFF[\\uDFFE\\uDFFF]))", "g");
/**
* Removes "invalid" or "discouraged" XML characters from a string.
* "Invalid" characters are "C0 control characters" or "surrogate blocks" ("non-characters" and "surrogate pairs").
* "Discouraged" characters are the ones that're officially discouraged from use in XML documents by the XML specification.
* @param {string} string - a string containing potentially invalid XML characters (non-UTF8 characters, STX, EOX etc)
* @return {string} a sanitized string stripped of invalid (and by default also discouraged) XML characters
*/
function removeInvalidXmlCharacters(string) {
	string = string.replace(INVALID_CHARACTERS, function(match) {
		return match.length === 2 ? match : "";
	});
	string = string.replace(DISCOURAGED_CHARACTERS, "");
	return string;
}
// node_modules/write-excel-file/modules/xml/sanitizeAttributeValue.js
/**
* Removes invalid characters and escapes "speciaL" characters in an XML attribute's value.
* @param {string} attributeValue
* @returns {string}
*/
function sanitizeAttributeValue(attributeValue) {
	if (typeof attributeValue !== "string") throw new TypeError("Argument must be a string");
	attributeValue = removeInvalidXmlCharacters(attributeValue);
	return escapeXmlSpecialCharacters(attributeValue, { isAttributeValue: true });
}
// node_modules/write-excel-file/modules/xml/escapeXString.js
var ESCAPE_SEQUENCE_START_REGEXP = /_(?=x[0-9A-Fa-f]{4}_)/g;
/**
* Escapes the substrings that look like `_xHHHH_` escape sequences
* of the `ST_Xstring` ("Escaped String") type in XLSX specification.
*
* When reading an XLSX file, Excel decodes `_xHHHH_` as the character
* with the code `HHHH`, so a plain "_x0041_" text would be shown as "A".
* To keep such text as is, its leading "_" is written as `_x005F_`,
* which is how Excel itself writes it: "_x0041_" → "_x005F_x0041_".
*
* It only escapes the escape-sequence-looking substrings
* and doesn't escape any "illegal" XML 1.0 characters
* because those characters will be removed anyway later
* when it "sanitizes" the attribute value or the element text content.
*
* @param {string} string
* @returns {string}
*/
function escapeXString(string) {
	return removeInvalidXmlCharacters(string).replace(ESCAPE_SEQUENCE_START_REGEXP, "_x005F_");
}
// node_modules/write-excel-file/modules/xml/sanitizeAttributeName.js
/**
* Removes invalid characters and escapes "speciaL" characters in an XML attribute's name.
* @param {string} attributeName
* @returns {string}
*/
function sanitizeAttributeName(attributeName) {
	if (typeof attributeName !== "string") throw new TypeError("Argument must be a string");
	attributeName = removeInvalidXmlCharacters(attributeName);
	return attributeName.replace(/[^a-zA-Z_0-9-.:]/g, "").replace(/^[^a-zA-Z_]+/, "");
}
// node_modules/write-excel-file/modules/xml/getAttributesString.js
/**
* Converts an object with XML attribute values to a string.
* Examples:
* { a: 'b', c: 'd' } → ' a="b" c="d"'
* {} → ''
* @param {object} attributes
* @returns {string}
*/
function getAttributesString(attributes) {
	return Object.keys(attributes).map(function(name) {
		return "".concat(sanitizeAttributeName(name), "=\"").concat(sanitizeAttributeValue(String(attributes[name])), "\"");
	}).reduce(function(combined, part) {
		return combined + " " + part;
	}, "");
}
// node_modules/write-excel-file/modules/xml/getOpeningTagMarkup.js
/**
* Returns XML for an "opening tag" with a given `tagName` and optional `attributes`.
* @param {string} tagName
* @param {object} [attributes]
* @returns {string}
*/
function getOpeningTagMarkup(tagName, attributes) {
	return "<" + tagName + (attributes ? getAttributesString(attributes) : "") + ">";
}
// node_modules/write-excel-file/modules/xml/getClosingTagMarkup.js
/**
* Returns XML for a "closing tag" with a given `tagName`.
* @param {string} tagName
* @returns {string}
*/
function getClosingTagMarkup(tagName) {
	return "</" + tagName + ">";
}
// node_modules/write-excel-file/modules/xml/getSelfClosingTagMarkup.js
/**
* Returns XML for an element with a given `tagName`, optional `attributes` and no child elements.
* @param {string} tagName
* @param {object} [attributes]
* @returns {string}
*/
function getSelfClosingTagMarkup(tagName, attributes) {
	return getOpeningTagMarkup(tagName, attributes).slice(0, -1) + "/>";
}
// node_modules/write-excel-file/modules/xlsx/helpers/features/getElementXml.js
function _createForOfIteratorHelperLoose$12(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$15(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$15(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$15(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$15(r, a) : void 0;
	}
}
function _arrayLikeToArray$15(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function getElementXml(fileName, tagName, attributes, innerXml, index, properties, sheetOptionsOrSheetsOptions, features) {
	for (var _iterator = _createForOfIteratorHelperLoose$12(features), _step; !(_step = _iterator()).done;) {
		var feature = _step.value;
		var transform = feature.files && feature.files.transform && feature.files.transform[fileName];
		if (transform) {
			if (transform.transformElementAttributes) {
				attributes = transform.transformElementAttributes(tagName, attributes || NO_ATTRIBUTES, index, sheetOptionsOrSheetsOptions, properties);
				if (attributes === void 0) throw new Error("`transformElementAttributes()` can't return `undefined`");
			}
			if (transform.transformElementContent) {
				innerXml = transform.transformElementContent(tagName, innerXml || null, index, sheetOptionsOrSheetsOptions, properties);
				if (innerXml === void 0) throw new Error("`transformElementContent()` can't return `undefined`");
			}
		}
	}
	if (innerXml) return getOpeningTagMarkup(tagName, attributes) + innerXml + getClosingTagMarkup(tagName);
	else return getSelfClosingTagMarkup(tagName, attributes);
}
var NO_ATTRIBUTES = {};
// node_modules/write-excel-file/modules/xlsx/files/workbook.xml.js
function generateWorkbookXml(sheetIdsAndNames, features, sheetsOptions) {
	/**
	* Creates XML tag markup.
	* @param {string} tagName
	* @param {object} attributes
	* @param {string} [innerXml]
	* @param {number} [index]
	* @returns {string}
	*/
	var tag = function tag(tagName, attributes, innerXml, index) {
		return getElementXml("xl/workbook.xml", tagName, attributes, innerXml, index, EMPTY_OBJECT, sheetsOptions, features);
	};
	var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:mx=\"http://schemas.microsoft.com/office/mac/excel/2008/main\" xmlns:mc=\"http://schemas.openxmlformats.org/markup-compatibility/2006\" xmlns:mv=\"urn:schemas-microsoft-com:mac:vml\" xmlns:x14=\"http://schemas.microsoft.com/office/spreadsheetml/2009/9/main\" xmlns:x14ac=\"http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac\" xmlns:xm=\"http://schemas.microsoft.com/office/excel/2006/main\">" + tag("workbookPr") + tag("bookViews", null, tag("workbookView", null, null, 0)) + tag("sheets", null, sheetIdsAndNames.map(function(_ref, i) {
		var sheetId = _ref.sheetId, sheetName = _ref.sheetName;
		return tag("sheet", {
			"r:id": "rId".concat(sheetId),
			sheetId,
			name: escapeXString(sheetName)
		}, null, i);
	}).join("")) + tag("definedNames") + tag("calcPr") + getAdditionalContent("xl/workbook.xml", features, sheetsOptions) + "</workbook>";
	xml = transformContent(xml, "xl/workbook.xml", features, sheetsOptions);
	return xml;
}
var EMPTY_OBJECT = {};
// node_modules/write-excel-file/modules/xlsx/files/workbook.xml.rels.js
function generateWorkbookXmlRels(sheetIds, features, sheetsOptions) {
	var xml = "<?xml version=\"1.0\" ?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">" + sheetIds.map(function(id) {
		return "<Relationship Id=\"rId".concat(id, "\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet").concat(id, ".xml\"/>");
	}).join("") + "<Relationship Id=\"rId".concat(sheetIds.length + 1, "\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings\" Target=\"sharedStrings.xml\"/>") + "<Relationship Id=\"rId".concat(sheetIds.length + 2, "\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/>") + getAdditionalContent("xl/_rels/workbook.xml.rels", features, sheetsOptions) + "</Relationships>";
	xml = transformContent(xml, "xl/_rels/workbook.xml.rels", features, sheetsOptions);
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/files/rels.js
function generateRelsXml(features, sheetsOptions) {
	var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId-workbook-1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/>" + getAdditionalContent("_rels/.rels", features, sheetsOptions) + "</Relationships>";
	xml = transformContent(xml, "_rels/.rels", features, sheetsOptions);
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/files/[Content_Types].xml.js
function generateContentTypesXml(sheetIds, features, sheetsOptions) {
	var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default ContentType=\"application/xml\" Extension=\"xml\"/><Default ContentType=\"application/vnd.openxmlformats-package.relationships+xml\" Extension=\"rels\"/><Override ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\" PartName=\"/xl/workbook.xml\"/><Override ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml\" PartName=\"/xl/sharedStrings.xml\"/><Override ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\" PartName=\"/xl/styles.xml\"/>" + sheetIds.map(function(sheetId) {
		return "<Override ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\" PartName=\"/xl/worksheets/sheet".concat(sheetId, ".xml\"/>");
	}).join("") + sheetIds.map(function(sheetId) {
		return getDrawingContentTypeXml(sheetId);
	}).join("") + getAdditionalContent("[Content_Types].xml", features, sheetsOptions) + "</Types>";
	xml = transformContent(xml, "[Content_Types].xml", features, sheetsOptions);
	return xml;
}
function getDrawingContentTypeXml(sheetId) {
	return "<Override ContentType=\"application/vnd.openxmlformats-officedocument.drawing+xml\" PartName=\"/xl/drawings/drawing".concat(sheetId, ".xml\"/>");
}
// node_modules/write-excel-file/modules/xlsx/files/drawing.xml.js
function generateDrawingXml(sheetIndex, sheetId, sheetOptions, features) {
	var xml = DRAWING_XML_START + getAdditionalContent("xl/drawings/drawing{id}.xml", features, sheetOptions, {
		sheetIndex,
		sheetId
	}) + DRAWING_XML_END;
	xml = transformContent(xml, "xl/drawings/drawing{id}.xml", features, sheetOptions, {
		sheetIndex,
		sheetId
	});
	return xml;
}
var DRAWING_XML_START = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><xdr:wsDr xmlns:xdr=\"http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing\" xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\">";
var DRAWING_XML_END = "</xdr:wsDr>";
// node_modules/write-excel-file/modules/xlsx/files/drawing.xml.rels.js
function generateDrawingXmlRels(sheetIndex, sheetId, sheetOptions, features) {
	var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">" + getAdditionalContent("xl/drawings/_rels/drawing{id}.xml.rels", features, sheetOptions, {
		sheetIndex,
		sheetId
	}) + "</Relationships>";
	xml = transformContent(xml, "xl/drawings/_rels/drawing{id}.xml.rels", features, sheetOptions, {
		sheetIndex,
		sheetId
	});
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/helpers/getCellAddress.js
/**
* Creates a cell's "address" from row index and column index.
*
* A cell address (also called "cell reference") could be of three kinds:
*
* * Absolute reference ($A$1) — Locks both the column and row so they stay fixed when a formula is copied or moved.
* * Relative reference (A1) — Shifts both the column and row automatically based on where the formula is copied.
* * Mixed reference ($A1 or A$1) — Locks either the column or the row while letting the other adjust.
*
* This function is capable of producing any such type of "reference":
*
* * To produce an "absolute reference", pass `true` as the third and the fourth argument.
* * To produce a "relative reference", either omit the third and the fourth argument, or pass `false` as the third and the fourth argument.
* * To produce a "mixed reference", pass `true` as the third argument if you'd like to lock the row, or `true` as the fourth argument if you'd like to lock the column.
*
* @param {number} rowIndex
* @param {number} columnIndex
* @param {boolean} [absoluteRow] — Pass `true` to lock the row. This will add a dollar sign ("$") before the row.
* @param {boolean} [absoluteColumn] — Pass `true` to lock the column. This will add a dollar sign ("$") before the column.
* @returns {string}
*/
function getCellAddress(rowIndex, columnIndex, absoluteRow, absoluteColumn) {
	return "".concat(absoluteColumn ? "$" : "").concat(getAlphabeticCodeForNumber(columnIndex + 1)).concat(absoluteRow ? "$" : "").concat(rowIndex + 1);
}
var LETTERS_COUNT = 26;
function getAlphabeticCodeForNumber(number) {
	var letterIndex = (number - 1) % LETTERS_COUNT;
	var higherOrderLettersNumber = Math.floor((number - 1) / LETTERS_COUNT);
	var letter = String.fromCharCode(letterIndex + 97).toUpperCase();
	if (higherOrderLettersNumber === 0) return letter;
	return getAlphabeticCodeForNumber(higherOrderLettersNumber) + letter;
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/dimension.js
function _slicedToArray$2(r, e) {
	return _arrayWithHoles$2(r) || _iterableToArrayLimit$2(r, e) || _unsupportedIterableToArray$14(r, e) || _nonIterableRest$2();
}
function _nonIterableRest$2() {
	throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$14(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$14(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$14(r, a) : void 0;
	}
}
function _arrayLikeToArray$14(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function _iterableToArrayLimit$2(r, l) {
	var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (null != t) {
		var e, n, i, u, a = [], f = !0, o = !1;
		try {
			if (i = (t = t.call(r)).next, 0 === l) {
				if (Object(t) !== t) return;
				f = !1;
			} else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
		} catch (r) {
			o = !0, n = r;
		} finally {
			try {
				if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return;
			} finally {
				if (o) throw n;
			}
		}
		return a;
	}
}
function _arrayWithHoles$2(r) {
	if (Array.isArray(r)) return r;
}
function generateDimension(tag, sheetData) {
	var _getDimensions2 = _slicedToArray$2(getDimensions(sheetData), 2), rowCount = _getDimensions2[0], columnCount = _getDimensions2[1];
	if (!rowCount || !columnCount) return "<dimension ref=\"A1\"/>";
	return "<dimension ref=\"".concat(getCellAddress(0, 0), ":").concat(getCellAddress(rowCount - 1, columnCount - 1), "\"/>");
}
function getDimensions(sheetData) {
	var rowCount = sheetData.length;
	var columnCount = 0;
	var rowIndex = 0;
	while (rowIndex < rowCount) {
		if (columnCount < sheetData[rowIndex].length) columnCount = sheetData[rowIndex].length;
		rowIndex++;
	}
	return [rowCount, columnCount];
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/sheetViews.js
function generateSheetViews(tag, sheetIndex, showGridLines, rightToLeft, zoomScale) {
	if (!hasView(showGridLines, rightToLeft, zoomScale)) return "";
	var sheetViewAttributes = {
		tabSelected: sheetIndex === 0 ? 1 : 0,
		workbookViewId: 0
	};
	if (showGridLines === false) sheetViewAttributes.showGridLines = false;
	if (rightToLeft) sheetViewAttributes.rightToLeft = 1;
	if (typeof zoomScale === "number") sheetViewAttributes.zoomScale = Math.round(zoomScale * 100);
	return tag("sheetViews", null, tag("sheetView", sheetViewAttributes, null, 0));
}
function hasView(showGridLines, rightToLeft, zoomScale) {
	return showGridLines === false || rightToLeft || typeof zoomScale === "number";
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/column.js
function generateColumnDescription(tag, column, index) {
	if (!column) return "";
	var width = column.width;
	if (!width) return "";
	var columnNumber = index + 1;
	return tag("col", {
		min: columnNumber,
		max: columnNumber,
		width,
		customWidth: 1
	}, null, index);
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/columns.js
function generateColumnsDescription(tag, columns) {
	if (columns) {
		var columnsXml = columns.map(function(column, index) {
			return generateColumnDescription(tag, column, index);
		}).join("");
		if (columnsXml) return tag("cols", null, columnsXml);
	}
	return "";
}
// node_modules/write-excel-file/modules/xml/sanitizeTextContent.js
/**
* Removes invalid characters and escapes "speciaL" characters in an XML element's text content.
* @param {string} textContent
* @returns {string}
*/
function sanitizeTextContent(textContent) {
	if (typeof textContent !== "string") throw new TypeError("Argument must be a string");
	textContent = removeInvalidXmlCharacters(textContent);
	return escapeXmlSpecialCharacters(textContent, { isAttributeValue: false });
}
// node_modules/write-excel-file/modules/xlsx/helpers/convertDateToSerialNumber.js
var DAY = 864e5;
/**
* Converts a `Date` into an XLSX "serial" number.
* @param {Date} date
* @returns {number}
*/
function convertDateToSerialNumber(date) {
	var serial = date.getTime() / DAY + 25568;
	if (serial >= 60) serial++;
	return serial;
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/cell.js
function _slicedToArray$1(r, e) {
	return _arrayWithHoles$1(r) || _iterableToArrayLimit$1(r, e) || _unsupportedIterableToArray$13(r, e) || _nonIterableRest$1();
}
function _nonIterableRest$1() {
	throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$13(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$13(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$13(r, a) : void 0;
	}
}
function _arrayLikeToArray$13(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function _iterableToArrayLimit$1(r, l) {
	var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (null != t) {
		var e, n, i, u, a = [], f = !0, o = !1;
		try {
			if (i = (t = t.call(r)).next, 0 === l) {
				if (Object(t) !== t) return;
				f = !1;
			} else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
		} catch (r) {
			o = !0, n = r;
		} finally {
			try {
				if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return;
			} finally {
				if (o) throw n;
			}
		}
		return a;
	}
}
function _arrayWithHoles$1(r) {
	if (Array.isArray(r)) return r;
}
function generateCell(tag, index, rowIndex, value, type, formula, cellStyleId, findOrCreateSharedString) {
	if (value === null) {
		if (!formula && cellStyleId === void 0) return "";
	}
	var getCellCoordinatesInfo = function getCellCoordinatesInfo() {
		return " in row ".concat(rowIndex + 1, " colum ").concat(index + 1);
	};
	var throwInvalidCellTypeError = function throwInvalidCellTypeError(type) {
		throw new Error("Invalid cell type".concat(getCellCoordinatesInfo(), ": ").concat(type && type.name || type));
	};
	var cellAttributes = { r: getCellAddress(rowIndex, index) };
	if (cellStyleId !== void 0) cellAttributes.s = String(cellStyleId);
	if (value === null && !formula) return tag("c", cellAttributes, null, index);
	if (type === Date && cellStyleId === void 0) throw new Error("No `format` for `Date`".concat(getCellCoordinatesInfo(), ". Perhaps set a global `dateFormat`"));
	var valueTextContent = value === null ? "" : getValueTextContent(type, value, formula, false, findOrCreateSharedString, getCellCoordinatesInfo, throwInvalidCellTypeError);
	var typeAttribute = getTypeAttribute(type, formula, false, throwInvalidCellTypeError);
	if (typeAttribute) cellAttributes.t = typeAttribute;
	var _getOpeningAndClosing2 = _slicedToArray$1(getOpeningAndClosingTags(type, false), 2), valueOpeningTags = _getOpeningAndClosing2[0], valueClosingTags = _getOpeningAndClosing2[1];
	var cellXml = value === null ? "" : valueOpeningTags + valueTextContent + valueClosingTags;
	if (formula) cellXml = "<f>" + sanitizeTextContent(escapeXString(formula)) + "</f>" + cellXml;
	return tag("c", cellAttributes, cellXml, index);
}
function getTypeAttribute(type, formula, useInlineStrings, throwInvalidCellTypeError) {
	switch (type) {
		case String: return useInlineStrings ? "inlineStr" : formula ? "str" : "s";
		case Number: return;
		case Date: return;
		case Boolean: return "b";
		case "Formula": return;
		default: throwInvalidCellTypeError(type);
	}
}
function getValueTextContent(type, value, formula, useInlineStrings, findOrCreateSharedString, getCellCoordinatesInfo, throwInvalidCellTypeError) {
	var throwInvalidCellValueTypeError = function throwInvalidCellValueTypeError(expected) {
		throw new Error("Invalid cell value".concat(getCellCoordinatesInfo(), ": ").concat(value, ". Expected a ").concat(expected));
	};
	switch (type) {
		case String:
			if (typeof value === "string") return useInlineStrings || formula ? sanitizeTextContent(escapeXString(value)) : findOrCreateSharedString(value);
			throwInvalidCellValueTypeError("string");
		case Number:
			if (typeof value === "number") return String(value);
			throwInvalidCellValueTypeError("number");
		case Date:
			if (value instanceof Date) return String(convertDateToSerialNumber(value));
			throwInvalidCellValueTypeError("Date");
		case Boolean:
			if (typeof value === "boolean") return value ? "1" : "0";
			throwInvalidCellValueTypeError("boolean");
		case "Formula":
			if (typeof value === "string") return sanitizeTextContent(escapeXString(value));
			throwInvalidCellValueTypeError("string");
		default: throwInvalidCellTypeError(type);
	}
}
function getOpeningAndClosingTags(type, useInlineStrings) {
	switch (type) {
		case String: return useInlineStrings ? ["<is><t>", "</t></is>"] : ["<v>", "</v>"];
		case "Formula": return ["<f>", "</f>"];
		default: return ["<v>", "</v>"];
	}
}
// node_modules/write-excel-file/modules/xlsx/helpers/hasAlignment.js
function hasAlignment(_ref) {
	var align = _ref.align, alignVertical = _ref.alignVertical, textRotation = _ref.textRotation, indent = _ref.indent, wrap = _ref.wrap;
	return Boolean(align || alignVertical || typeof textRotation === "number" || indent || wrap);
}
// node_modules/write-excel-file/modules/xlsx/helpers/hasBorder.js
function hasBorder(_ref) {
	var borderColor = _ref.borderColor, borderStyle = _ref.borderStyle, leftBorderColor = _ref.leftBorderColor, leftBorderStyle = _ref.leftBorderStyle, rightBorderColor = _ref.rightBorderColor, rightBorderStyle = _ref.rightBorderStyle, topBorderColor = _ref.topBorderColor, topBorderStyle = _ref.topBorderStyle, bottomBorderColor = _ref.bottomBorderColor, bottomBorderStyle = _ref.bottomBorderStyle;
	return Boolean(borderColor || borderStyle || leftBorderColor || leftBorderStyle || rightBorderColor || rightBorderStyle || topBorderColor || topBorderStyle || bottomBorderColor || bottomBorderStyle);
}
// node_modules/write-excel-file/modules/xlsx/helpers/hasFill.js
function hasFill(_ref) {
	var backgroundColor = _ref.backgroundColor, fillPatternStyle = _ref.fillPatternStyle, fillPatternColor = _ref.fillPatternColor;
	return Boolean(backgroundColor || fillPatternStyle && fillPatternColor);
}
// node_modules/write-excel-file/modules/xlsx/helpers/hasFont.js
function hasFont(_ref) {
	var fontFamily = _ref.fontFamily, fontSize = _ref.fontSize, fontWeight = _ref.fontWeight, fontStyle = _ref.fontStyle, textDecoration = _ref.textDecoration, textColor = _ref.textColor;
	return Boolean(fontFamily || typeof fontSize === "number" || fontWeight || fontStyle || textDecoration && Object.keys(textDecoration).length > 0 || textColor);
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/helpers/getCellStyleProperties.js
function getCellStyleProperties(cell, features) {
	var align = cell.align, alignVertical = cell.alignVertical, textRotation = cell.textRotation, indent = cell.indent, wrap = cell.wrap, fontFamily = cell.fontFamily, fontSize = cell.fontSize, fontWeight = cell.fontWeight, fontStyle = cell.fontStyle, textDecoration = cell.textDecoration, textColor = cell.textColor, backgroundColor = cell.backgroundColor, fillPatternStyle = cell.fillPatternStyle, fillPatternColor = cell.fillPatternColor, borderColor = cell.borderColor, borderStyle = cell.borderStyle, leftBorderColor = cell.leftBorderColor, leftBorderStyle = cell.leftBorderStyle, rightBorderColor = cell.rightBorderColor, rightBorderStyle = cell.rightBorderStyle, topBorderColor = cell.topBorderColor, topBorderStyle = cell.topBorderStyle, bottomBorderColor = cell.bottomBorderColor, bottomBorderStyle = cell.bottomBorderStyle;
	if (hasAlignment({
		align,
		alignVertical,
		textRotation,
		indent,
		wrap
	}) || hasFont({
		fontFamily,
		fontSize,
		fontWeight,
		fontStyle,
		textDecoration,
		textColor
	}) || hasFill({
		backgroundColor,
		fillPatternStyle,
		fillPatternColor
	}) || hasBorder({
		borderColor,
		borderStyle,
		leftBorderColor,
		leftBorderStyle,
		rightBorderColor,
		rightBorderStyle,
		topBorderColor,
		topBorderStyle,
		bottomBorderColor,
		bottomBorderStyle
	})) return omitUndefinedProperties({
		align,
		alignVertical,
		textRotation,
		indent,
		wrap,
		fontFamily,
		fontSize,
		fontWeight,
		fontStyle,
		textDecoration,
		textColor,
		backgroundColor,
		fillPatternStyle,
		fillPatternColor,
		borderColor,
		borderStyle,
		leftBorderColor,
		leftBorderStyle,
		rightBorderColor,
		rightBorderStyle,
		topBorderColor,
		topBorderStyle,
		bottomBorderColor,
		bottomBorderStyle
	});
}
function omitUndefinedProperties(object) {
	var filteredObject = {};
	for (var key in object) if (object[key] !== void 0) filteredObject[key] = object[key];
	return filteredObject;
}
// node_modules/write-excel-file/modules/xlsx/helpers/isObject.js
var objectConstructor = {}.constructor;
function isObject(object) {
	return object !== void 0 && object !== null && object.constructor === objectConstructor;
}
// node_modules/write-excel-file/modules/xlsx/helpers/isCellObject.js
/**
* Tells if a cell in sheet data is a simple value like `1` or "abc"
* or if it's a fully-specified object like `{ value: "abc", type: String, ... }`.
* https://gitlab.com/catamphetamine/write-excel-file/-/issues/107
* @returns {boolean}
*/
function isCellObject(cell) {
	return isObject(cell);
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/row.js
function _typeof$4(o) {
	"@babel/helpers - typeof";
	return _typeof$4 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof$4(o);
}
function ownKeys$4(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread$4(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$4(Object(t), !0).forEach(function(r) {
			_defineProperty$4(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$4(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
function _defineProperty$4(e, r, t) {
	return (r = _toPropertyKey$4(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
function _toPropertyKey$4(t) {
	var i = _toPrimitive$4(t, "string");
	return "symbol" == _typeof$4(i) ? i : i + "";
}
function _toPrimitive$4(t, r) {
	if ("object" != _typeof$4(t) || !t) return t;
	var e = t[Symbol.toPrimitive];
	if (void 0 !== e) {
		var i = e.call(t, r || "default");
		if ("object" != _typeof$4(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === r ? String : Number)(t);
}
function _createForOfIteratorHelperLoose$11(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$12(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$12(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$12(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$12(r, a) : void 0;
	}
}
function _arrayLikeToArray$12(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function generateRow(tag, row, index) {
	for (var _len = arguments.length, args = new Array(_len > 3 ? _len - 3 : 0), _key = 3; _key < _len; _key++) args[_key - 3] = arguments[_key];
	var rowHeight;
	for (var _iterator = _createForOfIteratorHelperLoose$11(row), _step; !(_step = _iterator()).done;) {
		var cell = _step.value;
		if (isCellObject(cell)) {
			if (cell.height) {
				if (rowHeight === void 0 || rowHeight < cell.height) rowHeight = cell.height;
			}
		}
	}
	var rowIndex = index;
	var cellXmls = row.map(function(cell, index) {
		return getCellXml.apply(void 0, [
			tag,
			cell,
			index,
			rowIndex
		].concat(args));
	});
	var rowAttributes = { r: index + 1 };
	if (rowHeight) {
		rowAttributes.ht = rowHeight;
		rowAttributes.customHeight = 1;
	}
	return tag("row", rowAttributes, cellXmls.join(""), index);
}
function getCellXml(tag, cell, index, rowIndex, findOrCreateCellStyle, findOrCreateSharedString, hasDefaultFont, dateFormat, features) {
	if (isEmpty(cell)) return "";
	var cellObject = isCellObject(cell) ? cell : { value: cell };
	var cellStyleProperties = getCellStyleProperties(cellObject, features);
	var type = cellObject.type, value = cellObject.value, format = cellObject.format, formula = cellObject.formula;
	if (isEmpty(value)) {
		value = null;
		if (formula && !type) throw new Error("`type` missing for `formula`: ".concat(formula));
	} else if (type === void 0) {
		type = detectValueType(value);
		if (type === void 0) {
			type = String;
			value = String(value);
		}
	}
	if (format) {
		var getCellCoordinatesInfo = function getCellCoordinatesInfo() {
			return " in row ".concat(rowIndex + 1, " column ").concat(index + 1);
		};
		if (type !== Date && type !== Number && type !== String && type !== "Formula") throw new Error("`format` not supported for cell".concat(getCellCoordinatesInfo()));
		if (type === String && format !== "@") throw new Error("Unsupported `format` for text cell".concat(getCellCoordinatesInfo(), ": ").concat(format));
	} else if (type === Date) format = dateFormat;
	var hasFormat = Boolean(format);
	var hasCellStyle = Boolean(cellStyleProperties);
	var cellStyleId;
	if (hasDefaultFont || hasFormat || hasCellStyle) cellStyleId = findOrCreateCellStyle(_objectSpread$4({ format }, cellStyleProperties));
	return generateCell(tag, index, rowIndex, value, type, formula, cellStyleId, findOrCreateSharedString);
}
function isEmpty(value) {
	return value === void 0 || value === null || value === "";
}
function detectValueType(value) {
	switch (_typeof$4(value)) {
		case "string": return String;
		case "number": return Number;
		case "boolean": return Boolean;
		default: if (value instanceof Date) return Date;
	}
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/sheetData.js
function generateSheetData(tag, sheetData) {
	for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
	return tag("sheetData", null, sheetData.map(function(row, index) {
		return generateRow.apply(void 0, [
			tag,
			row,
			index
		].concat(args));
	}).join(""));
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/processMergedCells.js
function processMergedCells(sheetData, features) {
	var mergedCells = [];
	var _cloneSheetData = function cloneSheetData() {
		sheetData = sheetData.slice();
		var i = 0;
		while (i < sheetData.length) {
			sheetData[i] = sheetData[i].slice();
			i++;
		}
		_cloneSheetData = function cloneSheetData() {
			return sheetData;
		};
		return sheetData;
	};
	var rowIndex = 0;
	while (rowIndex < sheetData.length) {
		var row = sheetData[rowIndex];
		var columnIndex = 0;
		while (columnIndex < row.length) {
			var cell = row[columnIndex];
			if (cell) {
				var _cell$rowSpan = cell.rowSpan, rowSpan = _cell$rowSpan === void 0 ? 1 : _cell$rowSpan;
				var columnSpan = typeof cell.span === "number" ? cell.span : cell.columnSpan;
				if (typeof columnSpan !== "number") columnSpan = 1;
				if (columnSpan > 1 || rowSpan > 1) {
					processSpanningCells(sheetData, rowIndex, columnIndex, columnSpan, rowSpan, _cloneSheetData, features);
					mergedCells.push([[rowIndex, columnIndex], [rowIndex + (rowSpan ? rowSpan - 1 : 0), columnIndex + (columnSpan ? columnSpan - 1 : 0)]]);
				}
			}
			columnIndex++;
		}
		rowIndex++;
	}
	return {
		sheetData,
		mergedCells
	};
}
function processSpanningCells(sheetData, rowIndex, columnIndex, columnSpan, rowSpan, cloneSheetData, features) {
	var cellStyleProperties = getCellStyleProperties(sheetData[rowIndex][columnIndex], features);
	if (cellStyleProperties) sheetData = cloneSheetData();
	var i = rowIndex;
	while (i <= rowIndex + (rowSpan - 1)) {
		var j = columnIndex;
		while (j <= columnIndex + (columnSpan - 1)) {
			var cell = sheetData[i][j];
			if (i > rowIndex || j > columnIndex) {
				if (cell !== null && cell !== void 0) throw new Error("When a cell has `columnSpan` or `rowSpan`, any overshadowed cells must be `null` or `undefined`. Cell in row ".concat(rowIndex + 1, " column ").concat(columnIndex + 1, " has `columnSpan` ").concat(columnSpan, " and `rowSpan` ").concat(rowSpan, ". Cell in row ").concat(i + 1, " column ").concat(j + 1, " is neither `null` nor `undefined`: ").concat(JSON.stringify(cell)));
				if (cellStyleProperties) sheetData[i][j] = cellStyleProperties;
			}
			j++;
		}
		i++;
	}
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/mergedCellsDescription.js
function _slicedToArray(r, e) {
	return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray$11(r, e) || _nonIterableRest();
}
function _nonIterableRest() {
	throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$11(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$11(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$11(r, a) : void 0;
	}
}
function _arrayLikeToArray$11(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function _iterableToArrayLimit(r, l) {
	var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (null != t) {
		var e, n, i, u, a = [], f = !0, o = !1;
		try {
			if (i = (t = t.call(r)).next, 0 === l) {
				if (Object(t) !== t) return;
				f = !1;
			} else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
		} catch (r) {
			o = !0, n = r;
		} finally {
			try {
				if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return;
			} finally {
				if (o) throw n;
			}
		}
		return a;
	}
}
function _arrayWithHoles(r) {
	if (Array.isArray(r)) return r;
}
function generateMergedCellsDescription(tag, mergedCells) {
	if (mergedCells.length === 0) return "";
	var mergeCellsXml = mergedCells.map(function(_ref, index) {
		var _ref2 = _slicedToArray(_ref, 2), from = _ref2[0], to = _ref2[1];
		return tag("mergeCell", { ref: getCellAddress(from[0], from[1]) + ":" + getCellAddress(to[0], to[1]) }, null, index);
	}).join("");
	return tag("mergeCells", { count: mergedCells.length }, mergeCellsXml);
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/pageMargins.js
function generatePageMargins(tag, orientation) {
	if (orientation) return tag("pageMargins", {
		left: .7,
		right: .7,
		top: .75,
		bottom: .75,
		header: .3,
		footer: .3
	});
	return "";
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/pageSetup.js
function generatePageSetup(tag, orientation) {
	if (orientation) return tag("pageSetup", {
		paperSize: 9,
		orientation: sanitizeAttributeValue(orientation)
	});
	return "";
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/drawingReference.js
function generateDrawingReference(tag) {
	return tag("drawing", { "r:id": "rId-drawing-1" });
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml/sheet.xml.js
function generateSheetXml(sheetXmlParameters, drawingIsEmpty, features) {
	var sheetData_ = sheetXmlParameters.sheetData, sheetOptions = sheetXmlParameters.sheetOptions, sheetIndex = sheetXmlParameters.sheetIndex, sheetId = sheetXmlParameters.sheetId, hasDefaultFont = sheetXmlParameters.hasDefaultFont, findOrCreateCellStyle = sheetXmlParameters.findOrCreateCellStyle, findOrCreateSharedString = sheetXmlParameters.findOrCreateSharedString;
	var columns = sheetOptions.columns, dateFormat = sheetOptions.dateFormat, orientation = sheetOptions.orientation, showGridLines = sheetOptions.showGridLines, rightToLeft = sheetOptions.rightToLeft, zoomScale = sheetOptions.zoomScale;
	var _processMergedCells = processMergedCells(sheetData_, { features }), sheetData = _processMergedCells.sheetData, mergedCells = _processMergedCells.mergedCells;
	var tagFunctionProperties = {
		sheetIndex,
		sheetId
	};
	/**
	* Creates XML tag markup.
	* @param {string} tagName
	* @param {object} attributes
	* @param {string} [innerXml]
	* @param {number} [index]
	* @returns {string}
	*/
	var tag = function tag(tagName, attributes, innerXml, index) {
		return getElementXml("xl/worksheets/sheet{id}.xml", tagName, attributes, innerXml, index, tagFunctionProperties, sheetOptions, features);
	};
	var xml = "<?xml version=\"1.0\" ?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:mc=\"http://schemas.openxmlformats.org/markup-compatibility/2006\" xmlns:mv=\"urn:schemas-microsoft-com:mac:vml\" xmlns:mx=\"http://schemas.microsoft.com/office/mac/excel/2008/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:x14=\"http://schemas.microsoft.com/office/spreadsheetml/2009/9/main\" xmlns:x14ac=\"http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac\" xmlns:xm=\"http://schemas.microsoft.com/office/excel/2006/main\">" + generateDimension(tag, sheetData) + generateSheetViews(tag, sheetIndex, showGridLines, rightToLeft, zoomScale) + generateColumnsDescription(tag, columns) + generateSheetData(tag, sheetData, findOrCreateCellStyle, findOrCreateSharedString, hasDefaultFont, dateFormat, features) + generateMergedCellsDescription(tag, mergedCells) + generatePageMargins(tag, orientation) + generatePageSetup(tag, orientation) + (drawingIsEmpty ? "" : generateDrawingReference(tag)) + getAdditionalContent("xl/worksheets/sheet{id}.xml", features, sheetOptions, {
		sheetIndex,
		sheetId
	}) + "</worksheet>";
	xml = transformContent(xml, "xl/worksheets/sheet{id}.xml", features, sheetOptions, {
		sheetIndex,
		sheetId
	});
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/files/sheet.xml.rels.js
function generateSheetXmlRels(sheetIndex, sheetId, sheetOptions, drawingIsEmpty, features) {
	var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">" + (drawingIsEmpty ? "" : "<Relationship Id=\"rId-drawing-1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing\" Target=\"../drawings/drawing".concat(sheetId, ".xml\"/>")) + getAdditionalContent("xl/worksheets/_rels/sheet{id}.xml.rels", features, sheetOptions, {
		sheetIndex,
		sheetId
	}) + "</Relationships>";
	xml = transformContent(xml, "xl/worksheets/_rels/sheet{id}.xml.rels", features, sheetOptions, {
		sheetIndex,
		sheetId
	});
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/files/sharedStrings.xml.js
function _createForOfIteratorHelperLoose$10(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$10(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$10(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$10(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$10(r, a) : void 0;
	}
}
function _arrayLikeToArray$10(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function generateSharedStringsXml(sharedStrings) {
	var xml = "<?xml version=\"1.0\"?>";
	xml += "<sst xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">";
	for (var _iterator = _createForOfIteratorHelperLoose$10(sharedStrings), _step; !(_step = _iterator()).done;) {
		var string = _step.value;
		var attributes = string.trim().length === string.length ? "" : " xml:space=\"preserve\"";
		xml += "<si><t".concat(attributes, ">");
		xml += sanitizeTextContent(escapeXString(string));
		xml += "</t></si>";
	}
	xml += "</sst>";
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/helpers/getXlsxColorForHexColor.js
function getXlsxColorForHexColor(color) {
	if (color[0] !== "#") throw new Error("Color must start with \"#\": ".concat(color));
	return "FF".concat(color.slice(1).toUpperCase());
}
// node_modules/write-excel-file/modules/xlsx/helpers/getFillXml.js
function getFillXml(fill) {
	var conditionalFormatting = (arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}).conditionalFormatting;
	var backgroundColor = fill.backgroundColor, fillPatternStyle = fill.fillPatternStyle, fillPatternColor = fill.fillPatternColor;
	var isSolidFill = !fillPatternStyle || fillPatternStyle === "solid";
	if (!hasFill(fill)) return "<fill><patternFill patternType=\"none\"/></fill>";
	var xml = "<fill>";
	xml += "<patternFill patternType=\"".concat(isSolidFill ? "solid" : fillPatternStyle, "\">");
	xml += "<fgColor rgb=\"".concat(sanitizeAttributeValue(getXlsxColorForHexColor(isSolidFill ? backgroundColor : fillPatternColor)), "\"/>");
	xml += "<bgColor ".concat(isSolidFill && !conditionalFormatting ? "indexed=\"64\"" : "rgb=\"" + sanitizeAttributeValue(getXlsxColorForHexColor(backgroundColor)) + "\"", "/>");
	xml += "</patternFill>";
	xml += "</fill>";
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/helpers/getBorderXml.js
function getBorderXml(_ref) {
	var borderColor = _ref.borderColor, borderStyle = _ref.borderStyle, leftBorderColor = _ref.leftBorderColor, leftBorderStyle = _ref.leftBorderStyle, rightBorderColor = _ref.rightBorderColor, rightBorderStyle = _ref.rightBorderStyle, topBorderColor = _ref.topBorderColor, topBorderStyle = _ref.topBorderStyle, bottomBorderColor = _ref.bottomBorderColor, bottomBorderStyle = _ref.bottomBorderStyle;
	var left = {
		style: leftBorderStyle || borderStyle,
		color: leftBorderColor || borderColor
	};
	var right = {
		style: rightBorderStyle || borderStyle,
		color: rightBorderColor || borderColor
	};
	var top = {
		style: topBorderStyle || borderStyle,
		color: topBorderColor || borderColor
	};
	var bottom = {
		style: bottomBorderStyle || borderStyle,
		color: bottomBorderColor || borderColor
	};
	var xml = "<border>";
	xml += getSideBorderXml("left", left);
	xml += getSideBorderXml("right", right);
	xml += getSideBorderXml("top", top);
	xml += getSideBorderXml("bottom", bottom);
	xml += "<diagonal/>";
	xml += "</border>";
	return xml;
}
function getSideBorderXml(side, _ref2) {
	var style = _ref2.style, color = _ref2.color;
	if (color && !style) style = "thin";
	var hasChildren = Boolean(color);
	return "<".concat(side) + (style ? " style=\"".concat(sanitizeAttributeValue(style), "\"") : "") + (hasChildren ? ">" : "/>") + (color ? "<color rgb=\"".concat(sanitizeAttributeValue(getXlsxColorForHexColor(color)), "\"/>") : "") + (hasChildren ? "</".concat(side, ">") : "");
}
// node_modules/write-excel-file/modules/xlsx/helpers/getFontXml.js
function getFontXml(font) {
	(arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}).isDefaultGenericFont;
	var fontFamily = font.fontFamily, fontSize = font.fontSize, fontWeight = font.fontWeight, fontStyle = font.fontStyle, textDecoration = font.textDecoration, textColor = font.textColor;
	var xml = "<font>";
	if (fontFamily) xml += "<name val=\"".concat(sanitizeAttributeValue(escapeXString(fontFamily)), "\"/>");
	if (typeof fontSize === "number") xml += "<sz val=\"".concat(fontSize, "\"/>");
	xml += "<family val=\"2\"/>";
	if (!(fontFamily || typeof fontSize === "number")) xml += "<scheme val=\"minor\"/>";
	if (fontWeight === "bold") xml += "<b/>";
	if (fontStyle === "italic") xml += "<i/>";
	if (textDecoration) {
		if (textDecoration.strikethrough) xml += "<strike/>";
		if (textDecoration.underline) xml += "<u/>";
		else if (textDecoration.doubleUnderline) xml += "<u val=\"double\"/>";
	}
	if (textColor) xml += "<color rgb=\"".concat(sanitizeAttributeValue(getXlsxColorForHexColor(textColor)), "\"/>");
	else xml += "<color theme=\"1\"/>";
	xml += "</font>";
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/helpers/getAlignmentXml.js
function getAlignmentXml(_ref) {
	var align = _ref.align, alignVertical = _ref.alignVertical, textRotation = _ref.textRotation, indent = _ref.indent, wrap = _ref.wrap;
	return "<alignment" + (align ? " horizontal=\"".concat(sanitizeAttributeValue(align), "\"") : "") + (alignVertical ? " vertical=\"".concat(sanitizeAttributeValue(alignVertical), "\"") : "") + (textRotation ? " textRotation=\"".concat(getTextRotation(validateTextRotation(textRotation)), "\"") : "") + (indent ? " indent=\"".concat(sanitizeAttributeValue(String(indent)), "\"") : "") + (wrap ? " wrapText=\"1\"" : "") + "/>";
}
function validateTextRotation(textRotation) {
	if (!(textRotation >= -90 && textRotation <= 90)) throw new Error("Invalid text rotation angle: ".concat(textRotation, ". Must be -90 to 90"));
	return textRotation;
}
function getTextRotation(textRotation) {
	if (textRotation < 0) return 90 - textRotation;
	return textRotation;
}
// node_modules/write-excel-file/modules/xlsx/getBuiltInFormatId.js
function _createForOfIteratorHelperLoose$9(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$9(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$9(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$9(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$9(r, a) : void 0;
	}
}
function _arrayLikeToArray$9(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function getBuiltInFormatId(formatCode) {
	return FORMAT_CODE_DICTIONARY[formatCode];
}
var FORMAT_CODE_COLLECTIONS = [[
	"General",
	"0",
	"0.00",
	"#,##0",
	"#,##0.00",
	,
	,
	,
	,
	"0%",
	"0.00%",
	"0.00E+00",
	"# ?/?",
	"# ??/??",
	"mm-dd-yy",
	"d-mmm-yy",
	"d-mmm",
	"mmm-yy",
	"h:mm AM/PM",
	"h:mm:ss AM/PM",
	"h:mm",
	"h:mm:ss",
	"m/d/yy h:mm",
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	"#,##0 ;(#,##0)",
	"#,##0 ;[Red](#,##0)",
	"#,##0.00;(#,##0.00)",
	"#,##0.00;[Red](#,##0.00)",
	,
	,
	,
	,
	"mm:ss",
	"[h]:mm:ss",
	"mmss.0",
	"##0.0E+0",
	"@"
], [
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	"m/d/yyyy",
	,
	,
	,
	,
	,
	,
	,
	"m/d/yyyy h:mm",
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	,
	"#,##0_);(#,##0)",
	"#,##0_);[Red](#,##0)",
	"#,##0.00_);(#,##0.00)",
	"#,##0.00_);[Red](#,##0.00)",
	,
	,
	,
	,
	,
	,
	"mm:ss.0"
]];
var FORMAT_CODE_DICTIONARY = {};
for (var _i = 0, _FORMAT_CODE_COLLECTI = FORMAT_CODE_COLLECTIONS; _i < _FORMAT_CODE_COLLECTI.length; _i++) {
	var formatCodesCollection = _FORMAT_CODE_COLLECTI[_i];
	var formatId = 0;
	for (var _iterator = _createForOfIteratorHelperLoose$9(formatCodesCollection), _step; !(_step = _iterator()).done;) {
		var formatCode = _step.value;
		if (formatCode) FORMAT_CODE_DICTIONARY[formatCode] = formatId;
		formatId++;
	}
}
// node_modules/write-excel-file/modules/xlsx/initializeStyles.js
function _typeof$3(o) {
	"@babel/helpers - typeof";
	return _typeof$3 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof$3(o);
}
function ownKeys$3(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread$3(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$3(Object(t), !0).forEach(function(r) {
			_defineProperty$3(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$3(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
function _defineProperty$3(e, r, t) {
	return (r = _toPropertyKey$3(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
function _toPropertyKey$3(t) {
	var i = _toPrimitive$3(t, "string");
	return "symbol" == _typeof$3(i) ? i : i + "";
}
function _toPrimitive$3(t, r) {
	if ("object" != _typeof$3(t) || !t) return t;
	var e = t[Symbol.toPrimitive];
	if (void 0 !== e) {
		var i = e.call(t, r || "default");
		if ("object" != _typeof$3(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === r ? String : Number)(t);
}
function initializeStyles(defaultFont) {
	var formats = [];
	var formatIdByFormat = {};
	var styles = [];
	var stylesIndex = {};
	var fonts = [];
	var fontIdByFontKey = {};
	var fills = [];
	var fillIdByFillKey = {};
	var borders = [];
	var borderIdByBorderKey = {};
	var defaultFontId = fonts.length;
	fontIdByFontKey[getKey(defaultFont)] = defaultFontId;
	fonts.push(defaultFont || {});
	var defaultFill = {};
	fillIdByFillKey[getKey(defaultFill)] = fills.length;
	fills.push(defaultFill);
	var defaultBorder = {};
	borderIdByBorderKey[getKey(defaultBorder)] = borders.length;
	borders.push(defaultBorder);
	fills.push({ gray125: true });
	function findOrCreateCellStyle(cellStyle) {
		var format = cellStyle.format, align = cellStyle.align, alignVertical = cellStyle.alignVertical, textRotation = cellStyle.textRotation, indent = cellStyle.indent, wrap = cellStyle.wrap, fontFamily = cellStyle.fontFamily, fontSize = cellStyle.fontSize, fontWeight = cellStyle.fontWeight, fontStyle = cellStyle.fontStyle, textDecoration = cellStyle.textDecoration, textColor = cellStyle.textColor, backgroundColor = cellStyle.backgroundColor, fillPatternStyle = cellStyle.fillPatternStyle, fillPatternColor = cellStyle.fillPatternColor, borderColor = cellStyle.borderColor, borderStyle = cellStyle.borderStyle, leftBorderColor = cellStyle.leftBorderColor, leftBorderStyle = cellStyle.leftBorderStyle, rightBorderColor = cellStyle.rightBorderColor, rightBorderStyle = cellStyle.rightBorderStyle, topBorderColor = cellStyle.topBorderColor, topBorderStyle = cellStyle.topBorderStyle, bottomBorderColor = cellStyle.bottomBorderColor, bottomBorderStyle = cellStyle.bottomBorderStyle;
		var font = {
			fontFamily,
			fontSize,
			fontWeight,
			fontStyle,
			textDecoration,
			textColor
		};
		var fill = {
			backgroundColor,
			fillPatternStyle,
			fillPatternColor
		};
		var border = {
			borderColor,
			borderStyle,
			leftBorderColor,
			leftBorderStyle,
			rightBorderColor,
			rightBorderStyle,
			topBorderColor,
			topBorderStyle,
			bottomBorderColor,
			bottomBorderStyle
		};
		var alignment = {
			align,
			alignVertical,
			textRotation,
			indent,
			wrap
		};
		var formatKey = getKey(format);
		var fontKey = getKey(font);
		var fillKey = getKey(fill);
		var borderKey = getKey(border);
		var styleKey = getKey(cellStyle);
		var addStyle = function addStyle() {
			var formatId;
			if (format) {
				formatId = getBuiltInFormatId(format);
				if (formatId === void 0) formatId = formatIdByFormat[formatKey];
				if (formatId === void 0) {
					formatId = 164 + formats.length;
					formatIdByFormat[formatKey] = formatId;
					formats.push(format);
				}
			}
			var fontId;
			if (hasFont(font)) {
				fontId = fontIdByFontKey[fontKey];
				if (fontId === void 0) {
					fontId = fonts.length;
					fontIdByFontKey[fontKey] = fontId;
					fonts.push(_objectSpread$3(_objectSpread$3({}, font), {}, {
						fontSize: font.fontSize || defaultFont && defaultFont.fontSize,
						fontFamily: font.fontFamily || defaultFont && defaultFont.fontFamily
					}));
				}
			} else if (defaultFont) fontId = defaultFontId;
			var fillId;
			if (hasFill(fill)) {
				fillId = fillIdByFillKey[fillKey];
				if (fillId === void 0) {
					fillId = fills.length;
					fillIdByFillKey[fillKey] = fillId;
					fills.push({
						backgroundColor,
						fillPatternStyle,
						fillPatternColor
					});
				}
			}
			var borderId;
			if (hasBorder(border)) {
				borderId = borderIdByBorderKey[borderKey];
				if (borderId === void 0) {
					borderId = borders.length;
					borderIdByBorderKey[borderKey] = borderId;
					borders.push(border);
				}
			}
			var styleId = styles.length;
			stylesIndex[styleKey] = styleId;
			styles.push({
				formatId,
				fontId,
				fillId,
				borderId,
				alignment
			});
			return styleId;
		};
		if (stylesIndex[styleKey] !== void 0) return stylesIndex[styleKey];
		return addStyle();
	}
	findOrCreateCellStyle({});
	return {
		getCellStyles: function getCellStyles() {
			return {
				formats,
				styles,
				fonts,
				fills,
				borders
			};
		},
		findOrCreateCellStyle
	};
}
function getKey(object) {
	return JSON.stringify(object);
}
// node_modules/write-excel-file/modules/xlsx/files/styles.xml.js
function _createForOfIteratorHelperLoose$8(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$8(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$8(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$8(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$8(r, a) : void 0;
	}
}
function _arrayLikeToArray$8(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function generateStylesXml(cellStyles, sheetsOptions, features) {
	var formats = cellStyles.formats, styles = cellStyles.styles, fonts = cellStyles.fonts, fills = cellStyles.fills, borders = cellStyles.borders;
	var xml = "<?xml version=\"1.0\" ?>";
	xml += "<styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\">";
	if (formats.length > 0) {
		xml += "<numFmts count=\"".concat(formats.length, "\">");
		for (var i = 0; i < formats.length; i++) xml += "<numFmt numFmtId=\"".concat(164 + i, "\" formatCode=\"").concat(sanitizeAttributeValue(escapeXString(formats[i])), "\"/>");
		xml += "</numFmts>";
	}
	xml += "<fonts count=\"".concat(fonts.length, "\">");
	for (var _iterator = _createForOfIteratorHelperLoose$8(fonts), _step; !(_step = _iterator()).done;) {
		var font = _step.value;
		xml += getFontXml(font);
	}
	xml += "</fonts>";
	xml += "<fills count=\"".concat(fills.length, "\">");
	for (var _iterator2 = _createForOfIteratorHelperLoose$8(fills), _step2; !(_step2 = _iterator2()).done;) {
		var fill = _step2.value;
		if (fill.gray125) {
			xml += "<fill>";
			xml += "<patternFill patternType=\"gray125\"/>";
			xml += "</fill>";
		} else xml += getFillXml(fill);
	}
	xml += "</fills>";
	xml += "<borders count=\"".concat(borders.length, "\">");
	for (var _iterator3 = _createForOfIteratorHelperLoose$8(borders), _step3; !(_step3 = _iterator3()).done;) {
		var border = _step3.value;
		xml += getBorderXml(border);
	}
	xml += "</borders>";
	xml += "<cellXfs count=\"".concat(styles.length, "\">");
	for (var _iterator4 = _createForOfIteratorHelperLoose$8(styles), _step4; !(_step4 = _iterator4()).done;) {
		var cellStyle = _step4.value;
		var fontId = cellStyle.fontId, fillId = cellStyle.fillId, borderId = cellStyle.borderId, alignment = cellStyle.alignment, formatId = cellStyle.formatId;
		xml += "<xf " + [
			formatId === void 0 ? void 0 : "numFmtId=\"".concat(formatId, "\" applyNumberFormat=\"1\""),
			fontId === void 0 ? void 0 : "fontId=\"".concat(fontId, "\" applyFont=\"1\""),
			fillId === void 0 ? void 0 : "fillId=\"".concat(fillId, "\" applyFill=\"1\""),
			borderId === void 0 ? void 0 : "borderId=\"".concat(borderId, "\" applyBorder=\"1\""),
			hasAlignment(alignment) ? "applyAlignment=\"1\"" : void 0
		].filter(function(_) {
			return _;
		}).join(" ") + ">" + (hasAlignment(alignment) ? getAlignmentXml(alignment) : "") + "</xf>";
	}
	xml += "</cellXfs>";
	xml += getAdditionalContent("xl/styles.xml", features, sheetsOptions);
	xml += "</styleSheet>";
	xml = transformContent(xml, "xl/styles.xml", features, sheetsOptions);
	return xml;
}
// node_modules/write-excel-file/modules/mapObjectsToDataRows/isColumnsForMapping.js
function isColumnsForMapping(columns) {
	return columns && columns.some(function(column) {
		return typeof (column.cell || column.value) === "function";
	});
}
// node_modules/write-excel-file/modules/mapObjectsToDataRows/mapObjectsToDataRows.js
function mapObjectsToDataRows(objects, columns) {
	var headerRow;
	if (columns.some(function(column) {
		return column.header;
	})) headerRow = columns.map(function(_ref) {
		return _ref.header || null;
	});
	return (headerRow ? [headerRow] : []).concat(objects.map(function(object, objectIndex) {
		return columns.map(function(_ref2) {
			var cell = _ref2.cell, value = _ref2.value, type = _ref2.type;
			return cell ? cell(object, objectIndex) : {
				type,
				value: value(object, objectIndex)
			};
		});
	}));
}
// node_modules/write-excel-file/modules/export/getArguments.js
var _excluded = ["data", "objects"];
function _objectWithoutProperties(e, t) {
	if (null == e) return {};
	var o, r, i = _objectWithoutPropertiesLoose(e, t);
	if (Object.getOwnPropertySymbols) {
		var n = Object.getOwnPropertySymbols(e);
		for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]);
	}
	return i;
}
function _objectWithoutPropertiesLoose(r, e) {
	if (null == r) return {};
	var t = {};
	for (var n in r) if ({}.hasOwnProperty.call(r, n)) {
		if (-1 !== e.indexOf(n)) continue;
		t[n] = r[n];
	}
	return t;
}
/**
* @param {Row[]|Object[]|Sheet[]} arg1
* @param {object} [arg2] — If `arg1` is `Row[]`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
* @param {object} [arg3] — If `arg1` is `Row[]`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
* @returns {object} An object of shape `{ sheets: { data, objects, options }, options }`
*/
function getArguments(arg1, arg2, arg3) {
	if (Array.isArray(arg1)) {
		if (isDataRows(arg1)) {
			if (Array.isArray(arg1[0]) && arg1[0].length > 0 && Array.isArray(arg1[0][0])) throw new Error("To write multiple sheets, pass an array of sheet objects");
			return singleSheet(arg1, null, arg2, arg3);
		}
		if (isObject(arg1[0])) {
			if (isObject(arg2) && isColumnsForMapping(arg2.columns)) return singleSheet(null, arg1, arg2, arg3);
			return {
				sheets: arg1.map(function(_ref, i) {
					var data = _ref.data, objects = _ref.objects, sheetOptions = _objectWithoutProperties(_ref, _excluded);
					if (!data) throw new Error("No `data` for sheet #".concat(i + 1));
					if (sheetOptions.schema) throw new Error("Rename `schema` parameter to `columns`");
					return {
						data: objects ? mapObjectsToDataRows(objects, sheetOptions.columns) : data,
						options: sheetOptions
					};
				}),
				options: arg2 || {}
			};
		}
	}
	throw new Error("Invalid argument");
}
function isDataRows(array) {
	return array.length === 0 || Array.isArray(array[0]);
}
function singleSheet(data, objects, sheetOptions, options) {
	return {
		sheets: [{
			data: objects ? mapObjectsToDataRows(objects, sheetOptions.columns) : data,
			options: sheetOptions || {}
		}],
		options: options || {}
	};
}
// node_modules/write-excel-file/modules/xml/findElementsNonRecursive_.js
/**
* Finds elements in valid XML markup.
* Caveat: Every time it finds an element, it doesn't "step into" it but rather "steps over" it.
* @param {string} xml — XML markup
* @param {string} [options.tagName] — The name of the element to find
* @param {boolean} [options.stopAfterFirstMatch] — If `true`, will only return a single result.
* @returns {object[]} — Found elements, each element represented by an object with propeties: `{ openingTagStartIndex: number, openingTagEndIndex: number, openingTagAttributes: object, selfClosingTag?: boolean, closingTagStartIndex?: number, closingTagEndIndex?: number }`
*/
function findElementsNonRecursive_(xml) {
	var _ref = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, tagName = _ref.tagName, stopAfterFirstMatch = _ref.stopAfterFirstMatch;
	var openingTagRegExp = new RegExp(getOpeningTagRegExpPattern(tagName), stopAfterFirstMatch ? void 0 : "g");
	var results = [];
	var openingTagMatch;
	while ((openingTagMatch = openingTagRegExp.exec(xml)) !== null) {
		var openingTag = openingTagMatch[0];
		var openingTagName = tagName || openingTagMatch[1];
		var attributes = {};
		var attributeRegExp = /* @__PURE__ */ new RegExp("\\s+([^\\s=>]+)(?:=\"([^\\s=>]+)\")", "g");
		var attributeMatch = void 0;
		while ((attributeMatch = attributeRegExp.exec(openingTag)) !== null) attributes[attributeMatch[1]] = attributeMatch[2];
		var result = {
			tagName: openingTagName,
			openingTagStartIndex: openingTagMatch.index,
			openingTagEndIndex: openingTagMatch.index + openingTag.length - 1,
			openingTagAttributes: attributes,
			selfClosingTag: false,
			closingTagStartIndex: void 0,
			closingTagEndIndex: void 0
		};
		if (openingTag[openingTag.length - 2] === "/") result.selfClosingTag = true;
		else {
			var closingTagPosition = findClosingTagPosition(xml, result.openingTagEndIndex + 1, openingTagName);
			if (!closingTagPosition) throw new Error("Invalid XML: No closing tag: </".concat(openingTagName, ">"));
			result.closingTagStartIndex = closingTagPosition[0];
			result.closingTagEndIndex = closingTagPosition[1];
		}
		results.push(result);
		if (stopAfterFirstMatch) break;
		if (result.selfClosingTag) openingTagRegExp.lastIndex = result.openingTagEndIndex + 1;
		else openingTagRegExp.lastIndex = result.closingTagEndIndex + 1;
	}
	return results;
}
function findClosingTagPosition(xml, startFromIndex, tagName) {
	var openingOrClosingTagRegExp = new RegExp("<(/)?" + tagName + "(?:\\s+[^>]+|/)?>", "g");
	openingOrClosingTagRegExp.lastIndex = startFromIndex;
	var nestingLevel = 0;
	var openingOrClosingTagMatch;
	while ((openingOrClosingTagMatch = openingOrClosingTagRegExp.exec(xml)) !== null) {
		var openingOrClosingTag = openingOrClosingTagMatch[0];
		if (openingOrClosingTagMatch[1]) {
			if (nestingLevel > 0) nestingLevel--;
			else return [openingOrClosingTagMatch.index, openingOrClosingTagMatch.index + openingOrClosingTag.length - 1];
		} else nestingLevel++;
	}
}
function getOpeningTagRegExpPattern(tagName) {
	return "<" + (tagName || "([^\\s/>]+)") + "(?:\\s+[^>]+|/)?>";
}
// node_modules/write-excel-file/modules/xml/findElement.js
/**
* Finds a single element in valid XML markup.
* @param {string} xml — XML markup
* @param {string} tagName — The name of the element to find
* @returns {object|undefined} — A found element, represented by an object with propeties: `{ openingTagStartIndex: number, openingTagEndIndex: number, openingTagAttributes: object, selfClosingTag?: boolean, closingTagStartIndex?: number, closingTagEndIndex?: number }`
*/
function findElement(xml, tagName) {
	return findElementsNonRecursive_(xml, {
		tagName,
		stopAfterFirstMatch: true
	})[0];
}
// node_modules/write-excel-file/modules/xml/setMarkupInsideElement.js
/**
* Replaces the XML inside an `element` that was found in `xml` using `findElement()` function.
* @param {string} xml
* @param {FoundElement} element
* @param {string} [replacementXml]
* @returns {string}
*/
function setMarkupInsideElement(xml, element, replacementXml) {
	if (replacementXml) {
		if (element.selfClosingTag) return xml.slice(0, element.openingTagEndIndex - 1) + ">" + replacementXml + "</" + element.tagName + ">" + xml.slice(element.openingTagEndIndex + 1);
		return xml.slice(0, element.openingTagEndIndex + 1) + replacementXml + xml.slice(element.closingTagStartIndex);
	} else {
		if (element.selfClosingTag) return xml;
		return xml.slice(0, element.openingTagEndIndex) + "/>" + xml.slice(element.closingTagEndIndex + 1);
	}
}
// node_modules/write-excel-file/modules/xml/appendMarkupInsideElement.js
/**
* Appends XML inside an `element` that was found in `xml` using `findElement()` function.
* @param {string} xml
* @param {FoundElement} element
* @param {string} addedXml
* @returns {string}
*/
function appendMarkupInsideElement(xml, element, addedXml) {
	if (element.selfClosingTag) return setMarkupInsideElement(xml, element, addedXml);
	return xml.slice(0, element.closingTagStartIndex) + addedXml + xml.slice(element.closingTagStartIndex);
}
// node_modules/write-excel-file/modules/xml/getMarkupInsideElement.js
/**
* Returns the XML inside an `element` that was found in `xml` using `findElement()` function.
* @param {string} xml
* @param {FoundElement} element
* @returns {string}
*/
function getMarkupInsideElement(xml, element) {
	if (element.selfClosingTag) return "";
	return xml.substring(element.openingTagEndIndex + 1, element.closingTagStartIndex);
}
// node_modules/write-excel-file/modules/xml/applyEnclosingElementOffset.js
function applyEnclosingElementOffset(element, enclosingElement) {
	var enclosingElementOffset = enclosingElement.openingTagEndIndex + 1;
	element.openingTagStartIndex += enclosingElementOffset;
	element.openingTagEndIndex += enclosingElementOffset;
	if (!element.selfClosingTag) {
		element.closingTagStartIndex += enclosingElementOffset;
		element.closingTagEndIndex += enclosingElementOffset;
	}
}
// node_modules/write-excel-file/modules/xml/getChildElements.js
function _createForOfIteratorHelperLoose$7(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$7(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$7(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$7(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$7(r, a) : void 0;
	}
}
function _arrayLikeToArray$7(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
/**
* Returns all child elements of a given element.
* @param {string} xml — XML markup
* @param {object} element — A parent element that was previously found using `findElement()` function.
* @returns {object[]} — Child elements, each element represented by an object with propeties: `{ openingTagStartIndex: number, openingTagEndIndex: number, openingTagAttributes: object, selfClosingTag?: boolean, closingTagStartIndex?: number, closingTagEndIndex?: number }`
*/
function getChildElements(xml, element) {
	var children = findElementsNonRecursive_(getMarkupInsideElement(xml, element));
	for (var _iterator = _createForOfIteratorHelperLoose$7(children), _step; !(_step = _iterator()).done;) applyEnclosingElementOffset(_step.value, element);
	return children;
}
// node_modules/write-excel-file/modules/xml/prependMarkupInsideElement.js
/**
* Prepends XML inside an `element` that was found in `xml` using `findElement()` function.
* @param {string} xml
* @param {FoundElement} element
* @param {string} addedXml
* @returns {string}
*/
function prependMarkupInsideElement(xml, element, addedXml) {
	if (element.selfClosingTag) return setMarkupInsideElement(xml, element, addedXml);
	return xml.slice(0, element.openingTagEndIndex + 1) + addedXml + xml.slice(element.openingTagEndIndex + 1);
}
// node_modules/write-excel-file/modules/xlsx/helpers/orderOfSiblings.js
var orderOfSiblings_default = {
	"xl/workbook.xml": [["workbook", [
		"workbookPr",
		"bookViews",
		"sheets",
		"pivotCaches",
		"definedNames",
		"calcPr"
	]]],
	"xl/styles.xml": [["styleSheet", [
		"numFmts",
		"fonts",
		"fills",
		"borders",
		"cellStyleXfs",
		"cellXfs",
		"cellStyles",
		"dxfs",
		"tableStyles"
	]]],
	"xl/worksheets/sheet{id}.xml": [["worksheet", [
		"sheetPr",
		"dimension",
		"sheetViews",
		"sheetFormatPr",
		"cols",
		"sheetData",
		"sheetCalcPr",
		"sheetProtection",
		"protectedRanges",
		"scenarios",
		"autoFilter",
		"sortState",
		"dataConsolidate",
		"customSheetViews",
		"mergeCells",
		"phoneticPr",
		"conditionalFormatting",
		"dataValidations",
		"hyperlinks",
		"printOptions",
		"pageMargins",
		"pageSetup",
		"headerFooter",
		"rowBreaks",
		"colBreaks",
		"drawing",
		"legacyDrawing",
		"picture",
		"oleObjects",
		"controls",
		"tableParts",
		"extLst"
	]]]
};
// node_modules/write-excel-file/modules/xlsx/helpers/getOrderOfSiblings.js
/**
* Returns the order of siblings in a given `.xml` file inside given parent tag(s).
* @param {string} fileName
* @param {string[]} parentTagNames — Parent element tag names, from top to bottom.
* @returns {string[]}
*/
function getOrderOfSiblings(fileName) {
	var orderOfSiblings = orderOfSiblings_default[fileName];
	if (!orderOfSiblings) return;
	for (var _len = arguments.length, parentTagNames = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) parentTagNames[_key - 1] = arguments[_key];
	if (parentTagNames.length === 0) throw new Error("Parent element tag name(s) required");
	var _loop = function _loop() {
		var tagName = _parentTagNames[_i];
		var orderOfSiblingsMatchingElement = orderOfSiblings.find(function(element) {
			if (Array.isArray(element)) return element[0] === tagName;
			else return element === tagName;
		});
		if (!orderOfSiblingsMatchingElement) return { v: void 0 };
		if (Array.isArray(orderOfSiblingsMatchingElement)) orderOfSiblings = orderOfSiblingsMatchingElement[1];
		else return { v: void 0 };
	}, _ret;
	for (var _i = 0, _parentTagNames = parentTagNames; _i < _parentTagNames.length; _i++) {
		_ret = _loop();
		if (_ret) return _ret.v;
	}
	if (orderOfSiblings) return orderOfSiblings.map(function(element) {
		if (Array.isArray(element)) return element[0];
		else return element;
	});
}
// node_modules/write-excel-file/modules/xml/insertElementMarkupAccordingToOrderOfSiblings.js
function _createForOfIteratorHelperLoose$6(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$6(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$6(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$6(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$6(r, a) : void 0;
	}
}
function _arrayLikeToArray$6(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function insertElementMarkupAccordingToOrderOfSiblings(xml, elementMarkup, orderOfSiblings) {
	for (var _len = arguments.length, parentElementTagNames = new Array(_len > 3 ? _len - 3 : 0), _key = 3; _key < _len; _key++) parentElementTagNames[_key - 3] = arguments[_key];
	if (typeof orderOfSiblings === "string") {
		var fileName = elementMarkup;
		var topParentElementTagName = orderOfSiblings;
		elementMarkup = parentElementTagNames.pop();
		parentElementTagNames.unshift(topParentElementTagName);
		orderOfSiblings = getOrderOfSiblings.apply(void 0, [fileName].concat(parentElementTagNames));
	} else parentElementTagNames.reverse();
	if (parentElementTagNames.length === 0) throw new Error("Parent element tag name(s) required");
	var parentElement;
	var _loop = function _loop() {
		var parentElementTagName = _parentElementTagName[_i];
		if (parentElement) parentElement = getChildElements(xml, parentElement).find(function(_) {
			return _.tagName === parentElementTagName;
		});
		else parentElement = findElement(xml, parentElementTagName);
		if (!parentElement) throw new Error("Element not found: <".concat(parentElementTagName, ">"));
	};
	for (var _i = 0, _parentElementTagName = parentElementTagNames; _i < _parentElementTagName.length; _i++) _loop();
	var elementTagNameMatch = elementMarkup.match(TAG_NAME_REG_EXP);
	if (!elementTagNameMatch) throw new Error("No tag name found in: ".concat(elementMarkup));
	var elementTagName = elementTagNameMatch[1];
	if (!orderOfSiblings || orderOfSiblings.length < 2) return appendMarkupInsideElement(xml, parentElement, elementMarkup);
	var children = getChildElements(xml, parentElement);
	if (children.length === 0) return appendMarkupInsideElement(xml, parentElement, elementMarkup);
	var elementTagNameOrder = orderOfSiblings.indexOf(elementTagName);
	if (elementTagNameOrder < 0) return appendMarkupInsideElement(xml, parentElement, elementMarkup);
	var tagNamesBeforeElement = orderOfSiblings.slice(0, elementTagNameOrder).reverse();
	var _loop2 = function _loop2() {
		var tagName = _step.value;
		var precedingElement = children.find(function(_) {
			return _.tagName === tagName;
		});
		if (precedingElement) return { v: xml.slice(0, precedingElement.selfClosingTag ? precedingElement.openingTagEndIndex + 1 : precedingElement.closingTagEndIndex + 1) + elementMarkup + xml.slice(precedingElement.selfClosingTag ? precedingElement.openingTagEndIndex + 1 : precedingElement.closingTagEndIndex + 1) };
	}, _ret;
	for (var _iterator = _createForOfIteratorHelperLoose$6(tagNamesBeforeElement), _step; !(_step = _iterator()).done;) {
		_ret = _loop2();
		if (_ret) return _ret.v;
	}
	return prependMarkupInsideElement(xml, parentElement, elementMarkup);
}
var TAG_NAME_REG_EXP = new RegExp(getOpeningTagRegExpPattern());
// node_modules/write-excel-file/modules/xlsx/features/conditionalFormatting.js
function _createForOfIteratorHelperLoose$5(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$5(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$5(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$5(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$5(r, a) : void 0;
	}
}
function _arrayLikeToArray$5(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
var conditionalFormatting_default = { files: { transform: {
	"xl/worksheets/sheet{id}.xml": { transform: function transform(xml, sheetOptions, _ref) {
		_ref.sheetIndex;
		_ref.sheetId;
		var conditionalFormatting = sheetOptions.conditionalFormatting;
		if (conditionalFormatting) return insertElementMarkupAccordingToOrderOfSiblings(xml, "xl/worksheets/sheet{id}.xml", "worksheet", getConditionalFormattingRulesXml(conditionalFormatting));
		return xml;
	} },
	"xl/styles.xml": { insert: function insert(sheetsOptions) {
		var conditionalFormattingRulesWithStyleForSheets = sheetsOptions.map(function(sheetOptions) {
			return sheetOptions.conditionalFormatting;
		}).filter(Boolean).map(function(conditionalFormattingRulesForSheet) {
			return conditionalFormattingRulesForSheet.filter(function(rule) {
				return rule.style;
			});
		}).filter(function(conditionalFormattingRulesWithStyleForSheet) {
			return conditionalFormattingRulesWithStyleForSheet.length > 0;
		});
		if (conditionalFormattingRulesWithStyleForSheets.length > 0) return getConditionalFormattingStylesXml(conditionalFormattingRulesWithStyleForSheets);
	} }
} } };
function getConditionalFormattingRulesXml(conditionalFormattingRules) {
	var xml = "";
	var i = 0;
	for (var _iterator = _createForOfIteratorHelperLoose$5(conditionalFormattingRules), _step; !(_step = _iterator()).done;) {
		var conditionalFormattingRule = _step.value;
		var _conditionalFormattin = conditionalFormattingRule.cellRange, from = _conditionalFormattin.from, to = _conditionalFormattin.to;
		var cellRange = getCellAddress(from.row - 1, from.column - 1) + ":" + getCellAddress(to.row - 1, to.column - 1);
		xml += "<conditionalFormatting sqref=\"".concat(cellRange, "\">");
		var priority = i + 1;
		xml += createConditionalFormattingRuleElement(conditionalFormattingRule, priority);
		xml += "</conditionalFormatting>";
		i++;
	}
	return xml;
}
function createConditionalFormattingRuleElement(conditionalFormattingRule, priority) {
	var condition = conditionalFormattingRule.condition, dataBar = conditionalFormattingRule.dataBar, dxfId = conditionalFormattingRule.dxfId;
	if (condition) {
		var formula = condition.formula, operator = condition.operator, value = condition.value, value2 = condition.value2;
		if (formula) return "<cfRule type=\"expression\" dxfId=\"".concat(dxfId, "\" priority=\"").concat(priority, "\">") + "<formula>".concat(sanitizeTextContent(escapeXString(formula)), "</formula>") + "</cfRule>";
		if (operator) return "<cfRule type=\"cellIs\" operator=\"".concat(getXlsxOperatorName(operator), "\" dxfId=\"").concat(dxfId, "\" priority=\"").concat(priority, "\">") + "<formula>".concat(sanitizeTextContent(escapeXString(formatValue(value))), "</formula>") + (getXlsxOperatorName(operator) === "between" ? "<formula>".concat(sanitizeTextContent(escapeXString(formatValue(value2))), "</formula>") : "") + "</cfRule>";
	}
	if (dataBar) {
		var color = dataBar.color, showValue = dataBar.showValue;
		return "<cfRule type=\"dataBar\" priority=\"".concat(priority, "\">") + "<dataBar" + (showValue === false ? " showValue=\"0\"" : "") + "><cfvo type=\"min\"/><cfvo type=\"max\"/>" + "<color rgb=\"".concat(sanitizeAttributeValue(getXlsxColorForHexColor(color)), "\"/>") + "</dataBar></cfRule>";
	}
	throw new Error("Invalid conditional formatting rule:\n".concat(JSON.stringify(conditionalFormattingRule, null, 2)));
}
function formatValue(value) {
	if (typeof value === "string") return "\"" + value.replace(/"/g, "\"\"") + "\"";
	if (value instanceof Date) return String(convertDateToSerialNumber(value));
	return String(value);
}
function getXlsxOperatorName(operator) {
	switch (operator) {
		case "<": return "lessThan";
		case ">": return "greaterThan";
		case "<=": return "lessThanOrEqual";
		case ">=": return "greaterThanOrEqual";
		case "=": return "equal";
		case "!=": return "notEqual";
		case "...": return "between";
		default: throw new Error("Unknown conditional formatting operator: ".concat(operator));
	}
}
function getConditionalFormattingStylesXml(conditionalFormattingRulesForSheets) {
	var totalConditionalFormattingRulesCount = 0;
	for (var _iterator2 = _createForOfIteratorHelperLoose$5(conditionalFormattingRulesForSheets), _step2; !(_step2 = _iterator2()).done;) {
		var conditionalFormattingRulesForSheet = _step2.value;
		if (conditionalFormattingRulesForSheet) totalConditionalFormattingRulesCount += conditionalFormattingRulesForSheet.length;
	}
	var xml = "";
	xml += "<dxfs count=\"".concat(totalConditionalFormattingRulesCount, "\">");
	for (var _iterator3 = _createForOfIteratorHelperLoose$5(conditionalFormattingRulesForSheets), _step3; !(_step3 = _iterator3()).done;) {
		var _conditionalFormattingRulesForSheet = _step3.value;
		if (_conditionalFormattingRulesForSheet) for (var _iterator4 = _createForOfIteratorHelperLoose$5(_conditionalFormattingRulesForSheet), _step4; !(_step4 = _iterator4()).done;) {
			var _conditionalFormattin2 = _step4.value.style, fontFamily = _conditionalFormattin2.fontFamily, fontSize = _conditionalFormattin2.fontSize, fontWeight = _conditionalFormattin2.fontWeight, fontStyle = _conditionalFormattin2.fontStyle, textDecoration = _conditionalFormattin2.textDecoration, textColor = _conditionalFormattin2.textColor, backgroundColor = _conditionalFormattin2.backgroundColor, fillPatternStyle = _conditionalFormattin2.fillPatternStyle, fillPatternColor = _conditionalFormattin2.fillPatternColor, borderColor = _conditionalFormattin2.borderColor, borderStyle = _conditionalFormattin2.borderStyle, leftBorderColor = _conditionalFormattin2.leftBorderColor, leftBorderStyle = _conditionalFormattin2.leftBorderStyle, rightBorderColor = _conditionalFormattin2.rightBorderColor, rightBorderStyle = _conditionalFormattin2.rightBorderStyle, topBorderColor = _conditionalFormattin2.topBorderColor, topBorderStyle = _conditionalFormattin2.topBorderStyle, bottomBorderColor = _conditionalFormattin2.bottomBorderColor, bottomBorderStyle = _conditionalFormattin2.bottomBorderStyle;
			xml += "<dxf>";
			var font = {
				fontFamily,
				fontSize,
				fontWeight,
				fontStyle,
				textDecoration,
				textColor
			};
			if (hasFont(font)) {
				if (fontFamily) throw new Error("Conditional formatting: `fontFamily` not allowed");
				if (typeof fontSize === "number") throw new Error("Conditional formatting: `fontSize` not allowed");
				xml += getFontXml(font);
			}
			var fill = {
				backgroundColor,
				fillPatternStyle,
				fillPatternColor
			};
			if (hasFill(fill)) xml += getFillXml(fill, { conditionalFormatting: true });
			var border = {
				borderColor,
				borderStyle,
				leftBorderColor,
				leftBorderStyle,
				rightBorderColor,
				rightBorderStyle,
				topBorderColor,
				topBorderStyle,
				bottomBorderColor,
				bottomBorderStyle
			};
			if (hasBorder(border)) xml += getBorderXml(border);
			xml += "</dxf>";
		}
	}
	xml += "</dxfs>";
	return xml;
}
// node_modules/write-excel-file/modules/xlsx/helpers/getFileExtensionForContentType.js
function getFileExtensionForContentType(contentType) {
	if (!contentType) throw new Error("`contentType` required");
	var extension = contentType.toLowerCase().replace(/.*\//, "");
	if (!extension) throw new Error("Unsupported `contentType`: " + contentType);
	return extension;
}
// node_modules/write-excel-file/modules/xlsx/features/images.js
function _typeof$2(o) {
	"@babel/helpers - typeof";
	return _typeof$2 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof$2(o);
}
function _createForOfIteratorHelperLoose$4(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$4(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _toConsumableArray(r) {
	return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray$4(r) || _nonIterableSpread();
}
function _nonIterableSpread() {
	throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$4(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$4(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$4(r, a) : void 0;
	}
}
function _iterableToArray(r) {
	if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r);
}
function _arrayWithoutHoles(r) {
	if (Array.isArray(r)) return _arrayLikeToArray$4(r);
}
function _arrayLikeToArray$4(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function ownKeys$2(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread$2(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$2(Object(t), !0).forEach(function(r) {
			_defineProperty$2(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$2(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
function _defineProperty$2(e, r, t) {
	return (r = _toPropertyKey$2(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
function _toPropertyKey$2(t) {
	var i = _toPrimitive$2(t, "string");
	return "symbol" == _typeof$2(i) ? i : i + "";
}
function _toPrimitive$2(t, r) {
	if ("object" != _typeof$2(t) || !t) return t;
	var e = t[Symbol.toPrimitive];
	if (void 0 !== e) {
		var i = e.call(t, r || "default");
		if ("object" != _typeof$2(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === r ? String : Number)(t);
}
var images_default = { files: {
	transform: {
		"[Content_Types].xml": { insert: function insert(sheetsOptions) {
			var sheetsImages = sheetsOptions.map(function(sheetOptions) {
				return sheetOptions.images;
			});
			if (sheetsImages.some(Boolean)) return getContentTypesXml(sheetsImages);
		} },
		"xl/drawings/drawing{id}.xml": { insert: function insert(sheetOptions, _ref) {
			_ref.sheetIndex;
			_ref.sheetId;
			var images = sheetOptions.images;
			if (images) return getImagesDrawingXml({ images });
		} },
		"xl/drawings/_rels/drawing{id}.xml.rels": { insert: function insert(sheetOptions, _ref2) {
			var sheetIndex = _ref2.sheetIndex;
			_ref2.sheetId;
			var images = sheetOptions.images;
			if (images) return getImagesDrawingXmlRels({
				images,
				sheetIndex
			});
		} }
	},
	write: { files: function files(sheetsOptions, _ref3) {
		_ref3.read;
		var sheetsImages = sheetsOptions.map(function(sheetOptions) {
			return sheetOptions.images;
		});
		if (sheetsImages.some(Boolean)) return sheetsImages.map(function(images, sheetIndex) {
			if (images) return images.reduce(function(imagesContent, image, imageIndex) {
				return _objectSpread$2(_objectSpread$2({}, imagesContent), {}, _defineProperty$2({}, "xl/media/".concat(getImageFileName(image, {
					sheetIndex,
					imageIndex
				})), image.content));
			}, {});
			return {};
		}).reduce(function(allImagesContent, sheetImagesContent) {
			return _objectSpread$2(_objectSpread$2({}, allImagesContent), sheetImagesContent);
		}, {});
	} }
} };
function getContentTypesXml(sheetsImages) {
	var imagesFromAllSheets = sheetsImages.reduce(function(all, images) {
		return [].concat(_toConsumableArray(all), _toConsumableArray(images || []));
	}, []);
	var xml = "";
	for (var _iterator = _createForOfIteratorHelperLoose$4(getFileExtensionContentTypes(imagesFromAllSheets)), _step; !(_step = _iterator()).done;) {
		var _step$value = _step.value, fileExtension = _step$value.fileExtension, contentType = _step$value.contentType;
		xml += "<Default Extension=\"".concat(fileExtension, "\" ContentType=\"").concat(contentType, "\"/>");
	}
	return xml;
}
function getFileExtensionContentTypes(images) {
	var fileExtensionContentTypes = [];
	var addFileExtensionContentType = function addFileExtensionContentType(image) {
		var fileExtension = getFileExtensionForContentType(image.contentType);
		if (!fileExtensionContentTypes.find(function(_) {
			return _.fileExtension === fileExtension;
		})) fileExtensionContentTypes.push({
			fileExtension,
			contentType: image.contentType
		});
	};
	for (var _iterator2 = _createForOfIteratorHelperLoose$4(images), _step2; !(_step2 = _iterator2()).done;) addFileExtensionContentType(_step2.value);
	return fileExtensionContentTypes;
}
function getImageFileName(image, _ref4) {
	var sheetIndex = _ref4.sheetIndex, imageIndex = _ref4.imageIndex;
	var sheetNumber = sheetIndex + 1;
	var imageNumber = imageIndex + 1;
	return "sheet".concat(sheetNumber, "-image").concat(imageNumber, ".").concat(getFileExtensionForContentType(image.contentType));
}
function getImagesDrawingXml(_ref5) {
	var images = _ref5.images;
	var xml = "";
	var i = 0;
	var _loop = function _loop() {
		var image = _step3.value;
		var imageId = i + 1;
		var pxToEmu = function pxToEmu(px) {
			return pxToEmu_(px, image.dpi);
		};
		xml += "<xdr:oneCellAnchor>";
		xml += "<xdr:from>";
		xml += "<xdr:col>".concat(image.anchor.column - 1, "</xdr:col>");
		xml += "<xdr:colOff>".concat(typeof image.offsetX === "number" ? pxToEmu(image.offsetX) : 0, "</xdr:colOff>");
		xml += "<xdr:row>".concat(image.anchor.row - 1, "</xdr:row>");
		xml += "<xdr:rowOff>".concat(typeof image.offsetY === "number" ? pxToEmu(image.offsetY) : 0, "</xdr:rowOff>");
		xml += "</xdr:from>";
		xml += "<xdr:ext cx=\"".concat(pxToEmu(image.width), "\" cy=\"").concat(pxToEmu(image.height), "\"/>");
		xml += "<xdr:pic>";
		xml += "<xdr:nvPicPr>";
		xml += "<xdr:cNvPr id=\"".concat(imageId, "\" name=\"").concat(image.title ? sanitizeAttributeValue(image.title) : "Picture " + imageId, "\" descr=\"").concat(image.description ? sanitizeAttributeValue(image.description) : "", "\"/>");
		xml += "<xdr:cNvPicPr>";
		xml += "<a:picLocks noChangeAspect=\"1\"/>";
		xml += "</xdr:cNvPicPr>";
		xml += "</xdr:nvPicPr>";
		xml += "<xdr:blipFill>";
		xml += "<a:blip xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" r:embed=\"rId-image-".concat(imageId, "\" cstate=\"print\"/>");
		xml += "<a:stretch>";
		xml += "<a:fillRect/>";
		xml += "</a:stretch>";
		xml += "</xdr:blipFill>";
		xml += "<xdr:spPr>";
		xml += "<a:prstGeom prst=\"rect\">";
		xml += "<a:avLst/>";
		xml += "</a:prstGeom>";
		xml += "</xdr:spPr>";
		xml += "</xdr:pic>";
		xml += "<xdr:clientData/>";
		xml += "</xdr:oneCellAnchor>";
		i++;
	};
	for (var _iterator3 = _createForOfIteratorHelperLoose$4(images), _step3; !(_step3 = _iterator3()).done;) _loop();
	return xml;
}
function getImagesDrawingXmlRels(_ref6) {
	var images = _ref6.images, sheetIndex = _ref6.sheetIndex;
	return images.map(function(image, i) {
		var imageId = i + 1;
		return "<Relationship Id=\"rId-image-".concat(imageId, "\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/image\" Target=\"../media/").concat(getImageFileName(image, {
			sheetIndex,
			imageIndex: i
		}), "\"/>");
	}).join("");
}
var DEFAULT_DISPLAY_DPI = 96;
var DEFAULT_IMAGE_DPI = 96;
function pxToEmu_(px, imageDpi) {
	var displayDpi = DEFAULT_DISPLAY_DPI;
	return Math.round(px * 9525 * (DEFAULT_DISPLAY_DPI / displayDpi) * (DEFAULT_IMAGE_DPI / imageDpi));
}
// node_modules/write-excel-file/modules/xml/replaceElement.js
/**
* Replaces an `element` that was found in `xml` using `findElement()` function with a given `replacementXml` markup.
* @param {string} xml
* @param {FoundElement} element
* @param {string} replacementXml
* @returns {string}
*/
function replaceElement(xml, element, replacementXml) {
	if (element.selfClosingTag) return xml.slice(0, element.openingTagStartIndex) + replacementXml + xml.slice(element.openingTagEndIndex + 1);
	return xml.slice(0, element.openingTagStartIndex) + replacementXml + xml.slice(element.closingTagEndIndex + 1);
}
// node_modules/write-excel-file/modules/xml/findElementInsideElement.js
/**
* Finds a single element in valid XML markup within bounds of a given element that was previously found using `findElement()` function.
* @param {string} xml — XML markup
* @param {string} tagName — The name of the element to find
* @param {object} enclosingElement — An enclosing element that was previously found using `findElement()` function.
* @returns {object|undefined} — A found element, represented by an object with propeties: `{ openingTagStartIndex: number, openingTagEndIndex: number, openingTagAttributes: object, selfClosingTag?: boolean, closingTagStartIndex?: number, closingTagEndIndex?: number }`
*/
function findElementInsideElement(xml, tagName, enclosingElement) {
	var element = findElement(getMarkupInsideElement(xml, enclosingElement), tagName);
	if (element) {
		applyEnclosingElementOffset(element, enclosingElement);
		return element;
	}
}
// node_modules/write-excel-file/modules/xlsx/features/stickyRowsOrColumns.js
var stickyRowsOrColumns_default = { files: { transform: {
	"xl/worksheets/sheet{id}.xml": { transform: function transform(xml, sheetOptions, _ref) {
		var sheetIndex = _ref.sheetIndex, sheetId = _ref.sheetId;
		if (hasStickyRowsOrColumns(sheetOptions)) {
			var stickyRowsCount = sheetOptions.stickyRowsCount, stickyColumnsCount = sheetOptions.stickyColumnsCount;
			var paneAttributes = {
				ySplit: stickyRowsCount || 0,
				xSplit: stickyColumnsCount || 0,
				topLeftCell: getCellAddress(stickyRowsCount || 0, stickyColumnsCount || 0),
				activePane: "bottomRight",
				state: "frozen"
			};
			var sheetViewElement = findElement(xml, "sheetView");
			if (sheetViewElement) {
				var paneElement = findElementInsideElement(xml, "pane", sheetViewElement);
				var paneXml = getSelfClosingTagMarkup("pane", paneAttributes);
				if (paneElement) xml = replaceElement(xml, paneElement, paneXml);
				else xml = appendMarkupInsideElement(xml, sheetViewElement, paneXml);
			} else {
				if (findElement(xml, "sheetViews")) throw new Error("xl/worksheets/sheet".concat(sheetId, ".xml: <sheetView/> not found"));
				var sheetViewAttributes = {
					tabSelected: sheetIndex === 0 ? 1 : 0,
					workbookViewId: 0
				};
				var sheetViewsXml = getOpeningTagMarkup("sheetViews") + getOpeningTagMarkup("sheetView", sheetViewAttributes) + getSelfClosingTagMarkup("pane", paneAttributes) + getClosingTagMarkup("sheetView", sheetViewAttributes) + getClosingTagMarkup("sheetViews");
				findElement(xml, "worksheet");
				xml = insertElementMarkupAccordingToOrderOfSiblings(xml, "xl/worksheets/sheet{id}.xml", "worksheet", sheetViewsXml);
			}
		}
		return xml;
	} },
	"xl/workbook.xml": { transform: function transform(xml, sheetsOptions) {
		if (sheetsOptions.some(hasStickyRowsOrColumns)) {
			if (!findElement(xml, "workbookView")) {
				if (findElement(xml, "bookViews")) throw new Error("xl/workbook.xml: <workbookView/> not found");
				return insertElementMarkupAccordingToOrderOfSiblings(xml, "xl/workbook.xml", "workbook", "<bookViews><workbookView/></bookViews>");
			}
		}
		return xml;
	} }
} } };
function hasStickyRowsOrColumns(sheetOptions) {
	return Boolean(sheetOptions.stickyRowsCount) || Boolean(sheetOptions.stickyColumnsCount);
}
// node_modules/write-excel-file/modules/xlsx/features/autoFilter.js
function _createForOfIteratorHelperLoose$3(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$3(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$3(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$3(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$3(r, a) : void 0;
	}
}
function _arrayLikeToArray$3(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
var autoFilter_default = { files: { transform: {
	"xl/worksheets/sheet{id}.xml": { transform: function transform(xml, sheetOptions, _ref) {
		_ref.sheetIndex;
		var autoFilter = sheetOptions.autoFilter;
		if (autoFilter) return insertElementMarkupAccordingToOrderOfSiblings(xml, "xl/worksheets/sheet{id}.xml", "worksheet", "<autoFilter ref=\"".concat(getAutoFilterCellRange(autoFilter, sheetOptions, false), "\"/>"));
		return xml;
	} },
	"xl/workbook.xml": {
		needsRowCounts: true,
		transform: function transform(xml, sheetsOptions) {
			var autoFilterDefinedNamesXml = getDefinedNamesXmlForAutoFilter(sheetsOptions);
			if (autoFilterDefinedNamesXml) {
				var definedNamesElement = findElement(xml, "definedNames");
				if (definedNamesElement) return appendMarkupInsideElement(xml, definedNamesElement, autoFilterDefinedNamesXml);
				return insertElementMarkupAccordingToOrderOfSiblings(xml, "xl/workbook.xml", "workbook", "<definedNames>".concat(autoFilterDefinedNamesXml, "</definedNames>"));
			}
			return xml;
		}
	}
} } };
function normalizeAutoFilterOptions(autoFilter, sheetOptions) {
	if (autoFilter === true) return {
		from: {
			row: 1,
			column: 1
		},
		to: {
			row: getRowCount(sheetOptions) || 1,
			column: getColumnCountInHeaderRow(sheetOptions) || 1
		}
	};
	return autoFilter;
}
function getRowCount(sheetOptions) {
	var rowCount = sheetOptions.rowCount;
	if (isNaN(rowCount)) throw new Error("Row count unknown");
	return rowCount;
}
function getColumnCountInHeaderRow(sheetOptions) {
	if (sheetOptions.columns && isColumnsForMapping(sheetOptions.columns)) return sheetOptions.columns.length;
	throw new Error("Column count unknown");
}
function getDefinedNamesXmlForAutoFilter(sheetsOptions) {
	var xml = "";
	var sheetIndex = 0;
	for (var _iterator = _createForOfIteratorHelperLoose$3(sheetsOptions), _step; !(_step = _iterator()).done;) {
		var sheetOptions = _step.value;
		var autoFilter = sheetOptions.autoFilter, sheet = sheetOptions.sheet;
		if (autoFilter) {
			xml += "<definedName name=\"_xlnm._FilterDatabase\" localSheetId=\"".concat(sheetIndex, "\" hidden=\"1\">");
			xml += sanitizeTextContent(escapeXString("'".concat(sheet.replace(/'/g, "''"), "'!").concat(getAutoFilterCellRange(autoFilter, sheetOptions, true))));
			xml += "</definedName>";
		}
		sheetIndex++;
	}
	return xml;
}
function getAutoFilterCellRange(autoFilter, sheetOptions, useAbsoluteReferences) {
	autoFilter = normalizeAutoFilterOptions(autoFilter, sheetOptions);
	var fromCell = getCellAddress(autoFilter.from.row - 1, autoFilter.from.column - 1, useAbsoluteReferences, useAbsoluteReferences);
	var toCell = getCellAddress(autoFilter.to.row - 1, autoFilter.to.column - 1, useAbsoluteReferences, useAbsoluteReferences);
	return fromCell + ":" + toCell;
}
// node_modules/write-excel-file/modules/xlsx/getFeatures.js
function getFeatures(customFeatures) {
	var features = [];
	features.push(conditionalFormatting_default);
	features.push(images_default);
	features.push(stickyRowsOrColumns_default);
	features.push(autoFilter_default);
	if (customFeatures) {
		customFeatures.forEach(validateFeature);
		features = features.concat(customFeatures);
	}
	return features;
}
var TRANSFORMABLE_FILES = [
	"[Content_Types].xml",
	"_rels/.rels",
	"xl/styles.xml",
	"xl/workbook.xml",
	"xl/_rels/workbook.xml.rels",
	"xl/worksheets/sheet{id}.xml",
	"xl/worksheets/_rels/sheet{id}.xml.rels",
	"xl/drawings/drawing{id}.xml",
	"xl/drawings/_rels/drawing{id}.xml.rels"
];
function validateFeature(feature) {
	if (feature.files && feature.files.transform) for (var _i = 0, _Object$keys = Object.keys(feature.files.transform); _i < _Object$keys.length; _i++) {
		var key = _Object$keys[_i];
		if (TRANSFORMABLE_FILES.indexOf(key) < 0) throw new Error("Unknown file to transform: ".concat(key));
	}
}
// node_modules/write-excel-file/modules/xlsx/initializeSharedStrings.js
function initializeSharedStrings() {
	var sharedStrings = [];
	var sharedStringIdByString = Object.create(null);
	return {
		getSharedStrings: function getSharedStrings() {
			return sharedStrings;
		},
		findOrCreateSharedString: function findOrCreateSharedString(string) {
			var id = sharedStringIdByString[string];
			if (id === void 0) {
				id = sharedStrings.length;
				sharedStringIdByString[string] = id;
				sharedStrings.push(string);
			}
			return id;
		}
	};
}
// node_modules/write-excel-file/modules/xlsx/validateSheetNames.js
function _createForOfIteratorHelperLoose$2(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$2(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$2(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$2(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$2(r, a) : void 0;
	}
}
function _arrayLikeToArray$2(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function validateSheetNames(sheetNames) {
	for (var _iterator = _createForOfIteratorHelperLoose$2(sheetNames), _step; !(_step = _iterator()).done;) validateSheetName(_step.value);
	validateSheetNamesUniqueness(sheetNames);
}
var ILLEGAL_CHARACTERS_IN_SHEET_NAME = /[\[\]\/\\:*?]+/;
function validateSheetName(sheetName) {
	if (!sheetName) throw new Error("Sheet name is \"\"");
	if (sheetName.length > 31) throw new Error("Sheet name too long (> 31): \"".concat(sheetName, "\""));
	if (ILLEGAL_CHARACTERS_IN_SHEET_NAME.test(sheetName)) throw new Error("Sheet name has illegal chars: \"".concat(sheetName, "\""));
	if (sheetName[0] === "'" || sheetName[sheetName.length - 1] === "'") throw new Error("Sheet name starts or ends with an apostrophe: \"".concat(sheetName, "\""));
}
function validateSheetNamesUniqueness(sheetNames) {
	var lowerCaseSheetNames = sheetNames.map(function(_) {
		return _.toLowerCase();
	});
	var i = 0;
	while (i < sheetNames.length) {
		if (lowerCaseSheetNames.indexOf(sheetNames[i].toLowerCase()) !== i) throw new Error("Duplicate sheet name: \"".concat(sheetNames[i], "\""));
		i++;
	}
}
// node_modules/write-excel-file/modules/xlsx/initializeSheets.js
function initializeSheets(sheetsData, sheetsOptions, globalOptions) {
	var _initializeSharedStri = initializeSharedStrings(), getSharedStrings = _initializeSharedStri.getSharedStrings, findOrCreateSharedString = _initializeSharedStri.findOrCreateSharedString;
	var defaultFont = getDefaultFont(globalOptions);
	var _initializeStyles = initializeStyles(defaultFont), getCellStyles = _initializeStyles.getCellStyles, findOrCreateCellStyle = _initializeStyles.findOrCreateCellStyle;
	var sheetNames = sheetsOptions.map(function(sheetOptions) {
		return sheetOptions.sheet;
	});
	validateSheetNames(sheetNames);
	var sheetXmlParameters = [];
	var sheetIndex = 0;
	while (sheetIndex < sheetNames.length) {
		sheetXmlParameters.push({
			sheetData: sheetsData[sheetIndex],
			sheetOptions: sheetsOptions[sheetIndex],
			sheetIndex,
			sheetId: getSheetId(sheetIndex),
			hasDefaultFont: Boolean(defaultFont),
			findOrCreateCellStyle,
			findOrCreateSharedString
		});
		sheetIndex++;
	}
	return {
		sheets: sheetNames.map(function(sheetName, _i) {
			var sheetIndex = _i;
			return {
				sheetId: getSheetId(sheetIndex),
				sheetName,
				sheetXmlParameters: sheetXmlParameters[sheetIndex]
			};
		}),
		getSharedStrings,
		getCellStyles
	};
}
function getSheetId(sheetIndex) {
	return String(sheetIndex + 1);
}
function getDefaultFont(globalOptions) {
	var fontFamily = globalOptions.fontFamily, fontSize = globalOptions.fontSize;
	if (fontFamily || typeof fontSize === "number") return {
		fontFamily,
		fontSize
	};
}
// node_modules/write-excel-file/modules/xlsx/helpers/features/getWrittenFiles.js
function _typeof$1(o) {
	"@babel/helpers - typeof";
	return _typeof$1 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof$1(o);
}
function ownKeys$1(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread$1(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$1(Object(t), !0).forEach(function(r) {
			_defineProperty$1(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$1(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
function _defineProperty$1(e, r, t) {
	return (r = _toPropertyKey$1(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
function _toPropertyKey$1(t) {
	var i = _toPrimitive$1(t, "string");
	return "symbol" == _typeof$1(i) ? i : i + "";
}
function _toPrimitive$1(t, r) {
	if ("object" != _typeof$1(t) || !t) return t;
	var e = t[Symbol.toPrimitive];
	if (void 0 !== e) {
		var i = e.call(t, r || "default");
		if ("object" != _typeof$1(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === r ? String : Number)(t);
}
function _createForOfIteratorHelperLoose$1(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray$1(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray$1(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$1(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$1(r, a) : void 0;
	}
}
function _arrayLikeToArray$1(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function getWrittenFiles(features, sheetsOptions, _ref) {
	var read = _ref.read;
	var writtenFiles = {};
	for (var _iterator = _createForOfIteratorHelperLoose$1(features), _step; !(_step = _iterator()).done;) {
		var feature = _step.value;
		if (feature.files && feature.files.write) {
			if (feature.files.write.files) {
				var files = feature.files.write.files(sheetsOptions, { read });
				if (files) writtenFiles = _objectSpread$1(_objectSpread$1({}, writtenFiles), files);
			}
		}
	}
	return writtenFiles;
}
// node_modules/write-excel-file/modules/xlsx/generateXlsxFileContents.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}
function ownKeys(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
function _defineProperty(e, r, t) {
	return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
function _toPropertyKey(t) {
	var i = _toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}
function _toPrimitive(t, r) {
	if ("object" != _typeof(t) || !t) return t;
	var e = t[Symbol.toPrimitive];
	if (void 0 !== e) {
		var i = e.call(t, r || "default");
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === r ? String : Number)(t);
}
function _createForOfIteratorHelperLoose(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (t) return (t = t.call(r)).next.bind(t);
	if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) {
		t && (r = t);
		var o = 0;
		return function() {
			return o >= r.length ? { done: !0 } : {
				done: !1,
				value: r[o++]
			};
		};
	}
	throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _unsupportedIterableToArray(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
	}
}
function _arrayLikeToArray(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
/**
* Creates the contents of the files that the `*.xlsx` file (archive) will consist of.
* @param {SheetData|Object[]|Sheet[]} arg1 — The first argument of the `writeExcelFile()` function call.
* @param {object} arg2 — The second argument of the `writeExcelFile()` function call. For example, if `arg1` is `SheetData` then `arg2` is `SheetOptions` and `arg3` is `Options`. Or, if `arg1` is `Sheet[]` then `arg2` is `Options`.
* @param {object} [arg3] — The third argument of the `writeExcelFile()` function call. For example, if `arg1` is `SheetData` then `arg2` is `SheetOptions` and `arg3` is `Options`. Or, if `arg1` is `Sheet[]` then `arg2` is `Options`.
* @return {Record<string,string|Blob>} A map of files that exist inside an `.xlsx` file.
*/
function generateXlsxFileContents(arg1, arg2, arg3) {
	var _getArguments = getArguments(arg1, arg2, arg3), sheetsDataAndOptions = _getArguments.sheets, options = _getArguments.options;
	var sheetsData = sheetsDataAndOptions.map(function(sheet) {
		return sheet.data;
	});
	var sheetsOptions = sheetsDataAndOptions.map(function(sheet) {
		return sheet.options;
	});
	sheetsOptions = setSheetNames(sheetsOptions);
	sheetsOptions = generateUniqueStyleIdsForConditionalFormattingRules(sheetsOptions);
	sheetsOptions = setRowCounts(sheetsOptions, sheetsData);
	var features = getFeatures(options.features);
	var files = {};
	var readFile = function readFile(path) {
		return files[path];
	};
	var writeFiles = function writeFiles(filesToWrite) {
		for (var _i = 0, _Object$keys = Object.keys(filesToWrite); _i < _Object$keys.length; _i++) {
			var path = _Object$keys[_i];
			validateFilePath(path);
			validateFileContent(path, filesToWrite[path]);
			files[path] = filesToWrite[path];
		}
	};
	var _initializeSheets = initializeSheets(sheetsData, sheetsOptions, options), sheets = _initializeSheets.sheets, getSharedStrings = _initializeSheets.getSharedStrings, getCellStyles = _initializeSheets.getCellStyles;
	files["[Content_Types].xml"] = generateContentTypesXml(sheets.map(function(_) {
		return _.sheetId;
	}), features, sheetsOptions);
	files["_rels/.rels"] = generateRelsXml(features, sheetsOptions);
	files["xl/_rels/workbook.xml.rels"] = generateWorkbookXmlRels(sheets.map(function(_) {
		return _.sheetId;
	}), features, sheetsOptions);
	files["xl/workbook.xml"] = generateWorkbookXml(sheets.map(function(_ref) {
		return {
			sheetId: _ref.sheetId,
			sheetName: _ref.sheetName
		};
	}), features, sheetsOptions);
	var sheetIndex = 0;
	for (var _iterator = _createForOfIteratorHelperLoose(sheets), _step; !(_step = _iterator()).done;) {
		var _step$value = _step.value, sheetId = _step$value.sheetId, sheetXmlParameters = _step$value.sheetXmlParameters;
		var sheetOptions = sheetsOptions[sheetIndex];
		var drawingXml = generateDrawingXml(sheetIndex, sheetId, sheetOptions, features);
		var drawingIsEmpty = drawingXml === DRAWING_XML_START + DRAWING_XML_END;
		if (drawingIsEmpty) removeSubstringFromTextFile(files, "[Content_Types].xml", getDrawingContentTypeXml(sheetId));
		else {
			files["xl/drawings/drawing".concat(sheetId, ".xml")] = drawingXml;
			files["xl/drawings/_rels/drawing".concat(sheetId, ".xml.rels")] = generateDrawingXmlRels(sheetIndex, sheetId, sheetOptions, features);
		}
		files["xl/worksheets/sheet".concat(sheetId, ".xml")] = generateSheetXml(sheetXmlParameters, drawingIsEmpty, features);
		files["xl/worksheets/_rels/sheet".concat(sheetId, ".xml.rels")] = generateSheetXmlRels(sheetIndex, sheetId, sheetOptions, drawingIsEmpty, features);
		sheetIndex++;
	}
	writeFiles(getWrittenFiles(features, sheetsOptions, { read: readFile }));
	files["xl/styles.xml"] = generateStylesXml(getCellStyles(), sheetsOptions, features);
	files["xl/sharedStrings.xml"] = generateSharedStringsXml(getSharedStrings());
	return files;
}
function removeSubstringFromTextFile(files, key, substring) {
	files[key] = files[key].replace(substring, "");
}
function validateFilePath(path) {
	if (path[0] === "/") throw new Error("File path must not start with a slash (/)");
}
function validateFileContent(path, content) {
	if (!content) throw new Error("File `content` not specified: ".concat(path));
}
function setSheetNames(sheetsOptions) {
	return sheetsOptions.map(function(sheetOptions, sheetIndex) {
		return _objectSpread(_objectSpread({}, sheetOptions), {}, { sheet: sheetOptions.sheet || "Sheet".concat(sheetIndex + 1) });
	});
}
function generateUniqueStyleIdsForConditionalFormattingRules(sheetsOptions) {
	var spreadsheetWideIndexOfStyleElement = 0;
	return sheetsOptions.map(function(sheetOptions) {
		return _objectSpread(_objectSpread({}, sheetOptions), {}, { conditionalFormatting: sheetOptions.conditionalFormatting && sheetOptions.conditionalFormatting.map(function(conditionalFormattingRule) {
			return _objectSpread(_objectSpread({}, conditionalFormattingRule), {}, { dxfId: conditionalFormattingRule.style ? spreadsheetWideIndexOfStyleElement++ : -1 });
		}) });
	});
}
function setRowCounts(sheetsOptions, sheetsData) {
	return sheetsOptions.map(function(sheetOptions, sheetIndex) {
		return _objectSpread(_objectSpread({}, sheetOptions), {}, { rowCount: sheetsData[sheetIndex].length });
	});
}
// node_modules/write-excel-file/modules/export/writeXlsxFileUniversal.js
/**
* @return {Promise<ArrayBuffer>}
*/
function generateXlsxFile(arg1, arg2, arg3, convertFileContentToUint8Array, createZipArchiveAsArrayBuffer) {
	return convertFilesContentToUint8Arrays(generateXlsxFileContents(arg1, arg2, arg3), convertFileContentToUint8Array).then(createZipArchiveAsArrayBuffer);
}
/**
* Generates an *.xlsx file "synchronously".
* @return {Promise<ArrayBuffer>}
*/
function generateXlsxFileSync(arg1, arg2, arg3, convertFileContentToUint8Array) {
	return generateXlsxFile(arg1, arg2, arg3, convertFileContentToUint8Array, zipToArrayBufferSync);
}
/**
* Generates an *.xlsx file "asynchronously".
* @return {Promise<ArrayBuffer>}
*/
function generateXlsxFileAsync(arg1, arg2, arg3, convertFileContentToUint8Array) {
	return generateXlsxFile(arg1, arg2, arg3, convertFileContentToUint8Array, zipToArrayBuffer);
}
// node_modules/write-excel-file/modules/export/convertFileContentToUint8ArrayBrowser.js
/**
* Converts file content to a `Uint8Array`.
* @param {File|Blob|ArrayBuffer} fileContent
* @returns {Promise<Uint8Array>}
*/
function convertFileContentToUint8Array(fileContent) {
	if (fileContent instanceof File) return fileContent.arrayBuffer().then(arrayBufferToUint8Array);
	if (fileContent instanceof Blob) return fileContent.arrayBuffer().then(arrayBufferToUint8Array);
	if (fileContent instanceof ArrayBuffer) return Promise.resolve(arrayBufferToUint8Array(fileContent));
	throw new Error("Unsupported file content type. Expected: `File`, `Blob` or `ArrayBuffer`");
}
function arrayBufferToUint8Array(arrayBuffer) {
	return new Uint8Array(arrayBuffer);
}
// node_modules/write-excel-file/modules/export/downloadBlob.js
function downloadBlob(blob, filename) {
	var url = URL.createObjectURL(blob);
	var a = document.createElement("a");
	a.style.display = "none";
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	setTimeout(function() {
		URL.revokeObjectURL(url);
		document.body.removeChild(a);
	}, 100);
}
// node_modules/write-excel-file/modules/export/writeXlsxFileBrowser.js
/**
* Creates an `*.xlsx` file.
* @param {SheetData|Object[]|Sheet[]} arg1
* @param {object} arg2 — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
* @param {object} [arg3] — If `arg1` is `SheetData`, `arg2` is `SheetOptions` and `arg3` is `Options`. If `arg1` is `Sheet[]`, `arg2` is `Options`.
* @returns {object} Returns an object with `async` methods: `toBlob()`, `toFile(fileName)`.
*/
function writeXlsxFile(arg1, arg2, arg3) {
	var dontUseWorkers = arg2 && arg2.worker === false || arg3 && arg3.worker === false;
	var createArrayBuffer = function createArrayBuffer() {
		return (dontUseWorkers ? generateXlsxFileSync : generateXlsxFileAsync)(arg1, arg2, arg3, convertFileContentToUint8Array);
	};
	var createBlob = function createBlob() {
		return createArrayBuffer().then(convertArrayBufferToXlsxBlob);
	};
	return {
		toArrayBuffer: createArrayBuffer,
		toBlob: createBlob,
		toFile: function toFile(fileName) {
			return createBlob().then(function(blob) {
				downloadBlob(blob, fileName);
			});
		}
	};
}
// src/lib/exportCatalog.ts
function csvEscape(value) {
	const str = String(value ?? "").replace(/\r?\n/g, " ").trim();
	if (/[",;]/.test(str)) return `"${str.replace(/"/g, "\"\"")}"`;
	return str;
}
function triggerDownload(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
function exportCatalogJson(payload, dateTag) {
	triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }), `bazarx-catalog-${dateTag}.json`);
}
function flattenProducts(products) {
	return products.map((p) => {
		const ru = p.translations?.ru;
		const specs = (ru?.specs || []).map((s) => `${s.key}: ${s.value}`).join(" | ");
		return {
			sku: p.sku || "",
			title: ru?.title || p.brand || "",
			brand: p.brand || "",
			model: p.model || "",
			price: Number(p.price) || 0,
			currency: p.currency || "TJS",
			condition: p.condition || "NEW",
			availability: p.availability || "IN_STOCK",
			status: p.moderationStatus || "",
			active: p.isActive ? "YES" : "NO",
			views: Number(p.viewsCount) || 0,
			contacts: Number(p.contactClicks) || 0,
			favorites: Number(p.favoriteCount) || 0,
			rating: Number(p.avgRating) || 0,
			reviews: Number(p.reviewCount) || 0,
			city: p.city || "",
			country: p.country || "",
			specs,
			description: (ru?.description || "").replace(/\r?\n/g, " "),
			createdAt: p.createdAt ? p.createdAt.slice(0, 10) : ""
		};
	});
}
function exportCatalogCsv(products, dateTag) {
	const rows = flattenProducts(products);
	const lines = [[
		"SKU",
		"Title",
		"Brand",
		"Model",
		"Price",
		"Currency",
		"Condition",
		"Availability",
		"Moderation Status",
		"Active",
		"Views",
		"Contact Clicks",
		"Favorites",
		"Avg Rating",
		"Reviews",
		"City",
		"Country",
		"Specs",
		"Description",
		"Created At"
	].map(csvEscape).join(";"), ...rows.map((r) => [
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
		r.createdAt
	].map(csvEscape).join(";"))];
	triggerDownload(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }), `bazarx-catalog-${dateTag}.csv`);
}
async function exportCatalogExcel(products, dateTag) {
	const rows = flattenProducts(products);
	const headerRow = [
		"SKU",
		"Название",
		"Бренд",
		"Модель",
		"Цена",
		"Валюта",
		"Состояние",
		"Наличие",
		"Статус",
		"Активен",
		"Просмотры",
		"Клики контактов",
		"Избранное",
		"Рейтинг",
		"Отзывы",
		"Город",
		"Страна",
		"Характеристики",
		"Описание",
		"Дата"
	].map((value) => ({
		value,
		fontWeight: "bold",
		backgroundColor: "#F0F1F4"
	}));
	const dataRows = rows.map((r) => [
		{
			value: r.sku,
			type: String
		},
		{
			value: r.title,
			type: String
		},
		{
			value: r.brand,
			type: String
		},
		{
			value: r.model,
			type: String
		},
		{
			value: r.price,
			type: Number
		},
		{
			value: r.currency,
			type: String
		},
		{
			value: r.condition,
			type: String
		},
		{
			value: r.availability,
			type: String
		},
		{
			value: r.status,
			type: String
		},
		{
			value: r.active,
			type: String
		},
		{
			value: r.views,
			type: Number
		},
		{
			value: r.contacts,
			type: Number
		},
		{
			value: r.favorites,
			type: Number
		},
		{
			value: r.rating,
			type: Number
		},
		{
			value: r.reviews,
			type: Number
		},
		{
			value: r.city,
			type: String
		},
		{
			value: r.country,
			type: String
		},
		{
			value: r.specs,
			type: String
		},
		{
			value: r.description,
			type: String
		},
		{
			value: r.createdAt,
			type: String
		}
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
		{ width: 12 }
	];
	await writeXlsxFile([headerRow, ...dataRows], {
		columns,
		sheet: "BAZARX Catalog"
	}).toFile(`bazarx-catalog-${dateTag}.xlsx`);
}
// src/pages/SellerPortal.tsx
var ONBOARDING_DRAFT_KEY = "bazarx_draft_onboarding_v1";
var PRODUCT_DRAFT_KEY = "bazarx_draft_product_v1";
var SELLER_PAGE_SIZE = 10;
function SellerPortal() {
	const { user, meta, locale, apiFetch, refreshUser, toast } = useApp();
	const [overview, setOverview] = import_react.useState(null);
	const [tab, setTab] = import_react.useState("products");
	const [loading, setLoading] = import_react.useState(false);
	const [tgStatus, setTgStatus] = import_react.useState(null);
	const [tgPhone, setTgPhone] = import_react.useState("");
	const [tgUsername, setTgUsername] = import_react.useState("");
	const [tgCode, setTgCode] = import_react.useState("");
	const [tgBusy, setTgBusy] = import_react.useState(false);
	const [paymentOrders, setPaymentOrders] = import_react.useState([]);
	const [cardInfo, setCardInfo] = import_react.useState(null);
	const [payBotUsername, setPayBotUsername] = import_react.useState(null);
	const [txIdDrafts, setTxIdDrafts] = import_react.useState({});
	const [uploadingOrderId, setUploadingOrderId] = import_react.useState(null);
	const [orders, setOrders] = import_react.useState([]);
	const [orderStatusBusyId, setOrderStatusBusyId] = import_react.useState(null);
	const [productsPage, setProductsPage] = import_react.useState(1);
	const [ordersPage, setOrdersPage] = import_react.useState(1);
	const [editingProduct, setEditingProduct] = import_react.useState(null);
	const obDraft = import_react.useMemo(() => readDraft(ONBOARDING_DRAFT_KEY), []);
	const prodDraft = import_react.useMemo(() => readDraft(PRODUCT_DRAFT_KEY), []);
	const [obAccountType, setObAccountType] = import_react.useState(obDraft?.accountType === "INDIVIDUAL" ? "INDIVIDUAL" : "COMPANY");
	const [obCompanyForm, setObCompanyForm] = import_react.useState(typeof obDraft?.companyForm === "string" ? obDraft.companyForm : "IP");
	const [obLegalName, setObLegalName] = import_react.useState(typeof obDraft?.legalName === "string" ? obDraft.legalName.slice(0, 160) : "");
	const [obRegNum, setObRegNum] = import_react.useState(typeof obDraft?.regNum === "string" ? obDraft.regNum.slice(0, 60) : "");
	const [obCountry, setObCountry] = import_react.useState(obDraft?.country === "UZ" ? "UZ" : "TJ");
	const [obCity, setObCity] = import_react.useState(typeof obDraft?.city === "string" && obDraft.city ? obDraft.city : "dushanbe");
	const [obDeliveryCities, setObDeliveryCities] = import_react.useState(Array.isArray(obDraft?.deliveryCities) && obDraft.deliveryCities.length > 0 ? obDraft.deliveryCities : ["dushanbe"]);
	const [obDeliveryNote, setObDeliveryNote] = import_react.useState(typeof obDraft?.deliveryNote === "string" ? obDraft.deliveryNote.slice(0, 200) : "");
	const [obPhone, setObPhone] = import_react.useState(typeof obDraft?.phone === "string" ? obDraft.phone.slice(0, 32) : "");
	const [obStoreName, setObStoreName] = import_react.useState(typeof obDraft?.storeName === "string" ? obDraft.storeName.slice(0, 80) : "");
	const [obDesc, setObDesc] = import_react.useState(typeof obDraft?.desc === "string" ? obDraft.desc.slice(0, 800) : "");
	const [obAddress, setObAddress] = import_react.useState(typeof obDraft?.address === "string" ? obDraft.address.slice(0, 160) : "");
	const [obDocName, setObDocName] = import_react.useState(typeof obDraft?.docName === "string" ? obDraft.docName.slice(0, 120) : "");
	const [obTelegram, setObTelegram] = import_react.useState(typeof obDraft?.telegram === "string" ? obDraft.telegram.slice(0, 160) : "");
	const [obWhatsapp, setObWhatsapp] = import_react.useState(typeof obDraft?.whatsapp === "string" ? obDraft.whatsapp.slice(0, 160) : "");
	const [obInstagram, setObInstagram] = import_react.useState(typeof obDraft?.instagram === "string" ? obDraft.instagram.slice(0, 160) : "");
	const [obTiktok, setObTiktok] = import_react.useState(typeof obDraft?.tiktok === "string" ? obDraft.tiktok.slice(0, 160) : "");
	const [obWebsite, setObWebsite] = import_react.useState(typeof obDraft?.website === "string" ? obDraft.website.slice(0, 200) : "");
	const [obAcceptedTerms, setObAcceptedTerms] = import_react.useState(false);
	const [obShowOptional, setObShowOptional] = import_react.useState(Boolean(obDraft?.desc || obDraft?.address || obDraft?.deliveryNote || obDraft?.telegram));
	const [obDescWarning, setObDescWarning] = import_react.useState(false);
	const [obError, setObError] = import_react.useState(null);
	const [obSubmitting, setObSubmitting] = import_react.useState(false);
	const [cCountry, setCCountry] = import_react.useState("TJ");
	const [cCity, setCCity] = import_react.useState("dushanbe");
	const [cDeliveryCities, setCDeliveryCities] = import_react.useState([]);
	const [cDeliveryNote, setCDeliveryNote] = import_react.useState("");
	const [cPhone, setCPhone] = import_react.useState("");
	const [cTelegram, setCTelegram] = import_react.useState("");
	const [cWhatsapp, setCWhatsapp] = import_react.useState("");
	const [cInstagram, setCInstagram] = import_react.useState("");
	const [cTiktok, setCTiktok] = import_react.useState("");
	const [cWebsite, setCWebsite] = import_react.useState("");
	const [cAddress, setCAddress] = import_react.useState("");
	const [cHours, setCHours] = import_react.useState("");
	const [cSaving, setCSaving] = import_react.useState(false);
	const [pTitle, setPTitle] = import_react.useState(typeof prodDraft?.title === "string" ? prodDraft.title.slice(0, 160) : "");
	const [pDesc, setPDesc] = import_react.useState(typeof prodDraft?.desc === "string" ? prodDraft.desc.slice(0, 3e3) : "");
	const [pBrand, setPBrand] = import_react.useState(typeof prodDraft?.brand === "string" ? prodDraft.brand.slice(0, 80) : "");
	const [pModel, setPModel] = import_react.useState(typeof prodDraft?.model === "string" ? prodDraft.model.slice(0, 120) : "");
	const [pPrice, setPPrice] = import_react.useState(typeof prodDraft?.price === "string" ? prodDraft.price : "");
	const [pCategoryId, setPCategoryId] = import_react.useState(typeof prodDraft?.categoryId === "string" && prodDraft.categoryId ? prodDraft.categoryId : "cat_electronics");
	const [pSubcategoryId, setPSubcategoryId] = import_react.useState(typeof prodDraft?.subcategoryId === "string" ? prodDraft.subcategoryId : "");
	const [pAvailability, setPAvailability] = import_react.useState(prodDraft?.availability === "LIMITED" || prodDraft?.availability === "PREORDER" ? prodDraft.availability : "IN_STOCK");
	const [pImages, setPImages] = import_react.useState([]);
	const [pSourceLocale, setPSourceLocale] = import_react.useState(locale);
	const [pTranslations, setPTranslations] = import_react.useState({});
	const [pDescWarning, setPDescWarning] = import_react.useState(false);
	const [translating, setTranslating] = import_react.useState(false);
	const [submitting, setSubmitting] = import_react.useState(false);
	const obDraftSaver = useDraftSaver(ONBOARDING_DRAFT_KEY, {
		accountType: obAccountType,
		companyForm: obCompanyForm,
		legalName: obLegalName,
		regNum: obRegNum,
		country: obCountry,
		city: obCity,
		deliveryCities: obDeliveryCities,
		deliveryNote: obDeliveryNote,
		phone: obPhone,
		storeName: obStoreName,
		desc: obDesc,
		address: obAddress,
		docName: obDocName,
		telegram: obTelegram,
		whatsapp: obWhatsapp,
		instagram: obInstagram,
		tiktok: obTiktok,
		website: obWebsite
	}, Boolean(user && !overview?.business));
	const prodDraftSaver = useDraftSaver(PRODUCT_DRAFT_KEY, {
		title: pTitle,
		desc: pDesc,
		brand: pBrand,
		model: pModel,
		price: pPrice,
		categoryId: pCategoryId,
		subcategoryId: pSubcategoryId,
		availability: pAvailability
	}, Boolean(user && overview?.business));
	const [adFormatId, setAdFormatId] = import_react.useState("VIP_PRODUCT");
	const [adCountry, setAdCountry] = import_react.useState("ALL");
	const [adProductId, setAdProductId] = import_react.useState("");
	const [adStart, setAdStart] = import_react.useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [adEnd, setAdEnd] = import_react.useState(new Date(Date.now() + 5184e5).toISOString().slice(0, 10));
	const [paymentNote, setPaymentNote] = import_react.useState(null);
	const rootCats = import_react.useMemo(() => (meta?.categories || []).filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder), [meta?.categories]);
	const subCats = import_react.useMemo(() => (meta?.categories || []).filter((c) => c.parentId === pCategoryId).sort((a, b) => a.sortOrder - b.sortOrder), [meta?.categories, pCategoryId]);
	import_react.useEffect(() => {
		if (rootCats.length > 0 && !rootCats.some((c) => c.id === pCategoryId)) {
			setPCategoryId(rootCats[0].id);
			setPSubcategoryId("");
		}
	}, [rootCats, pCategoryId]);
	import_react.useEffect(() => {
		setPSourceLocale(locale);
	}, [locale]);
	const loadOverview = async () => {
		if (!user) return;
		setLoading(true);
		try {
			const [data, payData, tgData, ordersData] = await Promise.all([
				apiFetch("/api/seller/overview"),
				apiFetch("/api/seller/payments").catch(() => ({
					orders: [],
					cardInfo: null,
					botUsername: null
				})),
				apiFetch("/api/telegram/verify/status").catch(() => null),
				apiFetch("/api/seller/orders").catch(() => ({ items: [] }))
			]);
			setOverview(data);
			setOrders(ordersData.items || []);
			if (data.store) {
				setCCountry(data.store.country);
				setCCity(data.store.city || "dushanbe");
				setCDeliveryCities(data.store.deliveryCities || []);
				setCDeliveryNote(data.store.deliveryNote || "");
				setCPhone(data.store.contacts.phone || "");
				setCTelegram(data.store.contacts.telegram || "");
				setCWhatsapp(data.store.contacts.whatsapp || "");
				setCInstagram(data.store.contacts.instagram || "");
				setCTiktok(data.store.contacts.tiktok || "");
				setCWebsite(data.store.contacts.website || "");
				setCAddress(data.store.address || "");
				setCHours(data.store.workingHours || "");
			}
			setPaymentOrders(payData.orders || []);
			setCardInfo(payData.cardInfo || null);
			setPayBotUsername(payData.botUsername || null);
			if (tgData) {
				setTgStatus(tgData);
				if (!tgPhone && tgData.latestSession?.phone) setTgPhone(tgData.latestSession.phone);
				if (!obPhone && tgData.telegramPhone) setObPhone(tgData.telegramPhone);
				if (!obTelegram && tgData.telegramUsername) setObTelegram(`@${tgData.telegramUsername.replace(/^@/, "")}`);
			}
		} catch (err) {
			toast(err instanceof Error ? err.message : "Failed to load", "error");
		} finally {
			setLoading(false);
		}
	};
	import_react.useEffect(() => {
		loadOverview();
	}, [user]);
	const isWaitingForBot = Boolean(user && !tgStatus?.telegramVerified && !user.telegramVerified && tgStatus?.latestSession?.status === "PENDING_BOT");
	import_react.useEffect(() => {
		if (!isWaitingForBot) return;
		let active = true;
		const poll = async () => {
			try {
				const next = await apiFetch("/api/telegram/verify/status");
				if (!active) return;
				setTgStatus(next);
				if (next.telegramVerified) {
					await refreshUser();
					toast(t(locale, "sellerTgVerified"), "success");
				} else if (next.latestSession?.status === "OTP_SENT") toast("OTP code sent in Telegram!", "success");
			} catch {}
		};
		const timer = window.setInterval(poll, 3e3);
		return () => {
			active = false;
			window.clearInterval(timer);
		};
	}, [isWaitingForBot]);
	const copyText = async (value) => {
		try {
			await navigator.clipboard.writeText(value);
			toast(t(locale, "copied"), "success");
		} catch {
			toast("Clipboard unavailable", "error");
		}
	};
	const handleRefreshTgStatus = async () => {
		try {
			const next = await apiFetch("/api/telegram/verify/status");
			setTgStatus(next);
			if (next.telegramVerified) await refreshUser();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Status check failed", "error");
		}
	};
	const handleStartTgVerify = async (e) => {
		e.preventDefault();
		setTgBusy(true);
		try {
			const res = await apiFetch("/api/telegram/verify/start", {
				method: "POST",
				body: JSON.stringify({
					phone: tgPhone,
					username: tgUsername || void 0
				})
			});
			toast(res.botConfigured ? t(locale, "sellerTgWaiting") : res.note, res.botConfigured ? "success" : "info");
			await handleRefreshTgStatus();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Failed to start Telegram verification", "error");
		} finally {
			setTgBusy(false);
		}
	};
	const handleConfirmTgCode = async (e) => {
		e.preventDefault();
		setTgBusy(true);
		try {
			await apiFetch("/api/telegram/verify/confirm", {
				method: "POST",
				body: JSON.stringify({ code: tgCode.trim() })
			});
			setTgCode("");
			await refreshUser();
			await loadOverview();
			toast(t(locale, "sellerTgVerified"), "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Invalid verification code", "error");
		} finally {
			setTgBusy(false);
		}
	};
	const handleReceiptPick = async (orderId, e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setUploadingOrderId(orderId);
		try {
			const dataUrl = await compressImageToDataUrl(file, 1080, .78);
			if (dataUrl.length > 88e4) throw new Error("Image is still too large after compression.");
			await apiFetch(`/api/seller/payments/${orderId}/receipt`, {
				method: "POST",
				body: JSON.stringify({
					imageDataUrl: dataUrl,
					claimedTxId: txIdDrafts[orderId]?.trim() || void 0
				})
			});
			toast(t(locale, "saved"), "success");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Receipt upload failed", "error");
		} finally {
			setUploadingOrderId(null);
			e.target.value = "";
		}
	};
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mx-auto max-w-2xl px-4 sm:px-6 py-16",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mk-card p-8 sm:p-12 text-center space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111111] text-white ",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Store, { className: "h-8 w-8" })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "font-display text-2xl sm:text-3xl font-extrabold text-slate-900",
					children: t(locale, "sellerPortalTitle")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm text-slate-600 max-w-md mx-auto",
					children: t(locale, "sellerBannerDesc")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth",
					className: "inline-flex items-center justify-center rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-7 py-3 text-sm font-bold text-white transition",
					children: t(locale, "signIn")
				})
			]
		})
	});
	const handleOnboarding = async (e) => {
		e.preventDefault();
		setObError(null);
		const storeNameTrim = obStoreName.trim();
		const legalTrim = obLegalName.trim();
		const regTrim = obRegNum.trim();
		const phoneTrim = obPhone.trim();
		if (storeNameTrim.length < 2) {
			setObError("Укажите название магазина (минимум 2 символа).");
			return;
		}
		if (legalTrim.length < 2) {
			setObError(obAccountType === "INDIVIDUAL" ? "Укажите ваше ФИО (минимум 2 символа)." : "Укажите название компании (ИП / ООО / МЧЖ / ҶДММ).");
			return;
		}
		if (regTrim.length < 3) {
			setObError(obAccountType === "INDIVIDUAL" ? "Укажите ПИНФЛ или серию и номер паспорта." : "Укажите ИНН или регистрационный номер компании.");
			return;
		}
		if (phoneTrim.length < 5) {
			setObError("Укажите корректный номер телефона для связи.");
			return;
		}
		if (!obCity.trim()) {
			setObError("Выберите город.");
			return;
		}
		if (!obAcceptedTerms) {
			setObError("Подтвердите согласие с условиями использования площадки.");
			return;
		}
		setObSubmitting(true);
		try {
			await apiFetch("/api/seller/onboarding", {
				method: "POST",
				body: JSON.stringify({
					accountType: obAccountType,
					companyForm: obAccountType === "COMPANY" ? obCompanyForm : void 0,
					legalName: legalTrim,
					registrationNumber: regTrim,
					country: obCountry,
					city: obCity.trim(),
					deliveryCities: obDeliveryCities.length > 0 ? obDeliveryCities : [obCity.trim()],
					deliveryNote: obDeliveryNote.trim() || void 0,
					contactPhone: phoneTrim,
					storeName: storeNameTrim,
					storeDescription: obDesc.trim(),
					address: obAddress.trim(),
					telegram: obTelegram.trim() || void 0,
					whatsapp: obWhatsapp.trim() || void 0,
					instagram: obInstagram.trim() || void 0,
					tiktok: obTiktok.trim() || void 0,
					website: obWebsite.trim() || void 0,
					documentName: obDocName.trim() || void 0,
					acceptedTerms: true
				})
			});
			obDraftSaver.clear();
			toast(t(locale, "saved"), "success");
			await loadOverview();
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Не удалось отправить заявку";
			setObError(msg);
			toast(msg, "error");
		} finally {
			setObSubmitting(false);
		}
	};
	const handleSaveContacts = async (e) => {
		e.preventDefault();
		setCSaving(true);
		try {
			await apiFetch("/api/seller/store/contacts", {
				method: "PATCH",
				body: JSON.stringify({
					country: cCountry,
					city: cCity,
					deliveryCities: cDeliveryCities,
					deliveryNote: cDeliveryNote.trim(),
					phone: cPhone.trim() || void 0,
					telegram: cTelegram.trim(),
					whatsapp: cWhatsapp.trim(),
					instagram: cInstagram.trim(),
					tiktok: cTiktok.trim(),
					website: cWebsite.trim(),
					address: cAddress.trim() || void 0,
					workingHours: cHours.trim() || void 0
				})
			});
			toast(uxT(locale, "sellerContactsSaved"), "success");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Failed to save contacts", "error");
		} finally {
			setCSaving(false);
		}
	};
	const handleUpdateOrderStatus = async (orderId, status) => {
		setOrderStatusBusyId(orderId);
		try {
			await apiFetch(`/api/seller/orders/${orderId}`, {
				method: "PATCH",
				body: JSON.stringify({ status })
			});
			setOrders((prev) => prev.map((o) => o.id === orderId ? {
				...o,
				status
			} : o));
			toast(t(locale, "saved"), "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Failed to update status", "error");
		} finally {
			setOrderStatusBusyId(null);
		}
	};
	const handleImagePick = async (e) => {
		const files = Array.from(e.target.files || []).slice(0, 4);
		try {
			const next = [];
			for (const f of files) next.push(await compressImageToDataUrl(f, 1e3, .78));
			setPImages((prev) => [...prev, ...next].slice(0, 6));
		} catch (err) {
			toast(err instanceof Error ? err.message : "Compression failed", "error");
		} finally {
			e.target.value = "";
		}
	};
	const handleAutoTranslate = async () => {
		if (!pTitle.trim() || !pDesc.trim()) {
			toast("Enter product title and description first.", "info");
			return;
		}
		setTranslating(true);
		try {
			const res = await apiFetch("/api/ai/translate", {
				method: "POST",
				body: JSON.stringify({
					sourceLocale: pSourceLocale,
					title: pTitle,
					description: pDesc,
					brand: pBrand,
					model: pModel,
					specs: []
				})
			});
			setPTranslations((prev) => {
				const merged = { ...prev };
				for (const loc of [
					"ru",
					"tg",
					"uz-Latn",
					"uz-Cyrl",
					"en"
				]) if (!prev[loc]?.manualOverride && res.translations[loc]) merged[loc] = {
					...res.translations[loc],
					manualOverride: false
				};
				return merged;
			});
			toast("5-language translations ready.", "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Auto-translation unavailable", "error");
		} finally {
			setTranslating(false);
		}
	};
	const handleCreateProduct = async (e) => {
		e.preventDefault();
		if (!overview?.store) return;
		if (pImages.length === 0) {
			toast("Upload at least one photo.", "error");
			return;
		}
		setSubmitting(true);
		try {
			const res = await apiFetch("/api/seller/products", {
				method: "POST",
				body: JSON.stringify({
					categoryId: pCategoryId,
					subcategoryId: pSubcategoryId || void 0,
					brand: pBrand,
					model: pModel,
					price: Number(pPrice),
					currency: overview.store.country === "TJ" ? "TJS" : "UZS",
					availability: pAvailability,
					originalLocale: pSourceLocale,
					title: pTitle,
					description: pDesc,
					specs: [],
					images: pImages,
					submitForReview: true,
					manualTranslations: Object.keys(pTranslations).length > 0 ? pTranslations : void 0
				})
			});
			if (res.product.moderationStatus === "APPROVED") toast(uxT(locale, "autoModApprovedToast"), "success");
			else if (res.product.moderationStatus === "REJECTED") toast(`${uxT(locale, "autoModRejectedToast")}${res.product.aiModerationNote || ""}`, "error");
			else toast(t(locale, "saved"), "success");
			setPTitle("");
			setPDesc("");
			setPBrand("");
			setPModel("");
			setPPrice("");
			setPImages([]);
			setPTranslations({});
			setPDescWarning(false);
			prodDraftSaver.clear();
			setTab("products");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Product creation failed", "error");
		} finally {
			setSubmitting(false);
		}
	};
	const handleDeleteProduct = async (id) => {
		try {
			await apiFetch(`/api/seller/products/${id}`, { method: "DELETE" });
			toast(t(locale, "delete"), "success");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Failed to delete", "error");
		}
	};
	const handleSubscribe = async (planId) => {
		setPaymentNote(null);
		try {
			const res = await apiFetch("/api/seller/subscriptions/subscribe", {
				method: "POST",
				body: JSON.stringify({ planId })
			});
			if (res.mode === "TRIAL_ACTIVATED") toast("STARTER 7-day trial activated!", "success");
			else if (res.paymentOrder) {
				setPaymentNote(`${res.paymentOrder.orderCode}: ${res.paymentOrder.exactAmountTjs.toFixed(2)} TJS → Alif Visa`);
				toast(res.paymentOrder.orderCode, "success");
				setTab("payments");
			}
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Subscription error", "error");
		}
	};
	const handleBookAd = async (e) => {
		e.preventDefault();
		setPaymentNote(null);
		try {
			const res = await apiFetch("/api/seller/ads/book", {
				method: "POST",
				body: JSON.stringify({
					formatId: adFormatId,
					country: adCountry,
					productId: adProductId || void 0,
					startDate: adStart,
					endDate: adEnd
				})
			});
			if (res.paymentOrder) {
				setPaymentNote(`${res.paymentOrder.orderCode}: ${res.paymentOrder.exactAmountTjs.toFixed(2)} TJS → Alif Visa`);
				setTab("payments");
			}
			toast(t(locale, "saved"), "success");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Booking conflict or error", "error");
		}
	};
	const handleExportBackup = async () => {
		try {
			exportCatalogJson(await apiFetch("/api/seller/backup"), (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
			toast(t(locale, "saved"), "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Export failed", "error");
		}
	};
	const handleExportCsv = () => {
		try {
			exportCatalogCsv(overview?.products || [], (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
			toast(t(locale, "saved"), "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Export failed", "error");
		}
	};
	const handleExportExcel = async () => {
		try {
			await exportCatalogExcel(overview?.products || [], (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
			toast(t(locale, "saved"), "success");
		} catch (err) {
			toast(err instanceof Error ? err.message : "Export failed", "error");
		}
	};
	const handleImportBackup = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const text = await file.text();
			const parsed = JSON.parse(text);
			const res = await apiFetch("/api/seller/restore", {
				method: "POST",
				body: JSON.stringify({ products: parsed.products || [] })
			});
			toast(`${res.restored} (${res.note})`, "success");
			await loadOverview();
		} catch (err) {
			toast(err instanceof Error ? err.message : "Restore failed", "error");
		} finally {
			e.target.value = "";
		}
	};
	if (!loading && !overview?.business) {
		const isIndividual = obAccountType === "INDIVIDUAL";
		const obCopy = {
			ru: {
				step1: "1. Кто продаёт?",
				companyTitle: "Компания",
				companyDesc: "ИП, ООО, МЧЖ, ҶДММ и др.",
				personTitle: "Физлицо",
				personDesc: "По ПИНФЛ или паспорту",
				formLabel: "Форма собственности",
				storeLabel: "Название магазина",
				storePlaceholder: "Например: TechStore Dushanbe",
				legalCompanyLabel: "Юридическое название",
				legalCompanyPlaceholder: "Например: ООО «TechStore» или ИП Иванов",
				legalPersonLabel: "ФИО полностью",
				legalPersonPlaceholder: "Например: Иванов Иван Иванович",
				regCompanyLabel: "ИНН / рег. номер",
				regCompanyPlaceholder: "Например: 123456789",
				regPersonLabel: "ПИНФЛ / серия и номер паспорта",
				regPersonPlaceholder: "Например: AA1234567 или 14 цифр ПИНФЛ",
				optionalToggle: "Дополнительно (необязательно): доставка, описание, адрес, соцсети",
				termsText: "Я принимаю",
				termsLink: "условия использования",
				termsTail: ". Понимаю, что BAZARX — это площадка-каталог и не несёт ответственности за товары, цены и сделки, но следит за качеством и удобством.",
				submit: "Отправить магазин на проверку",
				submitting: "Отправка…",
				fastHint: "Заполните 5 обязательных полей — остальное можно добавить позже."
			},
			en: {
				step1: "1. Seller type",
				companyTitle: "Company",
				companyDesc: "IE, LLC, MCHJ, JDMM, etc.",
				personTitle: "Individual",
				personDesc: "PINFL or passport ID",
				formLabel: "Legal form",
				storeLabel: "Store name",
				storePlaceholder: "e.g. TechStore Dushanbe",
				legalCompanyLabel: "Legal company name",
				legalCompanyPlaceholder: "e.g. LLC TechStore",
				legalPersonLabel: "Full name",
				legalPersonPlaceholder: "e.g. John Doe",
				regCompanyLabel: "Tax ID / Reg #",
				regCompanyPlaceholder: "e.g. 123456789",
				regPersonLabel: "PINFL / Passport number",
				regPersonPlaceholder: "e.g. AA1234567",
				optionalToggle: "Optional: delivery, description, address, social links",
				termsText: "I agree to the",
				termsLink: "Terms of Use",
				termsTail: ". I understand BAZARX is a catalog platform and is not responsible for listings or deals, while striving to maintain quality and convenience.",
				submit: "Submit store for review",
				submitting: "Submitting…",
				fastHint: "Fill 5 required fields — everything else can be added later."
			},
			tg: {
				step1: "1. Кӣ мефурӯшад?",
				companyTitle: "Ширкат",
				companyDesc: "СИ, ҶДММ ва дигарон",
				personTitle: "Шахси воқеӣ",
				personDesc: "Бо ПИНФЛ ё шиноснома",
				formLabel: "Шакли ҳуқуқӣ",
				storeLabel: "Номи мағоза",
				storePlaceholder: "Масалан: TechStore Dushanbe",
				legalCompanyLabel: "Номи ҳуқуқии ширкат",
				legalCompanyPlaceholder: "Масалан: ҶДММ «TechStore»",
				legalPersonLabel: "Ному насаби пурра",
				legalPersonPlaceholder: "Масалан: Аҳмадов Али",
				regCompanyLabel: "РМА / рақами бақайдгирӣ",
				regCompanyPlaceholder: "Масалан: 123456789",
				regPersonLabel: "ПИНФЛ / рақами шиноснома",
				regPersonPlaceholder: "Масалан: A1234567",
				optionalToggle: "Иловагӣ (ихтиёрӣ): расонидан, тавсиф, суроға, шабакаҳо",
				termsText: "Ман",
				termsLink: "шартҳои истифодаро",
				termsTail: " қабул мекунам. Мефаҳмам, ки BAZARX барои мол ва муомилаҳо ҷавобгар нест, аммо барои сифат ва қулайӣ мекӯшад.",
				submit: "Фиристодани мағоза ба санҷиш",
				submitting: "Фиристода истодааст…",
				fastHint: "5 майдони асосиро пур кунед — боқиро баъдтар илова кардан мумкин аст."
			},
			"uz-Latn": {
				step1: "1. Kim sotadi?",
				companyTitle: "Kompaniya",
				companyDesc: "YaTT, MChJ, OOO va boshqalar",
				personTitle: "Jismoniy shaxs",
				personDesc: "PINFL yoki pasport bo‘yicha",
				formLabel: "Huquqiy shakl",
				storeLabel: "Do‘kon nomi",
				storePlaceholder: "Masalan: TechStore Tashkent",
				legalCompanyLabel: "Kompaniyaning yuridik nomi",
				legalCompanyPlaceholder: "Masalan: MChJ TechStore",
				legalPersonLabel: "To‘liq ism-sharif (F.I.Sh.)",
				legalPersonPlaceholder: "Masalan: Karimov Ali",
				regCompanyLabel: "STIR / ro‘yxatga olish raqami",
				regCompanyPlaceholder: "Masalan: 123456789",
				regPersonLabel: "JShShIR (PINFL) / pasport raqami",
				regPersonPlaceholder: "Masalan: AB1234567",
				optionalToggle: "Qo‘shimcha (ixtiyoriy): yetkazib berish, tavsif, manzil, tarmoqlar",
				termsText: "Men",
				termsLink: "foydalanish shartlariga",
				termsTail: " roziman. BAZARX tovarlar va kelishuvlar uchun javobgar emasligini, ammo sifat va qulaylikni saqlashga harakat qilishini tushunaman.",
				submit: "Do‘konni tekshiruvga yuborish",
				submitting: "Yuborilmoqda…",
				fastHint: "5 ta asosiy maydonni to‘ldiring — qolganini keyin qo‘shishingiz mumkin."
			},
			"uz-Cyrl": {
				step1: "1. Ким сотади?",
				companyTitle: "Компания",
				companyDesc: "ЯТТ, МЧЖ, ООО ва бошқалар",
				personTitle: "Жисмоний шахс",
				personDesc: "ПИНФЛ ёки паспорт бўйича",
				formLabel: "Ҳуқуқий шакл",
				storeLabel: "Дўкон номи",
				storePlaceholder: "Масалан: TechStore Tashkent",
				legalCompanyLabel: "Компаниянинг юридик номи",
				legalCompanyPlaceholder: "Масалан: МЧЖ TechStore",
				legalPersonLabel: "Тўлиқ исм-шариф (Ф.И.Ш.)",
				legalPersonPlaceholder: "Масалан: Каримов Али",
				regCompanyLabel: "СТИР / рўйхатга олиш рақами",
				regCompanyPlaceholder: "Масалан: 123456789",
				regPersonLabel: "ЖШШИР (ПИНФЛ) / паспорт рақами",
				regPersonPlaceholder: "Масалан: AB1234567",
				optionalToggle: "Қўшимча (ихтиёрий): етказиб бериш, тавсиф, манзил, тармоқлар",
				termsText: "Мен",
				termsLink: "фойдаланиш шартларига",
				termsTail: " розиман. BAZARX товарлар ва келишувлар учун жавобгар эмаслигини, аммо сифат ва қулайликни сақлашга ҳаракат қилишини тушунаман.",
				submit: "Дўконни текширувга юбориш",
				submitting: "Юборилмоқда…",
				fastHint: "5 та асосий майдонни тўлдиринг — қолганини кейин қўшишингиз мумкин."
			}
		}[locale];
		return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
			className: "mx-auto max-w-2xl px-4 sm:px-6 py-6 sm:py-10 space-y-5",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-[16px] bg-[#111111] dark:bg-[#19191D] dark:border dark:border-white/10 p-5 sm:p-7 text-white space-y-2",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1 text-xs font-bold",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Store, { className: "h-3.5 w-3.5" }), t(locale, "heroStatCommission")]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-2xl sm:text-3xl font-extrabold",
						children: t(locale, "sellerOnboardTitle")
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-white/80",
						children: obCopy.fastHint
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handleOnboarding,
				noValidate: true,
				className: "mk-card border border-black/[0.06] dark:border-white/10 p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-bold uppercase tracking-wide text-slate-500",
							children: obCopy.step1
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => {
									setObAccountType("COMPANY");
									setObError(null);
								},
								className: `flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${!isIndividual ? "border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]" : "border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-white"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Building2, { className: "h-5 w-5 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm font-bold",
									children: obCopy.companyTitle
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: `text-xs mt-0.5 ${!isIndividual ? "opacity-80" : "text-slate-500 dark:text-zinc-400"}`,
									children: obCopy.companyDesc
								})] })]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => {
									setObAccountType("INDIVIDUAL");
									if (!obLegalName.trim() && user.name) setObLegalName(user.name);
									if (!obPhone.trim() && (user.phone || user.telegramPhone)) setObPhone(user.phone || user.telegramPhone || "");
									setObError(null);
								},
								className: `flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${isIndividual ? "border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]" : "border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-white"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(UserCheck, { className: "h-5 w-5 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-sm font-bold",
									children: obCopy.personTitle
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: `text-xs mt-0.5 ${isIndividual ? "opacity-80" : "text-slate-500 dark:text-zinc-400"}`,
									children: obCopy.personDesc
								})] })]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										obCopy.storeLabel,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-rose-500",
											children: "*"
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									value: obStoreName,
									onChange: (e) => {
										setObStoreName(clampText(e.target.value, 80).value);
										if (obError) setObError(null);
									},
									placeholder: obCopy.storePlaceholder,
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white transition"
								})]
							}),
							!isIndividual && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: obCopy.formLabel
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: obCompanyForm,
								onChange: (e) => setObCompanyForm(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "IP",
										children: "ИП / ЯТТ / СИ"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "OOO",
										children: "ООО"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "MCHJ",
										children: "МЧЖ"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "JDMM",
										children: "ҶДММ"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "OTHER",
										children: "Другое"
									})
								]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: isIndividual ? "sm:col-span-2" : "",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										isIndividual ? obCopy.legalPersonLabel : obCopy.legalCompanyLabel,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-rose-500",
											children: "*"
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									value: obLegalName,
									onChange: (e) => {
										setObLegalName(clampText(e.target.value, 160).value);
										if (obError) setObError(null);
									},
									placeholder: isIndividual ? obCopy.legalPersonPlaceholder : obCopy.legalCompanyPlaceholder,
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white transition"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										isIndividual ? obCopy.regPersonLabel : obCopy.regCompanyLabel,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-rose-500",
											children: "*"
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									required: true,
									value: obRegNum,
									onChange: (e) => {
										setObRegNum(clampText(e.target.value, 60).value);
										if (obError) setObError(null);
									},
									placeholder: isIndividual ? obCopy.regPersonPlaceholder : obCopy.regCompanyPlaceholder,
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm font-mono outline-none focus:border-[#111111] focus:bg-white transition"
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: t(locale, "countryLabel")
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: obCountry,
								onChange: (e) => {
									const c = e.target.value;
									setObCountry(c);
									const nextCity = c === "TJ" ? "dushanbe" : "tashkent";
									setObCity(nextCity);
									setObDeliveryCities([nextCity]);
								},
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm outline-none focus:border-[#111111] focus:bg-white",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "TJ",
									children: "TJ (TJS)"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "UZ",
									children: "UZ (UZS)"
								})]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: [
									t(locale, "cityLabel"),
									" ",
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-rose-500",
										children: "*"
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(SearchableCitySelect, {
								country: obCountry,
								value: obCity,
								onChange: (slug, c) => {
									setObCity(slug);
									if (c) setObCountry(c);
									setObDeliveryCities((prev) => prev.length <= 1 ? [slug] : prev);
								}
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: [
									t(locale, "sellerPhone"),
									" ",
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-rose-500",
										children: "*"
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: obPhone,
								onChange: (e) => {
									setObPhone(e.target.value);
									if (obError) setObError(null);
								},
								placeholder: "+992 / +998",
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 h-[44px] text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
							})] })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "border-t border-black/[0.06] dark:border-white/10 pt-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setObShowOptional((v) => !v),
							className: "flex w-full items-center justify-between rounded-xl bg-slate-50 dark:bg-white/5 px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: obCopy.optionalToggle }), obShowOptional ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 shrink-0" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 shrink-0" })]
						}), obShowOptional && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mt-4 space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl border border-black/[0.06] bg-[#F5F5F7]/70 p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs font-bold text-[#111111]",
											children: ordT(locale, "deliveryTitle")
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-[#6E737D] mt-0.5",
											children: ordT(locale, "deliveryDesc")
										})] }),
										/* @__PURE__ */ import_jsx_runtime.jsx(DeliveryCitiesPicker, {
											value: obDeliveryCities,
											onChange: setObDeliveryCities,
											defaultCountry: obCountry
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obDeliveryNote,
											onChange: (e) => setObDeliveryNote(clampText(e.target.value, 200).value),
											placeholder: ordT(locale, "deliveryNotePlaceholder"),
											className: "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#111111]"
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: t(locale, "sellerAddress")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: obAddress,
									onChange: (e) => setObAddress(clampText(e.target.value, 160).value),
									placeholder: "Улица, дом, рынок (или «онлайн»)",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center justify-between gap-2 mb-1.5",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "block text-xs font-bold text-slate-700",
											children: t(locale, "sellerStoreDesc")
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: `font-mono text-[11px] tabular-nums ${obDesc.length >= 800 ? "text-amber-600 font-bold" : "text-[#8C919B]"}`,
											children: [obDesc.length, " / 800"]
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
										rows: 3,
										value: obDesc,
										onChange: (e) => {
											const next = clampText(e.target.value, 800);
											setObDesc(next.value);
											setObDescWarning(next.truncated || next.value.length >= 800);
										},
										placeholder: "Коротко о ваших товарах (до 800 символов)",
										className: `w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white ${obDescWarning ? "border-amber-400 focus:border-amber-500" : "border-slate-200 focus:border-[#111111]"}`
									}),
									obDescWarning && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-1 text-[11px] font-medium text-amber-700",
										children: "Больше 800 символов нельзя — лишний текст автоматически урезан."
									})
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obTelegram,
											onChange: (e) => setObTelegram(e.target.value),
											placeholder: "Telegram @shop",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obWhatsapp,
											onChange: (e) => setObWhatsapp(e.target.value),
											placeholder: "WhatsApp +992...",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obInstagram,
											onChange: (e) => setObInstagram(e.target.value),
											placeholder: "Instagram @shop",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obTiktok,
											onChange: (e) => setObTiktok(e.target.value),
											placeholder: "TikTok @shop",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obWebsite,
											onChange: (e) => setObWebsite(e.target.value),
											placeholder: "Сайт https://example.com",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-[#111111] focus:bg-white"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											value: obDocName,
											onChange: (e) => setObDocName(e.target.value),
											placeholder: "Свидетельство / PDF (если есть)",
											className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
										})
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: obAcceptedTerms,
							onChange: (e) => {
								setObAcceptedTerms(e.target.checked);
								if (obError) setObError(null);
							},
							className: "mt-0.5 h-4 w-4 shrink-0 accent-[#111111]"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "leading-relaxed",
							children: [
								obCopy.termsText,
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: "/legal",
									className: "font-semibold underline text-[#111111]",
									children: obCopy.termsLink
								}),
								obCopy.termsTail
							]
						})]
					}),
					(obDraftSaver.savedAt || obStoreName || obDesc) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8C919B]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Черновик автоматически сохраняется на вашем устройстве." }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => {
								obDraftSaver.clear();
								setObLegalName("");
								setObRegNum("");
								setObPhone("");
								setObStoreName("");
								setObDesc("");
								setObAddress("");
								setObDeliveryNote("");
								setObDocName("");
								setObTelegram("");
								setObWhatsapp("");
								setObInstagram("");
								setObTiktok("");
								setObWebsite("");
								setObDescWarning(false);
								setObError(null);
							},
							className: "underline hover:text-[#111111] cursor-pointer",
							children: "Очистить черновик"
						})]
					}),
					obError && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: obError })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "submit",
						disabled: obSubmitting,
						className: "w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] disabled:opacity-60 px-7 py-3.5 text-sm font-bold text-white cursor-pointer transition",
						children: [obSubmitting && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }), obSubmitting ? obCopy.submitting : obCopy.submit]
					})
				]
			})]
		});
	}
	const bizStatus = overview?.business?.verificationStatus || "PENDING_VERIFICATION";
	const isVerified = bizStatus === "VERIFIED";
	const openPaymentCount = paymentOrders.filter((o) => o.status === "AWAITING_TRANSFER" || o.status === "AWAITING_REVIEW").length;
	const tgVerified = Boolean(tgStatus?.telegramVerified || user.telegramVerified);
	const newOrdersCount = orders.filter((o) => o.status === "NEW").length;
	const tabs = [
		{
			id: "products",
			label: `${t(locale, "sellerTabProducts")} (${overview?.products.length ?? 0})`
		},
		{
			id: "orders",
			label: `${ordT(locale, "sellerTabOrders")} (${newOrdersCount > 0 ? `${newOrdersCount} / ` : ""}${orders.length})`
		},
		{
			id: "create",
			label: t(locale, "sellerAddProduct")
		},
		{
			id: "contacts",
			label: uxT(locale, "sellerTabContacts")
		},
		{
			id: "telegram",
			label: tgVerified ? `✓ ${t(locale, "sellerTabTelegram")}` : t(locale, "sellerTabTelegram")
		},
		{
			id: "payments",
			label: `${t(locale, "sellerTabPayments")} (${openPaymentCount})`
		},
		{
			id: "plans",
			label: t(locale, "sellerTabSubscription")
		},
		{
			id: "ads",
			label: t(locale, "sellerTabAds")
		},
		{
			id: "backup",
			label: t(locale, "sellerTabBackup")
		}
	];
	const statusBadgeText = bizStatus === "VERIFIED" ? t(locale, "sellerStatusVerified") : bizStatus === "REJECTED" ? t(locale, "sellerStatusRejected") : t(locale, "sellerStatusPending");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mx-auto max-w-7xl px-3 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("section", {
				className: "rounded-[16px] bg-[#111111] p-5 sm:p-7 text-white ",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-2 text-xs font-bold",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: `inline-flex items-center gap-1 rounded-xl px-2.5 py-1 ${isVerified ? "bg-emerald-400/25 text-emerald-100" : "bg-amber-400/25 text-amber-100"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-3.5 w-3.5" }), statusBadgeText]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: `inline-flex items-center gap-1 rounded-xl px-2.5 py-1 ${tgVerified ? "bg-[#0F8A43] text-white" : "bg-white/15 text-white/90"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-3.5 w-3.5" }), tgVerified ? `${t(locale, "sellerTgVerified")} (${tgStatus?.telegramCountry || user.telegramCountry || ""})` : "TG"]
								}),
								overview?.store?.skuPrefix && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "rounded-xl bg-white/15 px-2.5 py-1 font-mono",
									children: overview.store.skuPrefix
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "font-display text-2xl sm:text-3xl font-extrabold leading-tight",
								children: overview?.store?.name || t(locale, "sellerPortalTitle")
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: "/",
								className: "inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3.5 w-3.5" }), getUxCopy(locale).backToStorefront]
							})]
						})]
					}), overview?.quota && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-3 gap-2 sm:gap-3 shrink-0",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] uppercase tracking-wider text-white/75",
									children: t(locale, "sellerActiveQuota")
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "font-display text-lg sm:text-xl font-extrabold tabular-nums",
									children: [
										overview.quota.activeCount,
										"/",
										overview.quota.maxActive
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] uppercase tracking-wider text-white/75",
									children: t(locale, "sellerViews")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-display text-lg sm:text-xl font-extrabold tabular-nums",
									children: overview.store?.viewsCount ?? 0
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-2xl bg-white/15 px-3.5 py-2.5 text-center backdrop-blur-sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] uppercase tracking-wider text-white/75",
									children: t(locale, "sellerClicks")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-display text-lg sm:text-xl font-extrabold tabular-nums",
									children: overview.store?.contactsClickedCount ?? 0
								})]
							})
						]
					})]
				})
			}),
			!isVerified && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0 text-amber-600 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
					t(locale, "sellerStatusPending"),
					" (",
					bizStatus,
					")"
				] })]
			}),
			paymentNote && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "rounded-2xl border border-black/[0.1] bg-[#F0F1F4] p-4 text-xs sm:text-sm font-semibold text-[#111111]",
				children: paymentNote
			}),
			!tgVerified && tab !== "telegram" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-black/[0.08]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#229ED9]/[0.1] text-[#229ED9]",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-5 w-5" })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-xs sm:text-sm text-slate-700",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-bold text-slate-900",
							children: t(locale, "sellerTgTitle")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-slate-600 mt-0.5",
							children: t(locale, "sellerTgDesc")
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => setTab("telegram"),
					className: "shrink-0 rounded-xl bg-[#229ED9] px-4 py-2 text-xs font-bold text-white hover:bg-[#1b8ec4] cursor-pointer transition",
					children: t(locale, "sellerTabTelegram")
				})]
			}),
			(overview?.products.length ?? 0) === 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mk-card p-4 sm:p-5 border border-black/[0.06] space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-[13px] font-bold text-[#111111]",
					children: uxT(locale, "quickStartTitle")
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
					children: [
						{
							done: tgVerified,
							title: uxT(locale, "qsStep1Title"),
							desc: uxT(locale, "qsStep1Desc"),
							target: "telegram"
						},
						{
							done: Boolean(cPhone || cTelegram || cWhatsapp || cInstagram || cTiktok),
							title: uxT(locale, "qsStep2Title"),
							desc: uxT(locale, "qsStep2Desc"),
							target: "contacts"
						},
						{
							done: (overview?.products.length ?? 0) > 0,
							title: uxT(locale, "qsStep3Title"),
							desc: uxT(locale, "qsStep3Desc"),
							target: "create"
						}
					].map((step, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => setTab(step.target),
						className: "text-left rounded-[14px] border border-black/[0.07] bg-[#F5F5F7]/70 hover:bg-[#F0F1F4] p-3.5 transition-colors cursor-pointer space-y-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2 text-[11px] font-bold",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-[#8C919B]",
									children: ["0", i + 1]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: step.done ? "text-[#0F8A43]" : "text-[#6E737D]",
									children: step.done ? `✓ ${uxT(locale, "qsDone")}` : uxT(locale, "qsGo")
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[13px] font-bold text-[#111111]",
								children: step.title
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[12px] text-[#6E737D] leading-snug",
								children: step.desc
							})
						]
					}, step.target))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex gap-2 overflow-x-auto no-scrollbar pb-1",
				children: tabs.map((item) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => setTab(item.id),
					className: `whitespace-nowrap rounded-2xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${tab === item.id ? "bg-[#111111] hover:bg-[#2a2a2e] text-white " : "bg-white text-slate-700 border border-slate-200/80 hover:border-black/30 hover:text-[#111111]"}`,
					children: item.label
				}, item.id))
			}),
			tab === "products" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card overflow-hidden",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-left text-sm",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
							className: "border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: t(locale, "skuLabel")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: t(locale, "sellerProductTitle")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3 text-right",
									children: t(locale, "priceLabel")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3",
									children: "Status"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3 text-right",
									children: t(locale, "sellerViews")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "px-4 py-3 text-right",
									children: "Действия"
								})
							] })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("tbody", {
							className: "divide-y divide-slate-100",
							children: [(overview?.products || []).slice((productsPage - 1) * SELLER_PAGE_SIZE, productsPage * SELLER_PAGE_SIZE).map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
								className: "hover:bg-[#F5F5F7] transition",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono text-xs text-slate-600",
										children: p.sku
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
											to: `/product/${p.slug}`,
											className: "font-semibold text-slate-900 hover:text-[#6E737D] transition",
											children: p.translations[locale]?.title || p.translations.ru.title
										}), p.moderationStatus === "REJECTED" && p.aiModerationNote && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] text-red-600 mt-0.5",
											children: p.aiModerationNote
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-right font-mono font-bold tabular-nums whitespace-nowrap text-[#111111]",
										children: formatMoney(p.price, p.currency, locale)
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-xs",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: `font-semibold ${p.moderationStatus === "APPROVED" ? "text-[#0F8A43]" : p.moderationStatus === "REJECTED" ? "text-[#DC2626]" : "text-[#6E737D]"}`,
											children: uxStatusLabel(locale, p.moderationStatus)
										})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-right font-mono tabular-nums text-slate-600",
										children: p.viewsCount
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 text-right whitespace-nowrap",
										children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "inline-flex items-center gap-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => setEditingProduct(p),
												className: "inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:bg-[#111111]/10 hover:text-[#111111] cursor-pointer transition",
												"aria-label": "Редактировать",
												title: "Редактировать товар",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Pencil, { className: "h-4 w-4" })
											}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => handleDeleteProduct(p.id),
												className: "inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition",
												"aria-label": t(locale, "delete"),
												title: t(locale, "delete"),
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
											})]
										})
									})
								]
							}, p.id)), (overview?.products.length ?? 0) === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("tr", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("td", {
								colSpan: 6,
								className: "px-4 py-12 text-center space-y-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm text-slate-600",
									children: t(locale, "sellerProductsEmpty")
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setTab("create"),
									className: "inline-flex items-center gap-1.5 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-5 py-2.5 text-xs font-bold text-white cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-4 w-4" }), t(locale, "sellerAddProduct")]
								})]
							}) })]
						})]
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "px-4 pb-4",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Pagination, {
						page: productsPage,
						totalPages: Math.max(1, Math.ceil((overview?.products.length || 0) / SELLER_PAGE_SIZE)),
						totalItems: overview?.products.length || 0,
						pageSize: SELLER_PAGE_SIZE,
						locale,
						onPageChange: setProductsPage,
						scrollToTop: false
					})
				})]
			}),
			tab === "orders" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card p-5 sm:p-6 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-lg font-extrabold text-[#111111]",
						children: ordT(locale, "sellerOrdersTitle")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-xs font-mono text-[#6E737D] tabular-nums",
						children: orders.length
					})]
				}), orders.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "py-10 text-center text-sm text-[#6E737D]",
					children: ordT(locale, "sellerOrdersEmpty")
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3",
					children: [orders.slice((ordersPage - 1) * SELLER_PAGE_SIZE, ordersPage * SELLER_PAGE_SIZE).map((ord) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-[14px] border border-black/[0.07] bg-[#F5F5F7]/60 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5 min-w-0",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-2 text-xs",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "font-mono font-bold text-[#111111] bg-white border border-black/[0.08] px-2 py-0.5 rounded-[7px]",
											children: ord.orderCode
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-mono text-[#6E737D]",
											children: [
												t(locale, "skuLabel"),
												": ",
												ord.productSku
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "rounded-[6px] bg-black/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111111]",
											children: ord.channel
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[#8C919B]",
											children: formatDate(ord.createdAt, locale)
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[14px] font-bold text-[#111111]",
									children: ord.productTitle
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E737D]",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "tabular-nums font-semibold text-[#111111]",
											children: [
												ord.quantity,
												" × ",
												formatMoney(ord.unitPrice, ord.currency, locale),
												" =",
												" ",
												formatMoney(ord.totalPrice, ord.currency, locale)
											]
										}),
										ord.buyerCity && /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
											ordT(locale, "orderCityLabel"),
											":",
											" ",
											/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
												className: "text-[#111111]",
												children: getCityLabel(meta?.regions || [], ord.buyerCity, locale) || ord.buyerCity
											})
										] }),
										ord.buyerName && /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: ord.buyerName })
									]
								}),
								ord.comment && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[12px] text-[#374151] italic",
									children: [
										"«",
										ord.comment,
										"»"
									]
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "shrink-0 flex items-center gap-2",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								disabled: orderStatusBusyId === ord.id,
								value: ord.status,
								onChange: (e) => handleUpdateOrderStatus(ord.id, e.target.value),
								className: "rounded-[10px] border border-black/[0.1] bg-white px-3 h-9 text-[12px] font-semibold text-[#111111] focus:outline-none disabled:opacity-50",
								children: [
									"NEW",
									"CONTACTED",
									"CONFIRMED",
									"COMPLETED",
									"CANCELLED"
								].map((st) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: st,
									children: ordStatusLabel(locale, st)
								}, st))
							})
						})]
					}, ord.id)), /* @__PURE__ */ import_jsx_runtime.jsx(Pagination, {
						page: ordersPage,
						totalPages: Math.max(1, Math.ceil(orders.length / SELLER_PAGE_SIZE)),
						totalItems: orders.length,
						pageSize: SELLER_PAGE_SIZE,
						locale,
						onPageChange: setOrdersPage,
						scrollToTop: false
					})]
				})]
			}),
			tab === "create" && /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handleCreateProduct,
				className: "mk-card max-w-3xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-slate-700 mb-1.5",
							children: t(locale, "categoryLabel")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
							value: pCategoryId,
							onChange: (e) => {
								setPCategoryId(e.target.value);
								setPSubcategoryId("");
							},
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white",
							children: rootCats.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: c.id,
								children: pickLocalized(c.name, locale)
							}, c.id))
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-slate-700 mb-1.5",
							children: t(locale, "subcategoryLabel")
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							value: pSubcategoryId,
							onChange: (e) => setPSubcategoryId(e.target.value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: t(locale, "chooseSubcategory")
							}), subCats.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: c.id,
								children: pickLocalized(c.name, locale)
							}, c.id))]
						})] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-slate-700 mb-1.5",
							children: t(locale, "sellerProductBrand")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							required: true,
							value: pBrand,
							onChange: (e) => setPBrand(clampText(e.target.value, 80).value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-slate-700 mb-1.5",
							children: t(locale, "sellerProductModel")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							required: true,
							value: pModel,
							onChange: (e) => setPModel(clampText(e.target.value, 120).value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
						})] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: [
									t(locale, "sellerProductPrice"),
									" (",
									overview?.store?.country === "TJ" ? "TJS" : "UZS",
									")"
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "number",
								min: 1,
								value: pPrice,
								onChange: (e) => setPPrice(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tabular-nums outline-none focus:border-[#111111] focus:bg-white"
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: t(locale, "availabilityLabel")
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
								value: pAvailability,
								onChange: (e) => setPAvailability(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "IN_STOCK",
										children: t(locale, "inStock")
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "LIMITED",
										children: t(locale, "limited")
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: "PREORDER",
										children: t(locale, "preorder")
									})
								]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: "Lang"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
								value: pSourceLocale,
								onChange: (e) => setPSourceLocale(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white",
								children: LOCALE_OPTIONS.map((o) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: o.code,
									children: o.label
								}, o.code))
							})] })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2 mb-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-slate-700",
							children: t(locale, "sellerProductTitle")
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono text-[11px] text-[#8C919B] tabular-nums",
							children: [pTitle.length, " / 160"]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
						required: true,
						minLength: 3,
						value: pTitle,
						onChange: (e) => setPTitle(clampText(e.target.value, 160).value),
						className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2 mb-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700",
								children: t(locale, "sellerProductDesc")
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: `font-mono text-[11px] tabular-nums ${pDesc.length >= 3e3 ? "text-amber-600 font-bold" : "text-[#8C919B]"}`,
								children: [pDesc.length, " / 3000"]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
							required: true,
							minLength: 10,
							rows: 4,
							value: pDesc,
							onChange: (e) => {
								const next = clampText(e.target.value, 3e3);
								setPDesc(next.value);
								setPDescWarning(next.truncated || next.value.length >= 3e3);
							},
							className: `w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:bg-white ${pDescWarning ? "border-amber-400 focus:border-amber-500" : "border-slate-200 focus:border-[#111111]"}`
						}),
						pDescWarning && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "mt-1 text-[11px] font-medium text-amber-700",
							children: "Больше 3000 символов нельзя — лишний текст автоматически урезан."
						})
					] }),
					(prodDraftSaver.savedAt || pTitle || pDesc) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8C919B]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Черновик товара сохраняется автоматически (кроме фото)." }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => {
								prodDraftSaver.clear();
								setPTitle("");
								setPDesc("");
								setPBrand("");
								setPModel("");
								setPPrice("");
								setPDescWarning(false);
							},
							className: "underline hover:text-[#111111] cursor-pointer",
							children: "Очистить черновик"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700",
								children: t(locale, "sellerProductImage")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "inline-flex items-center gap-2 rounded-xl border border-dashed border-black/20 bg-[#F5F5F7] px-4 py-3 text-xs font-bold text-[#111111] hover:bg-[#F0F1F4] cursor-pointer transition",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(ImagePlus, { className: "h-4 w-4" }),
									t(locale, "sellerProductImage"),
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "file",
										accept: "image/jpeg,image/png,image/webp",
										multiple: true,
										onChange: handleImagePick,
										className: "hidden"
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-[#6E737D]",
								children: "Фото хранятся только на вашем устройстве и загружаются в Storage исключительно после нажатия кнопки создания товара."
							}),
							pImages.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex gap-2.5 flex-wrap pt-1",
								children: pImages.map((src, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "relative group",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src,
										alt: "",
										className: "h-18 w-20 rounded-xl object-cover border border-slate-200"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setPImages((prev) => prev.filter((_, idx) => idx !== i)),
										"aria-label": "Удалить фото",
										className: "absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white shadow hover:bg-rose-600 cursor-pointer",
										children: "×"
									})]
								}, i))
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl border border-black/[0.06] bg-[#F5F5F7] p-4 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-xs font-bold text-[#111111]",
								children: "RU · TG · UZ-Latn · UZ-Cyrl · EN"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleAutoTranslate,
								disabled: translating,
								className: "inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.1] px-3.5 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white cursor-pointer transition",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "h-3.5 w-3.5" }), translating ? t(locale, "aiThinking") : t(locale, "sellerAutoTranslate")]
							})]
						}), Object.keys(pTranslations).length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "space-y-2 pt-1",
							children: LOCALE_OPTIONS.map((opt) => {
								const row = pTranslations[opt.code];
								if (!row) return null;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "sm:col-span-2 font-mono font-bold text-[#6E737D]",
										children: opt.short
									}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										value: row.title,
										onChange: (e) => setPTranslations((prev) => ({
											...prev,
											[opt.code]: {
												...row,
												title: e.target.value,
												manualOverride: true
											}
										})),
										className: "sm:col-span-10 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 outline-none focus:border-[#111111]"
									})]
								}, opt.code);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[12px] text-[#0F8A43] font-medium bg-[#0F8A43]/[0.07] rounded-xl px-3.5 py-2.5",
						children: uxT(locale, "autoModNote")
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "submit",
						disabled: !isVerified || submitting,
						className: "inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-4 w-4" }), submitting ? t(locale, "loading") : t(locale, "sellerPublishBtn")]
					})
				]
			}),
			tab === "contacts" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleSaveContacts,
					className: "lg:col-span-7 mk-card p-5 sm:p-7 space-y-5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start gap-3 border-b border-black/[0.06] pb-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Phone, {
									className: "h-5 w-5",
									strokeWidth: 1.75
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-xl font-extrabold text-[#111111]",
								children: uxT(locale, "sellerContactsTitle")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[13px] text-[#6E737D] mt-0.5 leading-snug",
								children: uxT(locale, "sellerContactsDesc")
							})] })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4 space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
									className: "text-xs font-bold text-[#111111]",
									children: ordT(locale, "cityAndDeliveryTitle")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-[#6E737D] mt-0.5",
									children: ordT(locale, "deliveryDesc")
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
										className: "block text-[11px] font-bold text-slate-700 mb-1",
										children: t(locale, "countryLabel")
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
										value: cCountry,
										onChange: (e) => {
											const c = e.target.value;
											setCCountry(c);
											setCCity(c === "TJ" ? "dushanbe" : "tashkent");
										},
										className: "w-full rounded-[10px] border border-slate-200 bg-white px-3 h-[42px] text-sm outline-none focus:border-[#111111]",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "UZ",
											children: "UZ (UZS)"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "TJ",
											children: "TJ (TJS)"
										})]
									})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
											className: "block text-[11px] font-bold text-slate-700 mb-1",
											children: t(locale, "cityLabel")
										}), /* @__PURE__ */ import_jsx_runtime.jsx(SearchableCitySelect, {
											country: cCountry,
											value: cCity,
											onChange: (slug, c) => {
												setCCity(slug);
												if (c) setCCountry(c);
											}
										})]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-[11px] font-bold text-slate-700 mb-1.5",
									children: ordT(locale, "deliveryTitle")
								}), /* @__PURE__ */ import_jsx_runtime.jsx(DeliveryCitiesPicker, {
									value: cDeliveryCities,
									onChange: setCDeliveryCities,
									defaultCountry: cCountry
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-[11px] font-bold text-slate-700 mb-1",
									children: ordT(locale, "deliveryNoteLabel")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cDeliveryNote,
									onChange: (e) => setCDeliveryNote(e.target.value),
									placeholder: ordT(locale, "deliveryNotePlaceholder"),
									className: "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#111111]"
								})] })
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerPhoneLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#0F8A43]",
											children: [
												"(",
												uxT(locale, "sellerAutoTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cPhone,
									onChange: (e) => setCPhone(e.target.value),
									placeholder: "+992900112233",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerTelegramLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#0F8A43]",
											children: [
												"(",
												uxT(locale, "sellerAutoTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cTelegram,
									onChange: (e) => setCTelegram(e.target.value),
									placeholder: "@shop_name",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerWhatsappLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#8C919B]",
											children: [
												"(",
												uxT(locale, "sellerOptionalTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cWhatsapp,
									onChange: (e) => setCWhatsapp(e.target.value),
									placeholder: "+992900112233",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerInstagramLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#8C919B]",
											children: [
												"(",
												uxT(locale, "sellerOptionalTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cInstagram,
									onChange: (e) => setCInstagram(e.target.value),
									placeholder: "@shop_name",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerTiktokLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#8C919B]",
											children: [
												"(",
												uxT(locale, "sellerOptionalTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cTiktok,
									onChange: (e) => setCTiktok(e.target.value),
									placeholder: "@shop_name",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: [
										uxT(locale, "sellerWebsiteLabel"),
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-normal text-[#8C919B]",
											children: [
												"(",
												uxT(locale, "sellerOptionalTag"),
												")"
											]
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cWebsite,
									onChange: (e) => setCWebsite(e.target.value),
									placeholder: "https://example.com",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: uxT(locale, "sellerAddressLabel")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cAddress,
									onChange: (e) => setCAddress(e.target.value),
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-bold text-slate-700 mb-1.5",
									children: uxT(locale, "sellerHoursLabel")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									value: cHours,
									onChange: (e) => setCHours(e.target.value),
									placeholder: "09:00 – 20:00",
									className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111] focus:bg-white"
								})] })
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: cSaving,
							className: "inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition",
							children: cSaving ? t(locale, "loading") : uxT(locale, "sellerSaveContacts")
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-5 mk-card p-5 sm:p-6 space-y-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-[14px] font-bold text-[#111111]",
						children: uxT(locale, "sellerPreviewTitle")
					}), /* @__PURE__ */ import_jsx_runtime.jsx(ContactChannels, {
						contacts: {
							phone: cPhone,
							telegram: cTelegram.startsWith("http") ? cTelegram : cTelegram.trim() ? `https://t.me/${cTelegram.trim().replace(/^@/, "")}` : void 0,
							whatsapp: cWhatsapp.startsWith("http") ? cWhatsapp : cWhatsapp.replace(/\D/g, "").length >= 7 ? `https://wa.me/${cWhatsapp.replace(/\D/g, "")}` : void 0,
							instagram: cInstagram.startsWith("http") ? cInstagram : cInstagram.trim() ? `https://instagram.com/${cInstagram.trim().replace(/^@/, "")}` : void 0,
							tiktok: cTiktok.startsWith("http") ? cTiktok : cTiktok.trim() ? `https://www.tiktok.com/@${cTiktok.trim().replace(/^@/, "")}` : void 0,
							website: cWebsite.startsWith("http") ? cWebsite : cWebsite.trim() ? `https://${cWebsite.trim()}` : void 0
						},
						onOpenChat: () => {},
						showHeading: true,
						showNote: true,
						showPhoneCopy: false
					})]
				})]
			}),
			tab === "telegram" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card max-w-2xl p-5 sm:p-7 space-y-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start justify-between gap-4 border-b border-slate-100 pb-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#229ED9] text-white ",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-5 w-5" })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-xl font-extrabold text-slate-900",
								children: t(locale, "sellerTgTitle")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs sm:text-sm text-slate-600",
								children: t(locale, "sellerTgDesc")
							})]
						})]
					}), tgVerified && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 shrink-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4" }), t(locale, "sellerTgVerified")]
					})]
				}), tgVerified ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1 text-xs sm:text-sm font-mono text-emerald-950",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
						tgStatus?.telegramPhone || user.telegramPhone,
						" (",
						tgStatus?.telegramCountry || user.telegramCountry,
						")"
					] }), (tgStatus?.telegramUsername || user.telegramUsername) && /* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: ["@", tgStatus?.telegramUsername || user.telegramUsername] })]
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					tgStatus && !tgStatus.botConfigured && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0 text-amber-600 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t(locale, "sellerTgBotMissing") })]
					}),
					tgStatus && tgStatus.botConfigured && tgStatus.botMode === "idle" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-rose-950",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0 text-rose-600 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: t(locale, "sellerTgIdleWarn") })]
					}),
					tgStatus && tgStatus.botConfigured && tgStatus.botUsername && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl bg-[#229ED9]/[0.06] border border-[#229ED9]/20 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-[#111111]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono font-semibold",
							children: ["@", tgStatus.botUsername]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "rounded-lg bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#1b8ec4]",
							children: tgStatus.botMode === "webhook" ? "WEBHOOK" : tgStatus.botMode === "polling" ? "POLLING" : "IDLE"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleStartTgVerify,
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: t(locale, "sellerTgPhoneLabel")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								value: tgPhone,
								onChange: (e) => setTgPhone(e.target.value),
								placeholder: "+992900112233",
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
							})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-xs font-bold text-slate-700 mb-1.5",
								children: t(locale, "sellerTgUsernameLabel")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								value: tgUsername,
								onChange: (e) => setTgUsername(e.target.value),
								placeholder: "@username",
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-[#111111] focus:bg-white"
							})] })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: tgBusy,
							className: "inline-flex items-center gap-2 rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] px-6 py-3 text-xs sm:text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-4 w-4" }), tgBusy ? t(locale, "loading") : t(locale, "sellerTgStartBtn")]
						})]
					}),
					tgStatus?.latestSession && (tgStatus.latestSession.status === "PENDING_BOT" || tgStatus.latestSession.status === "OTP_SENT") && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "border-t border-slate-100 pt-5 space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "font-mono text-xs text-slate-600",
										children: [
											tgStatus.latestSession.phone,
											" (",
											tgStatus.latestSession.country,
											") ·",
											" ",
											/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
												className: "text-[#111111]",
												children: tgStatus.latestSession.status
											})
										]
									}), tgStatus.latestSession.status === "PENDING_BOT" && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "inline-flex items-center gap-1.5 text-xs text-[#1b8ec4] font-medium",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }), t(locale, "sellerTgAutoPoll")]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: handleRefreshTgStatus,
									className: "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-black/30 cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3.5 w-3.5" }), t(locale, "refresh")]
								})]
							}),
							tgStatus.latestSession.deepLink && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
								href: tgStatus.latestSession.deepLink,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-2 rounded-2xl bg-[#229ED9] px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#1b8ec4] transition",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-4 w-4" }),
									t(locale, "sellerTgOpenBot"),
									/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3.5 w-3.5" })
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-600 leading-relaxed",
								children: t(locale, "sellerTgWaiting")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								onSubmit: handleConfirmTgCode,
								className: "space-y-2.5 pt-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-bold text-slate-900",
									children: t(locale, "sellerTgCodePlaceholder")
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap gap-2.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										required: true,
										pattern: "\\d{6}",
										maxLength: 6,
										value: tgCode,
										onChange: (e) => setTgCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
										placeholder: "000000",
										className: "w-44 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-mono font-bold tracking-[0.25em] tabular-nums text-center outline-none focus:border-[#111111] focus:bg-white"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "submit",
										disabled: tgBusy || tgCode.length !== 6,
										className: "rounded-2xl bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer transition",
										children: t(locale, "sellerTgConfirmBtn")
									})]
								})]
							})
						]
					})
				] })]
			}),
			tab === "payments" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-5 mk-card p-5 sm:p-6 space-y-4 h-fit",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-white",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CreditCard, { className: "h-5 w-5" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-lg font-extrabold text-slate-900",
								children: t(locale, "sellerPayTitle")
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs sm:text-sm text-slate-600 leading-relaxed",
							children: t(locale, "sellerPayDesc")
						}),
						cardInfo?.configured && cardInfo.cardNumberFormatted ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-2xl bg-[#111111] p-5 text-white space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] font-bold uppercase tracking-wider text-white/75",
									children: t(locale, "sellerPayCardLabel")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-mono text-lg font-bold tracking-wider tabular-nums",
										children: cardInfo.cardNumberFormatted
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => copyText(cardInfo.cardNumberFormatted.replace(/\s/g, "")),
										className: "inline-flex items-center gap-1 rounded-xl bg-white/20 px-2.5 py-1.5 text-xs font-bold hover:bg-white/30 cursor-pointer transition",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" }), t(locale, "copy")]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-medium text-white/85",
									children: cardInfo.holderName
								})
							]
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600",
							children: "ALIF_CARD_NUMBER / ALIF_CARD_HOLDER"
						}),
						payBotUsername && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
							href: `https://t.me/${payBotUsername}`,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#229ED9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1b8ec4] transition",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-4 w-4" }),
								"@",
								payBotUsername,
								/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3.5 w-3.5" })
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "border-t border-slate-100 pt-3 text-[11px] text-slate-500 font-mono tabular-nums space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", { children: [
								"1 USD = ",
								meta?.settings.usdToTjs ?? "—",
								" TJS"
							] }), /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: meta?.settings.exchangeRateSource || "Frankfurter v2" })]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "lg:col-span-7 space-y-4",
					children: paymentOrders.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "mk-card p-10 text-center text-sm text-slate-500",
						children: t(locale, "sellerPayEmpty")
					}) : paymentOrders.map((order) => {
						const canUpload = order.status === "AWAITING_TRANSFER" || order.status === "AWAITING_REVIEW";
						return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mk-card p-5 space-y-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center gap-2 font-mono text-xs",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "font-bold text-[#111111]",
													children: order.orderCode
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													onClick: () => copyText(order.orderCode),
													className: "text-slate-400 hover:text-[#6E737D] cursor-pointer",
													"aria-label": t(locale, "copy"),
													children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" })
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600",
													children: order.purpose
												})
											]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-sm font-medium text-slate-800",
											children: order.description
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "text-left sm:text-right font-mono tabular-nums shrink-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex sm:justify-end items-center gap-1.5",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-xl font-extrabold text-[#111111]",
												children: [order.exactAmountTjs.toFixed(2), " TJS"]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => copyText(order.exactAmountTjs.toFixed(2)),
												className: "text-slate-400 hover:text-[#6E737D] cursor-pointer",
												"aria-label": t(locale, "copy"),
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" })
											})]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[11px] font-bold text-slate-600 mt-0.5",
											children: order.status
										})]
									})]
								}),
								order.receiptSubmittedAt && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-xl bg-slate-50 px-3 py-2 flex flex-wrap justify-between gap-2 text-xs font-mono text-slate-600",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										order.receiptSource || "WEB",
										" · ",
										formatDate(order.receiptSubmittedAt, locale)
									] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"Risk: ",
										order.fraudScore,
										"/100"
									] })]
								}),
								canUpload && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-12 gap-3 items-end",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "sm:col-span-7",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
												className: "block text-[11px] font-bold text-slate-600 mb-1",
												children: t(locale, "sellerPayTxId")
											}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
												value: txIdDrafts[order.id] ?? order.claimedTxId ?? "",
												onChange: (e) => setTxIdDrafts((prev) => ({
													...prev,
													[order.id]: e.target.value
												})),
												placeholder: "ALF-9843120",
												className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono outline-none focus:border-[#111111] focus:bg-white"
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "sm:col-span-5",
											children: /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
												className: "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition",
												children: [
													/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-3.5 w-3.5" }),
													uploadingOrderId === order.id ? t(locale, "loading") : t(locale, "sellerPayUploadReceipt"),
													/* @__PURE__ */ import_jsx_runtime.jsx("input", {
														type: "file",
														accept: "image/jpeg,image/png,image/webp",
														disabled: uploadingOrderId === order.id,
														onChange: (e) => handleReceiptPick(order.id, e),
														className: "hidden"
													})
												]
											})
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "sm:col-span-12 text-[11px] text-[#6E737D]",
											children: "Чек отправляется напрямую модераторам в Telegram и не сохраняется в Firebase Storage."
										})
									]
								})
							]
						}, order.id);
					})
				})]
			}),
			tab === "plans" && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4",
				children: (meta?.plans || []).map((plan) => {
					const isPopular = plan.code === "PRO";
					return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: `mk-card flex flex-col p-5 space-y-4 ${isPopular ? "ring-2 ring-[#111111]" : ""}`,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono text-xs font-bold text-[#6E737D]",
									children: plan.code
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "mt-1 font-display text-3xl font-extrabold tabular-nums text-slate-900",
									children: ["$", plan.priceUsdMonthly]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs font-semibold text-slate-500 mt-1 tabular-nums",
									children: [
										"≤ ",
										plan.maxActiveProducts,
										" SKU"
									]
								})
							] }),
							/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "space-y-1.5 text-xs text-slate-600 flex-1",
								children: plan.features.map((f, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["• ", pickLocalized(f, locale)] }, i))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								disabled: !isVerified,
								onClick: () => handleSubscribe(plan.id),
								className: "w-full rounded-xl bg-[#111111] hover:bg-[#2a2a2e] py-2.5 text-xs font-bold text-white disabled:opacity-40 cursor-pointer transition",
								children: plan.code === "STARTER" && !overview?.business?.trialUsed ? "7d Trial" : t(locale, "submit")
							})
						]
					}, plan.id);
				})
			}),
			tab === "ads" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleBookAd,
					className: "lg:col-span-5 mk-card p-5 sm:p-6 space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-extrabold text-slate-900",
							children: t(locale, "sellerAdsTitle")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("select", {
							value: adFormatId,
							onChange: (e) => setAdFormatId(e.target.value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]",
							children: (meta?.adFormats || []).map((f) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: f.id,
								children: [
									pickLocalized(f.name, locale),
									" — $",
									f.priceUsdPerDay,
									"/d (",
									f.maxSlots,
									")"
								]
							}, f.id))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							value: adProductId,
							onChange: (e) => setAdProductId(e.target.value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: t(locale, "openStore")
							}), (overview?.products || []).map((p) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: p.id,
								children: [
									p.sku,
									" — ",
									p.translations[locale]?.title || p.translations.ru.title
								]
							}, p.id))]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("select", {
							value: adCountry,
							onChange: (e) => setAdCountry(e.target.value),
							className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#111111]",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "ALL",
									children: t(locale, "allCountries")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "UZ",
									children: "UZ"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "TJ",
									children: "TJ"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								value: adStart,
								onChange: (e) => setAdStart(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								value: adEnd,
								onChange: (e) => setAdEnd(e.target.value),
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: !isVerified,
							className: "w-full rounded-2xl bg-[#111111] hover:bg-[#2a2a2e] py-3 text-xs sm:text-sm font-bold text-white disabled:opacity-40 cursor-pointer",
							children: t(locale, "sellerBookAd")
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "lg:col-span-7 mk-card overflow-hidden",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
							className: "w-full text-left text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
								className: "border-b border-slate-100 bg-slate-50 uppercase text-slate-500 font-bold",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Format"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Dates"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Region"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3 text-right",
										children: "USD"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("th", {
										className: "px-4 py-3",
										children: "Status"
									})
								] })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("tbody", {
								className: "divide-y divide-slate-100",
								children: [(overview?.adBookings || []).map((b) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono font-bold text-[#111111]",
										children: b.formatId
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 font-mono tabular-nums",
										children: [
											b.startDate,
											" → ",
											b.endDate
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono",
										children: b.country
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
										className: "px-4 py-3 text-right font-mono font-bold tabular-nums",
										children: ["$", b.totalPriceUsd]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("td", {
										className: "px-4 py-3 font-mono",
										children: b.status
									})
								] }, b.id)), (overview?.adBookings.length ?? 0) === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("tr", { children: /* @__PURE__ */ import_jsx_runtime.jsx("td", {
									colSpan: 5,
									className: "px-4 py-10 text-center text-slate-500",
									children: "—"
								}) })]
							})]
						})
					})
				})]
			}),
			tab === "backup" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card max-w-2xl p-5 sm:p-7 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "font-display text-lg font-extrabold text-slate-900",
							children: t(locale, "sellerTabBackup")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs sm:text-sm text-[#6E737D]",
							children: getUxCopy(locale).exportSubtitle
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-2.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleExportExcel,
								className: "inline-flex items-center gap-2 rounded-xl bg-[#0F8A43] hover:bg-[#0c7237] px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-4 w-4" }), getUxCopy(locale).exportExcel]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleExportCsv,
								className: "inline-flex items-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-4 w-4" }), getUxCopy(locale).exportCsv]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleExportBackup,
								className: "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 hover:border-black/30 cursor-pointer transition-colors",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-4 w-4" }), getUxCopy(locale).exportJson]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
								className: "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 hover:border-black/30 cursor-pointer transition-colors",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-4 w-4" }),
									"JSON",
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "file",
										accept: "application/json",
										onChange: handleImportBackup,
										className: "hidden"
									})
								]
							})
						]
					}),
					overview && overview.ledger.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "border-t border-slate-100 pt-4 space-y-2",
						children: overview.ledger.map((l) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex justify-between text-xs font-mono text-slate-700",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								l.description,
								" · ",
								formatDate(l.createdAt, locale)
							] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-bold",
								children: [
									"$",
									l.amountUsd,
									" (",
									l.status,
									")"
								]
							})]
						}, l.id))
					})
				]
			}),
			editingProduct && /* @__PURE__ */ import_jsx_runtime.jsx(EditProductModal, {
				product: editingProduct,
				categories: meta?.categories || [],
				locale,
				apiFetch,
				toast,
				onClose: () => setEditingProduct(null),
				onSaved: (updated) => {
					setOverview((prev) => prev ? {
						...prev,
						products: prev.products.map((item) => item.id === updated.id ? updated : item)
					} : prev);
					loadOverview();
				}
			})
		]
	});
}
export { SellerPortal };
