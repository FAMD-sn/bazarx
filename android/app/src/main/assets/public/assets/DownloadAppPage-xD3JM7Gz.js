import { B as Sparkles, O as useApp, V as Smartphone, Z as MessageSquare, f as usePwaInstall, ft as createLucideIcon, ht as Link, lt as Bell, mt as require_jsx_runtime, nt as Copy, ot as ChevronDown, pt as BrandMark, q as RefreshCw, st as Check, tt as Download, vt as require_react, x as getPwaCopy, yt as __toESM } from "./index-Cfvm4k6A.js";
import { t as ArrowLeft } from "./arrow-left-8NJ9cYvD.js";
import { t as CircleCheck } from "./circle-check-ByA96VFI.js";
import { t as ExternalLink } from "./external-link-8MnPWubP.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var EllipsisVertical = createLucideIcon("ellipsis-vertical", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1",
		key: "41hilf"
	}],
	["circle", {
		cx: "12",
		cy: "5",
		r: "1",
		key: "gxeob9"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "1",
		key: "lyex9k"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Share = createLucideIcon("share", [
	["path", {
		d: "M12 2v13",
		key: "1km8f5"
	}],
	["path", {
		d: "m16 6-4-4-4 4",
		key: "13yo43"
	}],
	["path", {
		d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8",
		key: "1b2hhj"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SquarePlus = createLucideIcon("square-plus", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M8 12h8",
		key: "1wcyev"
	}],
	["path", {
		d: "M12 8v8",
		key: "napkw2"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Zap = createLucideIcon("zap", [["path", {
	d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
	key: "1xq2db"
}]]);
// src/pages/DownloadAppPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function DownloadAppPage() {
	const { locale, toast } = useApp();
	const copy = getPwaCopy(locale);
	const { canOneClickInstall, installNow, isInstalled, isIos, isIosInAppOrNonSafari, isAndroidInAppBrowser } = usePwaInstall();
	const [tab, setTab] = import_react.useState(() => isIos ? "ios" : "android");
	const [copiedKey, setCopiedKey] = import_react.useState(null);
	const [installing, setInstalling] = import_react.useState(false);
	const [openFaq, setOpenFaq] = import_react.useState(0);
	const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/app` : "https://famd-sn.github.io/bazarx/app";
	const homeUrl = typeof window !== "undefined" ? `${window.location.origin}/` : "https://famd-sn.github.io/bazarx/";
	const copyText = async (value, key, message) => {
		try {
			await navigator.clipboard.writeText(value);
			setCopiedKey(key);
			toast(message, "success");
			window.setTimeout(() => setCopiedKey(null), 2200);
		} catch {
			toast(copy.copyError, "error");
		}
	};
	const handleOneClickInstall = async () => {
		if (installing) return;
		setInstalling(true);
		try {
			const outcome = await installNow();
			if (outcome === "accepted") toast(copy.installSuccessToast, "success");
			else if (outcome === "dismissed") toast(copy.installDismissedToast, "info");
		} finally {
			setInstalling(false);
		}
	};
	const handleShare = async () => {
		if (typeof navigator !== "undefined" && navigator.share) try {
			await navigator.share({
				title: "BAZARX",
				text: copy.pageSubtitle,
				url: shareUrl
			});
			return;
		} catch {}
		await copyText(shareUrl, "share", copy.shareCopied);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "min-h-screen pb-24 md:pb-12",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mk-container max-w-3xl py-4 sm:py-8 space-y-4 sm:space-y-5 bz-enter",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/",
						className: "inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.07] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.backHome })]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: handleShare,
						className: "inline-flex items-center gap-1.5 rounded-xl bg-white border border-black/[0.07] px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition cursor-pointer",
						children: [copiedKey === "share" ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4 text-emerald-600" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Share, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copiedKey === "share" ? copy.copied : copy.share })]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "rounded-3xl border border-black/[0.07] bg-white p-5 sm:p-8 space-y-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex h-16 w-16 sm:h-[76px] sm:w-[76px] shrink-0 items-center justify-center rounded-[20px] bg-[#111111] p-3",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(BrandMark, { className: "h-full w-full" })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex-1 min-w-0",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-1.5 mb-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3 w-3" }), copy.badgeInstant]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-[#F0F1F4] px-2.5 py-0.5 text-[11px] font-bold text-[#111111]",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Zap, { className: "h-3 w-3" }), copy.badgeNoStore]
										}),
										isInstalled && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-3 w-3" }), copy.badgeInstalled]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
									className: "font-display text-[23px] sm:text-[30px] font-extrabold tracking-tight text-[#111111] leading-tight",
									children: copy.pageTitle
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-1.5 text-[13.5px] sm:text-[15px] text-[#6E737D] leading-relaxed",
									children: copy.pageSubtitle
								})
							]
						})]
					}), isInstalled ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-6 w-6 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[14px] font-bold text-[#111111]",
								children: copy.installedTitle
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-[12.5px] text-[#6E737D] leading-relaxed",
								children: copy.installedDesc
							})] })]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-2 shrink-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/catalog",
								className: "inline-flex items-center justify-center rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition",
								children: copy.openCatalog
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: "/chat",
								className: "inline-flex items-center justify-center rounded-xl border border-black/[0.12] bg-white px-4 py-2.5 text-[13px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition",
								children: copy.openChat
							})]
						})]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
						canOneClickInstall && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								disabled: installing,
								onClick: handleOneClickInstall,
								className: "w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#111111] px-6 py-4 text-[16px] font-extrabold text-white hover:bg-[#262626] active:scale-[0.98] disabled:opacity-60 transition cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-5 w-5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.oneClickBtn })]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-center text-[12px] text-[#6E737D]",
								children: copy.oneClickHint
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F0F1F4] p-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => setTab("android"),
								className: `inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13.5px] font-bold transition cursor-pointer ${tab === "android" ? "bg-white text-[#111111] shadow-sm" : "text-[#6E737D] hover:text-[#111111]"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.tabAndroid })]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => setTab("ios"),
								className: `inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-[13.5px] font-bold transition cursor-pointer ${tab === "ios" ? "bg-white text-[#111111] shadow-sm" : "text-[#6E737D] hover:text-[#111111]"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.tabIos })]
							})]
						}),
						tab === "android" ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-4 bz-enter",
							children: [
								isAndroidInAppBrowser && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[13.5px] font-bold text-[#111111]",
											children: copy.androidInAppTitle
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[12.5px] text-[#6E737D] leading-relaxed",
											children: copy.androidInAppDesc
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => copyText(homeUrl, "chrome", copy.chromeCopiedToast),
											className: "inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition cursor-pointer",
											children: [copiedKey === "chrome" ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4 text-emerald-400" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.copyForChrome })]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[13px] font-bold text-[#111111]",
									children: copy.androidManualHeading
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "1"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(EllipsisVertical, { className: "h-4 w-4 text-[#111111]" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.androidStep1Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.androidStep1Desc
												})
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "2"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-4 w-4 text-[#111111]" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.androidStep2Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.androidStep2Desc
												})
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "3"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 text-emerald-600" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.androidStep3Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.androidStep3Desc
												})
											]
										})
									]
								})
							]
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-4 bz-enter",
							children: [
								isIosInAppOrNonSafari && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[13.5px] font-bold text-[#111111]",
											children: copy.iosNonSafariTitle
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-[12.5px] text-[#6E737D] leading-relaxed",
											children: copy.iosNonSafariDesc
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
											type: "button",
											onClick: () => copyText(homeUrl, "safari", copy.safariCopiedToast),
											className: "inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#262626] active:scale-[0.97] transition cursor-pointer",
											children: [copiedKey === "safari" ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4 text-emerald-400" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.copyForSafari })]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[13px] font-bold text-[#111111]",
									children: copy.iosHeading
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "rounded-2xl border border-black/[0.07] bg-[#F5F5F7] px-4 py-3 flex items-center justify-between gap-2 text-[12px] text-[#6E737D]",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "font-mono truncate",
										children: homeUrl.replace(/^https?:\/\//, "")
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 rounded-lg bg-[#111111] px-2.5 py-1.5 text-[11px] font-bold text-white animate-pulse",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Share, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "1" })]
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "inline-flex items-center gap-1 rounded-lg bg-white border border-black/[0.1] px-2.5 py-1.5 text-[11px] font-bold text-[#111111]",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(SquarePlus, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "2" })]
										})]
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "1"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(Share, { className: "h-4 w-4 text-[#111111]" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.iosStep1Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.iosStep1Desc
												})
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "2"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(SquarePlus, { className: "h-4 w-4 text-[#111111]" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.iosStep2Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.iosStep2Desc
												})
											]
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "rounded-2xl bg-[#F5F5F7] p-4 space-y-2",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
													className: "flex items-center gap-2",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
														className: "flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[12px] font-bold text-white",
														children: "3"
													}), /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-4 w-4 text-emerald-600" })]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
													className: "text-[13.5px] font-bold text-[#111111]",
													children: copy.iosStep3Title
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("p", {
													className: "text-[12px] text-[#6E737D] leading-relaxed",
													children: copy.iosStep3Desc
												})
											]
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-3",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => copyText(homeUrl, "ios-link", copy.safariCopiedToast),
										className: "inline-flex items-center gap-2 rounded-xl border border-black/[0.1] bg-[#F5F5F7] px-4 py-2.5 text-[13px] font-bold text-[#111111] hover:bg-[#E8E9EC] active:scale-[0.97] transition cursor-pointer",
										children: [copiedKey === "ios-link" ? /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-4 w-4 text-emerald-600" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: copy.copySiteLink })]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[12px] text-[#6E737D]",
										children: copy.iosPushNote
									})]
								})
							]
						})
					] })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("section", {
					className: "grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3",
					children: [
						{
							icon: RefreshCw,
							title: copy.benefit1Title,
							desc: copy.benefit1Desc
						},
						{
							icon: Sparkles,
							title: copy.benefit2Title,
							desc: copy.benefit2Desc
						},
						{
							icon: Zap,
							title: copy.benefit3Title,
							desc: copy.benefit3Desc
						},
						{
							icon: Bell,
							title: copy.benefit4Title,
							desc: copy.benefit4Desc
						}
					].map((item) => {
						const Icon = item.icon;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-2xl border border-black/[0.06] bg-white p-4 space-y-1.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111]",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
									className: "text-[13px] sm:text-[14px] font-bold text-[#111111] leading-snug",
									children: item.title
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11.5px] sm:text-[12px] text-[#6E737D] leading-relaxed",
									children: item.desc
								})
							]
						}, item.title);
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "flex flex-wrap gap-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/catalog",
						className: "flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-2xl bg-white border border-black/[0.07] px-4 py-3 text-[13.5px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.98] transition",
						children: copy.openCatalog
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/chat",
						className: "flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 rounded-2xl bg-white border border-black/[0.07] px-4 py-3 text-[13.5px] font-bold text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.98] transition",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageSquare, { className: "h-4 w-4" }), copy.openChat]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
					className: "rounded-2xl border border-black/[0.07] bg-white overflow-hidden divide-y divide-black/[0.06]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "px-5 py-3.5",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-[15px] font-bold text-[#111111]",
							children: copy.faqHeading
						})
					}), copy.faq.map((item, idx) => {
						const isOpen = openFaq === idx;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setOpenFaq(isOpen ? null : idx),
							className: "flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-[#F5F5F7]/70 transition cursor-pointer",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[13.5px] font-semibold text-[#111111]",
								children: item.q
							}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: `h-4 w-4 shrink-0 text-[#6E737D] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}` })]
						}), isOpen && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "px-5 pb-4 text-[13px] text-[#6E737D] leading-relaxed bz-enter",
							children: item.a
						})] }, item.q);
					})]
				})
			]
		})
	});
}
export { DownloadAppPage };
