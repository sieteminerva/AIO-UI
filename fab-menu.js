import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/fab-menu/FabMenu.ts
var n = class extends e {
	constructor(e = {}) {
		super(), t(this, "builderId", "fab-menu"), t(this, "name", "fab-menu"), t(this, "stylesheet", "./FabMenu.css"), t(this, "config", void 0), t(this, "isMenuOpen", !1), t(this, "idleTimer", void 0);
		let n = {
			themeId: "default",
			container: null,
			position: "bottom-left",
			closeOnSelected: !0,
			duration: 1e4,
			closeIcon: "✕",
			displayIcon: "⚙️",
			selectors: {
				"@fab": {
					tagName: "div",
					className: "fab"
				},
				"@fab>panel": {
					tagName: "div",
					className: "panel"
				},
				"@fab>panel>title": {
					tagName: "span",
					className: "title"
				},
				"@fab>panel>item": {
					tagName: "button",
					className: "item option"
				},
				"@fab>panel>trigger": {
					tagName: "button",
					className: "trigger"
				}
			},
			namespace: null,
			emit: () => {}
		};
		this.config = this.resolveConfig(n, e);
	}
	prepare(e, t) {
		this._clearIdleTimer(), this.isMenuOpen = !1;
		let n = e instanceof HTMLElement, r = this.render("@fab"), i = this.render("@fab>panel", n ? [e] : e.actions), a = this.render("@fab>panel>title", n ? null : e.title);
		a && i && i?.prepend(a);
		let o = this.render("@fab>panel>trigger", this.config);
		return this.config.position.startsWith("bottom") ? (i && r?.appendChild(i), o && r?.appendChild(o)) : (o && r?.appendChild(o), i && r?.appendChild(i)), r;
	}
	template(e, t, n, r) {
		switch (e) {
			case "@fab":
				t.className = `fab ${this.config.position} ${r.className || ""}`.trim();
				break;
			case "@fab>panel":
				for (let e of n ?? []) {
					if (e instanceof HTMLElement) {
						t.appendChild(e);
						continue;
					}
					let n = this.render("@fab>panel>item", e);
					t.appendChild(n);
				}
				break;
			case "@fab>panel>title":
				t.textContent = (n || "MENU").toUpperCase();
				break;
			case "@fab>panel>item":
				t.type = n.type || "button", t.textContent = n.label || "Option", n.id && (t.id = n.id), n.isActive && t.classList.add("active"), n.className && (t.className = `${t.className} ${n.className}`.trim()), t.onclick = (e) => {
					n.onClick && n.onClick(e), this.config.closeOnSelected ? this.close() : this._resetIdleTimer();
				};
				break;
			case "@fab>panel>trigger": t.title = "Click for switching options", t.textContent = n.displayIcon;
		}
	}
	initialize() {
		let e = this.load("@fab>panel>trigger");
		e && (e.onclick = () => {
			this.isMenuOpen ? this.close() : this.open();
		});
	}
	open() {
		if (this.isMenuOpen) return;
		this.isMenuOpen = !0;
		let e = this.load("@fab>panel"), t = this.load("@fab>panel>trigger");
		e && e.classList.add("is-open"), t && (t.textContent = this.config.closeIcon), this._resetIdleTimer();
	}
	close() {
		if (!this.isMenuOpen) return;
		this.isMenuOpen = !1;
		let e = this.load("@fab>panel"), t = this.load("@fab>panel>trigger");
		e && e.classList.remove("is-open"), t && (t.textContent = this.config.displayIcon), this._clearIdleTimer();
	}
	unmount() {
		this._clearIdleTimer();
		let e = this.load("@fab>panel>trigger");
		e && (e.onclick = null), this.destroy();
	}
	_resetIdleTimer() {
		this._clearIdleTimer(), !this.config.duration || this.config.duration <= 0 || (this.idleTimer = window.setTimeout(() => {
			this.isMenuOpen && this.close();
		}, this.config.duration));
	}
	_clearIdleTimer() {
		this.idleTimer && (window.clearTimeout(this.idleTimer), this.idleTimer = void 0);
	}
};
t(n, "contract", {
	schema: {
		t: "union",
		of: [{ t: "element" }, {
			t: "record",
			open: !0,
			of: {
				title: { t: "string" },
				actions: {
					t: "list",
					of: {
						t: "union",
						of: [{ t: "element" }, {
							t: "record",
							open: !0
						}]
					}
				}
			}
		}]
	},
	example: {
		title: "Menu",
		actions: [{
			label: "WhatsApp",
			id: "wa",
			type: "button"
		}]
	}
});
export { n as FabMenuBuilder };
