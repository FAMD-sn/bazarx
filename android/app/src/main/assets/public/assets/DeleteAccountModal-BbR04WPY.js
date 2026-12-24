import { F as X, L as Trash2, O as useApp, gt as useNavigate, k as translateApiError, mt as require_jsx_runtime, p as triggerHaptic, vt as require_react, yt as __toESM } from "./index-Cfvm4k6A.js";
import { t as TriangleAlert } from "./triangle-alert-DJhDNyng.js";
import { t as LoaderCircle } from "./loader-circle-B9DwwpTy.js";
// src/components/DeleteAccountModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var COPY = {
	ru: {
		title: "Удалить аккаунт навсегда?",
		subtitle: "Это действие необратимо. Все ваши данные будут полностью стёрты:",
		bullet1: "Профиль, сессии, подписки на уведомления и верификация Telegram",
		bullet2: "Ваши магазины, товары, фотографии в хранилище, отзывы и переписки",
		bullet3: "Весь локальный кэш, корзина, избранное, история и черновики на этом устройстве",
		passwordLabel: "Подтвердите паролем",
		confirmLabel: "Введите слово DELETE для подтверждения",
		confirmHint: "DELETE",
		cancel: "Отмена",
		submit: "Удалить навсегда",
		submitting: "Удаляем данные...",
		success: "Аккаунт и все локальные данные полностью удалены.",
		errorInvalid: "Введите пароль и точно напечатайте DELETE."
	},
	tg: {
		title: "Ҳисобро барои ҳамеша нест кунем?",
		subtitle: "Ин амал бебозгашт аст. Ҳамаи маълумоти шумо пурра тоза карда мешаванд:",
		bullet1: "Профил, сессияҳо, огоҳиномаҳо ва тасдиқи Telegram",
		bullet2: "Мағозаҳо, молҳо, суратҳо, тақризҳо ва чатҳо",
		bullet3: "Тамоми кеши маҳаллӣ, сабад, дӯстдошта ва сиёҳнависҳо дар ин дастгоҳ",
		passwordLabel: "Бо парол тасдиқ кунед",
		confirmLabel: "Барои тасдиқ калимаи DELETE нависед",
		confirmHint: "DELETE",
		cancel: "Бекор кардан",
		submit: "Барои ҳамеша нест кардан",
		submitting: "Нест карда истодаем...",
		success: "Ҳисоб ва ҳамаи маълумоти маҳаллӣ пурра нест карда шуданд.",
		errorInvalid: "Паролро ворид кунед ва DELETE нависед."
	},
	"uz-Latn": {
		title: "Akkauntni butunlay o‘chirasizmi?",
		subtitle: "Bu amalni ortga qaytarib bo‘lmaydi. Barcha ma’lumotlaringiz o‘chiriladi:",
		bullet1: "Profil, sessiyalar, bildirishnomalar va Telegram tasdiqlash",
		bullet2: "Do‘konlar, mahsulotlar, rasmlar, sharhlar va chatlar",
		bullet3: "Qurilmadagi barcha kesh, savat, sevimlilar va qoralamalar",
		passwordLabel: "Parol bilan tasdiqlang",
		confirmLabel: "Tasdiqlash uchun DELETE so‘zini yozing",
		confirmHint: "DELETE",
		cancel: "Bekor qilish",
		submit: "Butunlay o‘chirish",
		submitting: "O‘chirilmoqda...",
		success: "Akkaunt va barcha mahalliy ma’lumotlar butunlay o‘chirildi.",
		errorInvalid: "Parolni kiriting va DELETE so‘zini aniq yozing."
	},
	"uz-Cyrl": {
		title: "Аккаунтни бутунлай ўчирасизми?",
		subtitle: "Бу амални ортга қайтариб бўлмайди. Барча маълумотларингиз ўчирилади:",
		bullet1: "Профил, сессиялар, билдиришномалар ва Telegram тасдиқлаш",
		bullet2: "Дўконлар, маҳсулотлар, расмлар, шарҳлар ва чатлар",
		bullet3: "Қурилмадаги барча кеш, сават, севимлилар ва қораламалар",
		passwordLabel: "Парол билан тасдиқланг",
		confirmLabel: "Тасдиқлаш учун DELETE сўзини ёзинг",
		confirmHint: "DELETE",
		cancel: "Бекор қилиш",
		submit: "Бутунлай ўчириш",
		submitting: "Ўчирилмоқда...",
		success: "Аккаунт ва барча маҳаллий маълумотлар бутунлай ўчирилди.",
		errorInvalid: "Паролни киритинг ва DELETE сўзини аниқ ёзинг."
	},
	en: {
		title: "Delete your account permanently?",
		subtitle: "This action cannot be undone. All of your data will be wiped:",
		bullet1: "Profile, active sessions, push subscriptions, and Telegram verification",
		bullet2: "Your stores, products, stored photos, reviews, and chat messages",
		bullet3: "All local cache, cart, favorites, history, and drafts on this device",
		passwordLabel: "Confirm with your password",
		confirmLabel: "Type DELETE to confirm",
		confirmHint: "DELETE",
		cancel: "Cancel",
		submit: "Delete forever",
		submitting: "Deleting account...",
		success: "Your account and all local cache have been permanently deleted.",
		errorInvalid: "Enter your password and type DELETE exactly."
	}
};
function DeleteAccountModal({ open, onClose }) {
	const { locale, apiFetch, resetAllLocalState, toast } = useApp();
	const navigate = useNavigate();
	const copy = COPY[locale] || COPY.ru;
	const [password, setPassword] = import_react.useState("");
	const [confirmText, setConfirmText] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	import_react.useEffect(() => {
		if (!open) return;
		setPassword("");
		setConfirmText("");
		setError(null);
		const onKey = (e) => {
			if (e.key === "Escape" && !busy) onClose();
		};
		const onAndroidBack = (e) => {
			if (!busy) {
				e.preventDefault();
				onClose();
			}
		};
		window.addEventListener("keydown", onKey);
		window.addEventListener("bazarx:android-back", onAndroidBack);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("bazarx:android-back", onAndroidBack);
		};
	}, [
		open,
		busy,
		onClose
	]);
	if (!open) return null;
	const canSubmit = password.length > 0 && confirmText.trim().toUpperCase() === "DELETE" && !busy;
	const handleConfirmDelete = async (e) => {
		e.preventDefault();
		if (!password || confirmText.trim().toUpperCase() !== "DELETE") {
			setError(copy.errorInvalid);
			return;
		}
		setBusy(true);
		setError(null);
		triggerHaptic("warning");
		try {
			await apiFetch("/api/auth/account", {
				method: "DELETE",
				body: JSON.stringify({
					password,
					confirmation: "DELETE"
				})
			});
			await resetAllLocalState();
			triggerHaptic("success");
			toast(copy.success, "success");
			onClose();
			navigate("/");
		} catch (err) {
			const msg = err instanceof Error ? err.message : copy.errorInvalid;
			setError(translateApiError(msg, locale));
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "delete-account-title",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "fixed inset-0 bg-black/55 backdrop-blur-[2px]",
			onClick: () => !busy && onClose()
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative z-10 w-full sm:max-w-md rounded-t-[24px] sm:rounded-[20px] bg-white dark:bg-[#16161B] border border-black/[0.08] dark:border-white/[0.12] p-5 sm:p-6 pb-safe space-y-4 bz-enter",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/12 text-[#DC2626] dark:text-red-400",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-5 w-5" })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							id: "delete-account-title",
							className: "font-display text-[18px] font-extrabold text-[#111111] dark:text-white leading-tight",
							children: copy.title
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						disabled: busy,
						onClick: onClose,
						"aria-label": copy.cancel,
						className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#6E737D] hover:bg-[#F0F1F4] dark:hover:bg-white/10 cursor-pointer",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-5 w-5" })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-[13px] text-[#525866] dark:text-[#C4C4CE] leading-relaxed",
					children: copy.subtitle
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("ul", {
					className: "space-y-1.5 rounded-xl bg-red-50/80 dark:bg-red-950/30 border border-red-200/70 dark:border-red-500/25 p-3.5 text-[12px] text-red-900 dark:text-red-200",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["• ", copy.bullet1] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["• ", copy.bullet2] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("li", { children: ["• ", copy.bullet3] })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleConfirmDelete,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-[12px] font-semibold text-[#525866] dark:text-[#C4C4CE] mb-1",
							children: copy.passwordLabel
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "password",
							required: true,
							autoComplete: "current-password",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							className: "w-full h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.15] bg-[#F5F5F7] dark:bg-[#111114] px-3.5 text-[16px] sm:text-[14px] text-[#111111] dark:text-white focus:outline-none focus:border-red-500"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-[12px] font-semibold text-[#525866] dark:text-[#C4C4CE] mb-1",
							children: copy.confirmLabel
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							required: true,
							autoCapitalize: "characters",
							autoCorrect: "off",
							placeholder: copy.confirmHint,
							value: confirmText,
							onChange: (e) => setConfirmText(e.target.value),
							className: "w-full h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.15] bg-[#F5F5F7] dark:bg-[#111114] px-3.5 text-[16px] sm:text-[14px] font-mono text-[#111111] dark:text-white focus:outline-none focus:border-red-500"
						})] }),
						error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/30 px-3 py-2 text-[12px] font-medium text-[#DC2626] dark:text-red-300",
							children: error
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-2.5 pt-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								disabled: busy,
								onClick: onClose,
								className: "h-11 rounded-[12px] border border-black/[0.12] dark:border-white/[0.16] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 cursor-pointer",
								children: copy.cancel
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "submit",
								disabled: !canSubmit,
								className: "inline-flex h-11 items-center justify-center gap-2 rounded-[12px] bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-45 text-[13px] font-bold text-white cursor-pointer",
								children: busy ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.submitting })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.submit })] })
							})]
						})
					]
				})
			]
		})]
	});
}
export { DeleteAccountModal as t };
