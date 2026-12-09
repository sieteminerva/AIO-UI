import { t as e } from "./defineProperty-s2S8BXUc.js";
import { n as t, t as n } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./classPrivateFieldSet2-D5E7N2qC.js";
import { t as i } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as a } from "./assertClassBrand-ScHe7f4E.js";
import { a as o, i as s, n as c, r as l } from "./Metadata-BG5NC--v.js";
// packages/core/dist/Registry/RegistryError.js
var u = class extends Error {
	constructor(t, n, r) {
		super(n), e(this, "code", void 0), e(this, "scope", void 0), e(this, "id", void 0), this.name = "RegistryError", this.code = t, this.scope = r.scope, this.id = r.id;
	}
}, d = /^[a-z0-9][a-z0-9._-]*$/i;
function f(e) {
	let t = typeof e == "string" ? e.trim() : "";
	if (!t || !d.test(t)) throw new u("INVALID_SCOPE", `Invalid registry scope "${String(e)}". Use a non-empty label without whitespace.`, { scope: t || String(e) });
	return t;
}
function p(e, t) {
	if (typeof e != "string" || !e.trim()) throw new u("INVALID_ID", `Invalid registry id "${String(e)}" in scope "${t}". Ids must be non-empty strings.`, {
		scope: t,
		id: String(e)
	});
	return e;
}
// packages/core/dist/Registry/Registry.js
var m = "error", h = /* @__PURE__ */ new WeakMap(), g = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new WeakMap(), v = /* @__PURE__ */ new WeakMap(), y = class {
	constructor(e, n = {}) {
		t(this, h, void 0), t(this, g, void 0), t(this, _, void 0), t(this, v, /* @__PURE__ */ new Map()), r(h, this, f(e)), r(g, this, n.duplicate ?? m), r(_, this, n.onDispose);
	}
	get scope() {
		return n(h, this);
	}
	get size() {
		return n(v, this).size;
	}
	register(e, t) {
		let r = p(e, n(h, this));
		if (n(v, this).has(r)) switch (n(g, this)) {
			case "error": throw new u("DUPLICATE_ID", `Registry "${n(h, this)}" already contains an entry for "${r}".`, {
				scope: n(h, this),
				id: r
			});
			case "ignore": return this;
			case "warn": console.warn(`[Registry:${n(h, this)}] Replacing duplicate entry "${r}".`);
		}
		return n(v, this).set(r, t), this;
	}
	resolve(e) {
		return typeof e == "string" ? n(v, this).get(e) ?? null : null;
	}
	require(e) {
		let t = this.resolve(e);
		if (t === null) throw new u("MISSING_ENTRY", `Registry "${n(h, this)}" has no entry for "${String(e)}".`, {
			scope: n(h, this),
			id: String(e)
		});
		return t;
	}
	has(e) {
		return typeof e == "string" && n(v, this).has(e);
	}
	unregister(e) {
		if (typeof e != "string" || !n(v, this).has(e)) return !1;
		let t = n(v, this).get(e);
		return n(v, this).delete(e), n(_, this)?.call(this, t, e), !0;
	}
	clear() {
		let e = Array.from(n(v, this).entries());
		n(v, this).clear();
		for (let [t, r] of e) n(_, this)?.call(this, r, t);
	}
	entries() {
		return Array.from(n(v, this), ([e, t]) => ({
			id: e,
			value: t
		}));
	}
	ids() {
		return Array.from(n(v, this).keys());
	}
}, b = null;
function x(e) {
	b = e;
}
function S() {
	return b;
}
// packages/core/dist/Registry/BuilderInstances.js
var C = Symbol.for("aio-ui.builder-instance");
function w(e, t) {
	e && t && typeof e == "object" && (e[C] = t);
}
function ee(e) {
	if (!e || typeof e.querySelectorAll != "function") return 0;
	let t = [e, ...e.querySelectorAll("*")], n = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = e, r = t[C];
		if (r && !n.has(r)) {
			delete t[C], n.add(r);
			try {
				r.destroy?.();
			} catch (e) {
				console.error("[builders] destroy failed:", e);
			}
		}
	}
	return n.size;
}
// packages/core/dist/Stylesheets.js
var T = {}, E = /* @__PURE__ */ new Set(), D = /* @__PURE__ */ new Map();
function O(e) {
	T = e ?? {};
}
function k(e) {
	if (!e) return "";
	let t = e.trim().replace(/\\/g, "/");
	return t.startsWith("./") && (t = t.slice(2)), t.startsWith("/") && (t = t.slice(1)), `/${t}`;
}
function A(e) {
	return e.replace(/\\/g, "/").split("/").pop() ?? "";
}
function j(e) {
	if (!e) return;
	let t = [e, k(e)];
	for (let e of t) if (typeof T[e] == "function") return {
		key: k(e),
		load: T[e]
	};
	let n = t.map((e) => e.toLowerCase()), r = Object.keys(T).find((e) => n.includes(e.toLowerCase()));
	if (r) return {
		key: k(r),
		load: T[r]
	};
	let i = A(e).toLowerCase(), a = i ? Object.keys(T).find((e) => A(e).toLowerCase() === i) : void 0;
	return a ? {
		key: k(a),
		load: T[a]
	} : void 0;
}
function M(e) {
	return `rajutan-lazy-css__${k(e).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
}
function N(e) {
	return typeof document > "u" || !!document.getElementById(M(e));
}
function P(e) {
	let t = j(e);
	return t ? !N(t.key) : !1;
}
function F(e, t) {
	if (!e || typeof document > "u") return;
	let n = M(t);
	if (document.getElementById(n)) return;
	let r = document.createElement("style");
	r.id = n, r.setAttribute("data-lazy-component", "true"), r.textContent = e, document.head.appendChild(r);
}
function I(e) {
	let t = j(e);
	if (!t) return Promise.resolve();
	if (E.has(t.key)) {
		if (N(t.key)) return Promise.resolve();
		E.delete(t.key);
	}
	if (N(t.key)) return E.add(t.key), Promise.resolve();
	let n = D.get(t.key);
	if (n) return n;
	let r = Promise.resolve().then(() => t.load()).then((e) => {
		let n = typeof e == "string" ? e : e?.default;
		typeof n == "string" ? (F(n, t.key), E.add(t.key)) : console.warn(`[stylesheets] loader for "${t.key}" returned ${typeof e}, not CSS text — skipped`);
	}).catch((e) => {
		console.warn(`[stylesheets] could not load "${t.key}":`, e);
	}).finally(() => {
		D.delete(t.key);
	});
	return D.set(t.key, r), r;
}
// packages/core/dist/ComponentRegistry.js
function L(e, t, n) {
	let r = { ...e };
	t && (r.emit = t);
	let i = n ?? {};
	Object.assign(r, i);
	let a = {};
	for (let t of [e, i]) if (t?.selectors && typeof t.selectors == "object") for (let [e, n] of Object.entries(t.selectors)) {
		let t = a[e];
		a[e] = V(t) && V(n) ? {
			...t,
			...n
		} : n;
	}
	return Object.keys(a).length ? r.selectors = a : delete r.selectors, r;
}
function R(e) {
	if (!e) return "";
	let t = e.trim().replace(/\\/g, "/");
	return t.startsWith("./") && (t = t.slice(2)), t.startsWith("/") && (t = t.slice(1)), `/${t}`;
}
function z(e, t) {
	return t ? !t.startsWith("./") && !t.startsWith("../") || !e ? t : (e.substring(0, e.lastIndexOf("/") + 1) + t.replace(/^\.\//, "")).replace(/\/+/g, "/") : "";
}
function B(e, t) {
	if (!t) return;
	if (typeof e[t] == "function") return e[t];
	let n = t.toLowerCase(), r = Object.keys(e).find((e) => e.toLowerCase() === n);
	return r ? e[r] : void 0;
}
function V(e) {
	return typeof e != "object" || !e || Array.isArray(e) ? !1 : typeof Element > "u" || !(e instanceof Element);
}
function H(e) {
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
var U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap();
e(class {
	constructor(n) {
		e(this, "builders", new y("component", { duplicate: "replace" })), t(this, U, void 0), t(this, W, null), e(this, "registeredSheets", /* @__PURE__ */ new Set()), e(this, "_resolvedCache", /* @__PURE__ */ new Map()), e(this, "_modules", /* @__PURE__ */ new Map()), e(this, "_dynamicConfigs", /* @__PURE__ */ new Map()), e(this, "_loading", /* @__PURE__ */ new Set()), r(U, this, n), O(n.styles);
	}
	useEmitter(e) {
		return r(W, this, e), this;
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
			let t = R(e), r = n(U, this).modules[t] || n(U, this).modules[e];
			typeof r == "function" && (a = await r());
		}
		let s = a ? i ? a[i] ?? a?.default?.[i] ?? null : a.default || Object.values(a).find((e) => typeof e == "function" || e && typeof e.create == "function") || a : null, c = t;
		if (!c && s && (c = s?.stylesheet || s.prototype?.stylesheet), !c && e && /\.[cm]?[jt]sx?$/.test(e) && (c = e.replace(/\.[cm]?[jt]sx?$/, ".css")), c) {
			if (typeof CSSStyleSheet < "u" && c instanceof CSSStyleSheet) this.injectStyle(c);
			else if (typeof c == "string") {
				let t = e ? z(e, c) : c, r = R(t), i = B(n(U, this).styles, r) || B(n(U, this).styles, t) || B(n(U, this).styles, c);
				typeof i == "function" && (o = await i(), o && typeof o == "object" && "default" in o && (o = o.default), typeof o == "string" && this.injectCssString(o, r));
			}
		}
		return s;
	}
	async loadFor(e) {
		let t = H(e);
		return t.length && await this.load(t, [e]), t;
	}
	collect(e) {
		return H(e);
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
		let i = r(t), a = this._dynamicConfigs.get(e) || {}, o = V(t) && typeof t.builder == "string" ? t : null, s = i.schema === void 0 ? o ? o.content : t : i.schema, c = o && o.config || {}, l = L(a, n(W, this), c);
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
				return w(r, t), r;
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
		e && !N(t) && F(e, t);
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
		this._dynamicConfigs.clear(), this.registeredSheets = /* @__PURE__ */ new Set(), S()?.resetCounters();
	}
	destroy() {}
	releaseBuilders(e) {
		return ee(e);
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
}, "slot", "registry");
// packages/core/dist/app/modules.js
var G = /* @__PURE__ */ new WeakMap(), K = /* @__PURE__ */ new WeakMap();
e(class {
	constructor(e = {}) {
		t(this, G, void 0), t(this, K, /* @__PURE__ */ new Map()), r(G, this, e.driver);
	}
	get(e) {
		if (!n(G, this)) return n(K, this).get(e) ?? null;
		try {
			return n(G, this).getItem(e);
		} catch {
			return null;
		}
	}
	set(e, t) {
		if (!n(G, this)) n(K, this).set(e, t);
		else try {
			n(G, this).setItem(e, t);
		} catch {}
	}
}, "slot", "storage");
// packages/core/dist/TemplateRegistry.js
var q = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakSet(), Y = class {
	constructor() {
		i(this, J), t(this, q, new y("template", { duplicate: "replace" }));
	}
	get size() {
		return n(q, this).size;
	}
	resolve(e, t, r) {
		return n(q, this).resolve(a(J, this, X).call(this, e, t)) ?? r;
	}
	register(e, t, r) {
		n(q, this).register(a(J, this, X).call(this, e, t), r);
	}
	unregister(e, t) {
		return n(q, this).unregister(a(J, this, X).call(this, e, t));
	}
	clear() {
		n(q, this).clear();
	}
	keys() {
		return n(q, this).ids();
	}
};
function X(e, t) {
	return `${e}:${t}`;
}
var Z = new Y();
function te(e) {
	Z = e ?? new Y();
}
function Q() {
	return Z;
}
// packages/core/dist/DOMRenderer/index.js
var $ = /* @__PURE__ */ new WeakMap();
e(class {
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
			let _ = c(g, i.scopeId, "", o).key, v = globalThis.ElementCreatedEventBus?.relay?.(_), y = v || this.nodeFactory(m, s);
			if (v && y.replaceChildren(), typeof s.builder == "string" && s.isRoot === !0 && typeof s.onCreated != "function" && r) {
				let e = r(s.builder, s);
				e && e !== y ? y = e : e || s.builder;
			}
			this.attributeProcessor(y, s, f, p, h);
			let b = c(g, i.scopeId, "", o), x = b.key, S = i.parentKey;
			if (u) {
				let e = l.slice(0, -1).join(">");
				S = i.pathMap.get(e) || i.parentKey;
			}
			if (b.tree.parent = S, i.pathMap.set(o, b.key), this.attachMetadata(x, y, s, b.tree), this.mountHandler(x, y, b.tree), this.contentEvaluator(y, s, n, r, {
				scopeId: i.scopeId,
				parentKey: x,
				pathMap: i.pathMap
			}), a.set(o, y), u) {
				let e = l.slice(0, -1).join(">"), t = a.get(e);
				if (t) {
					t.appendChild(y);
					continue;
				}
			}
			let C = [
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
			], w = Object.keys(s).filter((e) => !C.includes(e));
			if (w.length > 0) {
				let e = document.createDocumentFragment(), t = {};
				for (let e of w) t[e] = s[e];
				this.buildStructure(t, e, n, r, {
					scopeId: i.scopeId,
					parentKey: x,
					pathMap: i.pathMap
				}), y.appendChild(e);
			}
			this.lifecycleManager(y, s, n, r), t.appendChild(y);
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
				console.log(`[DOMRenderer Lifecycle] Manual template registration triggered for token: "${t}"`), Q().register(e, t, n);
			},
			unregister: (e, t) => {
				Q().unregister(e, t);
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
}, "slot", "renderer");
export { P as a, u as c, I as i, Q as n, x as o, te as r, y as s, Y as t };
