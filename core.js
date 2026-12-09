import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as t, t as n } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as i } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as a } from "./chunks/assertClassBrand-ScHe7f4E.js";
import { a as o, i as s, n as c, r as l } from "./chunks/Metadata-BG5NC--v.js";
// packages/core/src/Registry/RegistryError.ts
var u = class extends Error {
	constructor(t, n, r) {
		super(n), e(this, "code", void 0), e(this, "scope", void 0), e(this, "id", void 0), this.name = "RegistryError", this.code = t, this.scope = r.scope, this.id = r.id;
	}
}, d = "app", f = /^[a-z0-9][a-z0-9._-]*$/i;
function p(e) {
	let t = typeof e == "string" ? e.trim() : "";
	if (!t || !f.test(t)) throw new u("INVALID_SCOPE", `Invalid registry scope "${String(e)}". Use a non-empty label without whitespace.`, { scope: t || String(e) });
	return t;
}
function m(e, t) {
	if (typeof e != "string" || !e.trim()) throw new u("INVALID_ID", `Invalid registry id "${String(e)}" in scope "${t}". Ids must be non-empty strings.`, {
		scope: t,
		id: String(e)
	});
	return e;
}
function h(e, t) {
	return `${p(e)}:${m(t, e)}`;
}
function g(e) {
	if (typeof e != "string") return null;
	let t = e.indexOf(":");
	return t <= 0 || t === e.length - 1 ? null : {
		scope: e.slice(0, t),
		id: e.slice(t + 1)
	};
}
// packages/core/src/Registry/Registry.ts
var ee = "error", _ = /* @__PURE__ */ new WeakMap(), v = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = class {
	constructor(e, n = {}) {
		t(this, _, void 0), t(this, v, void 0), t(this, y, void 0), t(this, b, /* @__PURE__ */ new Map()), r(_, this, p(e)), r(v, this, n.duplicate ?? ee), r(y, this, n.onDispose);
	}
	get scope() {
		return n(_, this);
	}
	get size() {
		return n(b, this).size;
	}
	register(e, t) {
		let r = m(e, n(_, this));
		if (n(b, this).has(r)) switch (n(v, this)) {
			case "error": throw new u("DUPLICATE_ID", `Registry "${n(_, this)}" already contains an entry for "${r}".`, {
				scope: n(_, this),
				id: r
			});
			case "ignore": return this;
			case "warn": console.warn(`[Registry:${n(_, this)}] Replacing duplicate entry "${r}".`);
		}
		return n(b, this).set(r, t), this;
	}
	resolve(e) {
		return typeof e == "string" ? n(b, this).get(e) ?? null : null;
	}
	require(e) {
		let t = this.resolve(e);
		if (t === null) throw new u("MISSING_ENTRY", `Registry "${n(_, this)}" has no entry for "${String(e)}".`, {
			scope: n(_, this),
			id: String(e)
		});
		return t;
	}
	has(e) {
		return typeof e == "string" && n(b, this).has(e);
	}
	unregister(e) {
		if (typeof e != "string" || !n(b, this).has(e)) return !1;
		let t = n(b, this).get(e);
		return n(b, this).delete(e), n(y, this)?.call(this, t, e), !0;
	}
	clear() {
		let e = Array.from(n(b, this).entries());
		n(b, this).clear();
		for (let [t, r] of e) n(y, this)?.call(this, r, t);
	}
	entries() {
		return Array.from(n(b, this), ([e, t]) => ({
			id: e,
			value: t
		}));
	}
	ids() {
		return Array.from(n(b, this).keys());
	}
}, te = null;
function ne(e) {
	te = e;
}
function re() {
	return te;
}
// packages/core/src/Registry/BuilderInstances.ts
var ie = Symbol.for("aio-ui.builder-instance");
function ae(e, t) {
	e && t && typeof e == "object" && (e[ie] = t);
}
function oe(e) {
	if (!e || typeof e.querySelectorAll != "function") return 0;
	let t = [e, ...e.querySelectorAll("*")], n = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = e, r = t[ie];
		if (r && !n.has(r)) {
			delete t[ie], n.add(r);
			try {
				r.destroy?.();
			} catch (e) {
				console.error("[builders] destroy failed:", e);
			}
		}
	}
	return n.size;
}
// packages/core/src/Stylesheets.ts
var S = {}, se = /* @__PURE__ */ new Set(), ce = /* @__PURE__ */ new Map();
function le(e) {
	S = e ?? {};
}
function C(e) {
	if (!e) return "";
	let t = e.trim().replace(/\\/g, "/");
	return t.startsWith("./") && (t = t.slice(2)), t.startsWith("/") && (t = t.slice(1)), `/${t}`;
}
function ue(e) {
	return e.replace(/\\/g, "/").split("/").pop() ?? "";
}
function de(e) {
	if (!e) return;
	let t = [e, C(e)];
	for (let e of t) if (typeof S[e] == "function") return {
		key: C(e),
		load: S[e]
	};
	let n = t.map((e) => e.toLowerCase()), r = Object.keys(S).find((e) => n.includes(e.toLowerCase()));
	if (r) return {
		key: C(r),
		load: S[r]
	};
	let i = ue(e).toLowerCase(), a = i ? Object.keys(S).find((e) => ue(e).toLowerCase() === i) : void 0;
	return a ? {
		key: C(a),
		load: S[a]
	} : void 0;
}
function fe(e) {
	return `rajutan-lazy-css__${C(e).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}
function w(e) {
	return typeof document > "u" || !!document.getElementById(fe(e));
}
function pe(e) {
	let t = de(e);
	return t ? !w(t.key) : !1;
}
function me(e, t) {
	if (!e || typeof document > "u") return;
	let n = fe(t);
	if (document.getElementById(n)) return;
	let r = document.createElement("style");
	r.id = n, r.setAttribute("data-lazy-component", "true"), r.textContent = e, document.head.appendChild(r);
}
function he(e, t) {
	if (!e || typeof document > "u") return;
	let n = document.getElementById(fe(t));
	n ? n.textContent = e : me(e, t);
}
function ge(e) {
	let t = de(e);
	if (!t) return Promise.resolve();
	if (se.has(t.key)) {
		if (w(t.key)) return Promise.resolve();
		se.delete(t.key);
	}
	if (w(t.key)) return se.add(t.key), Promise.resolve();
	let n = ce.get(t.key);
	if (n) return n;
	let r = Promise.resolve().then(() => t.load()).then((e) => {
		let n = typeof e == "string" ? e : e?.default;
		typeof n == "string" ? (me(n, t.key), se.add(t.key)) : console.warn(`[stylesheets] loader for "${t.key}" returned ${typeof e}, not CSS text — skipped`);
	}).catch((e) => {
		console.warn(`[stylesheets] could not load "${t.key}":`, e);
	}).finally(() => {
		ce.delete(t.key);
	});
	return ce.set(t.key, r), r;
}
// packages/core/src/ComponentRegistry.ts
function _e(e, t, n) {
	let r = { ...e };
	t && (r.emit = t);
	let i = n ?? {};
	Object.assign(r, i);
	let a = {};
	for (let t of [e, i]) if (t?.selectors && typeof t.selectors == "object") for (let [e, n] of Object.entries(t.selectors)) {
		let t = a[e];
		a[e] = xe(t) && xe(n) ? {
			...t,
			...n
		} : n;
	}
	return Object.keys(a).length ? r.selectors = a : delete r.selectors, r;
}
function ve(e) {
	if (!e) return "";
	let t = e.trim().replace(/\\/g, "/");
	return t.startsWith("./") && (t = t.slice(2)), t.startsWith("/") && (t = t.slice(1)), `/${t}`;
}
function ye(e, t) {
	return t ? !t.startsWith("./") && !t.startsWith("../") || !e ? t : (e.substring(0, e.lastIndexOf("/") + 1) + t.replace(/^\.\//, "")).replace(/\/+/g, "/") : "";
}
function be(e, t) {
	if (!t) return;
	if (typeof e[t] == "function") return e[t];
	let n = t.toLowerCase(), r = Object.keys(e).find((e) => e.toLowerCase() === n);
	return r ? e[r] : void 0;
}
function xe(e) {
	return typeof e != "object" || !e || Array.isArray(e) ? !1 : typeof Element > "u" || !(e instanceof Element);
}
function Se(e) {
	let t = [], n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = (e) => {
		if (typeof e != "object" || !e || r.has(e)) return;
		if (r.add(e), Array.isArray(e)) {
			for (let t of e) i(t);
			return;
		}
		let a = e, o = a.builder, s = typeof o == "string" ? [o] : [], c = typeof a.type == "string" && "source" in a ? a.type : void 0, l = c ? [...s, c] : s;
		for (let e of l) n.has(e) || (n.add(e), t.push(e));
		for (let e of Object.keys(a)) i(a[e]);
	};
	return i(e), t;
}
var T = /* @__PURE__ */ new WeakMap(), Ce = /* @__PURE__ */ new WeakMap(), we = class {
	constructor(n) {
		e(this, "builders", new x("component", { duplicate: "replace" })), t(this, T, void 0), t(this, Ce, null), e(this, "registeredSheets", /* @__PURE__ */ new Set()), e(this, "_resolvedCache", /* @__PURE__ */ new Map()), e(this, "_modules", /* @__PURE__ */ new Map()), e(this, "_dynamicConfigs", /* @__PURE__ */ new Map()), e(this, "_loading", /* @__PURE__ */ new Set()), r(T, this, n), le(n.styles);
	}
	useEmitter(e) {
		return r(Ce, this, e), this;
	}
	register(e, t) {
		return this.builders.register(String(e), t), this;
	}
	getRegisteredNames() {
		return this.builders.ids();
	}
	get(e) {
		if (this.has(e)) return this.builders.resolve(e) ?? void 0;
	}
	has(e) {
		return this.builders.has(e);
	}
	async loadModule(e, t, r, i) {
		let a = null, o = null;
		if (e) {
			let t = ve(e), r = n(T, this).modules[t] || n(T, this).modules[e];
			typeof r == "function" && (a = await r());
		}
		let s = a ? i ? a[i] ?? a?.default?.[i] ?? null : a.default || Object.values(a).find((e) => typeof e == "function" || e && typeof e.create == "function") || a : null, c = t;
		if (!c && s && (c = s?.stylesheet || s.prototype?.stylesheet), !c && e && /\.[cm]?[jt]sx?$/.test(e) && (c = e.replace(/\.[cm]?[jt]sx?$/, ".css")), c) {
			if (typeof CSSStyleSheet < "u" && c instanceof CSSStyleSheet) this.injectStyle(c);
			else if (typeof c == "string") {
				let t = e ? ye(e, c) : c, r = ve(t), i = be(n(T, this).styles, r) || be(n(T, this).styles, t) || be(n(T, this).styles, c);
				typeof i == "function" && (o = await i(), o && typeof o == "object" && "default" in o && (o = o.default), typeof o == "string" && this.injectCssString(o, r));
			}
		}
		return s;
	}
	async loadFor(e) {
		let t = Se(e);
		return t.length && await this.load(t, [e]), t;
	}
	collect(e) {
		return Se(e);
	}
	async load(e, t = []) {
		for (let n of e) {
			let e = n;
			if (this._loading.has(String(e))) continue;
			let r = this.builders.resolve(String(e));
			if (!r) continue;
			let i = this.getBuilderNode(t, e);
			try {
				this._loading.add(String(e));
				let t = r(i || {});
				if (t?.path || t?.stylesheet) {
					let n = await this.loadModule(t.path, t.stylesheet, e, t.export);
					n && this._resolvedCache.set(e, n);
				}
				await this.loadModules(e, t);
			} catch (e) {
				throw console.error(`[ComponentRegistry] load failed for "${String(n)}":`, e), e;
			} finally {
				this._loading.delete(String(e));
			}
		}
	}
	async loadModules(e, t) {
		let n = t.modules;
		if (!n?.length) return;
		let r = this._modules.get(e) ?? {};
		for (let t of n) {
			if (r[t.id] !== void 0) continue;
			if (!t.path) {
				if (!this.has(t.id)) continue;
				await this.load([t.id]);
				let n = this._resolvedCache.get(t.id);
				n !== void 0 && (r[t.id] = n, this._resolvedCache.set(`${e}:${t.id}`, n));
				continue;
			}
			let n = `${e}:${t.id}`, i = await this.loadModule(t.path, t.stylesheet, n, t.export);
			i != null && (r[t.id] = i, this._resolvedCache.set(n, i));
		}
		this._modules.set(e, r);
	}
	build(e, t) {
		let r = this.builders.resolve(String(e));
		if (!r) throw Error(`[ComponentRegistry] No builder registered for "${String(e)}".`);
		let i = r(t), a = this._dynamicConfigs.get(e) || {}, o = xe(t) && typeof t.builder == "string" ? t : null, s = i.schema === void 0 ? o ? o.content : t : i.schema, c = o && o.config || {}, l = _e(a, n(Ce, this), c);
		o && o.config && (o.config = l);
		let u = this._resolvedCache.get(e);
		if (u && typeof u == "function") try {
			let t = new u(l);
			if (t && typeof t.create == "function") {
				let n = this._modules.get(String(e));
				n && typeof t.provideModules == "function" && t.provideModules(n);
				let r = t.create({
					content: s,
					config: l
				});
				if (!r) throw Error(`[ComponentRegistry] Builder "${String(e)}" created a null element. Check prepare()/create() or selector definitions.`);
				return ae(r, t), r;
			}
		} catch (t) {
			throw t instanceof Error ? t : /* @__PURE__ */ Error(`[ComponentRegistry] Failed to instantiate "${String(e)}": ${String(t)}`);
		}
		throw Error(`[ComponentRegistry] Builder "${String(e)}" could not produce a DOM element. Its module was not preloaded, or the class is not a Builder.`);
	}
	injectStyle(e) {
		this.registeredSheets.has(e) || (this.registeredSheets.add(e), document.adoptedStyleSheets = [...document.adoptedStyleSheets, e]);
	}
	injectCssString(e, t) {
		e && !w(t) && me(e, t);
	}
	setConfig(e, t) {
		console.log(`[Registry Config Central] Storing live configuration inject request for: "${String(e)}"`);
		let n = this._dynamicConfigs.get(e) || {};
		this._dynamicConfigs.set(e, {
			...n,
			...t,
			selectors: {
				...n.selectors || {},
				...t.selectors || {}
			}
		}), console.log(`[Registry Success] Configuration for "${String(e)}" officially sealed in dynamic config state.`);
	}
	clear() {
		this._dynamicConfigs.clear(), this.registeredSheets = /* @__PURE__ */ new Set(), re()?.resetCounters();
	}
	destroy() {}
	releaseBuilders(e) {
		return oe(e);
	}
	getBuilderNode(e, t, n = /* @__PURE__ */ new Set()) {
		if (typeof e == "object" && e && !n.has(e)) {
			if (n.add(e), "builder" in e && e.builder === t) return e;
			if (Array.isArray(e)) for (let r of e) {
				let e = this.getBuilderNode(r, t, n);
				if (e) return e;
			}
			else for (let r in e) if (Object.prototype.hasOwnProperty.call(e, r)) {
				let i = this.getBuilderNode(e[r], t, n);
				if (i) return i;
			}
		}
	}
};
e(we, "slot", "registry");
// packages/core/src/app/AioApp.ts
var Te = "active_theme", Ee = "aio-shell", De = "home", Oe = [
	"registry",
	"router",
	"renderer"
];
function E(e, t = De) {
	return ((typeof e == "string" ? e.trim().replace(/^#+/, "").replace(/\/+$/, "") : "") || t).toLowerCase();
}
function ke(e) {
	return !!e && typeof e == "object" && Array.isArray(e.blocks);
}
function Ae(e) {
	let t = {
		builder: e.type,
		isRoot: !0
	};
	e.id && (t.id = e.id), e.className && (t.className = e.className), e.attrs && (t.attrs = e.attrs);
	let n = (Array.isArray(e.children) && e.children.length ? e.children.map(Ae) : void 0) ?? e.props;
	return n !== void 0 && (t.content = n), t;
}
function je(e, t = "") {
	if (!ke(e)) return e;
	let n = e.route || t, r = {
		tagName: "main",
		className: n ? `page route-${n}` : "page",
		content: (e.blocks ?? []).map(Ae)
	};
	return e.theme && (r.attrs = { "data-theme": e.theme }), r;
}
function Me(e) {
	let t = typeof e == "string" ? document.querySelector(e) : e;
	if (!(t instanceof HTMLElement)) throw Error(`[AioApp] Container not found: ${String(e)}`);
	return t;
}
var Ne = {
	get: () => Promise.reject(/* @__PURE__ */ Error("[AioApp] No module registered for slot \"http\" (HttpService).")),
	post: () => Promise.reject(/* @__PURE__ */ Error("[AioApp] No module registered for slot \"http\" (HttpService)."))
};
function Pe(e, t, n) {
	if (!t.module) return t.instance;
	try {
		return new t.module(t.config, n);
	} catch (t) {
		throw Error(`[AioApp] Failed to create module for slot "${e}": ${t.message}`);
	}
}
var D = /* @__PURE__ */ new WeakMap(), Fe = /* @__PURE__ */ new WeakMap(), O = /* @__PURE__ */ new WeakMap(), k = /* @__PURE__ */ new WeakMap(), A = /* @__PURE__ */ new WeakMap(), j = /* @__PURE__ */ new WeakMap(), M = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakMap(), P = /* @__PURE__ */ new WeakMap(), F = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new WeakMap(), Ie = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakSet(), z = /* @__PURE__ */ new WeakMap(), B = /* @__PURE__ */ new WeakMap(), Le = /* @__PURE__ */ new WeakMap(), V = /* @__PURE__ */ new WeakMap(), H = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakMap(), Re = /* @__PURE__ */ new WeakMap(), ze = class {
	constructor(e) {
		i(this, R), t(this, D, void 0), t(this, Fe, void 0), t(this, O, void 0), t(this, k, void 0), t(this, A, void 0), t(this, j, /* @__PURE__ */ new Map()), t(this, M, /* @__PURE__ */ new Map()), t(this, N, /* @__PURE__ */ new Map()), t(this, P, /* @__PURE__ */ new Map()), t(this, F, /* @__PURE__ */ new Map()), t(this, I, null), t(this, Ie, null), t(this, L, /* @__PURE__ */ new Map()), t(this, z, null), t(this, B, null), t(this, Le, []), t(this, V, ""), t(this, H, void 0), t(this, U, ""), t(this, W, 0), t(this, G, !1), t(this, Re, []), r(D, this, e.source ?? { pages: {} }), r(Fe, this, e.container), r(O, this, E(e.defaultRoute)), r(k, this, e.theme || "default"), r(H, this, n(k, this)), r(A, this, e.debug === !0);
		for (let [e, t] of Object.entries(n(D, this).pages ?? {})) n(j, this).set(E(e), t);
	}
	get theme() {
		let e = this;
		return {
			register(t) {
				return a(R, e, We).call(e, t), e;
			},
			use(t) {
				t !== n(H, e) && (q.call(a(R, e)) ? q.call(a(R, e)).navigate(n(V, e) || n(O, e), t, n(U, e)) : (r(H, e, t), a(R, e, X).call(e, "theme:changed", {
					themeId: t,
					via: "direct"
				})));
			},
			get ids() {
				return Y.call(a(R, e))?.ids ?? [];
			},
			get current() {
				return n(H, e);
			}
		};
	}
	get currentRoute() {
		return n(V, this);
	}
	get shell() {
		return n(B, this);
	}
	get routes() {
		return [.../* @__PURE__ */ new Set([
			...n(j, this).keys(),
			...n(F, this).keys(),
			...n(M, this).keys()
		])];
	}
	registerPage(e, t, r) {
		if (n(G, this)) throw Error("[AioApp] registerPage() must be called before render().");
		if (typeof e == "object" && e) {
			let t = e, r = E(t.route);
			n(M, this).set(r, t);
			let i = [.../* @__PURE__ */ new Set([t.builder, ...t.requires ?? []])].filter((e) => typeof e == "string" && e !== ""), a = n(N, this).get(r) ?? [];
			if (n(N, this).set(r, [.../* @__PURE__ */ new Set([...a, ...i])]), Array.isArray(t.routes)) for (let e of t.routes) {
				if (!e.path) continue;
				let a = `${r}/${e.path.replace(/^\/+/, "")}`;
				n(M, this).set(a, t);
				let o = n(N, this).get(a) ?? [];
				n(N, this).set(a, [.../* @__PURE__ */ new Set([...o, ...i])]);
			}
			return this;
		}
		let i = E(e);
		if (n(F, this).has(i) && console.warn(`[AioApp] Route "${i}" already has a controller; replacing it.`), !t) throw Error(`[AioApp] Controller class required when registering route "${i}".`);
		return n(F, this).set(i, {
			module: t,
			config: r
		}), this;
	}
	registerModule(e, t) {
		if (n(G, this)) throw Error("[AioApp] registerModule() must be called before render().");
		let r = typeof e == "function", i = !r && Array.isArray(t) ? t : null, a = r ? e.slot : i ? e?.constructor?.slot : t ?? e?.constructor?.slot;
		if (!a) throw Error("[AioApp] Cannot tell which slot this module fills. Add `static readonly slot = \"<slot>\"` to a class, or pass the slot as the second argument: registerModule(instance, \"router\").");
		if (i) {
			if (a !== "registry") throw Error(`[AioApp] A component plan belongs to the "registry" slot, not "${a}".`);
			for (let e of i) {
				if (!e?.route || !Array.isArray(e.components)) throw Error("[AioApp] Every component route needs { route, components: [] }.");
				let t = E(e.route), r = n(N, this).get(t) ?? [];
				n(N, this).set(t, [.../* @__PURE__ */ new Set([...r, ...e.components])]);
			}
		}
		return n(P, this).has(a) && console.warn(`[AioApp] Slot "${a}" already has a module; replacing it.`), n(P, this).set(a, {
			module: r ? e : null,
			config: r ? t : void 0,
			instance: r ? null : e
		}), this;
	}
	async render() {
		if (n(G, this)) return;
		r(z, this, Me(n(Fe, this))), a(R, this, Ge).call(this), r(G, this, !0), a(R, this, X).call(this, "render:init", {
			routes: this.routes,
			theme: n(H, this),
			slots: [...n(P, this).keys()]
		});
		let e = q.call(a(R, this)).parseUrlHash();
		await a(R, this, Je).call(this, e.route, e.fragment);
	}
	navigate(e, t = "") {
		q.call(a(R, this)) && q.call(a(R, this)).navigate(e, n(H, this), t);
	}
	destroy() {
		n(Ie, this)?.abort(), a(R, this, Qe).call(this), J.call(a(R, this))?.emit("destroyed", { route: n(V, this) }), a(R, this, Ke).call(this, [...n(L, this).keys()].reverse()), n(z, this)?.replaceChildren(), n(z, this)?.classList.remove(Ee), r(Le, this, []), r(B, this, null), r(z, this, null), n(F, this).clear(), r(G, this, !1), r(V, this, ""), a(R, this, X).call(this, "destroy", {});
	}
};
function K() {
	return n(L, this).get("registry") ?? null;
}
function q() {
	return n(L, this).get("router") ?? null;
}
function Be() {
	return n(L, this).get("renderer") ?? null;
}
function Ve() {
	return n(L, this).get("animation") ?? null;
}
function J() {
	return n(L, this).get("events") ?? null;
}
function He() {
	return n(L, this).get("storage") ?? null;
}
function Y() {
	return n(L, this).get("theme") ?? null;
}
function Ue() {
	return n(L, this).get("http") ?? Ne;
}
function We(e) {
	if (!Y.call(a(R, this))) n(Re, this).push(e);
	else {
		if (typeof Y.call(a(R, this)).register != "function") throw Error(`[AioApp] The registered theme module cannot accept "${e?.themeId ?? "?"}" after render: its port has no register(). Pass the themes in registerModule(ThemeRenderer, { themes }).`);
		Y.call(a(R, this)).register(e), a(R, this, X).call(this, "theme:registered", { themeId: e.themeId });
	}
}
function Ge() {
	let e = {
		routes: this.routes,
		defaultRoute: n(O, this),
		theme: n(k, this),
		debug: n(A, this),
		onRouteChanged: (e) => a(R, this, qe).call(this, e)
	}, t = Oe.filter((e) => !n(P, this).has(e));
	if (t.length) throw Error(`[AioApp] Missing required module(s): ${t.join(", ")}. Register them with registerModule(...) before render().`);
	let i = n(P, this).get("storage");
	if (i) {
		n(L, this).set("storage", Pe("storage", i, e));
		let t = He.call(a(R, this))?.get(Te);
		t && (r(H, this, t), e.theme = t);
	}
	let o = i ? ["storage"] : [];
	try {
		for (let [t, r] of n(P, this)) t !== "storage" && (n(L, this).set(t, Pe(t, r, e)), o.push(t));
	} catch (e) {
		throw a(R, this, Ke).call(this, o.reverse()), e;
	}
	for (let e of n(Re, this)) a(R, this, We).call(this, e);
	r(Re, this, []), K.call(a(R, this))?.useEmitter?.((e, t) => J.call(a(R, this))?.emit(e, t)), a(R, this, X).call(this, "modules:created", { slots: o });
}
function Ke(e) {
	for (let t of e) {
		let e = n(L, this).get(t);
		if (n(L, this).delete(t), e && typeof e.destroy == "function") try {
			e.destroy();
		} catch (e) {
			console.error(`[AioApp] destroy of module "${t}" failed:`, e);
		}
	}
}
function qe(e) {
	if (e.theme && e.theme !== n(H, this)) {
		let t = n(H, this);
		r(H, this, e.theme), He.call(a(R, this))?.set(Te, e.theme);
		try {
			Y.call(a(R, this))?.use?.(e.theme);
		} catch (e) {
			console.error("[AioApp] theme switch failed:", e);
		}
		J.call(a(R, this))?.emit("themeChanged", {
			theme: e.theme,
			previous: t,
			shell: n(B, this)
		}), a(R, this, X).call(this, "themeChanged", { theme: e.theme });
	}
	return a(R, this, Je).call(this, e.route, e.fragment);
}
async function Je(e, t) {
	var i;
	let o = r(W, this, (i = n(W, this), ++i)), s = a(R, this, it).call(this, e);
	J.call(a(R, this))?.emit("pageChanged", {
		route: s,
		previous: n(V, this) || null
	}), a(R, this, X).call(this, "render:start", {
		route: s,
		sequence: o
	}), n(Ie, this)?.abort();
	let c = r(Ie, this, new AbortController());
	try {
		a(R, this, Qe).call(this);
		let { controller: e, context: i } = a(R, this, Ye).call(this, s, t, c.signal), l;
		if (e?.onPrepare) try {
			l = await e.onPrepare(i);
		} catch (e) {
			i.signal.aborted || a(R, this, nt).call(this, s, "prepare", "onPrepare failed", e);
		}
		if (o !== n(W, this)) return a(R, this, rt).call(this, s, o);
		let u = l ?? i.page;
		if (!u) throw Error(`[AioApp] Route "${s}" has no page: declare it in source.pages or return one from onPrepare().`);
		let d = Y.call(a(R, this))?.prepare(u, s, n(H, this)) ?? u, f = je(d, s), p = a(R, this, Xe).call(this, e), m = n(D, this).footer ?? null, h = [
			p,
			f,
			m
		].filter(Boolean), g = [.../* @__PURE__ */ new Set([...n(N, this).get(s) ?? [], ...K.call(a(R, this)).collect(h)])], ee = g.filter((e) => K.call(a(R, this)).has(e)), _ = g.filter((e) => !K.call(a(R, this)).has(e));
		if (a(R, this, X).call(this, "preload", {
			route: s,
			components: g,
			missing: _,
			sequence: o
		}), J.call(a(R, this))?.emit("beforeRender", {
			route: s,
			components: g,
			missing: _,
			sequence: o
		}), ee.length && await K.call(a(R, this)).load(ee, h), o !== n(W, this)) return a(R, this, rt).call(this, s, o);
		let v = a(R, this, et).call(this, d, f);
		if (!v.length) throw Error(`[AioApp] Renderer returned no element for route "${s}"`);
		let y = p ? a(R, this, $e).call(this, p) : null, b = m ? a(R, this, $e).call(this, m) : null;
		if (r(V, this, s), r(U, this, t || ""), a(R, this, tt).call(this, v, y, b, d), o !== n(W, this)) return a(R, this, rt).call(this, s, o);
		let x = n(z, this), te = a(R, this, Ze).call(this, s, d, x, e, y, b);
		J.call(a(R, this))?.emit("ready", {
			route: s,
			shell: x,
			elements: te,
			sequence: o
		}), a(R, this, X).call(this, "render:done", {
			route: s,
			sequence: o
		});
	} catch (e) {
		if (c.signal.aborted) return a(R, this, rt).call(this, s, o);
		a(R, this, nt).call(this, s, "render", "Render failed", e);
	}
}
function Ye(e, t, i) {
	let o = n(M, this).get(e), s = e;
	if (!o && e.includes("/")) {
		let t = e.split("/")[0], r = n(M, this).get(t);
		r && (o = r, s = t);
	}
	let c = n(j, this).get(e) ?? (o?.builder ? { [o.builder]: { builder: o.builder } } : null), l = {
		route: e,
		page: c,
		fragment: t,
		theme: n(H, this),
		builders: [.../* @__PURE__ */ new Set([...n(N, this).get(e) ?? n(N, this).get(s) ?? [], ...c ? K.call(a(R, this)).collect(je(c, e)) : []])],
		http: Ue.call(a(R, this)),
		signal: i
	}, u = n(F, this).get(e);
	if (u) {
		let e = new u.module(u.config, l);
		return r(I, this, e), {
			controller: e,
			context: l
		};
	}
	if (o) {
		let n = e.split("/").slice(1).join("/"), s = {};
		if (Array.isArray(o.routes)) {
			for (let e of o.routes) if (e.path.startsWith(":") && n) {
				let t = e.path.slice(1);
				s[t] = n;
			}
		}
		let c = this, u = {
			route: e,
			subPath: n,
			params: s,
			fragment: t,
			data: {},
			navigate: (e, t) => c.navigate(e, t),
			build: (e, t) => K.call(a(R, c)).build(e, t),
			events: J.call(a(R, c)) ?? {
				emit: () => {},
				on: () => {}
			},
			signal: i
		}, d = null;
		o.controller && (d = new o.controller(u));
		let f = {
			async onPrepare(e) {
				if (Array.isArray(o.data) && o.data.length > 0) {
					for (let t of o.data) if (t.sheet) try {
						let n = await e.http.get({
							table: t.sheet,
							...t.query ?? {}
						});
						u.data[t.id] = n;
					} catch (e) {
						console.warn(`[AioApp] failed loading data for sheet "${t.sheet}":`, e);
					}
				}
				return e.page ?? void 0;
			},
			onReady(e) {
				d?.onReady?.(e.shell);
			},
			onDestroy() {
				d?.onDestroy?.();
			}
		};
		return r(I, this, f), {
			controller: f,
			context: l
		};
	}
	return {
		controller: null,
		context: l
	};
}
function Xe(e) {
	let t = n(D, this).menu ?? null;
	if (!t || !e?.attachMenu || t instanceof HTMLElement) return t;
	try {
		return e.attachMenu(t);
	} catch (e) {
		return console.error("[AioApp] attachMenu failed:", e), t;
	}
}
function Ze(e, t, n, r, i, o) {
	let s = /* @__PURE__ */ new Map();
	for (let e of n.querySelectorAll("[id]")) s.set(e.id, e);
	try {
		Y.call(a(R, this))?.activate(n, s, e);
	} catch (t) {
		console.error(`[AioApp] theme activate failed for route "${e}":`, t);
	}
	if (!r?.onReady) return s;
	let c = {
		route: e,
		page: t,
		shell: n,
		menu: i,
		footer: o,
		blocks: s
	};
	try {
		r.onReady(c);
	} catch (t) {
		console.error(`[AioApp] onReady failed for route "${e}":`, t), a(R, this, nt).call(this, e, "ready", "onReady failed", t);
	}
	return s;
}
function Qe() {
	let e = n(I, this);
	if (r(I, this, null), n(z, this) && n(B, this)) try {
		Y.call(a(R, this))?.deactivate?.(n(z, this));
	} catch (e) {
		console.error("[AioApp] theme deactivate failed:", e);
	}
	if (e?.onDestroy) try {
		e.onDestroy();
	} catch (e) {
		console.error("[AioApp] onDestroy failed:", e);
	}
}
function $e(e) {
	let t = Be.call(a(R, this));
	if (!t) throw Error("[AioApp] No renderer module registered for slot \"renderer\".");
	let r = (e) => t.render(e, r, i), i = (e, t) => K.call(a(R, this)).has(e) ? K.call(a(R, this)).build(e, t) : (a(R, this, X).call(this, "miss", { component: e }), null);
	return t.render(e, r, i, { scopeId: n(V, this) });
}
function et(e, t) {
	if (ke(e)) {
		let e = a(R, this, $e).call(this, t);
		return e ? [e] : [];
	}
	return Object.entries(t).map(([e, t]) => a(R, this, $e).call(this, { [e]: t })).filter((e) => e !== null);
}
function tt(e, t, i, o) {
	let s = n(z, this);
	if (!s) return;
	for (let e of n(Le, this)) K.call(a(R, this))?.releaseBuilders?.(e);
	let c = [
		...t ? [t] : [],
		...e,
		...i ? [i] : []
	];
	s.classList.toggle(Ee, !!t || !!i), s.replaceChildren(...c), r(Le, this, c), r(B, this, e[0] ?? null), document.body.style.overflow = "";
	let l = ke(o) ? o.title : void 0;
	l && (document.title = l), Ve.call(a(R, this))?.init(s);
	let u = n(U, this);
	r(U, this, ""), u && typeof requestAnimationFrame == "function" && requestAnimationFrame(() => {
		document.getElementById(u)?.scrollIntoView({
			block: "start",
			behavior: "auto"
		});
	});
}
function nt(e, t, n, r) {
	console.error(`[AioApp] ${n} for route "${e}":`, r), J.call(a(R, this))?.emit("error", {
		message: n,
		route: e,
		phase: t,
		error: r
	});
}
function rt(e, t) {
	a(R, this, X).call(this, "render:superseded", {
		route: e,
		sequence: t
	}), J.call(a(R, this))?.emit("superseded", {
		route: e,
		sequence: t,
		by: n(W, this)
	});
}
function it(e) {
	let t = (e) => {
		if (n(j, this).has(e) || n(F, this).has(e) || n(M, this).has(e)) return !0;
		if (e.includes("/")) {
			let t = e.split("/")[0];
			if (n(M, this).has(t)) return !0;
		}
		return !1;
	}, r = E(e, n(O, this));
	return t(r) ? r : t(n(O, this)) ? n(O, this) : this.routes[0] ?? n(O, this);
}
function X(e, t) {
	n(A, this) && console.debug(`[AioApp] ${e}`, t);
}
// packages/core/src/app/modules.ts
var Z = /* @__PURE__ */ new WeakMap(), at = /* @__PURE__ */ new WeakMap(), ot = class {
	constructor(e = {}) {
		t(this, Z, void 0), t(this, at, /* @__PURE__ */ new Map()), r(Z, this, e.driver);
	}
	get(e) {
		if (!n(Z, this)) return n(at, this).get(e) ?? null;
		try {
			return n(Z, this).getItem(e);
		} catch {
			return null;
		}
	}
	set(e, t) {
		if (!n(Z, this)) n(at, this).set(e, t);
		else try {
			n(Z, this).setItem(e, t);
		} catch {}
	}
};
e(ot, "slot", "storage");
// packages/core/src/TemplateRegistry.ts
var Q = /* @__PURE__ */ new WeakMap(), st = /* @__PURE__ */ new WeakSet(), ct = class {
	constructor() {
		i(this, st), t(this, Q, new x("template", { duplicate: "replace" }));
	}
	get size() {
		return n(Q, this).size;
	}
	resolve(e, t, r) {
		return n(Q, this).resolve(a(st, this, lt).call(this, e, t)) ?? r;
	}
	register(e, t, r) {
		n(Q, this).register(a(st, this, lt).call(this, e, t), r);
	}
	unregister(e, t) {
		return n(Q, this).unregister(a(st, this, lt).call(this, e, t));
	}
	clear() {
		n(Q, this).clear();
	}
	keys() {
		return n(Q, this).ids();
	}
};
function lt(e, t) {
	return `${e}:${t}`;
}
var ut = new ct();
function dt(e) {
	ut = e ?? new ct();
}
function ft() {
	return ut;
}
// packages/core/src/DOMRenderer/index.ts
var $ = /* @__PURE__ */ new WeakMap(), pt = class {
	constructor(n) {
		e(this, "config", void 0), t(this, $, /* @__PURE__ */ new Map()), e(this, "records", []);
		let r = {
			selectors: {
				container: {
					tagName: "main",
					name: "page",
					className: "page"
				},
				grid: {
					tagName: "div",
					isClass: !0,
					name: "grid",
					className: "grid"
				},
				row: {
					tagName: "div",
					isClass: !0,
					name: "row",
					className: "row"
				},
				column: {
					tagName: "div",
					isClass: !0,
					name: "column",
					className: "column"
				}
			},
			separator: {
				id: "#",
				class: ".",
				ignored: "$",
				include: "-"
			}
		};
		this.config = {
			...r,
			...n,
			selectors: {
				...r.selectors,
				...n?.selectors
			}
		};
	}
	parseKey(e) {
		let { id: t, class: n, ignored: r } = this.config.separator, i = e.includes(r) ? e.split(r)[0] : e, a = {}, o = /\[\s*([a-zA-Z0-8_-]+)\s*=\s*['"]?([^'"]*)['"]?\s*\]/g, s;
		for (; (s = o.exec(i)) !== null;) {
			let e = s[1];
			a[e] = s[2];
		}
		i = i.replace(/\[[^\]]*\]/g, "");
		let c = t.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), l = n.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), u = i.match(RegExp(`^([^${c}${l}]+)`)), d = u ? u[1] : "div", f = i.match(RegExp(`${c}([^${c}${l}]+)`)), p = f ? f[1] : void 0, m = RegExp(`${l}([^${c}${l}]+)`, "g"), h = [], g;
		for (; (g = m.exec(i)) !== null;) h.push(g[1]);
		return {
			id: p,
			classNames: h,
			baseName: d.replace(/-/g, " "),
			parsedAttrs: a
		};
	}
	render(e, t, n, r) {
		let i = document.createDocumentFragment();
		this.records = [], this.buildStructure(e, i, t, n, {
			scopeId: r?.scopeId || "",
			parentKey: r?.parentKey || null,
			pathMap: /* @__PURE__ */ new Map()
		});
		let a;
		return i.childNodes.length === 1 && i.firstChild instanceof HTMLElement ? a = i.firstChild : (a = document.createElement("div"), a.appendChild(i)), l(a, this.records, ""), a;
	}
	buildStructure(e, t, n, r, i = {
		scopeId: "",
		parentKey: null,
		pathMap: /* @__PURE__ */ new Map()
	}) {
		let a = /* @__PURE__ */ new Map();
		for (let [o, s] of Object.entries(e)) {
			if (!s || typeof s != "object") continue;
			let l = o.split(">"), u = l.length > 1, d = u ? l[l.length - 1] : o, { id: f, classNames: p, baseName: m, parsedAttrs: h } = this.parseKey(d);
			if (u) {
				let t = e[l.slice(0, -1).join(">")];
				if (t && (t.isArray || o.includes("$isArray"))) continue;
			}
			let g = o;
			!s.builder && (s.content instanceof HTMLElement || s.isRoot) && (g = s.content instanceof HTMLElement ? s.content.tagName.toLowerCase() : m);
			let ee = c(g, i.scopeId, "", o).key, _ = globalThis.ElementCreatedEventBus?.relay?.(ee), v = _ || this.nodeFactory(m, s);
			if (_ && v.replaceChildren(), typeof s.builder == "string" && s.isRoot === !0 && typeof s.onCreated != "function" && r) {
				let e = r(s.builder, s);
				e && e !== v ? v = e : e || s.builder;
			}
			this.attributeProcessor(v, s, f, p, h);
			let y = c(g, i.scopeId, "", o), b = y.key, x = i.parentKey;
			if (u) {
				let e = l.slice(0, -1).join(">");
				x = i.pathMap.get(e) || i.parentKey;
			}
			if (y.tree.parent = x, i.pathMap.set(o, y.key), this.attachMetadata(b, v, s, y.tree), this.mountHandler(b, v, y.tree), this.contentEvaluator(v, s, n, r, {
				scopeId: i.scopeId,
				parentKey: b,
				pathMap: i.pathMap
			}), a.set(o, v), u) {
				let e = l.slice(0, -1).join(">"), t = a.get(e);
				if (t) {
					t.appendChild(v);
					continue;
				}
			}
			let te = [
				"content",
				"onCreated",
				"onDestroy",
				"builder",
				"attrs",
				"attributes",
				"isRoot",
				"isArray",
				"config",
				"selectors",
				"options"
			], ne = Object.keys(s).filter((e) => !te.includes(e));
			if (ne.length > 0) {
				let e = document.createDocumentFragment(), t = {};
				for (let e of ne) t[e] = s[e];
				this.buildStructure(t, e, n, r, {
					scopeId: i.scopeId,
					parentKey: b,
					pathMap: i.pathMap
				}), v.appendChild(e);
			}
			this.lifecycleManager(v, s, n, r), t.appendChild(v);
		}
	}
	attachMetadata(e, t, n, r) {
		let i = `${t.tagName ? t.tagName.toLowerCase() : "div"}${t.id ? `#${t.id}` : ""}${t.className && typeof t.className == "string" ? `.${t.className.trim().split(/\s+/).filter(Boolean).join(".")}` : ""}`, a = typeof n?.builder == "string" ? n.builder : null, o = !!a && !!n?.isRoot, s = e, u = o ? `@${a}` : null, d = {
			key: e,
			element: t,
			payload: null,
			relations: r
		};
		d.relations && (o ? (d.relations.key = i, d.relations.template = u || d.relations.template || i) : d.relations.template = d.relations.template || d.relations.key), this.records.push(d);
		let f = n.builder && n.content && typeof n.content.getMetadata == "function" ? n.content : o && typeof t.getMetadata == "function" ? t : null;
		if (f) {
			let t = f.getMetadata({
				scopeId: r.scope,
				parentKey: s
			});
			if (t && t.length > 0) {
				let n = t.find((e) => !e || !e.relations ? !1 : e.relations.key === u || e.relations.parent === null) || t[0], i = Array.isArray(n?.relations?.children) ? [...n.relations.children] : [];
				d.relations && (d.relations.children = i, d.payload = n?.payload ?? d.payload), t.forEach((t) => {
					if (!t) return;
					let i = t?.relations?.scope || r.scope || "", a = t?.relations?.key || t?.relations?.template || "", o = c(a, i).key;
					if (t === n || t.relations?.key === u) t.relations.scope = i, t.relations.parent = e, t.relations.key = e, t.relations.template = u || t.relations.template || t.relations.key;
					else if (this.records.some((e) => e.element === t.element) || this.records.push(t), t.relations.parent === e || t.relations.parent === null) {
						t.relations.scope = i, t.relations.parent = t.relations.parent || e, t.relations.template = t.relations.template || t.relations.key;
						let n = d.relations;
						n.children || (n.children = []), n.children.includes(o) || (n.children.push(o), console.log(n.children), console.log(`📌 [JIT Emitter Bridge -> Connected]: Linked dynamic builder "${o}" into static parent trunk "${s}"`));
					}
				});
			}
		}
		l(t, this.records);
		let p = r?.parent;
		if (p) {
			let e = this.records.find((e) => c(e.relations?.key || "", e.relations?.scope || "").key === p);
			e && e.relations && (e.relations.children || (e.relations.children = []), e.relations.children.includes(s) || e.relations.children.push(s));
		}
	}
	mountHandler(e, t, n) {
		t.mount = (r) => {
			if (!r) return;
			let i = r.element || (r instanceof HTMLElement ? r : null);
			i && (t.appendChild(i), r.metadata && r.metadata.records && r.metadata.records.forEach((t) => {
				if (t.relations && t.relations.parent === null) {
					let r = c(t.relations.template || t.relations.key || "", t.relations.scope || "").key;
					t.relations.parent = e, n?.children && !n.children.includes(r) && (n.children.push(r), console.log(`🚀 [JIT .mount Link]: Fast-linked dynamic child node "${r}" into trunk "${e}"`));
				}
			}));
		};
	}
	nodeFactory(e, t) {
		return t.content instanceof HTMLElement ? t.content : e ? document.createElement(e) : document.createElement("div");
	}
	attributeProcessor(e, t, n, r, i) {
		if (n && !e.id && (e.id = n), r.length > 0) {
			let t = e.className ? e.className.trim().split(/\s+/) : [], n = new Set([...t, ...r].filter(Boolean));
			e.className = Array.from(n).join(" ");
		}
		s(e, i), s(e, t.attrs), o(e, t.attributes);
	}
	lifecycleManager(e, t, r, i) {
		typeof t.onCreated == "function" && t.onCreated(e, (e) => r ? r(e) : null, (e, t) => i ? i(e, t) : null, {
			register: (e, t, n) => {
				console.log(`[DOMRenderer Lifecycle] Manual template registration triggered for token: "${t}"`), ft().register(e, t, n);
			},
			unregister: (e, t) => {
				ft().unregister(e, t);
			}
		}), typeof t.onDestroy == "function" && n($, this).set(e, t.onDestroy);
	}
	contentEvaluator(e, t, n, r, i = {
		scopeId: "page",
		parentKey: null,
		pathMap: /* @__PURE__ */ new Map()
	}) {
		if (t.content === void 0 || t.builder) return;
		let a = t.content, o = i.parentKey;
		if (a instanceof Node) a !== e && !e.contains(a) && e.appendChild(a);
		else if (Array.isArray(a)) {
			let t = document.createDocumentFragment();
			a.forEach((e) => {
				e && typeof e == "object" && this.buildStructure(e, t, n, r, {
					scopeId: i.scopeId,
					parentKey: o,
					pathMap: i.pathMap
				});
			}), e.appendChild(t);
		} else if (typeof a == "object" && a) {
			let t = document.createDocumentFragment();
			this.buildStructure(a, t, n, r, {
				scopeId: i.scopeId,
				parentKey: o,
				pathMap: i.pathMap
			}), e.appendChild(t);
		} else e.insertAdjacentHTML("afterbegin", a);
	}
	unmount(e) {
		n($, this).forEach((t, r) => {
			if (e.contains(r) || e === r) {
				try {
					t(r);
				} catch (e) {
					console.error("Failed to execute onDestroy lifecycle hook:", e);
				}
				n($, this).delete(r);
			}
		}), e.parentNode && e.parentNode.removeChild(e);
	}
};
e(pt, "slot", "renderer");
// packages/core/src/Inspect.ts
function mt(e) {
	let t = e?.getMetadata?.() ?? [];
	return {
		html: e ? e.outerHTML : "",
		records: t,
		nodeCount: t.length
	};
}
// packages/core/src/types/renderer.ts
var ht = !1;
export { ze as AioApp, ot as AppStorage, we as ComponentRegistry, d as DEFAULT_REGISTRY_SCOPE, pt as DOMRenderer, ht as GLOBAL_DISPLAY_LOG, x as Registry, u as RegistryError, ct as TemplateRegistry, m as assertValidId, p as assertValidScope, Ae as blockToNode, ge as ensureStylesheet, re as getBuilderAdapter, ft as getTemplates, me as injectLazyCss, mt as inspectPage, ke as isPageDocument, w as isStyleInjected, pe as isStylesheetPending, _e as mergeBuildConfig, E as normalizeRoute, C as normalizeStylesheetPath, je as pageToNode, h as qualifyId, oe as releaseBuilders, he as replaceLazyCss, ne as setBuilderAdapter, dt as setTemplates, g as splitQualifiedId, fe as styleTagId, le as useStylesheetAssets };
