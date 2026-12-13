import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as r } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as i, t as a } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as o } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as s } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/tab/Tab.ts
var c = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new WeakMap(), u = /* @__PURE__ */ new WeakMap(), d = /* @__PURE__ */ new WeakMap(), f = /* @__PURE__ */ new WeakMap(), p = /* @__PURE__ */ new WeakMap(), m = /* @__PURE__ */ new WeakMap(), h = /* @__PURE__ */ new WeakMap(), g = /* @__PURE__ */ new WeakSet(), _ = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [{
				shape: "row",
				gap: "0.5rem",
				children: [{
					shape: "bone",
					width: "6rem",
					height: "2.25rem",
					count: 3
				}]
			}, {
				shape: "bone",
				height: "10rem"
			}]
		});
	}
	constructor(e = {}) {
		super(), n(this, g), r(this, "builderId", "tab"), r(this, "name", "tab"), r(this, "stylesheet", "./Tab.css"), i(this, c, []), i(this, l, []), i(this, u, null), i(this, d, null), i(this, f, 0), i(this, p, void 0), i(this, m, 0), i(this, h, void 0), r(this, "currentTabIndex", 0), r(this, "uid", void 0), r(this, "_listenersTabChanged", []), r(this, "_listenersContentLoaded", []), r(this, "_boundKeyDownHandler", void 0);
		let t = {
			themeId: "default",
			container: null,
			menuPosition: "top",
			appearance: "default",
			maxMenuItems: 4,
			lazyload: !0,
			name: "tab-" + Math.random().toString(36).substring(7),
			minHeight: "400px",
			destroyPrevious: !1,
			active: 0,
			animation: !0,
			selectors: {
				"@container": {
					tagName: "div",
					className: "tab-widget-wrapper"
				},
				"@tab": {
					tagName: "div",
					className: "tab"
				},
				"@tab>menu": {
					tagName: "div",
					className: "menu"
				},
				"@tab>menu>item": {
					tagName: "button",
					className: "button"
				},
				"@tab>menu>item>label": {
					tagName: "span",
					className: "btn-label"
				},
				"@tab>menu>more": {
					tagName: "button",
					className: "button more"
				},
				"@tab>menu>more>icon": {
					tagName: "i",
					className: "icon three dots horizontal"
				},
				"@tab>menu>more-list": {
					tagName: "div",
					className: "more-list"
				},
				"@tab>body": {
					tagName: "div",
					className: "body"
				},
				"@tab>panel": {
					tagName: "div",
					className: "panel hidden"
				},
				"@tab>panel>content": {
					tagName: "div",
					className: "content"
				},
				"@tab>panel>content>eyebrow": {
					tagName: "span",
					className: "eyebrow"
				},
				"@tab>panel>content>title": {
					tagName: "h3",
					className: "title"
				},
				"@tab>panel>content>desc": {
					tagName: "p",
					className: "desc"
				},
				"@tab>footer": {
					tagName: "div",
					className: "footer"
				},
				"@tab>spinner": {
					tagName: "div",
					className: "spinner hidden"
				}
			},
			namespace: null,
			useFooter: !0,
			emit: () => {}
		};
		this.config = this.resolveConfig(t, e), this.uid = this.config.name;
	}
	set items(e) {
		Array.isArray(e) ? o(c, this, e.map((e) => e instanceof HTMLElement ? e : Object.freeze({ ...e }))) : console.error("TabBuilder validation failed: Items must be an array.");
	}
	prepare(e, t) {
		t && (this.config = this.resolveConfig(this.config, t));
		let n = e ?? { body: [] };
		return this.items = n.body || [], o(l, this, n.menu || []), this.currentTabIndex = 0, this.render("@tab", n);
	}
	template(e, t, n) {
		switch (e) {
			case "@tab": {
				t.classList.add("tab"), t.dataset.menu = this.config.menuPosition, this.config.appearance !== "default" && (t.dataset.appearance = this.config.appearance), this.applyAnimation(t), t.style.minHeight = this.config.minHeight, this.config.container instanceof HTMLElement && (t.id = this.config.container.id || t.id);
				let e = document.createDocumentFragment(), r = null;
				n.menu && Array.isArray(n.menu) && (r = this.render("@tab>menu", n.menu));
				let i = this.render("@tab>body", a(c, this)), o = this.render("@tab>spinner", null);
				o && i.appendChild(o);
				let s = null;
				n.footer && this.config.useFooter && (s = n.footer instanceof HTMLElement ? n.footer : this.render("@tab>footer", n.footer), i.appendChild(s)), this.config.menuPosition === "bottom" ? (e.appendChild(i), r && e.appendChild(r)) : (r && e.appendChild(r), e.appendChild(i)), t.appendChild(e);
				break;
			}
			case "@tab>menu":
				t.setAttribute("role", "tablist"), t.setAttribute("aria-label", "Tab Navigation"), n.forEach((e, n) => {
					if (e instanceof HTMLElement) {
						t.appendChild(e);
						return;
					}
					let r = this.render("@tab>menu>item", {
						meta: e,
						idx: n
					});
					if (typeof e == "object" && e && e.link) {
						let n = document.createElement("a");
						for (n.className = r.className, r.id && (n.id = r.id), n.href = e.link; r.firstChild;) n.appendChild(r.firstChild);
						Array.from(r.attributes).forEach((e) => {
							e.name !== "class" && e.name !== "id" && n.setAttribute(e.name, e.value);
						}), n.onclick = r.onclick, t.appendChild(n);
					} else t.appendChild(r);
				});
				break;
			case "@tab>menu>item": {
				let { meta: e, idx: r } = n;
				t.setAttribute("role", "tab"), t.setAttribute("aria-selected", "false"), t.setAttribute("tabindex", "-1"), t.id = this.buttonIdOf(r), t.setAttribute("aria-controls", this.panelIdOf(r));
				let i = this.render("@tab>menu>item>label", e);
				t.append(i), e.className && t.classList.add(...e.className.split(" ")), t.title = typeof e == "string" ? e : e.title || e.label || "";
				let a = typeof e == "object" && !!e && !!e.link;
				t.onclick = (e) => {
					a || e.preventDefault(), this.navigateTo(r);
				};
				break;
			}
			case "@tab>menu>item>label":
				t.textContent = typeof n == "string" ? n : (n.value ? n.value : n?.label) || "";
				break;
			case "@tab>body":
				n.forEach((e, n) => {
					let r = this.render("@tab>panel", {
						item: e,
						idx: n
					});
					t.appendChild(r);
				});
				break;
			case "@tab>panel": {
				let { item: e, idx: r } = n;
				t.setAttribute("role", "tabpanel"), t.setAttribute("aria-labelledby", this.buttonIdOf(r)), t.id = this.panelIdOf(r), e?.className && t.classList.add(...String(e.className).split(" ").filter(Boolean)), t.classList.add("hidden"), t.style.display = "none", this.config.lazyload || this._renderPanelContent(t, e, r);
				break;
			}
			case "@tab>panel>content":
				if (n.eyebrow) {
					let e = this.render("@tab>panel>content>eyebrow", n);
					t.appendChild(e);
				}
				if (n.title) {
					let e = this.render("@tab>panel>content>title", n);
					t.appendChild(e);
				}
				if (n.description) {
					let e = this.render("@tab>panel>content>desc", n);
					t.appendChild(e);
				}
				break;
			case "@tab>panel>content>eyebrow":
				t.textContent = n?.eyebrow || "";
				break;
			case "@tab>panel>content>title":
				t.textContent = n?.title || "";
				break;
			case "@tab>panel>content>desc":
				t.textContent = n?.description || "";
				break;
			case "@tab>footer": t.textContent = n;
		}
	}
	initialize() {
		let e = this.load("@tab>menu");
		e && (this._boundKeyDownHandler = (e) => this._handleKeyDown(e), e.addEventListener("keydown", this._boundKeyDownHandler), s(g, this, v).call(this, e));
		let t = this.resolve(this.config.active);
		this.navigateTo(t === -1 ? 0 : t), s(g, this, b).call(this);
	}
	_renderPanelContent(e, t, n) {
		if (e.dataset.loaded === "true") return;
		let r = t?.panel ? t.panel : t;
		if (r instanceof HTMLElement) e.append(r);
		else {
			let t = this.render("@tab>panel>content", r);
			e.appendChild(t);
		}
		e.dataset.loaded = "true", this.config.emit?.("tabs:content-loaded", {
			index: n,
			element: e
		});
		for (let t of this._listenersContentLoaded) t({
			index: n,
			element: e
		});
	}
	navigateTo(e) {
		let t = this.resolve(e);
		if (t < 0 || t >= a(c, this).length) return;
		let n = this.load("@tab>spinner");
		n && n.classList.remove("hidden"), this._handleChange(t), setTimeout(() => {
			n && n.classList.add("hidden");
		}, 150);
	}
	_handleChange(e) {
		let t = this.buttons(), n = this.panels();
		if (t[this.currentTabIndex]) {
			let e = t[this.currentTabIndex];
			e.classList.remove("active"), e.setAttribute("aria-selected", "false"), e.setAttribute("tabindex", "-1");
		}
		if (n[this.currentTabIndex] && this.leave(n[this.currentTabIndex]), this.currentTabIndex = e, t[e]) {
			let n = t[e];
			n.classList.add("active"), n.setAttribute("aria-selected", "true"), n.setAttribute("tabindex", "0"), document.activeElement && document.activeElement.parentElement === n.parentElement && n.focus();
		}
		if (n[e]) {
			let t = n[e];
			this.config.lazyload && this._renderPanelContent(t, a(c, this)[e], e), t.classList.remove("hidden"), t.style.display = "block";
		}
		if (this.config.emit && typeof this.config.emit == "function" && this.config.emit?.("elementChanged", {
			builder: this.builderId,
			type: "tab:changed",
			data: {
				index: e,
				name: this.config.name
			},
			element: n[e] || null
		}), this._listenersTabChanged.length) {
			let n = t[e], r = {
				index: e,
				label: n?.querySelector(".btn-label")?.textContent ?? "",
				title: n?.title ?? ""
			};
			for (let e of this._listenersTabChanged) e(r);
		}
		s(g, this, w).call(this);
	}
	applyAnimation(e) {
		let t = this.config.animation;
		t === !1 ? e.dataset.animation = "none" : t && typeof t == "object" && (e.dataset.animation = "custom", t.in && e.style.setProperty("--tab-anim-in", t.in), t.out && e.style.setProperty("--tab-anim-out", t.out));
	}
	buttonIdOf(e) {
		return a(l, this)[e]?.id || `tabbtn-${this.uid}-${e}`;
	}
	panelIdOf(e) {
		return a(c, this)[e]?.id || `tabpanel-${this.uid}-${e}`;
	}
	buttons() {
		let e = this.load("@tab>menu");
		return e ? Array.from(e.children).filter((e) => e instanceof HTMLElement && e.getAttribute("role") === "tab") : [];
	}
	panels() {
		let e = this.load("@tab>body");
		return e ? Array.from(e.children).filter((e) => e instanceof HTMLElement && e.classList.contains("panel")) : [];
	}
	resolve(e) {
		if (typeof e == "number") return e;
		let t = this.buttons();
		for (let n = 0; n < t.length; n += 1) {
			let r = t[n];
			if (r.id === e || r.getAttribute("aria-controls") === e || r.querySelector(".btn-label")?.textContent === e || r.title === e) return n;
		}
		return -1;
	}
	leave(e) {
		let t = () => {
			e.classList.add("hidden"), e.style.display = "none";
		}, n = () => {
			e.replaceChildren(), e.dataset.loaded = "false";
		};
		if (!this.config.destroyPrevious) {
			t();
			return;
		}
		if (!this.config.animation) {
			n(), t();
			return;
		}
		let r = !1, i = () => {
			r || (r = !0, e.removeEventListener("animationend", i), e.classList.remove("is-leaving"), n(), t());
		};
		e.classList.add("is-leaving"), e.addEventListener("animationend", i), setTimeout(i, 700);
	}
	_handleKeyDown(e) {
		let t = this.buttons();
		if (!t || !t.length) return;
		let n = this.currentTabIndex;
		if (this.config.menuPosition === "top" || this.config.menuPosition === "bottom") {
			if (e.key === "ArrowRight") n = (this.currentTabIndex + 1) % t.length;
			else if (e.key === "ArrowLeft") n = (this.currentTabIndex - 1 + t.length) % t.length;
			else if (e.key === "Home") n = 0;
			else if (e.key === "End") n = t.length - 1;
			else return;
		} else if (e.key === "ArrowDown") n = (this.currentTabIndex + 1) % t.length;
		else if (e.key === "ArrowUp") n = (this.currentTabIndex - 1 + t.length) % t.length;
		else if (e.key === "Home") n = 0;
		else if (e.key === "End") n = t.length - 1;
		else return;
		e.preventDefault(), this.navigateTo(n), t[n].focus();
	}
	onTabChanged(e) {
		typeof e == "function" && this._listenersTabChanged.push(e);
	}
	onContentLoaded(e) {
		typeof e == "function" && this._listenersContentLoaded.push(e);
	}
	unmount() {
		let e = this.load("@tab>menu");
		e && this._boundKeyDownHandler && e.removeEventListener("keydown", this._boundKeyDownHandler), a(p, this)?.disconnect(), o(p, this, void 0), a(m, this) && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(a(m, this)), o(m, this, 0), s(g, this, D).call(this), this._listenersTabChanged.length = 0, this._listenersContentLoaded.length = 0, this.destroy();
	}
};
function v(e) {
	let t = Math.max(1, Math.floor(this.config.maxMenuItems || 4));
	if (this.buttons().length <= t) return;
	let n = this.render("@tab>menu>more", null), r = this.render("@tab>menu>more-list", null);
	if (!n || !r) return;
	n.setAttribute("type", "button"), n.setAttribute("aria-haspopup", "true"), n.setAttribute("aria-expanded", "false"), n.setAttribute("aria-label", "More tabs"), n.hidden = !0;
	let i = this.render("@tab>menu>more>icon", null);
	i && n.appendChild(i), n.onclick = (e) => {
		e.preventDefault(), s(g, this, T).call(this);
	}, r.hidden = !0, r.setAttribute("role", "menu"), e.append(n, r), o(u, this, n), o(d, this, r), typeof ResizeObserver < "u" && (o(p, this, new ResizeObserver(() => s(g, this, y).call(this))), a(p, this).observe(e));
}
function y() {
	if (a(m, this)) return;
	let e = () => {
		o(m, this, 0), s(g, this, b).call(this);
	};
	typeof requestAnimationFrame == "function" ? o(m, this, requestAnimationFrame(e)) : e();
}
function b() {
	let e = this.load("@tab>menu");
	if (!e || !a(u, this) || !a(d, this)) return;
	let t = this.buttons(), n = Math.max(1, Math.floor(this.config.maxMenuItems || 4)), r = typeof getComputedStyle == "function" && getComputedStyle(e).flexDirection === "row";
	s(g, this, D).call(this);
	for (let e of t) e.classList.remove("is-folded");
	if (a(u, this).hidden = !0, o(f, this, 0), !r || t.length <= n || s(g, this, x).call(this, e, t) <= e.clientWidth) {
		s(g, this, w).call(this);
		return;
	}
	a(u, this).hidden = !1;
	let i = n;
	t.forEach((e, t) => e.classList.toggle("is-folded", t >= i)), o(f, this, i), s(g, this, C).call(this, t, i), s(g, this, w).call(this);
}
function x(e, t) {
	let n = getComputedStyle(e), r = parseFloat(n.columnGap || n.gap || "") || 0;
	return t.reduce((e, t) => e + s(g, this, S).call(this, t), 0) + r * Math.max(0, t.length - 1);
}
function S(e) {
	let t = e.querySelector(".btn-label"), n = getComputedStyle(e), r = [
		"paddingLeft",
		"paddingRight",
		"borderLeftWidth",
		"borderRightWidth"
	].reduce((e, t) => e + (parseFloat(n[t]) || 0), 0);
	return t ? t.scrollWidth + r : e.offsetWidth || r;
}
function C(e, t) {
	let n = a(d, this);
	n && (n.replaceChildren(), e.forEach((e, r) => {
		if (r < t) return;
		let i = document.createElement("button");
		i.type = "button", i.className = "more-item", i.dataset.index = String(r), i.textContent = e.querySelector(".btn-label")?.textContent ?? e.textContent ?? "", i.onclick = () => {
			this.navigateTo(r), s(g, this, D).call(this);
		}, n.appendChild(i);
	}));
}
function w() {
	let e = a(f, this) > 0 && this.currentTabIndex >= a(f, this);
	a(u, this)?.classList.toggle("active", e);
	for (let e of Array.from(a(d, this)?.children ?? [])) {
		let t = e;
		t.classList.toggle("active", Number(t.dataset.index) === this.currentTabIndex);
	}
}
function T() {
	a(d, this)?.hidden === !1 ? s(g, this, D).call(this) : s(g, this, E).call(this);
}
function E() {
	a(u, this) && a(d, this) && (a(d, this).hidden = !1, a(u, this).setAttribute("aria-expanded", "true"), o(h, this, (e) => {
		if (e.type === "keydown") {
			e.key === "Escape" && s(g, this, D).call(this);
			return;
		}
		let t = e.target;
		t && (a(d, this)?.contains(t) || a(u, this)?.contains(t)) || s(g, this, D).call(this);
	}), document.addEventListener("pointerdown", a(h, this)), document.addEventListener("keydown", a(h, this)));
}
function D() {
	a(d, this) && (a(d, this).hidden = !0, a(u, this)?.setAttribute("aria-expanded", "false"), a(h, this) && (document.removeEventListener("pointerdown", a(h, this)), document.removeEventListener("keydown", a(h, this)), o(h, this, void 0)));
}
r(_, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			menu: {
				t: "list",
				single: !0,
				of: {
					t: "record",
					open: !0,
					of: {
						label: { t: "string" },
						title: { t: "string" },
						id: { t: "string" },
						className: { t: "string" }
					}
				}
			},
			body: {
				t: "list",
				single: !0,
				of: {
					t: "record",
					open: !0,
					of: {
						panel: { t: "any" },
						body: { t: "any" }
					}
				}
			},
			footer: { t: "any" }
		}
	},
	example: {
		menu: [{
			label: "Overview",
			title: "Overview"
		}],
		body: [{ panel: {
			title: "Overview",
			description: "…"
		} }]
	}
});
export { _ as TabBuilder };
