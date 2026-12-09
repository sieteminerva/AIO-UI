import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/section/Section.kit.ts
var r = {
	"@section": {
		tagName: "section",
		className: "section"
	},
	"@section>content": {
		tagName: "div",
		className: "section-column"
	},
	"@section>content>image": {
		tagName: "img",
		className: "section-image"
	},
	"@section>content>eyebrow": {
		tagName: "div",
		className: "section-eyebrow"
	},
	"@section>content>header": {
		tagName: "h2",
		className: "section-title"
	},
	"@section>content>desc": {
		tagName: "p",
		className: "section-desc"
	},
	"@section>content>actions": {
		tagName: "div",
		className: "section-actions"
	},
	"@section>content>actions>item": {
		tagName: "a",
		className: "section-cta"
	}
};
// packages/components/section/Section.engine.ts
function i(e) {
	let t = e;
	return !t || !Array.isArray(t) && typeof t == "object" && Object.keys(t).length === 0 ? [] : (Array.isArray(t) ? t : [t]).filter(Boolean).map((e) => {
		let t = typeof e.className == "string" ? e.className : void 0, n = e.blocks;
		return Array.isArray(n) ? {
			className: t,
			blocks: n.filter(Boolean)
		} : typeof HTMLElement < "u" && n instanceof HTMLElement ? {
			className: t,
			blocks: [],
			element: n
		} : e.eyebrow || e.title || e.description || e.image || e.imageUrl || e.actions ? {
			className: t,
			blocks: [e]
		} : {
			className: t,
			blocks: []
		};
	});
}
// packages/components/section/Section.ts
function a(e, t) {
	if (typeof t == "string") for (let n of t.split(/\s+/).filter(Boolean)) e.classList.add(n);
}
var o = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "line",
					width: "35%"
				},
				{
					shape: "bone",
					width: "65%",
					height: "2rem"
				},
				{
					shape: "line",
					count: 2
				},
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "bone",
						width: "7rem",
						height: "2.5rem",
						count: 2
					}]
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "section"), n(this, "name", "section"), n(this, "stylesheet", "./Section.css"), n(this, "config", void 0);
		let t = {
			themeId: "default",
			selectors: r,
			namespace: null,
			emit: () => {},
			id: "",
			className: ""
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = this.render("@section", e);
		for (let n of i(e)) {
			let e = this.render("@section>content", n);
			if (e) {
				n.element && e.appendChild(n.element);
				for (let t of n.blocks) {
					if (t.imageUrl ?? t.image) {
						let n = this.render("@section>content>image", t);
						n && e.appendChild(n);
					}
					if (t.eyebrow) {
						let n = this.render("@section>content>eyebrow", t);
						n && e.appendChild(n);
					}
					if (t.title) {
						let n = this.render("@section>content>header", t);
						n && e.appendChild(n);
					}
					if (t.description) {
						let n = this.render("@section>content>desc", t);
						n && e.appendChild(n);
					}
					let n = Array.isArray(t.actions) ? t.actions : [];
					if (n.length) {
						let r = this.render("@section>content>actions", t);
						if (r) {
							for (let e of n) {
								let t = this.render("@section>content>actions>item", e);
								t && r.appendChild(t);
							}
							e.appendChild(r);
						}
					}
				}
				t?.appendChild(e);
			}
		}
		return this.load("@section");
	}
	template(e, t, n) {
		switch (e) {
			case "@section":
				this.config.id && (t.id = this.config.id), a(t, this.config.className);
				break;
			case "@section>content":
				n?.className && a(t, n.className);
				break;
			case "@section>content>image": {
				let e = t;
				e.src = encodeURI(n?.imageUrl ?? n?.image ?? ""), e.alt = n?.alt || n?.title || "", e.loading = "lazy", e.decoding = "async";
				break;
			}
			case "@section>content>eyebrow":
				t.textContent = n?.eyebrow ?? "";
				break;
			case "@section>content>header":
				t.textContent = n?.title ?? "";
				break;
			case "@section>content>desc":
				t.textContent = n?.description ?? "";
				break;
			case "@section>content>actions>item": t.textContent = n?.label ?? "", n?.href ? t.setAttribute("href", n.href) : (t.setAttribute("role", "button"), t.tabIndex = 0, typeof n?.onClick == "function" && t.addEventListener("click", n.onClick));
		}
	}
	initialize() {}
};
n(o, "contract", {
	schema: {
		t: "list",
		single: !0,
		of: {
			t: "record",
			open: !0,
			of: {
				className: { t: "string" },
				blocks: {
					t: "list",
					of: {
						t: "record",
						open: !0,
						of: {
							imageUrl: { t: "string" },
							image: { t: "string" },
							alt: { t: "string" },
							eyebrow: { t: "string" },
							title: { t: "string" },
							description: { t: "string" },
							actions: {
								t: "list",
								of: {
									t: "record",
									open: !0,
									of: {
										label: {
											t: "string",
											req: !0
										},
										href: { t: "string" },
										value: { t: "string" }
									}
								}
							}
						}
					}
				}
			}
		}
	},
	example: [{
		className: "hero",
		blocks: [{
			eyebrow: "New",
			title: "Built for teams",
			description: "…"
		}]
	}]
});
export { o as SectionBuilder };
