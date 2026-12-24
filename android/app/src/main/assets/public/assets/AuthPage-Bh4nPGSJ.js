import { A as STATIC_BACKEND_MESSAGE, D as t, M as isStaticWithoutApi, N as safeParseJson, O as useApp, _ as FlagIcon, _t as useSearchParams, gt as useNavigate, j as apiUrl, k as translateApiError, mt as require_jsx_runtime, pt as BrandMark, v as flagCodeForCountry, vt as require_react, yt as __toESM } from "./index-Cfvm4k6A.js";
// src/pages/AuthPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AuthPage() {
	const { locale, setSession, toast, meta, refreshMeta } = useApp();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
	const initialRole = searchParams.get("role")?.toUpperCase() === "SELLER" ? "SELLER" : "BUYER";
	const [mode, setMode] = import_react.useState(initialMode);
	const [role, setRole] = import_react.useState(initialRole);
	const [email, setEmail] = import_react.useState("");
	const [password, setPassword] = import_react.useState("");
	const [name, setName] = import_react.useState("");
	const [country, setCountry] = import_react.useState("UZ");
	const [busy, setBusy] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const needsAdminSetup = Boolean(meta?.needsAdminSetup);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError(null);
		if (isStaticWithoutApi()) {
			setError(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
			setBusy(false);
			return;
		}
		try {
			const endpoint = needsAdminSetup ? "/api/auth/admin-setup" : mode === "login" ? "/api/auth/login" : "/api/auth/register";
			const body = needsAdminSetup ? {
				email,
				password,
				name
			} : mode === "login" ? {
				email,
				password
			} : {
				email,
				password,
				name,
				role,
				preferredLocale: locale,
				preferredCountry: country,
				preferredCity: country === "TJ" ? "dushanbe" : "tashkent"
			};
			const res = await fetch(apiUrl(endpoint), {
				method: "POST",
				credentials: "include",
				headers: {
					"Content-Type": "application/json",
					"X-Requested-With": "BAZARX"
				},
				body: JSON.stringify(body)
			});
			const { isJson, data } = await safeParseJson(res);
			if (!isJson || !data) throw new Error(STATIC_BACKEND_MESSAGE[locale] || STATIC_BACKEND_MESSAGE.ru);
			if (!res.ok || !data.token || !data.user) throw new Error(translateApiError(data.error || t(locale, "authErrorDefault"), locale));
			setSession(data.token, data.user);
			if (needsAdminSetup) await refreshMeta();
			toast(mode === "login" && !needsAdminSetup ? t(locale, "signIn") : t(locale, "saved"), "success");
			if (data.user.role === "SUPER_ADMIN" || data.user.role === "ADMIN") navigate("/admin");
			else if (data.user.role === "SELLER") navigate("/seller");
			else navigate("/");
		} catch (err) {
			const rawMsg = err instanceof Error ? err.message : t(locale, "authErrorDefault");
			setError(translateApiError(rawMsg, locale));
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx("main", {
		className: "mx-auto max-w-[420px] px-3 sm:px-4 pt-4 pb-24 sm:py-14",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "mk-card rounded-[18px] p-5 sm:p-7 border border-black/[0.06] space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col items-center text-center space-y-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(BrandMark, { className: "w-10 h-10" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-[22px] font-bold text-[#111111] tracking-tight",
							children: needsAdminSetup ? t(locale, "authAdminSetupTitle") : mode === "login" ? t(locale, "authTitleLogin") : t(locale, "authTitleRegister")
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[13px] text-[#6E737D] leading-snug",
							children: needsAdminSetup ? t(locale, "authAdminSetupDesc") : t(locale, "authSubtitle")
						})
					]
				}),
				!needsAdminSetup && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-2 rounded-[10px] bg-[#F0F1F4] p-1 text-[13px] font-semibold",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setMode("login"),
						className: `rounded-[8px] h-[36px] transition-colors cursor-pointer ${mode === "login" ? "bg-white text-[#111111]" : "text-[#6E737D] hover:text-[#111111]"}`,
						children: t(locale, "signIn")
					}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
						type: "button",
						onClick: () => setMode("register"),
						className: `rounded-[8px] h-[36px] transition-colors cursor-pointer ${mode === "register" ? "bg-white text-[#111111]" : "text-[#6E737D] hover:text-[#111111]"}`,
						children: t(locale, "authTitleRegister")
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleSubmit,
					className: "space-y-3.5",
					children: [
						(mode === "register" || needsAdminSetup) && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
							!needsAdminSetup && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 gap-2 text-[13px] font-semibold",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => setRole("BUYER"),
									className: `rounded-[10px] border h-[42px] transition-colors cursor-pointer ${role === "BUYER" ? "border-[#111111] bg-[#111111] text-white" : "border-black/[0.08] bg-white text-[#6E737D] hover:border-black/25"}`,
									children: t(locale, "authRoleBuyer")
								}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => setRole("SELLER"),
									className: `rounded-[10px] border h-[42px] transition-colors cursor-pointer ${role === "SELLER" ? "border-[#111111] bg-[#111111] text-white" : "border-black/[0.08] bg-white text-[#6E737D] hover:border-black/25"}`,
									children: t(locale, "authRoleSeller")
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-[12px] font-medium text-[#6E737D] mb-1",
								children: t(locale, "authName")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								required: true,
								type: "text",
								minLength: 2,
								value: name,
								onChange: (e) => setName(e.target.value),
								className: "w-full rounded-[10px] border border-black/[0.08] bg-[#F0F1F4] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
							})] }),
							!needsAdminSetup && /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
								className: "block text-[12px] font-medium text-[#6E737D] mb-1",
								children: t(locale, "authCountry")
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "grid grid-cols-2 gap-2",
								children: [{
									code: "UZ",
									label: "UZ · UZS"
								}, {
									code: "TJ",
									label: "TJ · TJS"
								}].map((opt) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setCountry(opt.code),
									className: `flex items-center justify-center gap-2 rounded-[10px] border h-[44px] text-[13px] font-semibold transition-colors cursor-pointer ${country === opt.code ? "border-[#111111] bg-[#111111] text-white" : "border-black/[0.08] bg-[#F0F1F4] text-[#111111] hover:border-black/25"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(FlagIcon, {
										code: flagCodeForCountry(opt.code),
										size: 16
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: opt.label })]
								}, opt.code))
							})] })
						] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-[12px] font-medium text-[#6E737D] mb-1",
							children: t(locale, "authEmail")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							required: true,
							type: "email",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							className: "w-full rounded-[10px] border border-black/[0.08] bg-[#F0F1F4] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
							className: "block text-[12px] font-medium text-[#6E737D] mb-1",
							children: t(locale, "authPassword")
						}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
							required: true,
							type: "password",
							minLength: mode === "register" || needsAdminSetup ? 8 : 1,
							value: password,
							onChange: (e) => setPassword(e.target.value),
							className: "w-full rounded-[10px] border border-black/[0.08] bg-[#F0F1F4] px-3.5 h-[44px] text-[16px] sm:text-[14px] text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
						})] }),
						error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "rounded-[10px] bg-[#FF2E4C]/[0.08] px-3.5 py-2.5 text-[12px] font-medium text-[#FF2E4C]",
							children: error
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "submit",
							disabled: busy,
							className: "w-full rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] h-[46px] text-[14px] font-semibold text-white disabled:opacity-50 cursor-pointer transition-colors",
							children: busy ? t(locale, "loading") : needsAdminSetup ? t(locale, "authAdminSetupBtn") : mode === "login" ? t(locale, "signIn") : t(locale, "authTitleRegister")
						})
					]
				})
			]
		})
	});
}
export { AuthPage };
