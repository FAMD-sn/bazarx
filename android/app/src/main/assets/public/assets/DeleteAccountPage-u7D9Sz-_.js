import { L as Trash2, O as useApp, ht as Link, mt as require_jsx_runtime, vt as require_react, yt as __toESM } from "./index-Cfvm4k6A.js";
import { t as CircleCheck } from "./circle-check-ByA96VFI.js";
import { t as Mail } from "./mail-DOviGTr_.js";
import { t as ShieldAlert } from "./shield-alert-BEumOfPQ.js";
import { t as DeleteAccountModal } from "./DeleteAccountModal-BbR04WPY.js";
// src/pages/DeleteAccountPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var COPY = {
	ru: {
		badge: "УДАЛЕНИЕ АККАУНТА И ДАННЫХ",
		title: "Удаление аккаунта BAZARX",
		subtitle: "Вы можете полностью и навсегда удалить свою учётную запись с сервера (включая облачную базу и хранилище фото) и очистить весь локальный кэш на устройстве.",
		whatDeletedTitle: "Что удаляется безвозвратно",
		whatDeleted: [
			"Профиль пользователя, email, хэш пароля и активные сессии",
			"Статус верификации Telegram и подписки на push-уведомления",
			"Магазин, товары и загруженные фотографии товаров в облачном хранилище",
			"Чаты, сообщения, отзывы, уведомления, избранное и корзина",
			"Весь локальный кэш, черновики и история на вашем телефоне/браузере"
		],
		howToTitle: "Как удалить аккаунт прямо сейчас",
		step1: "Войдите в свой аккаунт BAZARX (если ещё не вошли).",
		step2: "Нажмите кнопку «Удалить аккаунт навсегда» ниже или в разделе «Мой аккаунт».",
		step3: "Введите пароль и слово DELETE для подтверждения. Данные будут удалены мгновенно.",
		openModalBtn: "Удалить аккаунт навсегда",
		signInBtn: "Войти, чтобы удалить аккаунт",
		clearLocalBtn: "Очистить локальный кэш этого устройства",
		localCleared: "Локальный кэш, корзина, избранное и история очищены.",
		emailTitle: "Если нет доступа к аккаунту",
		emailSub: "Напишите запрос на удаление данных с вашего email на адрес ниже — мы удалим учётную запись вручную в течение 48 часов."
	},
	tg: {
		badge: "НЕСТ КАРДАНИ ҲИСОБ",
		title: "Нест кардани ҳисоби BAZARX",
		subtitle: "Шумо метавонед ҳисоби худро аз сервер ва кеши дастгоҳ пурра ва барои ҳамеша нест кунед.",
		whatDeletedTitle: "Чӣ бебозгашт нест мешавад",
		whatDeleted: [
			"Профил, email, парол ва сессияҳои фаъол",
			"Тасдиқи Telegram ва обунаи push-огоҳиномаҳо",
			"Мағоза, молҳо ва суратҳо дар захирагоҳи абрӣ",
			"Чатҳо, паёмҳо, тақризҳо, огоҳиномаҳо ва сабад",
			"Кеши маҳаллӣ, сиёҳнависҳо ва таърих дар дастгоҳ"
		],
		howToTitle: "Чӣ тавр ҳозир нест кардан мумкин аст",
		step1: "Ба ҳисоби BAZARX ворид шавед.",
		step2: "Тугмаи «Барои ҳамеша нест кардан»-ро пахш кунед.",
		step3: "Парол ва калимаи DELETE-ро ворид карда тасдиқ кунед.",
		openModalBtn: "Ҳисобро барои ҳамеша нест кардан",
		signInBtn: "Барои нест кардан ворид шавед",
		clearLocalBtn: "Тоза кардани кеши ин дастгоҳ",
		localCleared: "Кеш, сабад ва таърих тоза карда шуданд.",
		emailTitle: "Агар дастрасӣ ба ҳисоб набошад",
		emailSub: "Аз email-и худ ба суроғаи зерин дархост фиристед — мо дар давоми 48 соат онро нест мекунем."
	},
	"uz-Latn": {
		badge: "AKKAUNT VA MA’LUMOTLARNI O‘CHIRISH",
		title: "BAZARX akkauntini o‘chirish",
		subtitle: "Hisobingizni serverdan va qurilmadagi mahalliy keshdan butunlay o‘chirishingiz mumkin.",
		whatDeletedTitle: "Nimalar butunlay o‘chiriladi",
		whatDeleted: [
			"Foydalanuvchi profili, email, parol va faol sessiyalar",
			"Telegram tasdiqlash va push-bildirishnoma obunalari",
			"Do‘kon, mahsulotlar va bulutli xotiradagi rasmlar",
			"Chatlar, xabarlar, sharhlar, bildirishnomalar va savat",
			"Qurilmadagi mahalliy kesh, qoralamalar va ko‘rish tarixi"
		],
		howToTitle: "Qanday o‘chiriladi",
		step1: "BAZARX akkauntingizga kiring.",
		step2: "Quyidagi «Akkauntni butunlay o‘chirish» tugmasini bosing.",
		step3: "Parol va DELETE so‘zini kiritib tasdiqlang.",
		openModalBtn: "Akkauntni butunlay o‘chirish",
		signInBtn: "O‘chirish uchun kirish",
		clearLocalBtn: "Qurilma keshini tozalash",
		localCleared: "Mahalliy kesh, savat va tarix tozalandi.",
		emailTitle: "Akkauntga kira olmasangiz",
		emailSub: "O‘z emailingizdan quyidagi manzilga yozing — 48 soat ichida ma’lumotlarni qo‘lda o‘chiramiz."
	},
	"uz-Cyrl": {
		badge: "АККАУНТ ВА МАЪЛУМОТЛАРНИ ЎЧИРИШ",
		title: "BAZARX аккаунтини ўчириш",
		subtitle: "Ҳисобингизни сервердан ва қурилмадаги маҳаллий кешдан бутунлай ўчиришингиз мумкин.",
		whatDeletedTitle: "Нималар бутунлай ўчирилади",
		whatDeleted: [
			"Фойдаланувчи профили, email, парол ва фаол сессиялар",
			"Telegram тасдиқлаш ва push-билдиришнома обуналари",
			"Дўкон, маҳсулотлар ва булутли хотирадаги расмлар",
			"Чатлар, хабарлар, шарҳлар, билдиришномалар ва сават",
			"Қурилмадаги маҳаллий кеш, қораламалар ва кўриш тарихи"
		],
		howToTitle: "Қандай ўчирилади",
		step1: "BAZARX аккаунтингизга киринг.",
		step2: "Қуйидаги «Аккаунтни бутунлай ўчириш» тугмасини босинг.",
		step3: "Парол ва DELETE сўзини киритиб тасдиқланг.",
		openModalBtn: "Аккаунтни бутунлай ўчириш",
		signInBtn: "Ўчириш учун кириш",
		clearLocalBtn: "Қурилма кешини тозалаш",
		localCleared: "Маҳаллий кеш, сават ва тарих тозаланди.",
		emailTitle: "Аккаунтга кира олмасангиз",
		emailSub: "Ўз email-ингиздан қуйидаги манзилга ёзинг — 48 соат ичида маълумотларни қўлда ўчирамиз."
	},
	en: {
		badge: "ACCOUNT & DATA DELETION",
		title: "Delete your BAZARX account",
		subtitle: "You can permanently remove your account and data from our servers and cloud storage, and wipe all local cache on this device.",
		whatDeletedTitle: "What is permanently deleted",
		whatDeleted: [
			"User profile, email address, hashed password, and active sessions",
			"Telegram verification records and push notification subscriptions",
			"Your store, product listings, and uploaded product images in cloud storage",
			"Chats, messages, reviews, notifications, favorites, and cart",
			"All local cache, drafts, and browsing history on your device"
		],
		howToTitle: "How to delete your account now",
		step1: "Sign in to your BAZARX account (if you are not signed in yet).",
		step2: "Tap “Delete account permanently” below or inside My Account.",
		step3: "Enter your password and type DELETE to confirm. Removal is immediate.",
		openModalBtn: "Delete account permanently",
		signInBtn: "Sign in to delete account",
		clearLocalBtn: "Clear local cache on this device",
		localCleared: "Local cache, cart, favorites, and history have been cleared.",
		emailTitle: "Cannot access your account?",
		emailSub: "Send a deletion request from your registered email to the address below and we will remove your account within 48 hours."
	}
};
function DeleteAccountPage() {
	const { locale, user, resetAllLocalState, toast } = useApp();
	const copy = COPY[locale] || COPY.ru;
	const [modalOpen, setModalOpen] = import_react.useState(false);
	const handleClearDeviceCache = async () => {
		await resetAllLocalState();
		toast(copy.localCleared, "success");
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card border border-black/[0.06] dark:border-white/[0.08] rounded-[18px] p-6 sm:p-8 space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "inline-flex items-center gap-1.5 rounded-[8px] bg-red-500/12 px-2.5 py-1 text-[11px] font-semibold text-[#DC2626] dark:text-red-300",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldAlert, {
							className: "h-3.5 w-3.5",
							strokeWidth: 1.85
						}), copy.badge]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "text-2xl sm:text-3xl font-extrabold text-[#111111] dark:text-white tracking-tight",
						children: copy.title
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[14px] text-[#525866] dark:text-[#C4C4CE] leading-relaxed",
						children: copy.subtitle
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mk-card border border-black/[0.06] dark:border-white/[0.08] rounded-[16px] p-5 sm:p-6 space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "text-[16px] font-bold text-[#111111] dark:text-white",
					children: copy.whatDeletedTitle
				}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
					className: "space-y-2 text-[14px] text-[#525866] dark:text-[#C4C4CE]",
					children: copy.whatDeleted.map((line) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
						className: "flex items-start gap-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 shrink-0 mt-0.5 text-[#DC2626] dark:text-red-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: line })]
					}, line))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mk-card border border-black/[0.06] dark:border-white/[0.08] rounded-[16px] p-5 sm:p-6 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-[16px] font-bold text-[#111111] dark:text-white",
						children: copy.howToTitle
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("ol", {
						className: "space-y-2 text-[14px] text-[#525866] dark:text-[#C4C4CE] list-decimal list-inside",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: copy.step1 }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: copy.step2 }),
							/* @__PURE__ */ import_jsx_runtime.jsx("li", { children: copy.step3 })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-3 pt-1",
						children: [user ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setModalOpen(true),
							className: "inline-flex h-11 items-center justify-center gap-2 rounded-[12px] bg-[#DC2626] hover:bg-[#B91C1C] px-5 text-[14px] font-bold text-white cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" }), copy.openModalBtn]
						}) : /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/auth",
							className: "inline-flex h-11 items-center justify-center rounded-[12px] bg-[#111111] dark:bg-white px-5 text-[14px] font-bold text-white dark:text-[#111111]",
							children: copy.signInBtn
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => void handleClearDeviceCache(),
							className: "inline-flex h-11 items-center justify-center rounded-[12px] border border-black/[0.12] dark:border-white/[0.16] px-4 text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F5F5F7] dark:hover:bg-white/10 cursor-pointer",
							children: copy.clearLocalBtn
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mk-card border border-black/[0.06] dark:border-white/[0.08] rounded-[16px] p-5 sm:p-6 space-y-1.5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-[15px] font-bold text-[#111111] dark:text-white",
						children: copy.emailTitle
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[13px] text-[#525866] dark:text-[#C4C4CE] leading-relaxed",
						children: copy.emailSub
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("a", {
						href: "mailto:dorosfamd@gmail.com?subject=BAZARX%20Account%20Deletion%20Request",
						className: "inline-flex items-center gap-1.5 pt-1 text-[14px] font-semibold text-[#111111] dark:text-white underline",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Mail, { className: "h-4 w-4" }), "dorosfamd@gmail.com"]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(DeleteAccountModal, {
				open: modalOpen,
				onClose: () => setModalOpen(false)
			})
		]
	});
}
export { DeleteAccountPage };
