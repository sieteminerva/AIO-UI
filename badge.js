import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/badge/Badge.kit.ts
var r = {
	"@container": {
		tagName: "div",
		className: "badge-widget"
	},
	"@badge": {
		tagName: "div",
		className: "badge"
	},
	"@badge>item": {
		tagName: "div",
		className: "badge-item"
	},
	"@badge>item>label": {
		tagName: "span",
		className: "badge-label"
	},
	"@badge>item>desc": {
		tagName: "p",
		className: "badge-desc"
	}
};
// packages/components/badge/Badge.engine.ts
function i(e) {
	if (!e) return [];
	if (Array.isArray(e)) return e.filter(Boolean);
	if (typeof e == "object") {
		if (Array.isArray(e.items)) return e.items.filter(Boolean);
		if (e.label || e.description) return [e];
	}
	return [];
}
// packages/components/badge/Badge.ts
var a = class extends e {
	loading() {
		return t.create({
			shape: "row",
			gap: "0.5rem",
			children: [{
				shape: "bone",
				width: "5rem",
				height: "1.5rem",
				count: 3
			}]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "badge"), n(this, "name", "badge"), n(this, "stylesheet", "./Badge.css"), n(this, "config", void 0);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: r,
			emphasis: !1
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = i(e), n = this.render("@container", { count: t.length }), r = this.render("@badge", { count: t.length });
		for (let e of t) {
			let t = this.render("@badge>item", e);
			if (t) {
				if (e.label) {
					let n = this.render("@badge>item>label", e);
					n && t.appendChild(n);
				}
				if (e.description) {
					let n = this.render("@badge>item>desc", e);
					n && t.appendChild(n);
				}
				r?.appendChild(t);
			}
		}
		return n && r && n.appendChild(r), this.load("@container");
	}
	template(e, t, n) {
		switch (e) {
			case "@container":
				this.config.emphasis && t.classList.add("is-emphasis");
				break;
			case "@badge>item>label":
				t.textContent = n?.label ?? "";
				break;
			case "@badge>item>desc": t.textContent = n?.description ?? "";
		}
	}
	initialize() {}
};
n(a, "contract", {
	schema: {
		t: "list",
		single: !0,
		of: {
			t: "record",
			open: !0,
			of: {
				label: { t: "string" },
				description: { t: "string" }
			}
		}
	},
	example: [{
		label: "New",
		description: "This week"
	}],
	legacy: [{
		from: "items",
		to: "",
		reason: "pre-0.3 wrapped the list in { items }"
	}]
});
export { a as BadgeBuilder };
