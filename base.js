import { t as e } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { n as t, t as n } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as i } from "./chunks/assertClassBrand-ScHe7f4E.js";
import { t as a } from "./chunks/defineProperty-s2S8BXUc.js";
import { a as o, i as s, n as c, o as l } from "./chunks/dist-DqmRCKoW.js";
import { a as u, i as d, r as f, t as ee } from "./chunks/Metadata-BG5NC--v.js";
import { t as te } from "./chunks/SelectorToTree-B73HpEL0.js";
// packages/base/src/BaseAdapters/ReactiveGraph.ts
var p = class {
	constructor() {
		a(this, "activeEffect", null), a(this, "pendingEffects", /* @__PURE__ */ new Set()), a(this, "flushScheduled", !1), a(this, "graph", /* @__PURE__ */ new WeakMap()), a(this, "owned", /* @__PURE__ */ new WeakMap());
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
}, m = Symbol("IS_PROXY");
function h(e) {
	return !!(e && typeof e == "object" && e[m] === !0);
}
var g = class {
	constructor(e) {
		a(this, "proxyCache", void 0), a(this, "reactive", new p()), this.proxyCache = e;
	}
	makeReactive(e, t, n) {
		let r = this;
		function i(e) {
			return !!(e && typeof e == "object" && e[m] === !0);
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
				if (i === m) return !0;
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
}, _ = /* @__PURE__ */ new WeakMap(), v = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new WeakSet(), C = class {
	constructor(n) {
		e(this, S), t(this, _, void 0), t(this, v, /* @__PURE__ */ new Map()), t(this, y, null), t(this, b, null), t(this, x, null), r(_, this, n);
	}
	get active() {
		return n(v, this).size > 0;
	}
	wire(e, t, a) {
		if (!t || !(e instanceof HTMLElement) || n(v, this).has(e)) return;
		n(y, this) ?? r(y, this, n(_, this).makeReactive("model", t)), n(b, this) ?? r(b, this, a ?? null);
		let o = n(y, this), s = i(S, this, T).call(this, e);
		for (let e of s) n(_, this).writeValue(e.element, n(_, this).getByPath(o, e.path));
		let c = new AbortController(), l = (t) => {
			let r = t.target?.closest?.("[data-bind]");
			if (!r || !e.contains(r)) return;
			let i = r.dataset.bind;
			i && n(_, this).setByPath(o, i, n(_, this).readValue(r));
		};
		e.addEventListener("input", l, { signal: c.signal }), e.addEventListener("change", l, { signal: c.signal }), n(v, this).set(e, {
			controls: s,
			abort: c
		}), n(x, this) ?? r(x, this, n(_, this).watchEffect(() => i(S, this, w).call(this)));
	}
	unwire(e) {
		let t = n(v, this).get(e);
		t && (t.abort.abort(), n(v, this).delete(e), n(v, this).size || (n(x, this)?.call(this), r(x, this, null)));
	}
	dispose() {
		for (let e of Array.from(n(v, this).keys())) this.unwire(e);
		n(x, this)?.call(this), r(x, this, null), r(y, this, null), r(b, this, null);
	}
	rescan(e) {
		let t = n(v, this).get(e);
		if (t && n(y, this)) {
			t.controls = i(S, this, T).call(this, e);
			for (let e of t.controls) n(_, this).writeValue(e.element, n(_, this).getByPath(n(y, this), e.path));
		}
	}
};
function w() {
	let e = n(y, this);
	if (e) for (let [t, r] of n(v, this)) {
		for (let t of r.controls) t.element !== document.activeElement && n(_, this).writeValue(t.element, n(_, this).getByPath(e, t.path));
		n(b, this)?.call(this, t, e);
	}
}
function T(e) {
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
// packages/base/src/BaseAdapters/ContentContract.ts
var E = (e) => typeof e == "object" && !!e && !Array.isArray(e), ne = (e) => e === null ? "null" : Array.isArray(e) ? "array" : typeof e, D = (e, t) => typeof t == "number" ? `${e}[${t}]` : e ? `${e}.${t}` : t, O = (e, t, n, r, i, a = "error", o) => ({
	code: e,
	path: t,
	expected: n,
	received: ne(r),
	allowed: o,
	message: i,
	severity: a
});
function k(e, t, n) {
	if (!e.legacy?.length || !E(t)) return t;
	let r = null, i = () => r ?? (r = { ...t });
	for (let r of e.legacy) {
		if (!Object.prototype.hasOwnProperty.call(t, r.from)) continue;
		let e = i(), a = e[r.from];
		if (delete e[r.from], r.to === "") return n.push(O("INPUT_LEGACY_USED", "content", "payload directly", a, `body shape "${r.from}" is legacy — ${r.reason}`, "warning")), a;
		e[r.to] === void 0 && (e[r.to] = a), n.push(O("INPUT_LEGACY_USED", D("content", r.from), D("content", r.to), a, `"${r.from}" is legacy, read as "${r.to}" — ${r.reason}`, "warning"));
	}
	return r ?? t;
}
function A(e, t) {
	switch (e.t) {
		case "any": return !0;
		case "string": return typeof t == "string";
		case "number": return typeof t == "number" && Number.isFinite(t);
		case "boolean": return typeof t == "boolean";
		case "enum": return e.of.includes(t);
		case "record": return E(t);
		case "list": return Array.isArray(t) || e.single === !0 && E(t);
		case "element": return typeof HTMLElement < "u" && t instanceof HTMLElement;
		case "union": return e.of.some((e) => A(e, t));
	}
}
function j(e, t, n, r) {
	if (t === void 0) return e.req && r.push(O("INPUT_MISSING_FIELD", n, M(e), t, "required field is missing")), t;
	switch (e.t) {
		case "any": return t;
		case "element": return typeof HTMLElement < "u" && t instanceof HTMLElement || r.push(O("INPUT_WRONG_TYPE", n, "element", t, "expected a DOM element")), t;
		case "union": {
			let i = e.of.find((e) => A(e, t));
			return i ? j(i, t, n, r) : (r.push(O("INPUT_SHAPE", n, M(e), t, `fits none of: ${M(e)}`)), t);
		}
		case "string": return typeof t != "string" && r.push(O("INPUT_WRONG_TYPE", n, "string", t, "expected string")), t;
		case "number": return typeof t == "number" && Number.isFinite(t) || r.push(O("INPUT_WRONG_TYPE", n, "number", t, "expected number")), t;
		case "boolean": return typeof t != "boolean" && r.push(O("INPUT_WRONG_TYPE", n, "boolean", t, "expected boolean")), t;
		case "enum": return e.of.includes(t) || r.push(O("INPUT_BAD_ENUM", n, `one of ${e.of.join(" | ")}`, t, "value is not in the allowed set", "error", e.of)), t;
		case "record": {
			if (!E(t)) return r.push(O("INPUT_WRONG_TYPE", n, "object", t, "expected object")), t;
			let i = e.of ?? {}, a = null;
			for (let [e, o] of Object.entries(i)) {
				let i = j(o, t[e], D(n, e), r);
				i !== t[e] && ((a ?? (a = { ...t }))[e] = i);
			}
			for (let a of Object.keys(t)) a in i || e.open || r.push(O("INPUT_UNKNOWN_FIELD", D(n, a), "a declared field", t[a], `"${a}" is not declared by this contract`, "warning"));
			return a ?? t;
		}
		case "list": {
			let i = t;
			if (!Array.isArray(i)) {
				if (e.single && E(i)) i = [i];
				else return r.push(O("INPUT_WRONG_TYPE", n, "array", t, "expected array")), t;
			}
			let a = i;
			if (e.min !== void 0 && a.length < e.min && r.push(O("INPUT_TOO_FEW", n, `at least ${e.min} item(s)`, a, `${a.length} item(s) received`)), e.max !== void 0 && a.length > e.max && r.push(O("INPUT_TOO_MANY", n, `at most ${e.max} item(s)`, a, `${a.length} item(s) received`)), !e.of) return i;
			let o = i !== t, s = a.map((t, i) => {
				let a = j(e.of, t, D(n, i), r);
				return a !== t && (o = !0), a;
			});
			return o ? s : i;
		}
	}
}
function M(e) {
	switch (e.t) {
		case "record": return "object";
		case "list": return "array";
		case "enum": return `one of ${e.of.join(" | ")}`;
		case "union": return e.of.map(M).join(" | ");
		case "element": return "element";
		case "any": return "any value";
		default: return e.t;
	}
}
function N(e, t) {
	if (!e) return {
		content: t,
		issues: []
	};
	let n = [], r = k(e, t, n);
	return {
		content: j(e.schema, r, "content", n),
		issues: n
	};
}
function P(e, t) {
	return N(e, t).issues;
}
// packages/base/src/BaseAdapters/Hydration.ts
function F() {
	return typeof document < "u" && typeof HTMLElement < "u";
}
function I(e) {
	e.style.setProperty("--is-loading", "0"), e.removeAttribute("data-hydrating"), e.setAttribute("data-loaded", "true");
}
function L(e) {
	return e.style.setProperty("--is-loading", "1"), e.setAttribute("data-hydrating", ""), e.removeAttribute("data-loaded"), () => void 0;
}
function R(e, t) {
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
function z(e) {
	if (typeof e != "function") return null;
	try {
		let t = e();
		return t instanceof HTMLElement ? t : null;
	} catch (e) {
		return console.warn("[hydration] loading() threw — falling back to the shimmer hold:", e), null;
	}
}
function re(e) {
	let t = Number(e.getAttribute("data-skeleton-duration"));
	return Number.isFinite(t) && t > 0 ? t : 0;
}
function B(e, t, n) {
	if (!F() || !(e instanceof HTMLElement)) return;
	if (!o(t)) {
		I(e);
		return;
	}
	let r = z(n), i = r ? R(e, r) : L(e), a = r ? re(r) : 0, c = a > 0 ? new Promise((e) => {
		setTimeout(e, a);
	}) : Promise.resolve();
	Promise.all([s(t), c]).then(() => {
		i(), I(e);
	});
}
// packages/base/src/Base.ts
var V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakSet(), K = /* @__PURE__ */ new WeakMap(), q = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakMap(), Y = /* @__PURE__ */ new WeakMap(), X = class o {
	static resetCounters() {
		V.clear(), $._ = i(o, this, []);
	}
	ensureIdentity(e, t, n) {
		let r = ee(e, n?.seedConfig ?? t), i = n?.explicitNamespace ?? t?.namespace ? String(t.namespace).trim() : "", a = $._[$._.length - 1] || null, o = i || (a ? `${a}:${String(this.builderId)}:${r}` : `${String(this.builderId)}:${r}`);
		this.instanceNamespace = o;
		let s = !1;
		n?.pushNamespace && ($._.push(o), s = !0);
		let c = te(o, t?.selectors);
		return n?.popNamespace && s && $._.pop(), {
			namespace: o,
			hierarchy: c,
			seed: r,
			pushed: s
		};
	}
	constructor() {
		e(this, G), t(this, H, Q._), t(this, U, /* @__PURE__ */ new Map()), a(this, "rootElement", null), t(this, W, []), a(this, "config", void 0), a(this, "instanceNamespace", null), a(this, "activeLiveThemeId", "default"), t(this, K, {}), a(this, "hierarchy", {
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
		}), t(this, q, /* @__PURE__ */ new Set()), t(this, J, {}), a(this, "storage", {
			nodes: /* @__PURE__ */ new Map(),
			proxy: /* @__PURE__ */ new WeakMap()
		}), a(this, "proxyRuntime", void 0), t(this, Y, void 0), this.proxyRuntime = new g(this.storage.proxy), r(Y, this, new C(this.proxyRuntime));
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
		r(J, this, e);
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
		let n = this.constructor.contract, a = N(n, t.content ?? {});
		r(W, this, a.issues);
		let o = a.content, s = this.ensureIdentity(o, this.config, {
			pushNamespace: !0,
			popNamespace: !0
		});
		r(K, this, s.hierarchy), this.storage.nodes.clear(), this.activeLiveThemeId = this.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
		let c = this.setProxy(s.namespace, o), l = Q._;
		Q._ = this;
		try {
			let e = this.prepare(c, this.config);
			if (!e || !(e instanceof HTMLElement)) throw Error(`[Builder:${String(this.builderId)}] prepare() returned no valid DOM element. Check selectors, template(), and the builder's render path.`);
			this.initialize(e, c), i(G, this, Z).call(this, e), this.hierarchy.update();
			let t = typeof this.loading == "function" ? () => this.loading(c, this.config) : null;
			return B(e, i(G, this, ie).call(this), t), e;
		} finally {
			Q._ = l;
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
	project(e, t, a) {
		let s = this.host(e);
		if (!s) return console.warn(`[Builder:${String(this.builderId)}] project() found no receptacle for slot "${e}" in "${String(this.builderId)}" — declare it in config.slots.`), null;
		let c, l = null, u = e;
		if (t instanceof o) {
			if (l = t, !Object.keys(t.hierarchy.get()).length) {
				let e = t.ensureIdentity(void 0, t.config, {
					pushNamespace: !0,
					popNamespace: !0
				});
				r(K, t, e.hierarchy), t.storage.nodes.clear(), t.activeLiveThemeId = t.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
			}
			u = Object.keys(t.hierarchy.get())[0] ?? e;
			let n = t.load(u) ?? t.render(u, a);
			if (!n) return null;
			c = n.__outer ?? n, t.rootElement ?? (t.rootElement = this.load(Object.keys(this.hierarchy.get())[0]) ?? null);
		} else c = t;
		c.dataset.slot = e, n(U, this).set(u, {
			slot: e,
			element: c,
			receptacle: s
		}), c.classList.add(...Array.from(s.classList));
		for (let { name: e, value: t } of Array.from(s.attributes)) e === "style" || c.hasAttribute(e) || c.setAttribute(e, t);
		return s.replaceWith(c), l && (n(U, l).set(u, {
			slot: e,
			element: c,
			receptacle: s
		}), l.initialize(c, a), i(G, l, Z).call(l, c)), c;
	}
	attach(e, t, a) {
		if (!Object.keys(this.hierarchy.get()).length) {
			let e = this.ensureIdentity(void 0, this.config, {
				pushNamespace: !0,
				popNamespace: !0
			});
			r(K, this, e.hierarchy), this.storage.nodes.clear(), this.activeLiveThemeId = this.config?.themeId || document.body.dataset.theme?.replace(/^theme-/, "") || "default";
		}
		let o = this.load(e) ?? this.render(e, a);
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
		return this.rootElement ?? (this.rootElement = u ? s.load(u) ?? null : null), this.initialize(l, a), i(G, this, Z).call(this, l), this;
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
	if (!h(t)) {
		console.warn(`[Builder:${String(this.builderId)}] model() returned a plain object. Create it once with this.setProxy(...) and return that proxy, or writes to it will never reach the mirror.`);
		return;
	}
	let r = typeof this.paint == "function" ? this.paint.bind(this) : void 0;
	n(Y, this).wire(e, t, r);
}
var Q = { _: null }, $ = { _: [] };
a(X, "contract", void 0), Object.freeze(X.prototype), l({ resetCounters: () => X.resetCounters() });
export { C as Binding, X as Builder, g as BuilderProxy, V as GLOBAL_INSTANCE_COUNTER, p as ReactiveGraph, B as holdUntilStyled, h as isReactive, N as normalize, I as releaseMarkers, P as validate };
