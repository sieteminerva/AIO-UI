import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/mode-switcher/ModeSwitcher.ts
var r = class extends e {
	loading() {
		return t.create({
			shape: "row",
			gap: "0.5rem",
			children: [{
				shape: "bone",
				width: "2.5rem",
				height: "1.5rem"
			}, {
				shape: "line",
				width: "3rem"
			}]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "mode-switcher"), n(this, "name", "mode-switcher"), n(this, "stylesheet", "./ModeSwitcher.css"), n(this, "mode", "light"), n(this, "config", void 0), this.mode = this.getMode();
		let t = {
			themeId: "default",
			selectors: {
				"@mode-switcher": {
					tagName: "div",
					className: "mode-switcher"
				},
				"@mode-switcher>toggle": {
					tagName: "toggle",
					className: "toggle",
					attrs: {
						"data-theme-toggle": "",
						"aria-label": "Toggle theme"
					}
				},
				"@mode-switcher>track": {
					tagName: "span",
					className: "track"
				},
				"@mode-switcher>thumb": {
					tagName: "span",
					className: "thumb"
				},
				"@mode-switcher>label": {
					tagName: "span",
					className: "label"
				}
			},
			namespace: null,
			emit: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare() {
		return this.render("@mode-switcher");
	}
	template(e, t, n) {
		switch (e) {
			case "@mode-switcher":
				let e = this.render("@mode-switcher>toggle"), n = this.render("@mode-switcher>thumb"), r = this.render("@mode-switcher>track");
				n && r && r.appendChild(n);
				let i = this.render("@mode-switcher>label");
				e && (r && e.appendChild(r), i && e.appendChild(i)), e && t.appendChild(e);
				break;
			case "@mode-switcher>toggle":
				t.type = "button", t?.classList.toggle("is-dark", this.mode === "dark");
				break;
			case "@mode-switcher>thumb": break;
			case "@mode-switcher>track": break;
			case "@mode-switcher>label": t.textContent = this.mode === "dark" ? "Light" : "Dark";
		}
	}
	initialize() {
		let e = this.load("@mode-switcher>toggle"), t = this.load("@mode-switcher>label");
		e && t && e.addEventListener("click", (n) => {
			n.preventDefault(), this.mode = this.mode === "dark" ? "light" : "dark", document.documentElement.dataset.mode = this.mode, e?.classList.toggle("is-dark", this.mode === "dark"), t.textContent = this.mode === "dark" ? "Light" : "Dark", this.config.emit?.("modeChanged", {
				mode: this.mode,
				element: e
			});
		});
	}
	normalizeMode(e) {
		return e?.toLowerCase() === "dark" ? "dark" : "light";
	}
	getMode() {
		return this.normalizeMode(document.documentElement.dataset.mode);
	}
};
n(r, "contract", {
	schema: { t: "any" },
	example: {}
});
export { r as ModeSwitcherBuilder };
