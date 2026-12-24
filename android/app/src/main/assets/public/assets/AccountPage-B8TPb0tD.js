import { $ as Heart, C as LOCALE_OPTIONS, D as t, I as User, L as Trash2, M as isStaticWithoutApi, O as useApp, Q as LogOut, R as Sun, U as ShoppingBag, V as Smartphone, W as ShieldCheck, X as Moon, Z as MessageSquare, _ as FlagIcon, b as getUxCopy, gt as useNavigate, ht as Link, it as ChevronRight, j as apiUrl, lt as Bell, mt as require_jsx_runtime, ut as BadgeCheck, vt as require_react, x as getPwaCopy, y as flagCodeForLocale, yt as __toESM, z as Store } from "./index-Cfvm4k6A.js";
import { t as Lock } from "./lock-CzYLrHp3.js";
import { t as DeleteAccountModal } from "./DeleteAccountModal-BbR04WPY.js";
// src/pages/AccountPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ADMIN_ROLES = [
	"SUPER_ADMIN",
	"ADMIN",
	"MODERATOR",
	"FINANCE",
	"SUPPORT",
	"ANALYST"
];
function AccountPage() {
	const { user, token, locale, setLocale, countryFilter, setCountryFilter, theme, toggleTheme, setSession, favoriteIds, cartCount, unreadNotifications, pushSupported, pushSubscribed, pushPermission, enablePushNotifications } = useApp();
	const ux = getUxCopy(locale);
	const pwaCopy = getPwaCopy(locale);
	const navigate = useNavigate();
	const [deleteOpen, setDeleteOpen] = import_react.useState(false);
	const isAdmin = user && ADMIN_ROLES.includes(user.role);
	const deleteLabel = locale === "en" ? "Delete account forever" : locale === "tg" ? "Нест кардани ҳисоб" : locale === "uz-Latn" ? "Akkauntni butunlay o‘chirish" : locale === "uz-Cyrl" ? "Аккаунтни бутунлай ўчириш" : "Удалить аккаунт навсегда";
	const privacyLabel = locale === "en" ? "Privacy Policy" : locale === "tg" ? "Сиёсати махфият" : locale === "uz-Latn" ? "Maxfiylik siyosati" : locale === "uz-Cyrl" ? "Махфийлик сиёсати" : "Политика конфиденциальности";
	const handleLogout = async () => {
		try {
			if (!isStaticWithoutApi()) await fetch(apiUrl("/api/auth/logout"), {
				method: "POST",
				credentials: "include",
				headers: {
					"X-Requested-With": "BAZARX",
					...token ? { Authorization: `Bearer ${token}` } : {}
				}
			});
		} finally {
			setSession(null, null);
			navigate("/");
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mk-container py-5 sm:py-8 max-w-4xl space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("section", {
				className: "mk-card p-5 sm:p-6 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08]",
				children: user ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-4 min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] font-display text-xl font-extrabold",
							children: (user.name || user.email || "U").slice(0, 1).toUpperCase()
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
									className: "font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white truncate",
									children: user.name
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "rounded-[6px] bg-[#F0F1F4] dark:bg-white/[0.1] px-2 py-0.5 text-[11px] font-semibold text-[#4B5563] dark:text-[#E4E4E7]",
									children: user.role
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[13px] text-[#6E737D] dark:text-[#A1A1AA] truncate",
								children: user.email
							})]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: handleLogout,
						className: "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] px-4 text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F5F5F7] dark:hover:bg-white/[0.08] cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "h-4 w-4" }), t(locale, "signOut")]
					})]
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F0F1F4] dark:bg-white/[0.1] text-[#111111] dark:text-white",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(User, {
								className: "h-7 w-7",
								strokeWidth: 1.75
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "font-display text-[20px] sm:text-[22px] font-extrabold text-[#111111] dark:text-white",
							children: ux.accountTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[13px] text-[#6E737D] dark:text-[#A1A1AA]",
							children: ux.accountSubtitle
						})] })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-2 shrink-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/auth",
							className: "inline-flex h-10 items-center justify-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]",
							children: t(locale, "signIn")
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/auth?mode=register",
							className: "inline-flex h-10 items-center justify-center rounded-[10px] border border-black/[0.12] dark:border-white/[0.16] px-4 text-[13px] font-semibold text-[#111111] dark:text-white",
							children: t(locale, "authTitleRegister")
						})]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/favorites",
						className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Heart, {
									className: "h-5 w-5 text-[#FF2E4C]",
									strokeWidth: 1.9
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1",
									children: t(locale, "navFavorites")
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
									children: ux.accountFavsDesc
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] px-2.5 py-0.5 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums",
							children: favoriteIds.length
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/favorites?tab=cart",
						className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(ShoppingBag, {
									className: "h-5 w-5 text-[#111111] dark:text-white",
									strokeWidth: 1.9
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1",
									children: ux.cartTitle
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
									children: ux.accountCartDesc
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "rounded-full bg-[#F0F1F4] dark:bg-white/[0.1] px-2.5 py-0.5 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums",
							children: cartCount
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/chat",
						className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 dark:hover:border-white/25 transition-colors flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(MessageSquare, {
									className: "h-5 w-5 text-[#0F8A43]",
									strokeWidth: 1.9
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "font-display text-[15px] font-bold text-[#111111] dark:text-white pt-1",
									children: ux.accountOrdersLink
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
									children: ux.accountOrdersDesc
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B] shrink-0 mt-1" })]
					})
				]
			}),
			user && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/chat",
					className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1 min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(BadgeCheck, { className: `h-5 w-5 shrink-0 ${user.telegramVerified ? "text-[#0F8A43]" : "text-[#8C919B]"}` }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-[14px] font-bold text-[#111111] dark:text-white",
								children: ux.accountTgTitle
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
							children: user.telegramVerified ? ux.accountTgVerified : ux.accountTgPending
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B] shrink-0" })]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1 min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Bell, { className: "h-5 w-5 shrink-0 text-[#111111] dark:text-white" }),
								/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-[14px] font-bold text-[#111111] dark:text-white",
									children: ux.accountNotifTitle
								}),
								unreadNotifications > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "rounded-full bg-[#FF2E4C] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums",
									children: unreadNotifications
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
							children: pushSubscribed && pushPermission === "granted" ? pwaCopy.notifPushActive : pwaCopy.notifRealtimeTg
						})]
					}), pushSupported && !(pushSubscribed && pushPermission === "granted") && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => void enablePushNotifications(),
						className: "shrink-0 rounded-[8px] bg-[#111111] dark:bg-white px-3 py-1.5 text-[12px] font-semibold text-white dark:text-[#111111] cursor-pointer",
						children: "ON"
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "mk-card p-5 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-[16px] font-bold text-[#111111] dark:text-white",
					children: ux.accountPreferences
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]",
								children: "Language"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-2 h-11 rounded-[10px] border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#121216] px-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(FlagIcon, {
									code: flagCodeForLocale(locale),
									size: 18
								}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
									value: locale,
									onChange: (e) => setLocale(e.target.value),
									className: "w-full bg-transparent text-[13px] font-semibold text-[#111111] dark:text-white focus:outline-none cursor-pointer",
									children: LOCALE_OPTIONS.map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: opt.code,
										children: opt.label
									}, opt.code))
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]",
								children: t(locale, "allCountries")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "grid grid-cols-3 gap-1.5",
								children: [
									"ALL",
									"UZ",
									"TJ"
								].map((code) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setCountryFilter(code),
									className: `inline-flex h-11 items-center justify-center gap-1 rounded-[10px] border text-[12px] font-semibold cursor-pointer ${countryFilter === code ? "border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]" : "border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#121216] text-[#111111] dark:text-white"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(FlagIcon, {
										code: code === "ALL" ? "all" : code === "UZ" ? "uz" : "tg",
										size: 14
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: code === "ALL" ? "ALL" : code })]
								}, code))
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "text-[12px] font-semibold text-[#6E737D] dark:text-[#A1A1AA]",
								children: "Theme"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: toggleTheme,
								className: "w-full h-11 inline-flex items-center justify-center gap-2 rounded-[10px] border border-black/[0.1] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#121216] text-[13px] font-semibold text-[#111111] dark:text-white cursor-pointer",
								children: [theme === "dark" ? /* @__PURE__ */ import_jsx_runtime.jsx(Sun, { className: "h-4 w-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Moon, { className: "h-4 w-4" }), theme === "dark" ? pwaCopy.lightTheme : pwaCopy.darkTheme]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mk-card p-5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Store, {
								className: "h-6 w-6 opacity-90",
								strokeWidth: 1.85
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "font-display text-[17px] font-extrabold",
								children: ux.accountSellerCardTitle
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[13px] opacity-80 leading-relaxed",
								children: ux.accountSellerCardDesc
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: user?.role === "SELLER" ? "/seller" : "/for-sellers",
						className: "inline-flex h-10 w-fit items-center gap-2 rounded-[10px] bg-white dark:bg-[#111111] px-4 text-[13px] font-bold text-[#111111] dark:text-white",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: user?.role === "SELLER" ? ux.accountOpenSeller : ux.sellOnBazarx }), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4" })]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col gap-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/app",
							className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-5 w-5 text-[#111111] dark:text-white" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[14px] font-semibold text-[#111111] dark:text-white",
									children: pwaCopy.appFooter
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B]" })]
						}),
						isAdmin && /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/admin",
							className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-5 w-5 text-[#0F8A43]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[14px] font-semibold text-[#111111] dark:text-white",
									children: t(locale, "navAdmin")
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B]" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/privacy",
							className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, { className: "h-5 w-5 text-[#525866] dark:text-[#A1A1AA]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[14px] font-semibold text-[#111111] dark:text-white",
									children: privacyLabel
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B]" })]
						}),
						user ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setDeleteOpen(true),
							className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-red-200 dark:border-red-500/30 flex items-center justify-between gap-3 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer text-left",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-5 w-5 text-[#DC2626] dark:text-red-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[14px] font-semibold text-[#DC2626] dark:text-red-400",
									children: deleteLabel
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#DC2626]/70" })]
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/delete-account",
							className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/20",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-5 w-5 text-[#DC2626] dark:text-red-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[14px] font-semibold text-[#111111] dark:text-white",
									children: deleteLabel
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-[#8C919B]" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(DeleteAccountModal, {
				open: deleteOpen,
				onClose: () => setDeleteOpen(false)
			})
		]
	});
}
export { AccountPage };
