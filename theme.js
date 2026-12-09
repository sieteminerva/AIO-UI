import { r as e, s as t, t as n } from "./chunks/dist-DqmRCKoW.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as o } from "./chunks/assertClassBrand-ScHe7f4E.js";
import { t as s } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as c } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/modules/theme/src/ThemeRegistry.ts
var l = /* @__PURE__ */ new WeakMap(), u = class {
	constructor() {
		r(this, l, new t("theme", { duplicate: "warn" }));
	}
	get size() {
		return i(l, this).size;
	}
	register(e) {
		return i(l, this).register(e.themeId, e), this;
	}
	resolve(e) {
		return i(l, this).resolve(e);
	}
	has(e) {
		return i(l, this).has(e);
	}
	ids() {
		return i(l, this).ids();
	}
	all() {
		return i(l, this).entries().map((e) => e.value);
	}
	clear() {
		i(l, this).clear();
	}
}, d = /* @__PURE__ */ new WeakMap(), f = /* @__PURE__ */ new WeakMap(), p = /* @__PURE__ */ new WeakMap(), m = /* @__PURE__ */ new WeakMap(), h = /* @__PURE__ */ new WeakSet(), g = class {
	constructor(t = {}) {
		a(this, h), r(this, d, new u()), r(this, f, new n()), r(this, p, void 0), r(this, m, null);
		for (let e of t.themes ?? []) i(d, this).register(e);
		e(i(f, this));
		for (let e of i(d, this).all()) o(h, this, _).call(this, e);
		s(p, this, i(d, this).ids()[0] ?? "default"), s(m, this, i(d, this).resolve(i(p, this)));
	}
	get ids() {
		return i(d, this).ids();
	}
	get current() {
		return i(p, this);
	}
	register(e) {
		i(d, this).register(e), o(h, this, _).call(this, e), i(m, this) || (s(m, this, e), s(p, this, e.themeId));
	}
	use(e) {
		let t = i(d, this).resolve(e);
		t ? (s(m, this, t), s(p, this, e)) : console.warn(`[ThemeRenderer] Unknown theme "${e}"; keeping "${i(p, this)}".`);
	}
	prepare(e, t, n) {
		this.use(n);
		let r = i(m, this);
		if (!r?.beforePageRender) return e;
		let a = Array.isArray(e?.blocks), o = a ? e.blocks : [e], s = r.beforePageRender(o, null, null);
		return s ? a ? {
			...e,
			blocks: s.pages
		} : s.pages[0] ?? e : e;
	}
	activate(e, t) {
		i(m, this)?.activate(e, Array.from(t.values()), { setConfig: () => void 0 });
	}
	deactivate(e) {
		i(m, this)?.deactivate?.(e);
	}
	destroy() {
		e(null), i(f, this).clear(), i(d, this).clear();
	}
};
function _(e) {
	let t = e.templates?.();
	if (t) for (let [n, r] of Object.entries(t)) i(f, this).register(e.themeId, n, r);
}
c(g, "slot", "theme");
export { u as ThemeRegistry, g as ThemeRenderer };
