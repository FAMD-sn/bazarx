import { E as pickLocalized, O as useApp, Z as MessageSquare, _ as FlagIcon, b as getUxCopy, dt as ArrowRight, ft as createLucideIcon, ht as Link, mt as require_jsx_runtime, ot as ChevronDown, pt as BrandMark, st as Check, vt as require_react, y as flagCodeForLocale, yt as __toESM, z as Store } from "./index-Cfvm4k6A.js";
import { t as ArrowLeft } from "./arrow-left-8NJ9cYvD.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Earth = createLucideIcon("earth", [
	["path", {
		d: "M21.54 15H17a2 2 0 0 0-2 2v4.54",
		key: "1djwo0"
	}],
	["path", {
		d: "M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17",
		key: "1tzkfa"
	}],
	["path", {
		d: "M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05",
		key: "14pb5j"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var FileSpreadsheet = createLucideIcon("file-spreadsheet", [
	["path", {
		d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
		key: "1rqfz7"
	}],
	["path", {
		d: "M14 2v4a2 2 0 0 0 2 2h4",
		key: "tnqrlb"
	}],
	["path", {
		d: "M8 13h2",
		key: "yr2amv"
	}],
	["path", {
		d: "M14 13h2",
		key: "un5t4a"
	}],
	["path", {
		d: "M8 17h2",
		key: "2yhykz"
	}],
	["path", {
		d: "M14 17h2",
		key: "10kma7"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Percent = createLucideIcon("percent", [
	["line", {
		x1: "19",
		x2: "5",
		y1: "5",
		y2: "19",
		key: "1x9vlm"
	}],
	["circle", {
		cx: "6.5",
		cy: "6.5",
		r: "2.5",
		key: "4mh3h7"
	}],
	["circle", {
		cx: "17.5",
		cy: "17.5",
		r: "2.5",
		key: "1mdrzq"
	}]
]);
// src/assets/images/seller_landing_hero_1798140701071.jpg
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var seller_landing_hero_1798140701071_default = "/assets/seller_landing_hero_1798140701071-DiMfvkZ7.jpg";
// src/pages/SellerLandingPage.tsx
var import_jsx_runtime = require_jsx_runtime();
var LANG_ITEMS = [
	{
		code: "ru",
		short: "RU",
		label: "Русский"
	},
	{
		code: "tg",
		short: "TG",
		label: "Тоҷикӣ"
	},
	{
		code: "uz-Latn",
		short: "UZ",
		label: "O‘zbekcha"
	},
	{
		code: "uz-Cyrl",
		short: "ЎЗ",
		label: "Ўзбекча"
	},
	{
		code: "en",
		short: "EN",
		label: "English"
	}
];
function SellerLandingPage() {
	const { locale, setLocale, user, meta } = useApp();
	const ux = getUxCopy(locale);
	const [openFaq, setOpenFaq] = import_react.useState(0);
	const [langOpen, setLangOpen] = import_react.useState(false);
	const langRef = import_react.useRef(null);
	import_react.useEffect(() => {
		const onDocClick = (e) => {
			if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
		};
		document.addEventListener("mousedown", onDocClick);
		return () => document.removeEventListener("mousedown", onDocClick);
	}, []);
	const isSellerOrAdmin = Boolean(user && (user.role === "SELLER" || user.role === "ADMIN" || user.role === "SUPER_ADMIN"));
	const primarySellerHref = isSellerOrAdmin ? "/seller" : "/auth?mode=register&role=SELLER";
	const signInHref = isSellerOrAdmin ? "/seller" : "/auth";
	const currentLang = LANG_ITEMS.find((l) => l.code === locale) || LANG_ITEMS[0];
	const plans = (meta?.plans || []).filter((p) => p.isActive);
	const benefitIcons = [
		Percent,
		MessageSquare,
		FileSpreadsheet,
		Earth
	];
	const scrollToGuide = () => {
		const el = document.getElementById("guide");
		if (el) el.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen flex flex-col bg-[#F5F5F7] dark:bg-[#0D0D12] text-[#111111] dark:text-[#F5F5F7]",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("header", {
				className: "sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#14141B]/95 backdrop-blur border-b border-black/[0.06] dark:border-white/[0.08]",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/",
								className: "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors",
								"aria-label": ux.backToStorefront,
								title: ux.backToStorefront,
								children: /* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "h-4 w-4" })
							}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: scrollToGuide,
								className: "hidden sm:inline-flex items-center h-9 px-3.5 rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors cursor-pointer",
								children: ux.sellerGuide
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
							to: "/",
							className: "flex items-center gap-2.5 shrink-0 hover:opacity-85 transition-opacity",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(BrandMark, { className: "h-8 w-8" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-col leading-none",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[15px] font-extrabold tracking-tight text-[#111111] dark:text-white",
									children: "bazarx"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[11px] font-semibold text-[#6E737D] dark:text-white/60 tracking-wide",
									children: "sellers"
								})]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: signInHref,
									className: "hidden md:inline-flex items-center h-9 px-3.5 rounded-xl bg-[#F0F1F4] dark:bg-white/[0.08] text-[13px] font-semibold text-[#111111] dark:text-white hover:bg-[#E4E6EB] dark:hover:bg-white/[0.14] transition-colors",
									children: isSellerOrAdmin ? ux.accountOpenSeller : ux.sellerSignIn.split(" ")[0]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: primarySellerHref,
									className: "hidden sm:inline-flex items-center h-9 px-4 rounded-xl bg-[#111111] dark:bg-white text-[13px] font-semibold text-white dark:text-[#111111] hover:bg-[#2a2a2e] dark:hover:bg-white/90 transition-colors",
									children: isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "relative",
									ref: langRef,
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setLangOpen((v) => !v),
										className: "inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] text-[12px] font-bold text-[#111111] dark:text-white hover:bg-[#F0F1F4] dark:hover:bg-white/10 transition-colors cursor-pointer",
										"aria-expanded": langOpen,
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx(FlagIcon, {
												code: flagCodeForLocale(locale),
												size: 16
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: currentLang.short }),
											/* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-3.5 w-3.5 text-[#6E737D]" })
										]
									}), langOpen && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "absolute right-0 mt-2 w-44 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#1C1C26] p-1.5 shadow-xl z-50",
										children: LANG_ITEMS.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => {
												setLocale(item.code);
												setLangOpen(false);
											},
											className: `flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer ${locale === item.code ? "bg-[#F0F1F4] dark:bg-white/10 text-[#111111] dark:text-white font-semibold" : "text-[#4B505A] dark:text-white/75 hover:bg-[#F5F5F7] dark:hover:bg-white/[0.06]"}`,
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(FlagIcon, {
												code: flagCodeForLocale(item.code),
												size: 16
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: item.label })]
										}, item.code))
									})]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("main", {
				className: "flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-14",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "relative overflow-hidden rounded-[24px] bg-[#2C0E56] text-white min-h-[420px] sm:min-h-[480px] flex flex-col justify-between",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("img", {
								src: seller_landing_hero_1798140701071_default,
								alt: "",
								className: "pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_center] sm:object-right opacity-35 sm:opacity-100"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "pointer-events-none absolute inset-0 bg-gradient-to-r from-[#230946] via-[#2C0E56]/88 to-[#2C0E56]/15 sm:via-[#2C0E56]/75 sm:to-transparent" }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl space-y-5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-1.5 text-[12px] font-semibold tracking-wide text-white/95 backdrop-blur-sm",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Store, { className: "h-3.5 w-3.5" }), ux.slBadge]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
										className: "text-[30px] sm:text-[42px] lg:text-[48px] font-extrabold leading-[1.08] tracking-tight text-white",
										children: ux.slHeroTitle
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[15px] sm:text-[17px] leading-relaxed text-white/85 max-w-xl",
										children: ux.slHeroSub
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex flex-wrap items-center gap-3 pt-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
											to: primarySellerHref,
											className: "inline-flex items-center justify-center gap-2 h-12 px-7 rounded-2xl bg-white text-[#111111] hover:bg-white/92 text-[15px] font-bold transition-colors",
											children: [isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller, /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
										}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: scrollToGuide,
											className: "inline-flex items-center justify-center h-12 px-5 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/18 text-[14px] font-semibold text-white backdrop-blur-sm transition-colors cursor-pointer sm:hidden",
											children: ux.sellerGuide
										})]
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-0 px-6 sm:px-10 lg:px-12 py-6 border-t border-white/12 bg-black/15 backdrop-blur-sm",
								children: [
									{
										val: ux.slStat1Val,
										label: ux.slStat1Label
									},
									{
										val: ux.slStat2Val,
										label: ux.slStat2Label
									},
									{
										val: ux.slStat3Val,
										label: ux.slStat3Label
									},
									{
										val: ux.slStat4Val,
										label: ux.slStat4Label
									}
								].map((stat, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: `space-y-1 ${idx > 0 ? "md:border-l md:border-white/18 md:pl-6" : ""} ${idx < 3 ? "md:pr-4" : ""}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-[22px] sm:text-[26px] font-extrabold leading-none tracking-tight text-white tabular-nums",
										children: stat.val
									}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "text-[12px] sm:text-[13px] leading-snug text-white/75",
										children: stat.label
									})]
								}, stat.val))
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white",
							children: ux.slWhyTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
							children: ux.slBenefits.map((b, i) => {
								const Icon = benefitIcons[i % benefitIcons.length];
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mk-card rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] p-5 space-y-3",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C0E56]/[0.08] dark:bg-purple-500/20 text-[#4F1B85] dark:text-purple-300",
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-5 w-5" })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
											className: "text-[16px] font-bold text-[#111111] dark:text-white leading-snug",
											children: b.title
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[13px] leading-relaxed text-[#6E737D] dark:text-white/70",
											children: b.desc
										})
									]
								}, b.title);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white",
							children: ux.slStepTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
							children: ux.slSteps.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] p-5 space-y-2.5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "inline-block font-mono text-[13px] font-bold text-[#4F1B85] dark:text-purple-300",
										children: s.step
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
										className: "text-[16px] font-bold text-[#111111] dark:text-white leading-snug",
										children: s.title
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[13px] leading-relaxed text-[#6E737D] dark:text-white/70",
										children: s.desc
									})
								]
							}, s.step))
						})]
					}),
					plans.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white",
							children: ux.slPlanTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4",
							children: plans.map((plan) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: `flex flex-col justify-between rounded-2xl border p-5 space-y-4 ${plan.code === "PRO" ? "border-[#4F1B85] bg-[#2C0E56] text-white" : "border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] text-[#111111] dark:text-white"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("div", {
											className: "text-[12px] font-bold uppercase tracking-wider opacity-75",
											children: pickLocalized(plan.name, locale)
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-baseline gap-1",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-[28px] font-extrabold tabular-nums leading-none",
												children: ["$", plan.priceUsdMonthly]
											}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-[12px] opacity-70",
												children: "/mo"
											})]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
											className: "space-y-2 pt-1",
											children: (plan.features || []).slice(0, 4).map((feat, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
												className: "flex items-start gap-2 text-[12px] leading-snug opacity-90",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-400" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: pickLocalized(feat, locale) })]
											}, i))
										})
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: primarySellerHref,
									className: `inline-flex items-center justify-center h-10 rounded-xl text-[13px] font-semibold transition-colors ${plan.code === "PRO" ? "bg-white text-[#111111] hover:bg-white/90" : "bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-[#2a2a2e] dark:hover:bg-white/90"}`,
									children: isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller
								})]
							}, plan.id))
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						id: "guide",
						className: "scroll-mt-24 space-y-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-[22px] sm:text-[28px] font-extrabold tracking-tight text-[#111111] dark:text-white",
							children: ux.slGuideTitle
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "space-y-2.5 max-w-3xl",
							children: ux.slFaqs.map((faq, idx) => {
								const isOpen = openFaq === idx;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#16161F] overflow-hidden",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setOpenFaq(isOpen ? null : idx),
										className: "flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold text-[#111111] dark:text-white cursor-pointer",
										"aria-expanded": isOpen,
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: faq.q }), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: `h-4 w-4 shrink-0 text-[#6E737D] transition-transform ${isOpen ? "rotate-180" : ""}` })]
									}), isOpen && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "px-5 pb-4 text-[14px] leading-relaxed text-[#6E737D] dark:text-white/75 border-t border-black/[0.04] dark:border-white/[0.06] pt-3",
										children: faq.a
									})]
								}, faq.q);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "rounded-[24px] bg-[#111111] dark:bg-[#1C1C26] p-7 sm:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2 max-w-xl",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-[24px] sm:text-[30px] font-extrabold tracking-tight leading-tight",
								children: ux.slCtaBottomTitle
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[14px] sm:text-[15px] text-white/75 leading-relaxed",
								children: ux.slCtaBottomSub
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-3 shrink-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
								to: primarySellerHref,
								className: "inline-flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-white text-[#111111] hover:bg-white/92 text-[14px] font-bold transition-colors",
								children: [isSellerOrAdmin ? ux.accountOpenSeller : ux.becomeSeller, /* @__PURE__ */ import_jsx_runtime.jsx(ArrowRight, { className: "h-4 w-4" })]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/",
								className: "inline-flex items-center justify-center h-12 px-5 rounded-2xl border border-white/20 hover:bg-white/10 text-[14px] font-semibold text-white transition-colors",
								children: ux.backToStorefront
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("footer", {
				className: "border-t border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#14141B] py-6",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#6E737D] dark:text-white/60",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(BrandMark, { className: "h-6 w-6" }),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-semibold text-[#111111] dark:text-white",
								children: "BAZARX Sellers"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["· © ", (/* @__PURE__ */ new Date()).getFullYear()] })
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/",
								className: "hover:text-[#111111] dark:hover:text-white transition-colors",
								children: ux.backToStorefront
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: scrollToGuide,
								className: "hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer",
								children: ux.sellerGuide
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: signInHref,
								className: "hover:text-[#111111] dark:hover:text-white transition-colors",
								children: ux.sellerSignIn
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/legal",
								className: "hover:text-[#111111] dark:hover:text-white transition-colors",
								children: "Legal"
							})
						]
					})]
				})
			})
		]
	});
}
export { SellerLandingPage };
