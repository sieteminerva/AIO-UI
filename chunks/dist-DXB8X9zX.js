import { t as e } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { n as t, t as n } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./defineProperty-s2S8BXUc.js";
import { t as i } from "./assertClassBrand-ScHe7f4E.js";
import { t as a } from "./classPrivateFieldSet2-D5E7N2qC.js";
import { a as o, i as s, n as c, o as l } from "./dist-DqmRCKoW.js";
import { a as u, i as d, r as f, t as p } from "./Metadata-BG5NC--v.js";
import { t as m } from "./SelectorToTree-B73HpEL0.js";
// packages/base/dist/BaseAdapters/ReactiveGraph.js
var h = class {
	constructor() {
		r(this, "activeEffect", null), r(this, "pendingEffects", /* @__PURE__ */ new Set()), r(this, "flushScheduled", !1), r(this, "graph", /* @__PURE__ */ new WeakMap()), r(this, "owned", /* @__PURE__ */ new WeakMap());
	}
	getDep(e, t) {
		let n = this.graph.get(e);
		n || (n = /* @__PURE__ */ new Map(), this.graph.set(e, n));
		let r = n.get(t);
		return r || (r = { effects: /* @__PURE__ */ new Set() }, n.set(t, r)), r;
	}
	track(e, t) {
		if (!this.activeEffect || typeof t == "symbol") return;
		let n = this.getDep(e, t);
		if (n.effects.has(this.activeEffect)) return;
		n.effects.add(this.activeEffect);
		let r = this.owned.get(this.activeEffect);
		r || (r = /* @__PURE__ */ new Set(), this.owned.set(this.activeEffect, r)), r.add(n);
	}
	notify(e, t) {
		let n = this.graph.get(e)?.get(t);
		if (n) for (let e of Array.from(n.effects)) this.schedule(e);
	}
	schedule(e) {
		this.pendingEffects.add(e), this.flushScheduled || (this.flushScheduled = !0, queueMicrotask(() => {
			this.flushScheduled = !1;
			let e = Array.from(this.pendingEffects);
			this.pendingEffects.clear();
			for (let t of e) t();
		}));
	}
	releaseDeps(e) {
		let t = this.owned.get(e);
		if (t) {
			for (let n of t) n.effects.delete(e);
			t.clear();
		}
	}
	watchEffect(e) {
		let t = !1, n = () => {
			if (!t) {
				this.releaseDeps(n), this.activeEffect = n;
				try {
					e();
				} finally {
					this.activeEffect = null;
				}
			}
		};
		return n(), () => {
			t || (t = !0, this.releaseDeps(n), this.pendingEffects.delete(n));
		};
	}
}, g = Symbol("IS_PROXY");
function _(e) {
	return !!(e && typeof e == "object" && e[g] === !0);
}
var v = class {
	constructor(e) {
		r(this, "proxyCache", void 0), r(this, "reactive", new h()), this.proxyCache = e;
	}
	makeReactive(e, t, n) {
		let r = this;
		function i(e) {
			return !!(e && typeof e == "object" && e[g] === !0);
		}
		function a(e) {
			if (typeof e != "object" || !e || e instanceof String || e instanceof Number || e instanceof Boolean) return !1;
			if (Array.isArray(e)) return !0;
			let t = Object.getPrototypeOf(e);
			return t === Object.prototype || t === null;
		}
		if (typeof t != "object" || !t || !a(t) || i(t) || t instanceof Node) return t;
		if (this.proxyCache.has(t)) return this.proxyCache.get(t);
		let o = new Proxy(t, {
			get: (t, i, o) => {
				if (i === g) return !0;
				let s = Reflect.get(t, i, o);
				return typeof i != "symbol" && this.reactive.track(t, i), s !== null && a(s) && !(s instanceof Node) ? r.proxyCache.has(s) ? r.proxyCache.get(s) : r.makeReactive(e, s, n) : s;
			},
			set: (t, a, o, s) => {
				let c = Array.isArray(t);
				typeof o == "object" && o && !i(o) && !(o instanceof Node) && (o = r.makeReactive(e, o, n));
				let l = t[a] === o, u = Reflect.set(t, a, o, s);
				if (u) {
					let e = c && a === "length", r = c && !isNaN(Number(a));
					(!l || e || r) && (this.reactive.notify(t, a), typeof n == "function" && n(t, a, o));
				}
				return u;
			},
			deleteProperty: (e, t) => {
				let r = t in e, i = Reflect.deleteProperty(e, t);
				return i && r && (this.reactive.notify(e, t), typeof n == "function" && n(e, t, void 0)), i;
			}
		});
		return this.proxyCache.set(t, o), o;
	}
	getByPath(e, t) {
		return t.split(".").reduce((e, t) => e?.[t], e);
	}
	setByPath(e, t, n) {
		let r = t.split("."), i = r.pop();
		if (!i) return;
		let a = r.reduce((e, t) => ((e[t] == null || typeof e[t] != "object") && (e[t] = {}), e[t]), e);
		a[i] = n;
	}
	readValue(e) {
		if (e instanceof HTMLInputElement && e.type === "checkbox") {
			let t = e.dataset.trueValue ?? "true", n = e.dataset.falseValue ?? "false";
			return e.value && e.value !== "on" ? e.checked ? t ?? e.value : n ?? "" : e.checked;
		}
		return e instanceof HTMLSelectElement, e.value;
	}
	writeValue(e, t) {
		if (e instanceof HTMLInputElement && e.type === "checkbox") {
			let n = e.dataset.trueValue ?? "true";
			if (e.value && e.value !== "on") {
				e.checked = String(t ?? !1) === String(n);
				return;
			}
			e.checked = !!t;
		} else e.value = e instanceof HTMLSelectElement ? String(t ?? "") : t ?? "";
	}
	bind(e, t) {
		e instanceof HTMLElement && e.querySelectorAll("[data-bind],[name]").forEach((e) => {
			let n = this.getBindingPath(e);
			if (!n) return;
			let r = e.__builderBinding;
			if (r) {
				r.syncFromState = () => this.writeValue(e, this.getByPath(t, n)), r.syncToState = () => this.setByPath(t, n, this.readValue(e));
				return;
			}
			let i = () => this.writeValue(e, this.getByPath(t, n)), a = () => this.setByPath(t, n, this.readValue(e));
			e.__builderBinding = {
				path: n,
				syncFromState: i,
				syncToState: a
			}, e.addEventListener("input", a), e.addEventListener("change", a), i();
		});
	}
	sync(e, t) {
		e instanceof HTMLElement && e.querySelectorAll("[data-bind],[name]").forEach((e) => {
			let n = this.getBindingPath(e);
			n && this.writeValue(e, this.getByPath(t, n));
		});
	}
	watchEffect(e) {
		return this.reactive.watchEffect(e);
	}
	bindReactive(e, t) {
		if (!(e instanceof HTMLElement)) return () => {};
		let n = Array.from(e.querySelectorAll("[data-bind]"));
		return this.reactive.watchEffect(() => {
			for (let e of n) {
				let n = this.getBindingPath(e);
				n && this.writeValue(e, this.getByPath(t, n));
			}
		});
	}
	getBindingPath(e) {
		return e.dataset?.bind || e.name || null;
	}
}, y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new WeakMap(), C = /* @__PURE__ */ new WeakMap(), w = /* @__PURE__ */ new WeakSet(), T = class {
	constructor(n) {
		e(this, w), t(this, y, void 0), t(this, b, /* @__PURE__ */ new Map()), t(this, x, null), t(this, S, null), t(this, C, null), a(y, this, n);
	}
	get active() {
		return n(b, this).size > 0;
	}
	wire(e, t, r) {
		if (!t || !(e instanceof HTMLElement) || n(b, this).has(e)) return;
		n(x, this) ?? a(x, this, n(y, this).makeReactive("model", t)), n(S, this) ?? a(S, this, r ?? null);
		let o = n(x, this), s = i(w, this, E).call(this, e);
		for (let e of s) n(y, this).writeValue(e.element, n(y, this).getByPath(o, e.path));
		let c = new AbortController(), l = (t) => {
			let r = t.target?.closest?.("[data-bind]");
			if (!r || !e.contains(r)) return;
			let i = r.dataset.bind;
			i && n(y, this).setByPath(o, i, n(y, this).readValue(r));
		};
		e.addEventListener("input", l, { signal: c.signal }), e.addEventListener("change", l, { signal: c.signal }), n(b, this).set(e, {
			controls: s,
			abort: c
		}), n(C, this) ?? a(C, this, n(y, this).watchEffect(() => i(w, this, ee).call(this)));
	}
	unwire(e) {
		let t = n(b, this).get(e);
		t && (t.abort.abort(), n(b, this).delete(e), n(b, this).size || (n(C, this)?.call(this), a(C, this, null)));
	}
	dispose() {
		for (let e of Array.from(n(b, this).keys())) this.unwire(e);
		n(C, this)?.call(this), a(C, this, null), a(x, this, null), a(S, this, null);
	}
	rescan(e) {
		let t = n(b, this).get(e);
		if (t && n(x, this)) {
			t.controls = i(w, this, E).call(this, e);
			for (let e of t.controls) n(y, this).writeValue(e.element, n(y, this).getByPath(n(x, this), e.path));
		}
	}
};
function ee() {
	let e = n(x, this);
	if (e) for (let [t, r] of n(b, this)) {
		for (let t of r.controls) t.element !== document.activeElement && n(y, this).writeValue(t.element, n(y, this).getByPath(e, t.path));
		n(S, this)?.call(this, t, e);
	}
}
function E(e) {
	let t = [];
	for (let n of Array.from(e.querySelectorAll("[data-bind]"))) {
		let e = n.dataset.bind;
		e && t.push({
			element: n,
			path: e
		});
	}
	return t;
}
// packages/base/dist/BaseAdapters/ContentContract.js
var D = (e) => typeof e == "object" && !!e && !Array.isArray(e), O = (e) => e === null ? "null" : Array.isArray(e) ? "array" : typeof e, k = (e, t) => typeof t == "number" ? `${e}[${t}]` : e ? `${e}.${t}` : t, A = (e, t, n, r, i, a = "error", o) => ({
	code: e,
	path: t,
	expected: n,
	received: O(r),
	allowed: o,
	message: i,
	severity: a
});
function j(e, t, n) {
	if (!e.legacy?.length || !D(t)) return t;
	let r = null, i = () => r ?? (r = { ...t });
	for (let r of e.legacy) {
		if (!Object.prototype.hasOwnProperty.call(t, r.from)) continue;
		let e = i(), a = e[r.from];
		if (delete e[r.from], r.to === "") return n.push(A("INPUT_LEGACY_USED", "content", "payload directly", a, `body shape "${r.from}" is legacy — ${r.reason}`, "warning")), a;
		e[r.to] === void 0 && (e[r.to] = a), n.push(A("INPUT_LEGACY_USED", k("content", r.from), k("content", r.to), a, `"${r.from}" is legacy, read as "${r.to}" — ${r.reason}`, "warning"));
	}
	return r ?? t;
}
function M(e, t) {
	switch (e.t) {
		case "any": return !0;
		case "string": return typeof t == "string";
		case "number": return typeof t == "number" && Number.isFinite(t);
		case "boolean": return typeof t == "boolean";
		case "enum": return e.of.includes(t);
		case "record": return D(t);
		case "list": return Array.isArray(t) || e.single === !0 && D(t);
		case "element": return typeof HTMLElement < "u" && t instanceof HTMLElement;
		case "union": return e.of.some((e) => M(e, t));
	}
}
function N(e, t, n, r) {
	if (t === void 0) return e.req && r.push(A("INPUT_MISSING_FIELD", n, P(e), t, "required field is missing")), t;
	switch (e.t) {
		case "any": return t;
		case "element": return typeof HTMLElement < "u" && t instanceof HTMLElement || r.push(A("INPUT_WRONG_TYPE", n, "element", t, "expected a DOM element")), t;
		case "union": {
			let i = e.of.find((e) => M(e, t));
			return i ? N(i, t, n, r) : (r.push(A("INPUT_SHAPE", n, P(e), t, `fits none of: ${P(e)}`)), t);
		}
		case "string": return typeof t != "string" && r.push(A("INPUT_WRONG_TYPE", n, "string", t, "expected string")), t;
		case "number": return typeof t == "number" && Number.isFinite(t) || r.push(A("INPUT_WRONG_TYPE", n, "number", t, "expected number")), t;
		case "boolean": return typeof t != "boolean" && r.push(A("INPUT_WRONG_TYPE", n, "boolean", t, "expected boolean")), t;
		case "enum": return e.of.includes(t) || r.push(A("INPUT_BAD_ENUM", n, `one of ${e.of.join(" | ")}`, t, "value is not in the allowed set", "error", e.of)), t;
		case "record": {
			if (!D(t)) return r.push(A("INPUT_WRONG_TYPE", n, "object", t, "expected object")), t;
			let i = e.of ?? {}, a = null;
			for (let [e, o] of Object.entries(i)) {
				let i = N(o, t[e], k(n, e), r);
				i !== t[e] && ((a ?? (a = { ...t }))[e] = i);
			}
			for (let a of Object.keys(t)) a in i || e.open || r.push(A("INPUT_UNKNOWN_FIELD", k(n, a), "a declared field", t[a], `"${a}" is not declared by this contract`, "warning"));
			return a ?? t;
		}
		case "list": {
			let i = t;
			if (!Array.isArray(i)) {
				if (e.single && D(i)) i = [i];
				else return r.push(A("INPUT_WRONG_TYPE", n, "array", t, "expected array")), t;
			}
			let a = i;
			if (e.min !== void 0 && a.length < e.min && r.push(A("INPUT_TOO_FEW", n, `at least ${e.min} item(s)`, a, `${a.length} item(s) received`)), e.max !== void 0 && a.length > e.max && r.push(A("INPUT_TOO_MANY", n, `at most ${e.max} item(s)`, a, `${a.length} item(s) received`)), !e.of) return i;
			let o = i !== t, s = a.map((t, i) => {
				let a = N(e.of, t, k(n, i), r);
				return a !== t && (o = !0), a;
			});
			return o ? s : i;
		}
	}
}
function P(e) {
	switch (e.t) {
		case "record": return "object";
		case "list": return "array";
		case "enum": return `one of ${e.of.join(" | ")}`;
		case "union": return e.of.map(P).join(" | ");
		case "element": return "element";
		case "any": return "any value";
		default: return e.t;
	}
}
function F(e, t) {
	if (!e) return {
		content: t,
		issues: []
	};
	let n = [], r = j(e, t, n);
	return {
		content: N(e.schema, r, "content", n),
		issues: n
	};
}
// packages/base/dist/BaseAdapters/Hydration.js
function te() {
	return typeof document < "u" && typeof HTMLElement < "u";
}
function I(e) {
	e.style.setProperty("--is-loading", "0"), e.removeAttribute("data-hydrating"), e.setAttribute("data-loaded", "true");
}
function ne(e) {
	return e.style.setProperty("--is-loading", "1"), e.setAttribute("data-hydrating", ""), e.removeAttribute("data-loaded"), () => void 0;
}
function re(e, t) {
	let n = [];
	for (let r of Array.from(e.children)) {
		if (r === t) continue;
		let e = r;
		n.push({
			element: e,
			display: e.style.display
		}), e.style.display = "none";
	}
	return t.setAttribute("aria-hidden", "true"), e.prepend(t), e.setAttribute("data-mockup", ""), e.setAttribute("aria-busy", "true"), e.style.setProperty("--is-loading", "1"), e.removeAttribute("data-loaded"), () => {
		t.remove(), e.removeAttribute("data-mockup"), e.removeAttribute("aria-busy");
		for (let { element: e, display: t } of n) e.style.display = t;
	};
}
function L(e) {
	if (typeof e != "function") return null;
	try {
		let t = e();
		return t instanceof HTMLElement ? t : null;
	} catch (e) {
		return console.warn("[hydration] loading() threw — falling back to the shimmer hold:", e), null;
	}
}
function R(e) {
	let t = Number(e.getAttribute("data-skeleton-duration"));
	return Number.isFinite(t) && t > 0 ? t : 0;
}
function z(e, t, n) {
	if (!te() || !(e instanceof HTMLElement)) return;
	if (!o(t)) {
		I(e);
		return;
	}
	let r = L(n), i = r ? re(e, r) : ne(e), a = r ? R(r) : 0, c = a > 0 ? new Promise((e) => {
		setTimeout(e, a);
	}) : Promise.resolve();
	Promise.all([s(t), c]).then(() => {
		i(), I(e);
	});
}
// packages/base/dist/Base.js
var B, V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakSet(), K = /* @__PURE__ */ new WeakMap(), q = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakMap(), Y = /* @__PURE__ */ new WeakMap(), X = class o {
	static resetCounters() {
		V.clear(), $._ = i(o, this, []);
	}
	ensureIdentity(e, t, n) {
		let r = p(e, n?.seedConfig ?? t), a = n?.explicitNamespace ?? t?.namespace ? String(t.namespace).trim() : "", s = i(o, B, $)._[i(o, B, $)._.length - 1] || null, c = a || (s ? `${s}:${String(this.builderId)}:${r}` : `${String(this.builderId)}:${r}`);
		this.instanceNamespace = c;
		let l = !1;
		n?.pushNamespace && (i(o, B, $)._.push(c), l = !0);
		let u = m(c, t?.selectors);
		return n?.popNamespace && l && i(o, B, $)._.pop(), {
			namespace: c,
			hierarchy: u,
			seed: r,
			pushed: l
		};
	}
	constructor() {
		e(this, G), t(this, H, i(o, B, Q)._), t(this, U, /* @__PURE__ */ new Map()), r(this, "rootElement", null), t(this, W, []), r(this, "config", void 0), r(this, "instanceNamespace", null), r(this, "activeLiveThemeId", "default"), t(this, K, {}), r(this, "hierarchy", {
			get: () => n(K, this),
			store: (e) => {
				let t = n(K, this)[e];
				if (t) return t;
				let r = {
					scope: this.instanceNamespace || "",
					key: e,
					template: e,
					parent: null,
					children: []
				};
				return n(K, this)[e] = r, r;
			},
			update: () => {
				let e = (e) => `${e.tagName ? e.tagName.toLowerCase() : "div"}${e.id ? `#${e.id}` : ""}${e.className && typeof e.className == "string" ? `.${e.className.trim().split(/\s+/).filter(Boolean).join(".")}` : ""}`, t = /* @__PURE__ */ new Map();
				return this.storage.nodes.forEach((e, n) => {
					let r = e.element, i = r?.__outer ?? r;
					i instanceof HTMLElement && t.set(i, n);
				}), this.storage.nodes.forEach((n, r) => {
					let i = n.element;
					if (!(i instanceof HTMLElement)) return;
					let a = this.hierarchy.store(r);
					n.relations = a;
					let o = /* @__PURE__ */ new Set(), s = (n) => {
						for (let i of Array.from(n.children)) {
							o.add(e(i));
							let n = t.get(i);
							(n === void 0 || n === r) && s(i);
						}
					};
					s(i), a.elements = Array.from(o);
				}), n(K, this);
			}
		}), t(this, q, /* @__PURE__ */ new Set()), t(this, J, {}), r(this, "storage", {
			nodes: /* @__PURE__ */ new Map(),
			proxy: /* @__PURE__ */ new WeakMap()
		}), r(this, "proxyRuntime", void 0), t(this, Y, void 0), this.proxyRuntime = new v(this.storage.proxy), a(Y, this, new T(this.proxyRuntime));
	}
	resolveConfig(e, t = {}) {
		let n = { ...e.selectors || {} };
		return t.selectors && Object.entries(t.selectors).forEach(([e, t]) => {
			if (!t || typeof t != "object") return;
			let r = t;
			n[e] = {
				...n[e] || {},
				...r,
				attrs: {
					...(n[e] || {}).attrs || {},
					...r.attrs || {}
				}
			};
		}), Object.freeze({
			...e,
			...t,
			selectors: n,
			slots: {
				...e.slots || {},
				...t.slots || {}
			}
		});
	}
	get slots() {
		return this.config?.slots ?? {};
	}
	provideModules(e) {
		a(J, this, e);
	}
	module(e) {
		let t = n(J, this)[e];
		if (t !== void 0) return t;
		n(q, this).has(e) || (n(q, this).add(e), console.warn(`[Builder:${String(this.builderId)}] module "${e}" is not available. Declare it in this component's manifest or install its package.`));
	}
	setConfig(e) {
		this.config = this.resolveConfig(this.config, e);
	}
	errorHandler() {
		let e = this.builderId;
		console.warn(`⚠️ [Framework Degraded Mode]: TemplateRegistry is not present!
Global Slotting System and Cross-Builder Live Reactivity are disabled.
Falling back to standalone local memory buffer for builder: "${e}".`);
	}
	setProxy(e, t, n) {
		return this.proxyRuntime.makeReactive(e, t, n);
	}
	bindState(e, t) {
		this.proxyRuntime.bind(e, t);
	}
	create(e) {
		let t = e ?? {};
		t.config && (this.config = this.resolveConfig(this.config, t.config));
		let n = this.constructor.contract, r = F(n, t.content ?? {});
		a(W, this, r.issues);
		let s = r.content, c = this.ensureIdentity(s, this.config, {
			pushNamespace: !0,
			popNamespace: !0
		});
		a(K, this, c.hierarchy), this.storage.nodes.clear(), this.activeLiveThemeId = this.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
		let l = this.setProxy(c.namespace, s), u = i(o, B, Q)._;
		Q._ = i(o, B, this);
		try {
			let e = this.prepare(l, this.config);
			if (!e || !(e instanceof HTMLElement)) throw Error(`[Builder:${String(this.builderId)}] prepare() returned no valid DOM element. Check selectors, template(), and the builder's render path.`);
			this.initialize(e, l), i(G, this, Z).call(this, e), this.hierarchy.update();
			let t = typeof this.loading == "function" ? () => this.loading(l, this.config) : null;
			return z(e, i(G, this, ie).call(this), t), e;
		} finally {
			Q._ = i(o, B, u);
		}
	}
	render(e, t) {
		let n = c(), r = (e, t, r, i) => {
			try {
				let a = e === "@container" ? `@${String(this.builderId)}:container` : e, o = n.resolve(this.config.themeId ?? "default", a, null);
				typeof o == "function" && o(a, t, r, i);
			} catch (t) {
				console.warn(`[Builder Security Bypass] template evaluation skipped for key "${String(e)}":`, t);
			}
		}, i = this.config.selectors?.[e];
		if (!i) throw Error(`[Builder:${String(this.builderId)}] Unknown selector "${String(e)}". Check the selector map or template key name.`);
		let a, o = i.tagName || "div";
		if (a = document.createElement(o), this._applyNodeAttributes(a, i), i.wrapper) {
			let e = this._wrapElement(i.wrapper, a);
			e && (a.__outer = e.__outer, a.__inner = a);
		}
		let s = this.slots[e];
		s && (a.dataset.slot = s);
		let l = {
			key: e,
			element: a,
			payload: t,
			relations: this.hierarchy.store(e)
		};
		return this.storage.nodes.set(e, l), this.template(e, a, t, i), f(a, [l || {}], e), r(e, a, t, i), this.config?.emit !== void 0 && this.config.emit?.("elementAdded", {
			builder: this.builderId,
			type: e,
			element: a,
			data: t
		}), a;
	}
	load(e) {
		return this.storage.nodes.get(e)?.element;
	}
	payload(e) {
		return this.storage.nodes.get(e) || null;
	}
	host(e) {
		let t = Object.keys(this.hierarchy.get())[0];
		return (t ? this.load(t) ?? null : null)?.querySelector(`[data-slot="${e}"]`) ?? null;
	}
	project(e, t, r) {
		let o = this.host(e);
		if (!o) return console.warn(`[Builder:${String(this.builderId)}] project() found no receptacle for slot "${e}" in "${String(this.builderId)}" — declare it in config.slots.`), null;
		let s, c = null, l = e;
		if (t instanceof B) {
			if (c = t, !Object.keys(t.hierarchy.get()).length) {
				let e = t.ensureIdentity(void 0, t.config, {
					pushNamespace: !0,
					popNamespace: !0
				});
				a(K, t, e.hierarchy), t.storage.nodes.clear(), t.activeLiveThemeId = t.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
			}
			l = Object.keys(t.hierarchy.get())[0] ?? e;
			let n = t.load(l) ?? t.render(l, r);
			if (!n) return null;
			s = n.__outer ?? n, t.rootElement ?? (t.rootElement = this.load(Object.keys(this.hierarchy.get())[0]) ?? null);
		} else s = t;
		s.dataset.slot = e, n(U, this).set(l, {
			slot: e,
			element: s,
			receptacle: o
		}), s.classList.add(...Array.from(o.classList));
		for (let { name: e, value: t } of Array.from(o.attributes)) e === "style" || s.hasAttribute(e) || s.setAttribute(e, t);
		return o.replaceWith(s), c && (n(U, c).set(l, {
			slot: e,
			element: s,
			receptacle: o
		}), c.initialize(s, r), i(G, c, Z).call(c, s)), s;
	}
	attach(e, t, r) {
		if (!Object.keys(this.hierarchy.get()).length) {
			let e = this.ensureIdentity(void 0, this.config, {
				pushNamespace: !0,
				popNamespace: !0
			});
			a(K, this, e.hierarchy), this.storage.nodes.clear(), this.activeLiveThemeId = this.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
		}
		let o = this.load(e) ?? this.render(e, r);
		if (!o) return this;
		let s = n(H, this);
		if (!s) return this;
		let c = s.host(t);
		if (!c) return console.warn(`[Builder:${String(this.builderId)}] attach("${String(e)}") found no receptacle for slot "${t}" in caller "${String(s.builderId)}" — declare it in the caller's config.slots.`), this;
		let l = o.__outer ?? o;
		l.dataset.slot = t, n(U, this).set(e, {
			slot: t,
			element: l,
			receptacle: c
		}), l.classList.add(...Array.from(c.classList));
		for (let { name: e, value: t } of Array.from(c.attributes)) e === "style" || l.hasAttribute(e) || l.setAttribute(e, t);
		c.replaceWith(l);
		let u = Object.keys(s.hierarchy.get())[0];
		return this.rootElement ?? (this.rootElement = u ? s.load(u) ?? null : null), this.initialize(l, r), i(G, this, Z).call(this, l), this;
	}
	detach(e) {
		for (let [t, r] of n(U, this)) r.slot === e && (r.element.parentNode && r.element.replaceWith(r.receptacle), n(Y, this).unwire(r.element), n(U, this).delete(t));
		return this;
	}
	scopes() {
		let e = [], t = Object.keys(this.hierarchy.get())[0], r = t ? this.load(t) : null;
		r && e.push(r);
		for (let { element: t } of n(U, this).values()) t === r || r?.contains(t) || e.push(t);
		return e;
	}
	remove(...e) {
		e.forEach((e) => {
			let t = this.load(e);
			t && t.remove(), this.storage.nodes.delete(e);
		});
	}
	destroy(e) {
		this.config?.emit && this.config.emit("elementRemoved", {
			builder: this.builderId,
			data: null
		}), n(Y, this).dispose();
		let t = this.storage.nodes.get(e || "@container")?.element;
		t && (t.parentNode ? t.parentNode.removeChild(t) : t.remove(), console.log(`[Lifecycle Security] DOM Element Node for "${String(this.builderId)}" successfully unmounted.`)), this.storage.nodes.clear();
		for (let e of new Set(Array.from(n(U, this).values(), (e) => e.slot))) this.detach(e);
		this.config = null, this.instanceNamespace = null;
	}
	inspect() {
		let e = Object.keys(this.hierarchy.get()), t = e.length ? this.load(e[0]) : null;
		return {
			html: t ? t.outerHTML : "",
			keys: e,
			hierarchy: this.hierarchy.get(),
			namespace: this.instanceNamespace,
			records: t?.getMetadata?.() ?? [],
			issues: [...n(W, this)]
		};
	}
	_wrapElement(e, t) {
		if (!e || !t) return null;
		let n = e.split(">").map((e) => e.trim()).filter(Boolean);
		if (n.length === 0) return null;
		let r = (e) => {
			let t = {}, n = /\[\s*([a-zA-Z0-9_-]+)\s*=\s*['"]?([^'"]*)['"]?\s*\]/g, r;
			for (; (r = n.exec(e)) !== null;) {
				let e = r[1];
				t[e] = r[2];
			}
			let i = e.replace(/\[[^\]]*\]/g, "").split(/(?=[.#])/), a = "div", o = "", s = [];
			i.length > 0 && !i[0].startsWith(".") && !i[0].startsWith("#") && (a = i[0]), i.forEach((e) => {
				e && (e.startsWith("#") ? o = e.slice(1) : e.startsWith(".") && s.push(e.slice(1)));
			});
			let c = document.createElement(a);
			return o && (c.id = o), s.length > 0 && (c.className = s.join(" ")), Object.entries(t).forEach(([e, t]) => {
				c.setAttribute(e, t);
			}), c;
		}, i = r(n[0]), a = i;
		for (let e = 1; e < n.length; e++) {
			let t = r(n[e]);
			a.appendChild(t), a = t;
		}
		return a.appendChild(t), {
			__outer: i,
			__inner: t
		};
	}
	_applyNodeAttributes(e, t) {
		t && (t.id && t.id !== "" && (e.id = t.id), t.className && t.className !== "" && (e.className = t.className), t.textContent && t.textContent !== "" && (e.textContent = t.textContent), d(e, t.attrs), u(e, t.attributes), t.color && (e.style.color = t.color));
	}
};
function ie() {
	let e = this.stylesheet;
	if (typeof e == "string" && e) return e;
	let t = this.constructor.stylesheet;
	return typeof t == "string" ? t : "";
}
function Z(e) {
	if (typeof this.model != "function") return;
	let t = this.model();
	if (!t) return;
	if (!_(t)) {
		console.warn(`[Builder:${String(this.builderId)}] model() returned a plain object. Create it once with this.setProxy(...) and return that proxy, or writes to it will never reach the mirror.`);
		return;
	}
	let r = typeof this.paint == "function" ? this.paint.bind(this) : void 0;
	n(Y, this).wire(e, t, r);
}
var Q = { _: null }, $ = { _: [] };
r(X, "contract", void 0), B = X, Object.freeze(X.prototype), l({ resetCounters: () => X.resetCounters() });
export { X as t };
