import { D as t, F as X, G as Send, L as Trash2, O as useApp, P as wsUrl, S as TelegramPlaneIcon, T as formatMoney, W as ShieldCheck, Y as Phone, _t as useSearchParams, at as ChevronLeft, ct as CheckCheck, ft as createLucideIcon, ht as Link, mt as require_jsx_runtime, nt as Copy, o as EmptyStateSvg, q as RefreshCw, st as Check, ut as BadgeCheck, vt as require_react, yt as __toESM } from "./index-Cfvm4k6A.js";
import { n as ImagePlus, t as compressImageToDataUrl } from "./media-BEbv1WmC.js";
import { t as Lock } from "./lock-CzYLrHp3.js";
import { t as CircleCheck } from "./circle-check-ByA96VFI.js";
import { t as ExternalLink } from "./external-link-8MnPWubP.js";
import { t as LoaderCircle } from "./loader-circle-B9DwwpTy.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowDown = createLucideIcon("arrow-down", [["path", {
	d: "M12 5v14",
	key: "s699le"
}], ["path", {
	d: "m19 12-7 7-7-7",
	key: "1idqje"
}]]);
// src/components/TelegramVerifyCard.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function TelegramVerifyCard({ title = "Подтвердите Telegram для чата", description = "Чтобы защитить продавцов от спама и фейков, покупатели подтверждают номер (+992 / +998) через нашего Telegram-бота. Это займёт 20 секунд.", onVerified, compact = false }) {
	const { apiFetch, refreshUser, toast } = useApp();
	const [status, setStatus] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const [phone, setPhone] = import_react.useState("");
	const [username, setUsername] = import_react.useState("");
	const [code, setCode] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const loadStatus = import_react.useCallback(async () => {
		try {
			const data = await apiFetch("/api/telegram/verify/status");
			setStatus(data);
			if (data.telegramVerified) {
				await refreshUser();
				onVerified?.();
			}
		} catch {} finally {
			setLoading(false);
		}
	}, [
		apiFetch,
		refreshUser,
		onVerified
	]);
	import_react.useEffect(() => {
		loadStatus();
	}, [loadStatus]);
	import_react.useEffect(() => {
		const active = status?.latestSession?.status;
		if (active !== "PENDING_BOT" && active !== "OTP_SENT") return;
		const timer = window.setInterval(() => {
			loadStatus();
		}, 4e3);
		return () => window.clearInterval(timer);
	}, [status?.latestSession?.status, loadStatus]);
	const handleStart = async (e) => {
		e.preventDefault();
		setError(null);
		setBusy(true);
		try {
			await apiFetch("/api/telegram/verify/start", {
				method: "POST",
				body: JSON.stringify({
					phone: phone.trim(),
					username: username.trim().replace(/^@/, "") || void 0
				})
			});
			await loadStatus();
			toast("Ссылка на Telegram-бота готова! Нажмите кнопку ниже.", "success");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Не удалось начать верификацию.");
		} finally {
			setBusy(false);
		}
	};
	const handleConfirm = async (e) => {
		e.preventDefault();
		setError(null);
		setBusy(true);
		try {
			await apiFetch("/api/telegram/verify/confirm", {
				method: "POST",
				body: JSON.stringify({ code: code.trim() })
			});
			setCode("");
			await refreshUser();
			await loadStatus();
			toast("Telegram подтверждён! Теперь можно писать продавцам.", "success");
			onVerified?.();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Неверный код.");
		} finally {
			setBusy(false);
		}
	};
	if (loading) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex items-center justify-center gap-2 py-8 text-sm text-[#6E737D]",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Проверяю статус Telegram…"]
	});
	if (status?.telegramVerified) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-6 w-6 text-[#0F8A43] shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm font-bold text-[#111111]",
				children: "Telegram подтверждён"
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "text-xs text-[#6E737D] font-mono truncate",
				children: [status.telegramPhone, status.telegramUsername ? ` · @${status.telegramUsername}` : ""]
			})]
		})]
	});
	const session = status?.latestSession;
	const waitingForBot = session?.status === "PENDING_BOT" || session?.status === "OTP_SENT";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: `rounded-2xl border border-black/[0.08] bg-white ${compact ? "p-4" : "p-5 sm:p-6"} space-y-4`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#229ED9]/15 text-[#229ED9]",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-5 w-5" })
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0 space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-base sm:text-lg font-extrabold text-[#111111] leading-snug",
						children: title
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs sm:text-sm text-[#6E737D] leading-relaxed",
						children: description
					})]
				})]
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700",
				children: error
			}),
			!status?.botConfigured && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900",
				children: "Telegram-бот пока не настроен на сервере. Обратитесь к администратору площадки."
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: handleStart,
				className: "space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-[#111111]",
							children: "Номер телефона (+992 / +998) *"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "tel",
							required: true,
							inputMode: "tel",
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "+992 90 123 45 67",
							className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 h-[44px] text-[16px] sm:text-sm font-mono text-[#111111] outline-none focus:border-[#111111]"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-xs font-bold text-[#111111]",
							children: "Telegram @username (по желанию)"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							value: username,
							onChange: (e) => setUsername(e.target.value),
							placeholder: "@my_telegram",
							className: "w-full rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-3.5 h-[44px] text-[16px] sm:text-sm text-[#111111] outline-none focus:border-[#111111]"
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "submit",
					disabled: busy || !phone.trim(),
					className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] px-5 h-[44px] text-sm font-bold text-white disabled:opacity-50 cursor-pointer transition-colors",
					children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-4 w-4" }), waitingForBot ? "Создать новую ссылку" : "Получить ссылку в бота"]
				})]
			}),
			waitingForBot && session && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-2xl border border-[#229ED9]/30 bg-[#229ED9]/[0.06] p-4 space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-bold text-[#111111]",
							children: "Шаг 2. Откройте бота и нажмите «Поделиться контактом»"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => void loadStatus(),
							className: "inline-flex items-center gap-1 text-[11px] font-semibold text-[#229ED9] hover:underline cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3 w-3" }), "Обновить"]
						})]
					}),
					session.deepLink && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
						href: session.deepLink,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#229ED9] hover:bg-[#1c8cc2] px-4 h-[46px] text-sm font-bold text-white transition-colors",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-4 w-4" }),
							"Открыть @",
							status?.botUsername,
							/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3.5 w-3.5 opacity-80" })
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleConfirm,
						className: "flex flex-col sm:flex-row gap-2 pt-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							inputMode: "numeric",
							maxLength: 6,
							required: true,
							value: code,
							onChange: (e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
							placeholder: "6-значный код из бота",
							className: "flex-1 rounded-xl border border-black/[0.12] bg-white px-3.5 h-[44px] text-[16px] sm:text-sm font-mono tracking-[0.2em] text-center text-[#111111] outline-none focus:border-[#111111]"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: busy || code.length !== 6,
							className: "inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F8A43] hover:bg-[#0c7438] px-5 h-[44px] text-sm font-bold text-white disabled:opacity-50 cursor-pointer transition-colors",
							children: [busy ? /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4" }), "Подтвердить"]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-[11px] text-[#6E737D] leading-relaxed",
				children: "Номер и @username видны только тому продавцу, которому вы пишете в чате — чтобы он мог быстро связаться с вами по заказу."
			})
		]
	});
}
// src/lib/chatCache.ts
function keyFor(userId, conversationId) {
	return `bazarx_chat_v1_${userId}_${conversationId}`;
}
function loadCachedMessages(userId, conversationId) {
	if (typeof window === "undefined" || !userId || !conversationId) return [];
	try {
		const raw = window.localStorage.getItem(keyFor(userId, conversationId));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveCachedMessages(userId, conversationId, messages) {
	if (typeof window === "undefined" || !userId || !conversationId) return;
	const trimmed = messages.slice(-200);
	const storageKey = keyFor(userId, conversationId);
	try {
		window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
	} catch {
		try {
			const stripped = trimmed.map((m, idx) => idx < trimmed.length - 8 && m.imageDataUrl ? {
				...m,
				imageDataUrl: void 0,
				text: m.text || "[Фото]"
			} : m);
			window.localStorage.setItem(storageKey, JSON.stringify(stripped));
		} catch {
			try {
				const minimal = trimmed.slice(-80).map(({ imageDataUrl: _drop, ...rest }) => ({
					...rest,
					text: rest.text || "[Фото]"
				}));
				window.localStorage.setItem(storageKey, JSON.stringify(minimal));
			} catch {}
		}
	}
}
function mergeChatMessages(existing, incoming) {
	const byId = /* @__PURE__ */ new Map();
	for (const m of existing) if (m && m.id) byId.set(m.id, m);
	for (const m of incoming) {
		if (!m || !m.id) continue;
		const prev = byId.get(m.id);
		if (prev) byId.set(m.id, {
			...prev,
			...m,
			purgedFromServer: Boolean(prev.purgedFromServer || m.purgedFromServer),
			imageDataUrl: m.imageDataUrl || prev.imageDataUrl
		});
		else byId.set(m.id, m);
	}
	return Array.from(byId.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-200);
}
function markCachedMessagesPurged(userId, conversationId, messageIds) {
	const idSet = new Set(messageIds);
	const current = loadCachedMessages(userId, conversationId);
	let changed = false;
	const updated = current.map((m) => {
		if (idSet.has(m.id) && !m.purgedFromServer) {
			changed = true;
			return {
				...m,
				purgedFromServer: true
			};
		}
		return m;
	});
	if (changed) saveCachedMessages(userId, conversationId, updated);
	return updated;
}
function clearCachedConversation(userId, conversationId) {
	if (typeof window === "undefined" || !userId || !conversationId) return;
	try {
		window.localStorage.removeItem(keyFor(userId, conversationId));
	} catch {}
}
// src/pages/ChatPage.tsx
function getInitials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "BX";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
function formatMessageTime(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return d.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function formatListTime(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const now = /* @__PURE__ */ new Date();
	if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return d.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	});
	return d.toLocaleDateString([], {
		day: "2-digit",
		month: "2-digit"
	});
}
function ChatPage() {
	const { user, token, locale, apiFetch, refreshUser, toast } = useApp();
	const [searchParams, setSearchParams] = useSearchParams();
	const activeId = searchParams.get("conversation") || "";
	const pendingStoreId = searchParams.get("store") || "";
	const pendingProductId = searchParams.get("product") || "";
	const initialPrefill = searchParams.get("text") || "";
	const [conversations, setConversations] = import_react.useState([]);
	const [messages, setMessages] = import_react.useState([]);
	const [draft, setDraft] = import_react.useState(initialPrefill);
	const [wsConnected, setWsConnected] = import_react.useState(false);
	const [showScrollDown, setShowScrollDown] = import_react.useState(false);
	const [lightboxSrc, setLightboxSrc] = import_react.useState(null);
	const [confirmClearOpen, setConfirmClearOpen] = import_react.useState(false);
	const [openingPending, setOpeningPending] = import_react.useState(false);
	const wsRef = import_react.useRef(null);
	const activeIdRef = import_react.useRef(activeId);
	const messagesScrollRef = import_react.useRef(null);
	const endRef = import_react.useRef(null);
	const reconnectTimerRef = import_react.useRef(null);
	const reconnectAttemptRef = import_react.useRef(0);
	const unmountedRef = import_react.useRef(false);
	activeIdRef.current = activeId;
	import_react.useEffect(() => {
		const incomingText = searchParams.get("text");
		if (incomingText) setDraft(incomingText);
	}, [searchParams]);
	const scrollToBottom = import_react.useCallback((smooth = true) => {
		window.setTimeout(() => {
			endRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
		}, 30);
	}, []);
	import_react.useEffect(() => {
		if (!activeId) return;
		if (!window.matchMedia("(max-width: 767px)").matches) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prev;
		};
	}, [activeId]);
	const quickReplies = [
		t(locale, "chatQuick1"),
		t(locale, "chatQuick2"),
		t(locale, "chatQuick3")
	];
	const loadConversations = import_react.useCallback(async () => {
		if (!user) return;
		try {
			const res = await apiFetch("/api/conversations");
			setConversations(res.items || []);
			if (!activeIdRef.current && !pendingStoreId && res.items?.[0] && window.innerWidth >= 768) setSearchParams({ conversation: res.items[0].id }, { replace: true });
		} catch {}
	}, [
		user,
		apiFetch,
		pendingStoreId,
		setSearchParams
	]);
	import_react.useEffect(() => {
		loadConversations();
	}, [loadConversations]);
	const tryOpenPendingConversation = import_react.useCallback(async () => {
		if (!user || !user.telegramVerified || !pendingStoreId || openingPending) return;
		setOpeningPending(true);
		try {
			const res = await apiFetch("/api/conversations", {
				method: "POST",
				body: JSON.stringify({
					storeId: pendingStoreId,
					productId: pendingProductId || void 0
				})
			});
			await loadConversations();
			const nextParams = new URLSearchParams();
			nextParams.set("conversation", res.conversation.id);
			if (draft) nextParams.set("text", draft);
			setSearchParams(nextParams, { replace: true });
		} catch (err) {
			toast(err instanceof Error ? err.message : "Не удалось открыть чат", "error");
		} finally {
			setOpeningPending(false);
		}
	}, [
		user,
		pendingStoreId,
		pendingProductId,
		openingPending,
		apiFetch,
		loadConversations,
		draft,
		setSearchParams,
		toast
	]);
	import_react.useEffect(() => {
		if (user?.telegramVerified && pendingStoreId && !activeId) tryOpenPendingConversation();
	}, [
		user?.telegramVerified,
		pendingStoreId,
		activeId,
		tryOpenPendingConversation
	]);
	const sendDeliveryAck = import_react.useCallback(async (conversationId, messageIds) => {
		if (!conversationId || messageIds.length === 0) return;
		const ws = wsRef.current;
		if (ws && ws.readyState === WebSocket.OPEN) {
			ws.send(JSON.stringify({
				type: "ack_delivered",
				conversationId,
				messageIds
			}));
			return;
		}
		try {
			await apiFetch(`/api/conversations/${conversationId}/ack`, {
				method: "POST",
				body: JSON.stringify({ messageIds })
			});
		} catch {}
	}, [apiFetch]);
	import_react.useEffect(() => {
		setConfirmClearOpen(false);
		if (!user || !activeId) {
			setMessages([]);
			return;
		}
		const cached = loadCachedMessages(user.id, activeId);
		setMessages(cached);
		scrollToBottom(false);
		let alive = true;
		apiFetch(`/api/conversations/${activeId}/messages?limit=100`).then((res) => {
			if (!alive) return;
			const incoming = res.items || [];
			if (incoming.length > 0) {
				const merged = mergeChatMessages(loadCachedMessages(user.id, activeId), incoming);
				saveCachedMessages(user.id, activeId, merged);
				setMessages(merged);
				scrollToBottom(false);
				sendDeliveryAck(activeId, incoming.map((m) => m.id));
			}
		}).catch(() => {});
		return () => {
			alive = false;
		};
	}, [
		user,
		activeId,
		apiFetch,
		sendDeliveryAck,
		scrollToBottom
	]);
	import_react.useEffect(() => {
		if (!user || !token) return;
		unmountedRef.current = false;
		const connect = () => {
			if (unmountedRef.current) return;
			const ws = new WebSocket(wsUrl("/ws/chat"));
			wsRef.current = ws;
			ws.onopen = () => {
				reconnectAttemptRef.current = 0;
				ws.send(JSON.stringify({
					type: "auth",
					token
				}));
			};
			ws.onmessage = (event) => {
				try {
					const frame = JSON.parse(event.data);
					if (frame.type === "auth_ok") {
						setWsConnected(true);
						if (activeIdRef.current) ws.send(JSON.stringify({
							type: "join_room",
							conversationId: activeIdRef.current
						}));
					} else if (frame.type === "new_message") {
						const incoming = frame.message;
						const mergedForThread = mergeChatMessages(loadCachedMessages(user.id, incoming.conversationId), [incoming]);
						saveCachedMessages(user.id, incoming.conversationId, mergedForThread);
						if (incoming.conversationId === activeIdRef.current) {
							setMessages(mergedForThread);
							scrollToBottom(true);
						}
						if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({
							type: "ack_delivered",
							conversationId: incoming.conversationId,
							messageIds: [incoming.id]
						}));
					} else if (frame.type === "messages_purged") {
						const convId = String(frame.conversationId || "");
						const ids = Array.isArray(frame.messageIds) ? frame.messageIds.map((v) => String(v)) : [];
						if (convId && ids.length > 0) {
							const updated = markCachedMessagesPurged(user.id, convId, ids);
							if (convId === activeIdRef.current) setMessages(updated);
						}
					} else if (frame.type === "conversation_updated") {
						const updated = frame.conversation;
						setConversations((prev) => {
							return (prev.some((c) => c.id === updated.id) ? prev.map((c) => c.id === updated.id ? {
								...c,
								...updated
							} : c) : [updated, ...prev]).sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
						});
					} else if (frame.type === "error") {
						if (frame.code === "TELEGRAM_VERIFICATION_REQUIRED") refreshUser();
						toast(String(frame.error || "Ошибка чата"), "error");
					}
				} catch {}
			};
			ws.onclose = () => {
				setWsConnected(false);
				if (unmountedRef.current) return;
				const delay = Math.min(1e4, 1200 * Math.pow(1.6, reconnectAttemptRef.current));
				reconnectAttemptRef.current += 1;
				reconnectTimerRef.current = window.setTimeout(connect, delay);
			};
		};
		connect();
		return () => {
			unmountedRef.current = true;
			if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
			wsRef.current?.close();
			wsRef.current = null;
		};
	}, [
		user,
		token,
		refreshUser,
		scrollToBottom,
		toast
	]);
	import_react.useEffect(() => {
		if (wsConnected && activeId && wsRef.current?.readyState === WebSocket.OPEN) {
			wsRef.current.send(JSON.stringify({
				type: "join_room",
				conversationId: activeId
			}));
			wsRef.current.send(JSON.stringify({
				type: "mark_read",
				conversationId: activeId
			}));
		}
	}, [wsConnected, activeId]);
	const handleCopy = async (value, label) => {
		try {
			await navigator.clipboard.writeText(value);
			toast(`${label}: ${value}`, "success");
		} catch {
			toast(value, "info");
		}
	};
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mk-container py-10 sm:py-16",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mk-card rounded-[18px] border border-black/[0.06] p-8 sm:p-10 max-w-xl mx-auto text-center flex flex-col items-center",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(EmptyStateSvg, { className: "w-24 h-24 mb-4" }),
				/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl sm:text-2xl font-bold text-[#111111] tracking-tight",
					children: t(locale, "signInRequiredTitle")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-2 max-w-md text-sm text-[#6E737D]",
					children: t(locale, "signInRequiredDesc")
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth",
					className: "mt-6 rounded-[12px] bg-[#111111] hover:bg-[#2a2a2e] px-6 h-[46px] text-sm font-semibold text-white inline-flex items-center transition-colors",
					children: t(locale, "signIn")
				})
			]
		})
	});
	const activeConv = conversations.find((c) => c.id === activeId);
	const isSellerInActive = Boolean(activeConv && activeConv.sellerId === user.id);
	const buyerNeedsVerification = !user.telegramVerified && (!activeConv || activeConv.buyerId === user.id);
	const showFullVerifyScreen = !user.telegramVerified && !activeId && conversations.every((c) => c.buyerId === user.id);
	const sendMessage = (text, imageDataUrl) => {
		if (!activeId || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
			toast("Нет связи с сервером чата. Переподключаюсь…", "error");
			return;
		}
		if (buyerNeedsVerification) {
			toast("Подтвердите Telegram через бота, чтобы отправлять сообщения.", "error");
			return;
		}
		const clientTempId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
		wsRef.current.send(JSON.stringify({
			type: "send_message",
			conversationId: activeId,
			text,
			imageDataUrl,
			clientTempId
		}));
		setDraft("");
	};
	const handleImageUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const compressed = await compressImageToDataUrl(file, 900, .72);
			sendMessage("", compressed);
		} catch (err) {
			toast(err instanceof Error ? err.message : "Не удалось загрузить фото", "error");
		} finally {
			e.target.value = "";
		}
	};
	const handleMessagesScroll = () => {
		const el = messagesScrollRef.current;
		if (!el) return;
		const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
		setShowScrollDown(distanceFromBottom > 140);
	};
	const handleClearLocalThread = () => {
		if (!activeId) return;
		clearCachedConversation(user.id, activeId);
		setMessages([]);
		setConfirmClearOpen(false);
		toast("Локальная история на этом устройстве очищена.", "success");
	};
	if (showFullVerifyScreen) return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mk-container py-5 sm:py-10 pb-24 max-w-2xl space-y-4",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "font-display text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight",
				children: t(locale, "chatTitle")
			}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs sm:text-sm text-[#6E737D]",
				children: "Безопасные переписки с проверенными магазинами BAZARX"
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsx(TelegramVerifyCard, { onVerified: () => {
			loadConversations();
			if (pendingStoreId) tryOpenPendingConversation();
		} })]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mk-container py-3 sm:py-6 pb-20 md:pb-8 space-y-3",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: `${activeId ? "hidden md:flex" : "flex"} items-center justify-between gap-3`,
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
						className: "font-display text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight",
						children: t(locale, "chatTitle")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs sm:text-sm text-[#6E737D] truncate",
						children: t(locale, "chatSubtitle")
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
					className: `inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${wsConnected ? "bg-[#0F8A43]/[0.12] text-[#0F8A43]" : "bg-[#F0F1F4] text-[#6E737D]"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `h-1.5 w-1.5 rounded-full ${wsConnected ? "bg-[#0F8A43]" : "bg-[#8C919B] animate-pulse"}` }), wsConnected ? t(locale, "chatLive") : t(locale, "chatConnecting")]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: activeId ? "fixed inset-0 z-50 flex flex-col bg-white md:static md:z-auto md:mk-card md:rounded-[18px] md:border md:border-black/[0.07] md:grid md:grid-cols-12 md:h-[min(720px,calc(100dvh-168px))] overflow-hidden" : "mk-card rounded-[18px] border border-black/[0.07] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[480px] md:h-[min(720px,calc(100dvh-168px))]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
					className: `md:col-span-4 border-b md:border-b-0 md:border-r border-black/[0.07] bg-[#F5F5F7] md:overflow-y-auto divide-y divide-black/[0.06] ${activeId ? "hidden md:block" : "block"}`,
					children: [!user.telegramVerified && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "p-3 bg-white border-b border-black/[0.07]",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramVerifyCard, {
							compact: true,
							title: "Подтвердите Telegram",
							description: "Чтобы писать продавцам в чат, подтвердите номер через бота.",
							onVerified: () => void loadConversations()
						})
					}), conversations.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-8 flex flex-col items-center text-center space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(EmptyStateSvg, { className: "w-24 h-24" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs sm:text-sm text-[#6E737D] leading-relaxed",
								children: t(locale, "chatEmptyList")
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/catalog",
								className: "rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#2a2a2e]",
								children: "Перейти в каталог"
							})
						]
					}) : conversations.map((c) => {
						const viewerIsSeller = c.sellerId === user.id;
						const unread = viewerIsSeller ? c.sellerUnread : c.buyerUnread;
						const isSelected = activeId === c.id;
						const displayName = viewerIsSeller ? c.buyerName : c.store?.name || c.sellerName;
						const contactLine = viewerIsSeller ? [c.buyerContact?.username ? `@${c.buyerContact.username}` : null, c.buyerContact?.phone || null].filter(Boolean).join(" · ") : "";
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setSearchParams({ conversation: c.id }),
							className: `w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start gap-3 ${isSelected ? "bg-white border-l-[3px] border-l-[#111111]" : "hover:bg-white/70 active:bg-white"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white text-xs font-bold",
								children: getInitials(displayName)
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 min-w-0 text-[14px] font-bold text-[#111111]",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "truncate",
												children: displayName
											}), viewerIsSeller && c.buyerContact?.verified && /* @__PURE__ */ import_jsx_runtime.jsx(BadgeCheck, { className: "h-3.5 w-3.5 shrink-0 text-[#0F8A43]" })]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "shrink-0 text-[11px] text-[#8C919B] tabular-nums",
											children: formatListTime(c.lastMessageAt)
										})]
									}),
									contactLine && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "mt-0.5 text-[11px] font-mono text-[#229ED9] truncate",
										children: contactLine
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "mt-0.5 flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-[12px] text-[#6E737D] truncate",
											children: [c.product ? `${c.product.sku} · ` : "", c.lastMessagePreview || "Новый диалог"]
										}), unread > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#FF2E4C] px-1.5 text-[10px] font-bold text-white tabular-nums",
											children: unread > 99 ? "99+" : unread
										})]
									})
								]
							})]
						}, c.id);
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("section", {
					className: `md:col-span-8 flex flex-col flex-1 min-h-0 bg-white ${!activeId ? "hidden md:flex" : "flex h-[100dvh] md:h-auto"}`,
					children: !activeConv ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex-1 flex flex-col items-center justify-center p-10 text-center",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(EmptyStateSvg, { className: "w-24 h-24 mb-3" }), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-[#6E737D]",
							children: t(locale, "chatSelectPrompt")
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "shrink-0 border-b border-black/[0.07] bg-white px-3 sm:px-5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] space-y-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-2.5 min-w-0",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => setSearchParams({}),
												className: "md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111] active:scale-95 transition cursor-pointer",
												"aria-label": t(locale, "back"),
												children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, {
													className: "w-5 h-5",
													strokeWidth: 2
												})
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("div", {
												className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white text-[11px] font-bold",
												children: getInitials(isSellerInActive ? activeConv.buyerName : activeConv.store?.name || activeConv.sellerName)
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
														className: "text-[14px] sm:text-[15px] font-bold text-[#111111] truncate",
														children: isSellerInActive ? activeConv.buyerName : activeConv.store?.name || activeConv.sellerName
													}), isSellerInActive && activeConv.buyerContact?.verified && /* @__PURE__ */ import_jsx_runtime.jsx(BadgeCheck, { className: "h-4 w-4 shrink-0 text-[#0F8A43]" })]
												}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-1.5 text-[11px] text-[#6E737D]",
													children: [
														/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `h-1.5 w-1.5 rounded-full ${wsConnected ? "bg-[#0F8A43]" : "bg-[#8C919B] animate-pulse"}` }),
														/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: wsConnected ? "В сети" : "Подключение…" }),
														activeConv.product && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "·" }), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
															to: `/product/${activeConv.product.slug}`,
															className: "font-mono hover:text-[#111111] hover:underline truncate",
															children: activeConv.product.sku
														})] })
													]
												})]
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [
											isSellerInActive && activeConv.buyerContact?.phone && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
												href: `tel:${activeConv.buyerContact.phone}`,
												"aria-label": "Позвонить клиенту",
												className: "flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F8A43]/12 text-[#0F8A43] hover:bg-[#0F8A43]/20 transition",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-4 w-4" })
											}),
											isSellerInActive && activeConv.buyerContact?.telegramUrl && /* @__PURE__ */ import_jsx_runtime.jsx("a", {
												href: activeConv.buyerContact.telegramUrl,
												target: "_blank",
												rel: "noopener noreferrer",
												"aria-label": "Открыть Telegram клиента",
												className: "flex h-9 w-9 items-center justify-center rounded-xl bg-[#229ED9]/12 text-[#229ED9] hover:bg-[#229ED9]/20 transition",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-4 w-4" })
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => setConfirmClearOpen((v) => !v),
												title: "Очистить историю на этом устройстве",
												"aria-label": "Очистить локальную историю",
												className: "flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#6E737D] hover:text-red-600 transition cursor-pointer",
												children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
											})
										]
									})]
								}),
								isSellerInActive && activeConv.buyerContact && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-2.5 py-2 text-[11px]",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "inline-flex items-center gap-1 font-bold text-[#111111]",
											children: activeConv.buyerContact.verified ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(BadgeCheck, { className: "h-3.5 w-3.5 text-[#0F8A43]" }), "Клиент подтверждён:"] }) : "Контакты клиента:"
										}),
										activeConv.buyerContact.phone && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => handleCopy(activeConv.buyerContact.phone, "Телефон"),
											className: "inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-mono font-semibold text-[#111111] border border-black/[0.08] cursor-pointer hover:border-black/25",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx(Phone, { className: "h-3 w-3 text-[#0F8A43]" }),
												activeConv.buyerContact.phone,
												/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-2.5 w-2.5 text-[#8C919B]" })
											]
										}),
										activeConv.buyerContact.username && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => handleCopy(`@${activeConv.buyerContact.username}`, "Telegram"),
											className: "inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-mono font-semibold text-[#229ED9] border border-black/[0.08] cursor-pointer hover:border-[#229ED9]/50",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsx(TelegramPlaneIcon, { className: "h-3 w-3" }),
												"@",
												activeConv.buyerContact.username,
												/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-2.5 w-2.5 text-[#8C919B]" })
											]
										}),
										!activeConv.buyerContact.phone && !activeConv.buyerContact.username && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[#6E737D]",
											children: "ещё не указаны"
										})
									]
								}),
								activeConv.product && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
									to: `/product/${activeConv.product.slug}`,
									className: "flex items-center gap-2.5 rounded-xl bg-[#F5F5F7] px-2.5 py-1.5 hover:bg-[#EAECEF] transition",
									children: [activeConv.product.image && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: activeConv.product.image,
										alt: "",
										referrerPolicy: "no-referrer",
										className: "h-9 w-9 rounded-lg object-contain bg-white p-0.5 shrink-0"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-[11px] font-mono text-[#6E737D] truncate",
											children: [
												t(locale, "skuLabel"),
												": ",
												activeConv.product.sku
											]
										}), activeConv.product.price && activeConv.product.currency && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[12px] font-bold text-[#111111] tabular-nums",
											children: formatMoney(activeConv.product.price, activeConv.product.currency, locale)
										})]
									})]
								}),
								confirmClearOpen && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-red-700 font-medium",
										children: "Удалить локальный кэш этой переписки на данном устройстве?"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => setConfirmClearOpen(false),
											className: "rounded-lg bg-white border border-black/[0.1] px-2.5 py-1 font-semibold text-[#111111] cursor-pointer",
											children: "Отмена"
										}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: handleClearLocalThread,
											className: "rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white cursor-pointer",
											children: "Очистить"
										})]
									})]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							ref: messagesScrollRef,
							onScroll: handleMessagesScroll,
							className: "relative flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 space-y-2.5 bg-[#F5F5F7]/50",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex justify-center pb-1",
									children: /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-black/[0.06] px-3 py-1 text-[10px] sm:text-[11px] font-medium text-[#6E737D] text-center",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, { className: "h-3 w-3 shrink-0" }), "Хранится только на ваших устройствах — после доставки удаляется из базы"]
									})
								}),
								messages.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "py-10 text-center text-xs text-[#6E737D]",
									children: "Напишите первое сообщение продавцу — оно сразу сохранится у вас и собеседника."
								}),
								messages.map((m) => {
									const mine = m.senderId === user.id;
									return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: `flex flex-col ${mine ? "items-end" : "items-start"}`,
										children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: `max-w-[85%] sm:max-w-[74%] rounded-[16px] px-3.5 py-2 text-[15px] sm:text-[14px] leading-snug break-words ${mine ? "bg-[#111111] text-white rounded-br-[4px]" : "bg-white text-[#111111] border border-black/[0.06] rounded-bl-[4px]"}`,
											children: [
												m.imageDataUrl && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
													type: "button",
													onClick: () => setLightboxSrc(m.imageDataUrl || null),
													className: "block mb-1.5 cursor-zoom-in",
													children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
														src: m.imageDataUrl,
														alt: "",
														className: "max-h-60 w-auto rounded-[10px] object-contain"
													})
												}),
												m.text && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "whitespace-pre-wrap",
													children: m.text
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: `mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${mine ? "text-white/70" : "text-[#8C919B]"}`,
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: formatMessageTime(m.createdAt) }), mine && (m.purgedFromServer ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														title: "Доставлено собеседнику и удалено из базы",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(CheckCheck, { className: "h-3 w-3 text-[#4ADE80]" })
													}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
														title: "Отправлено",
														children: /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3 w-3 opacity-80" })
													}))]
												})
											]
										})
									}, m.id);
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", { ref: endRef }),
								showScrollDown && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => scrollToBottom(true),
									"aria-label": "Вниз",
									className: "sticky bottom-2 float-right flex h-9 w-9 items-center justify-center rounded-full bg-white border border-black/[0.12] text-[#111111] shadow-md cursor-pointer",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(ArrowDown, { className: "h-4 w-4" })
								})
							]
						}),
						buyerNeedsVerification ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "shrink-0 border-t border-black/[0.07] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-h-[60vh] overflow-y-auto",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(TelegramVerifyCard, {
								compact: true,
								title: "Подтвердите Telegram для отправки сообщений",
								description: "Нужно один раз подтвердить номер (+992 / +998) через бота. После этого ваши сообщения мгновенно дойдут продавцу."
							})
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "shrink-0 border-t border-black/[0.07] bg-white pb-[max(0.5rem,env(safe-area-inset-bottom))]",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar",
								children: quickReplies.map((qr) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => sendMessage(qr),
									className: "shrink-0 whitespace-nowrap rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-medium text-[#111111] hover:bg-[#EAECEF] active:scale-[0.98] cursor-pointer transition",
									children: qr
								}, qr))
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								onSubmit: (e) => {
									e.preventDefault();
									if (draft.trim()) sendMessage(draft.trim());
								},
								className: "flex items-end gap-2 px-3 py-2",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										"aria-label": "Прикрепить фото",
										className: "flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111] hover:bg-[#E4E6EB] cursor-pointer transition-colors",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(ImagePlus, {
											className: "h-5 w-5",
											strokeWidth: 1.75
										}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											onChange: handleImageUpload,
											className: "hidden"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
										rows: 1,
										value: draft,
										onChange: (e) => setDraft(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter" && !e.shiftKey && window.innerWidth >= 768) {
												e.preventDefault();
												if (draft.trim()) sendMessage(draft.trim());
											}
										},
										placeholder: t(locale, "chatPlaceholder"),
										className: "flex-1 rounded-xl border border-black/[0.1] bg-[#F0F1F4] px-3.5 py-2.5 min-h-[44px] max-h-28 text-[16px] sm:text-[14px] text-[#111111] placeholder:text-[#8C919B] focus:border-[#111111] focus:bg-white focus:outline-none resize-none transition-colors"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "submit",
										disabled: !draft.trim(),
										"aria-label": t(locale, "chatSend"),
										className: "inline-flex h-[44px] w-[44px] sm:w-auto sm:px-4 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] text-[13px] font-semibold text-white disabled:opacity-40 cursor-pointer transition-colors",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Send, {
											className: "h-4 w-4",
											strokeWidth: 2
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "hidden sm:inline",
											children: t(locale, "chatSend")
										})]
									})
								]
							})]
						})
					] })
				})]
			}),
			lightboxSrc && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4",
				onClick: () => setLightboxSrc(null),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: () => setLightboxSrc(null),
					"aria-label": "Закрыть фото",
					className: "absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-5 w-5" })
				}), /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: lightboxSrc,
					alt: "",
					className: "max-h-[90vh] max-w-[95vw] rounded-xl object-contain",
					onClick: (e) => e.stopPropagation()
				})]
			})
		]
	});
}
export { ChatPage };
