import { c as e, s as t } from "./chunks/dist-DqmRCKoW.js";
import { n, t as r } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as i } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as a } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as o } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/modules/module-loader/ModuleRegistry.ts
var s = /* @__PURE__ */ new WeakMap(), c = class {
	constructor(e, r = {}) {
		n(this, s, void 0), i(s, this, new t(e, { duplicate: r.duplicate ?? "warn" }));
	}
	get scope() {
		return r(s, this).scope;
	}
	get size() {
		return r(s, this).size;
	}
	register(t) {
		if (typeof t?.load != "function") {
			let n = t, r = n && (n.path || n.export) ? `it looks like a manifest ref ({ path: "${n.path ?? "?"}", export: "${n.export ?? "?"}" })` : "it has no load() function";
			throw new e("INVALID_DEFINITION", `[${this.scope}] module "${String(n?.id ?? "?")}" is not a definition — ${r}. A loader takes definitions (in this package: FORM_ADAPTER_DEFINITIONS, or one adapter exported from its own subpath). Manifest refs belong to ComponentRegistry, or can be resolved first with resolveModuleDefinitions().`, {
				scope: this.scope,
				id: String(n?.id ?? "?")
			});
		}
		return r(s, this).register(t.id, t), this;
	}
	resolve(e) {
		return r(s, this).resolve(e);
	}
	has(e) {
		return r(s, this).has(e);
	}
	ids() {
		return r(s, this).ids();
	}
}, l = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new WeakSet(), f = class {
	constructor(e, t = [], o = {}) {
		a(this, d), n(this, l, void 0), n(this, u, /* @__PURE__ */ new Map()), i(l, this, new c(e, { duplicate: o.duplicate }));
		for (let e of t) r(l, this).register(e);
	}
	get registry() {
		return r(l, this);
	}
	get scope() {
		return r(l, this).scope;
	}
	ids() {
		return r(l, this).ids();
	}
	has(e) {
		return r(l, this).has(e);
	}
	resolve(e) {
		return r(l, this).resolve(e);
	}
	loadedIds() {
		return Array.from(r(u, this).keys());
	}
	loaded(e) {
		return r(u, this).has(e) ? r(u, this).get(e) : null;
	}
	isLoaded(e) {
		return r(u, this).has(e);
	}
	load(e, t) {
		return o(d, this, p).call(this, e, t, /* @__PURE__ */ new Set());
	}
	resolveAll(e) {
		let t = [];
		for (let n of r(l, this).ids()) {
			if (r(u, this).has(n)) continue;
			let i = this.load(n, e);
			i !== null && t.push(i);
		}
		return t;
	}
	unload(e) {
		return o(d, this, m).call(this, e);
	}
	unloadAll() {
		for (let e of Array.from(r(u, this).keys()).reverse()) o(d, this, m).call(this, e);
	}
};
function p(t, n, i) {
	let a = r(l, this).resolve(t);
	if (!a || typeof a.matches == "function" && !a.matches(n)) return null;
	if (i.has(t)) throw new e("CYCLIC_DEPENDENCY", `Module "${t}" in scope "${this.scope}" takes part in a dependency cycle.`, {
		scope: this.scope,
		id: t
	});
	i.add(t);
	for (let s of a.requires ?? []) {
		if (!r(l, this).has(s)) throw new e("MISSING_DEPENDENCY", `Module "${t}" requires "${s}", which is not registered in scope "${this.scope}".`, {
			scope: this.scope,
			id: s
		});
		o(d, this, p).call(this, s, n, i);
	}
	i.delete(t), o(d, this, m).call(this, t);
	let s = a.load(n);
	return r(u, this).set(t, s), s;
}
function m(e) {
	if (!r(u, this).has(e)) return !1;
	let t = r(u, this).get(e);
	return r(u, this).delete(e), r(l, this).resolve(e)?.destroy?.(t), !0;
}
// packages/modules/module-loader/Resolve.ts
async function h(t, n = {}) {
	let r = n.import ?? ((e) => import(
		/* @vite-ignore */
		e
));
	return (await Promise.all(t.map(async (t) => {
		if (!t.export) throw new e("INVALID_DEFINITION", `Module ref "${t.id}" names no "export". A ref must say which symbol it wants (for example export: "validationFormAdapter") — this resolver does not guess.`, {
			scope: "module-loader",
			id: t.id
		});
		if (!t.path) throw new e("MISSING_ENTRY", `Module ref "${t.id}" names no "path" — there is nothing to import.`, {
			scope: "module-loader",
			id: t.id
		});
		let n;
		try {
			n = await r(t.path);
		} catch (n) {
			throw new e("MISSING_ENTRY", `Module ref "${t.id}" could not import "${t.path}": ${n?.message ?? n}`, {
				scope: "module-loader",
				id: t.id
			});
		}
		let i = n?.[t.export];
		if (i == null) throw new e("MISSING_ENTRY", `Module ref "${t.id}" → "${t.path}" has no exported object "${t.export}".`, {
			scope: "module-loader",
			id: t.id
		});
		return {
			ref: t,
			symbol: i
		};
	}))).map(({ ref: t, symbol: n }) => {
		let r = n;
		if (typeof r.load != "function") throw new e("INVALID_DEFINITION", `Module ref "${t.id}" → "${t.path}" exports "${t.export}", which is not a module definition (no load()). Export the definition itself — every adapter in this repo does, for example "validationFormAdapter".`, {
			scope: "module-loader",
			id: t.id
		});
		return r;
	});
}
export { f as ModuleLoader, c as ModuleRegistry, h as resolveModuleDefinitions };
