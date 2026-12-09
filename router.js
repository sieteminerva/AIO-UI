import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/modules/router/HashRouter.ts
var t = class {
	constructor(t = {}, n) {
		e(this, "defaultRoute", void 0), e(this, "currentThemeId", void 0), e(this, "onRouteChanged", void 0), e(this, "validRoutes", []), e(this, "_handleHashChange", () => {
			let e = this.parseUrlHash();
			e.theme && (this.currentThemeId = e.theme), this.onRouteChanged(e);
		});
		let r = n?.defaultRoute ?? t.defaultRoute ?? "home", i = n?.theme ?? t.initialTheme ?? "default", a = n?.routes ?? t.validRoutes ?? [], o = n?.onRouteChanged ?? t.onRouteChanged;
		this.defaultRoute = this._normalizeRoute(r), this.currentThemeId = this._normalizeTheme(i) || "default", this.onRouteChanged = o ?? (() => void 0), this.validRoutes = a.map((e) => e.trim().toLowerCase()), window.addEventListener("hashchange", this._handleHashChange);
	}
	redirect(e, t, n = "") {
		let r = this._normalizeTheme(t || this.currentThemeId), i = {
			route: this._normalizeRoute(e),
			theme: r,
			fragment: n.trim().replace(/^#/, "")
		};
		this.currentThemeId = r, localStorage.setItem("active_theme", r);
		let a = this._buildHash(i);
		return window.history.replaceState(null, "", a), i;
	}
	navigate(e, t, n, r = !1) {
		let i = this._normalizeTheme(t || this.currentThemeId), a = this._normalizeRoute(e), o = n?.trim().replace(/^#/, "") || "";
		if (!this.validRoutes.includes(a.toLowerCase()) && !r) {
			console.warn("[Router] Redirecting dynamic section anchor click to default page path.");
			let e = this.redirect(this.defaultRoute, i, a);
			this.onRouteChanged(e);
			return;
		}
		let s = {
			route: a,
			theme: i,
			fragment: o
		};
		window.history.pushState(null, "", this._buildHash(s)), this.currentThemeId = i, localStorage.setItem("active_theme", i), this.onRouteChanged(s);
	}
	parseUrlHash() {
		let e = window.location.hash.trim().replace(/^#/, ""), t = this._normalizeTheme(localStorage.getItem("active_theme"));
		if (!e) return console.log("[Router] Empty URL hash. Executing central auto-redirect to home launcher..."), this.redirect(this.defaultRoute, t);
		let [n, r = ""] = e.split("?"), i = n.trim().replace(/^\/+/, ""), a = new URLSearchParams(r).get("theme"), o = a ? this._normalizeTheme(a) : null, s = "", c = "", l = i.split("/").map((e) => e.trim()).filter(Boolean);
		if (l.length > 1) {
			let e = l[0], t = l.slice(1).join("/");
			a || this.validRoutes.includes(e.toLowerCase()) ? (s = e, c = t) : this.validRoutes.includes(t.toLowerCase()) ? (o = this._normalizeTheme(e), s = t) : (s = e, c = t);
		} else s = l[0] || i.trim();
		let u = this._normalizeRoute(s), d = this._safeDecode(c);
		if (!this.validRoutes.includes(u.toLowerCase())) return console.log(`[Router Live] Route "${u}" is unrecognized. Delegating central redirect.`), this.redirect(this.defaultRoute, o || t, u);
		let f = {
			route: u,
			theme: o || t || this.currentThemeId || "default",
			fragment: d
		};
		return this.currentThemeId = f.theme || this.currentThemeId, f.theme && localStorage.setItem("active_theme", f.theme), this._syncAddressBar(f, !0), f;
	}
	updateValidRoutes(e) {
		this.validRoutes = e.map((e) => e.trim().toLowerCase());
	}
	updateValidRoute(e) {
		this.validRoutes.push(e);
	}
	destroy() {
		window.removeEventListener("hashchange", this._handleHashChange);
	}
	_normalizeRoute(e) {
		return e.trim().replace(/^#/, "").replace(/^\/+/, "") || "home";
	}
	_normalizeTheme(e) {
		return (e || "").trim().replace(/^#/, "");
	}
	_buildHash(e) {
		let t = this._normalizeRoute(e.route), n = this._normalizeTheme(e.theme || this.currentThemeId) || "default", r = e.fragment?.trim().replace(/^#/, ""), i = `?theme=${encodeURIComponent(n)}`;
		return `#${t}${r ? `/${r}` : ""}${i}`;
	}
	_safeDecode(e) {
		try {
			return decodeURIComponent(e);
		} catch {
			return e;
		}
	}
	_syncAddressBar(e, t = !1) {
		let n = this._buildHash(e);
		window.location.hash !== n && (t ? window.history.replaceState(null, "", n) : window.history.pushState(null, "", n));
	}
};
e(t, "slot", "router");
export { t as HashRouter };
