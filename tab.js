import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/tab/Tab.ts
var o = /* @__PURE__ */ new WeakMap(), s = /* @__PURE__ */ new WeakMap(), c = class extends e {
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
		super(), n(this, "builderId", "tab"), n(this, "name", "tab"), n(this, "stylesheet", "./Tab.css"), r(this, o, []), r(this, s, []), n(this, "currentTabIndex", 0), n(this, "uid", void 0), n(this, "_listenersTabChanged", []), n(this, "_listenersContentLoaded", []), n(this, "_boundKeyDownHandler", void 0);
		let t = {
			themeId: "default",
			container: null,
			menuPosition: "top",
			appearance: "default",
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
		Array.isArray(e) ? a(o, this, e.map((e) => e instanceof HTMLElement ? e : Object.freeze({ ...e }))) : console.error("TabBuilder validation failed: Items must be an array.");
	}
	prepare(e, t) {
		t && (this.config = this.resolveConfig(this.config, t));
		let n = e ?? { body: [] };
		return this.items = n.body || [], a(s, this, n.menu || []), this.currentTabIndex = 0, this.render("@tab", n);
	}
	template(e, t, n) {
		switch (e) {
			case "@tab": {
				t.classList.add("tab"), t.dataset.menu = this.config.menuPosition, this.config.appearance !== "default" && (t.dataset.appearance = this.config.appearance), this.applyAnimation(t), t.style.minHeight = this.config.minHeight, this.config.container instanceof HTMLElement && (t.id = this.config.container.id || t.id);
				let e = document.createDocumentFragment(), r = null;
				n.menu && Array.isArray(n.menu) && (r = this.render("@tab>menu", n.menu));
				let a = this.render("@tab>body", i(o, this)), s = this.render("@tab>spinner", null);
				s && a.appendChild(s);
				let c = null;
				n.footer && this.config.useFooter && (c = n.footer instanceof HTMLElement ? n.footer : this.render("@tab>footer", n.footer), a.appendChild(c)), this.config.menuPosition === "bottom" ? (e.appendChild(a), r && e.appendChild(r)) : (r && e.appendChild(r), e.appendChild(a)), t.appendChild(e);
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
		e && (this._boundKeyDownHandler = (e) => this._handleKeyDown(e), e.addEventListener("keydown", this._boundKeyDownHandler));
		let t = this.resolve(this.config.active);
		this.navigateTo(t === -1 ? 0 : t);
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
		if (t < 0 || t >= i(o, this).length) return;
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
			this.config.lazyload && this._renderPanelContent(t, i(o, this)[e], e), t.classList.remove("hidden"), t.style.display = "block";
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
	}
	applyAnimation(e) {
		let t = this.config.animation;
		t === !1 ? e.dataset.animation = "none" : t && typeof t == "object" && (e.dataset.animation = "custom", t.in && e.style.setProperty("--tab-anim-in", t.in), t.out && e.style.setProperty("--tab-anim-out", t.out));
	}
	buttonIdOf(e) {
		return i(s, this)[e]?.id || `tabbtn-${this.uid}-${e}`;
	}
	panelIdOf(e) {
		return i(o, this)[e]?.id || `tabpanel-${this.uid}-${e}`;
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
		e && this._boundKeyDownHandler && e.removeEventListener("keydown", this._boundKeyDownHandler), this._listenersTabChanged.length = 0, this._listenersContentLoaded.length = 0, this.destroy();
	}
};
n(c, "contract", {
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
export { c as TabBuilder };
