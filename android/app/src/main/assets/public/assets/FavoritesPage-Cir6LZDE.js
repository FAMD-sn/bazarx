import { $ as Heart, D as t, L as Trash2, M as isStaticWithoutApi, N as safeParseJson, O as useApp, T as formatMoney, U as ShoppingBag, _t as useSearchParams, b as getUxCopy, ht as Link, i as ProductCard, j as apiUrl, mt as require_jsx_runtime, o as EmptyStateSvg, rt as Clock, vt as require_react, yt as __toESM, z as Store } from "./index-Cfvm4k6A.js";
// src/pages/FavoritesPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function FavoritesPage() {
	const { user, token, locale, favoriteIds, recentlyViewedIds, cart, cartCount, setCartQty, clearCart } = useApp();
	const ux = getUxCopy(locale);
	const [searchParams, setSearchParams] = useSearchParams();
	const initialTab = searchParams.get("tab") === "cart" ? "cart" : searchParams.get("tab") === "recent" ? "recent" : searchParams.get("tab") === "stores" ? "stores" : "favorites";
	const [tab, setTab] = import_react.useState(initialTab);
	const [serverFavs, setServerFavs] = import_react.useState([]);
	const [serverRecent, setServerRecent] = import_react.useState([]);
	const [stores, setStores] = import_react.useState([]);
	const [catalogPool, setCatalogPool] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(true);
	import_react.useEffect(() => {
		const q = searchParams.get("tab");
		if (q === "cart" || q === "recent" || q === "stores" || q === "favorites") setTab(q);
	}, [searchParams]);
	import_react.useEffect(() => {
		if (!token || isStaticWithoutApi()) {
			setServerFavs([]);
			setServerRecent([]);
			setStores([]);
			return;
		}
		let alive = true;
		fetch(apiUrl("/api/favorites"), {
			credentials: "include",
			headers: {
				Authorization: `Bearer ${token}`,
				"X-Requested-With": "BAZARX"
			}
		}).then(async (res) => {
			const { isJson, data } = await safeParseJson(res);
			if (!alive || !res.ok || !isJson || !data) return;
			setServerFavs(Array.isArray(data.products) ? data.products : []);
			setServerRecent(Array.isArray(data.recentlyViewed) ? data.recentlyViewed : []);
			setStores(Array.isArray(data.stores) ? data.stores : []);
		}).catch(() => {});
		return () => {
			alive = false;
		};
	}, [token, user?.favoriteProductIds.length]);
	const cartKeys = import_react.useMemo(() => Object.keys(cart), [cart]);
	import_react.useEffect(() => {
		if (isStaticWithoutApi()) {
			setLoading(false);
			return;
		}
		if (!(favoriteIds.length > 0 || cartKeys.length > 0 || recentlyViewedIds.length > 0)) {
			setLoading(false);
			return;
		}
		let alive = true;
		setLoading(true);
		fetch(apiUrl("/api/products?limit=60")).then(async (res) => {
			const { isJson, data } = await safeParseJson(res);
			if (!alive || !res.ok || !isJson || !data) return;
			if (Array.isArray(data.items)) setCatalogPool(data.items);
		}).catch(() => {}).finally(() => {
			if (alive) setLoading(false);
		});
		return () => {
			alive = false;
		};
	}, [
		favoriteIds.length,
		cartKeys.length,
		recentlyViewedIds.length
	]);
	const poolMap = import_react.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const p of serverFavs) map.set(p.id, p);
		for (const p of serverRecent) map.set(p.id, p);
		for (const p of catalogPool) map.set(p.id, p);
		return map;
	}, [
		serverFavs,
		serverRecent,
		catalogPool
	]);
	const favProducts = import_react.useMemo(() => favoriteIds.map((id) => poolMap.get(id)).filter((p) => Boolean(p)), [favoriteIds, poolMap]);
	const recentProducts = import_react.useMemo(() => recentlyViewedIds.map((id) => poolMap.get(id)).filter((p) => Boolean(p)), [recentlyViewedIds, poolMap]);
	const cartProducts = import_react.useMemo(() => Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => {
		const item = poolMap.get(id);
		return item ? {
			item,
			qty: q
		} : null;
	}).filter((x) => Boolean(x)), [cart, poolMap]);
	const switchTab = (next) => {
		setTab(next);
		setSearchParams(next === "favorites" ? {} : { tab: next });
	};
	const tabs = [
		{
			id: "favorites",
			label: t(locale, "tabFavorites"),
			count: favProducts.length,
			icon: Heart
		},
		{
			id: "cart",
			label: ux.cartTitle,
			count: cartCount,
			icon: ShoppingBag
		},
		{
			id: "recent",
			label: t(locale, "tabRecentlyViewed"),
			count: recentProducts.length,
			icon: Clock
		},
		...user ? [{
			id: "stores",
			label: t(locale, "tabSavedStores"),
			count: stores.length,
			icon: Store
		}] : []
	];
	const cartTotals = import_react.useMemo(() => {
		const totals = {};
		for (const { item, qty } of cartProducts) totals[item.currency] = (totals[item.currency] || 0) + item.price * qty;
		return totals;
	}, [cartProducts]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("main", {
		className: "mk-container py-5 sm:py-6 space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "font-display text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#111111] dark:text-white",
					children: tab === "cart" ? ux.cartTitle : t(locale, "navFavorites")
				}), !user && (favProducts.length > 0 || cartCount > 0) && /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
					to: "/auth",
					className: "text-[12px] font-medium text-[#6E737D] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white underline",
					children: ux.guestSavedNote
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "flex gap-2 overflow-x-auto no-scrollbar pb-1",
				children: tabs.map((tb) => {
					const Icon = tb.icon;
					const active = tab === tb.id;
					return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => switchTab(tb.id),
						className: `inline-flex shrink-0 items-center gap-2 rounded-[10px] px-4 h-10 text-[13px] font-semibold transition-colors cursor-pointer ${active ? "bg-[#111111] text-white dark:bg-white dark:text-[#111111]" : "bg-white dark:bg-[#16161B] border border-black/[0.08] dark:border-white/[0.1] text-[#374151] dark:text-[#E4E4E7] hover:border-black/20"}`,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Icon, {
								className: "h-4 w-4",
								strokeWidth: 1.85
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: tb.label }),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: `rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${active ? "bg-white/20 text-white dark:bg-black/15 dark:text-[#111111]" : "bg-[#F0F1F4] dark:bg-white/[0.1] text-[#6E737D] dark:text-[#D4D4D8]"}`,
								children: tb.count
							})
						]
					}, tb.id);
				})
			}),
			loading && tab !== "stores" ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mk-card overflow-hidden",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "aspect-square mk-skeleton" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "p-3 space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "h-5 w-1/2 rounded mk-skeleton" }), /* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "h-9 w-full rounded mk-skeleton" })]
					})]
				}, i))
			}) : tab === "cart" ? cartProducts.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "mk-card p-10 text-center flex flex-col items-center bg-white dark:bg-[#16161B] border border-black/[0.05] dark:border-white/[0.08]",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(EmptyStateSvg, { className: "w-20 h-20 mb-3" }),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "font-display text-[18px] font-bold text-[#111111] dark:text-white",
						children: ux.cartTitle
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "mt-1 text-[13px] text-[#6E737D] dark:text-[#A1A1AA]",
						children: t(locale, "savedListEmpty")
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/catalog",
						className: "mt-5 inline-flex h-10 items-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]",
						children: t(locale, "heroCtaCatalog")
					})
				]
			}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4",
					children: cartProducts.map(({ item, qty }) => {
						const txt = item.translations[locale] || item.translations.ru || item.translations.en;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "mk-card p-3.5 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: `/product/${item.slug}`,
								className: "h-24 w-24 shrink-0 overflow-hidden rounded-[12px] bg-[#F0F1F4] dark:bg-[#1E1E25]",
								children: item.images?.[0] && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: item.images[0],
									alt: txt.title,
									className: "h-full w-full object-contain p-1.5",
									referrerPolicy: "no-referrer"
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex-1 min-w-0 flex flex-col justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: `/product/${item.slug}`,
									className: "text-[13px] font-semibold text-[#111111] dark:text-white line-clamp-2 hover:underline",
									children: txt.title
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "mt-0.5 font-display text-[15px] font-extrabold text-[#111111] dark:text-white tabular-nums",
									children: formatMoney(item.price * qty, item.currency, locale)
								})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "inline-flex items-center gap-2 rounded-[8px] bg-[#F0F1F4] dark:bg-white/[0.08] px-2 py-1 text-[12px] font-bold text-[#111111] dark:text-white tabular-nums",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => setCartQty(item.id, qty - 1),
												className: "px-1 cursor-pointer",
												children: "−"
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: qty }),
											/* @__PURE__ */ import_jsx_runtime.jsx("button", {
												type: "button",
												onClick: () => setCartQty(item.id, qty + 1),
												className: "px-1 cursor-pointer",
												children: "+"
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setCartQty(item.id, 0),
										"aria-label": "Remove",
										className: "rounded-lg p-1.5 text-[#8C919B] hover:bg-red-50 hover:text-red-600 cursor-pointer",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
									})]
								})]
							})]
						}, item.id);
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mk-card p-5 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA]",
							children: [
								ux.cartTitle,
								" (",
								cartCount,
								")"
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex flex-wrap gap-3 font-display text-[20px] font-extrabold text-[#111111] dark:text-white tabular-nums",
							children: Object.entries(cartTotals).map(([cur, amt]) => /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: formatMoney(amt, cur, locale) }, cur))
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: clearCart,
						className: "inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-black/[0.1] dark:border-white/[0.14] px-4 text-[13px] font-semibold text-[#6E737D] dark:text-[#A1A1AA] hover:text-red-600 hover:border-red-300 cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" }), ux.resetFilters]
					})]
				})]
			}) : tab === "stores" ? stores.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mk-card p-10 text-center bg-white dark:bg-[#16161B] text-[13px] text-[#6E737D]",
				children: t(locale, "storesSavedEmpty")
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4",
				children: stores.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: `/store/${s.slug}`,
					className: "mk-card p-4 bg-white dark:bg-[#16161B] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/20 transition-colors",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-display text-[16px] font-bold text-[#111111] dark:text-white",
						children: s.name
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-[12px] text-[#6E737D] dark:text-[#A1A1AA] mt-0.5",
						children: [
							s.country,
							" · ",
							s.city
						]
					})]
				}, s.id))
			}) : (() => {
				const list = tab === "favorites" ? favProducts : recentProducts;
				if (list.length === 0) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "mk-card p-10 text-center flex flex-col items-center bg-white dark:bg-[#16161B] border border-black/[0.05] dark:border-white/[0.08]",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(EmptyStateSvg, { className: "w-20 h-20 mb-3" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[14px] text-[#6E737D] dark:text-[#A1A1AA]",
							children: tab === "favorites" ? t(locale, "favoritesEmptyTitle") : t(locale, "recentlyEmpty")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/catalog",
							className: "mt-5 inline-flex h-10 items-center rounded-[10px] bg-[#111111] dark:bg-white px-5 text-[13px] font-semibold text-white dark:text-[#111111]",
							children: t(locale, "heroCtaCatalog")
						})
					]
				});
				return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4",
					children: list.map((p) => /* @__PURE__ */ import_jsx_runtime.jsx(ProductCard, { product: p }, p.id))
				});
			})()
		]
	});
}
export { FavoritesPage };
