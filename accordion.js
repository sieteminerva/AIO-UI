import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/accordion/Accordion.ts
var r = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "bone",
					height: "3rem"
				},
				{
					shape: "line",
					count: 3
				},
				{
					shape: "bone",
					height: "3rem",
					count: 2
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "accordion"), n(this, "name", "accordion"), n(this, "stylesheet", "./Accordion.css"), n(this, "group", `accordion-${Math.random().toString(36).slice(2, 8)}`);
		let t = {
			themeId: "default",
			selectors: {
				"@accordion": {
					tagName: "div",
					className: "accordion"
				},
				"@accordion>section": { tagName: "details" },
				"@accordion>section>title": { tagName: "summary" },
				"@accordion>section>content": {
					tagName: "div",
					className: "content"
				}
			},
			namespace: null,
			emit: () => {},
			appearance: "default",
			autoClose: !1,
			expanded: !1,
			animation: !0
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e, t) {
		let n = (Array.isArray(e) ? e : [e]).filter(Boolean);
		return this.render("@accordion", n);
	}
	initialize() {}
	template(e, t, n) {
		switch (e) {
			case "@accordion": {
				let e = n, r = e.map((e) => this.render("@accordion>section", e));
				t.append(...r), this.behaviour(t, r, e);
				break;
			}
			case "@accordion>section":
				if (!n) return;
				let e = this.render("@accordion>section>title", n.title), r = this.render("@accordion>section>content", n.description);
				t.append(e, r);
				break;
			case "@accordion>section>title":
				t.textContent = n || "Untitled Header";
				break;
			case "@accordion>section>content": if (n instanceof HTMLElement) t.appendChild(n);
			else {
				let e = document.createElement("p");
				e.className = "desc", e.textContent = typeof n == "string" && n ? n : "Untitled Content", t.appendChild(e);
			}
		}
	}
	behaviour(e, t, n) {
		this.config.appearance !== "default" && (e.dataset.appearance = this.config.appearance);
		let r = this.config.animation;
		r === !1 ? e.dataset.animation = "none" : typeof r == "string" ? e.dataset.animation = r : r && typeof r == "object" && (e.dataset.animation = "custom", e.style.setProperty("--accordion-anim-in-name", r.in ?? "none")), t.forEach((e, t) => {
			this.config.autoClose && e.setAttribute("name", this.group), this.opens(t, n[t]) && e.setAttribute("open", "");
		});
	}
	opens(e, t) {
		let { expanded: n, autoClose: r } = this.config;
		if (n === !0) return !r || e === 0;
		if (!Array.isArray(n)) return !1;
		let i = this.keyOf(t);
		return i !== null && n.map(String).includes(i);
	}
	keyOf(e) {
		if (!e || typeof e != "object") return null;
		let t = e, n = t.id ?? t.key ?? t.title;
		return n == null ? null : String(n);
	}
};
n(r, "contract", {
	schema: {
		t: "list",
		single: !0,
		of: {
			t: "record",
			open: !0,
			of: {
				title: { t: "string" },
				description: { t: "string" }
			}
		}
	},
	example: [{
		title: "Shipping",
		description: "Delivered in two working days."
	}]
});
export { r as AccordionBuilder };
