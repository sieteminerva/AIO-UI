import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/pricing-card/PricingCard.ts
var r = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "line",
					width: "45%"
				},
				{
					shape: "bone",
					width: "40%",
					height: "2.5rem"
				},
				{
					shape: "line",
					count: 4
				},
				{
					shape: "bone",
					height: "2.75rem"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "pricing-card"), n(this, "name", "pricing-card"), n(this, "stylesheet", "./PricingCard.css"), n(this, "rawDataNode", null);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: {
				"@container": {
					tagName: "div",
					className: "row"
				},
				"@card": {
					tagName: "div",
					className: "card pricing",
					wrapper: ".column"
				},
				"@card>header": {
					tagName: "div",
					className: "header"
				},
				"@card>price": {
					tagName: "div",
					className: "item price-tag"
				},
				"@card>divider": {
					tagName: "hr",
					className: "divider"
				},
				"@card>body": {
					tagName: "div",
					className: "body"
				},
				"@card>body>item": {
					tagName: "li",
					className: "item"
				},
				"@card>actions": {
					tagName: "div",
					className: "actions"
				}
			}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e, t) {
		let n = this.render("@container", e);
		return (Array.isArray(e) ? e : [e]).forEach((e) => {
			let t = this.render("@card", e);
			n?.append(t.__outer);
		}), this.load("@container");
	}
	initialize() {}
	template(e, t, n) {
		if (e !== "@card" || n) switch (e) {
			case "@card":
				let e = t.__inner ? t.__inner : t;
				n.className && t.classList.add(...String(n.className).split(" "));
				let r = n.header ?? n.title;
				if (r) {
					let t = this.render("@card>header", r), n = this.render("@card>divider");
					e.append(t, n);
				}
				let i = n.body || [];
				if (i.length > 0) {
					let t = this.render("@card>body", i);
					e.append(t);
				}
				if (n.price !== void 0 && n.price !== null) {
					let t = this.render("@card>price", n.price), r = this.render("@card>actions", {
						featured: n.featured ?? String(n.className ?? "").split(" ").includes("is-featured"),
						label: n.action?.label ?? n.label,
						onClick: n.onClick
					}), i = this.render("@card>divider");
					i.style.marginBottom = "0", e.append(t, i, r);
				}
				break;
			case "@card>header":
				let a = document.createElement("span");
				a.textContent = n, t.appendChild(a);
				break;
			case "@card>body":
				let o = document.createElement("ul");
				o.className = "features";
				for (let e of n) {
					let t = this.render("@card>body>item", e);
					o.appendChild(t);
				}
				t.appendChild(o);
				break;
			case "@card>price":
				let s = `Mulai dari <strong>${new Intl.NumberFormat("id-ID", {
					style: "currency",
					currency: "IDR",
					currencyDisplay: "symbol"
				}).format(n)}</strong> / pax`;
				t.insertAdjacentHTML("afterbegin", s), t.style.marginBottom = "1.5em";
				break;
			case "@card>body>item":
				t.textContent = n?.title ?? "", n && n.className && t.classList.add(n.className);
				break;
			case "@card>actions": {
				let e = document.createElement("button");
				e.type = "button", e.className = "button", e.textContent = n?.label ?? "Pilih", n?.featured && e.classList.add("primary"), typeof n?.onClick == "function" && e.addEventListener("click", n.onClick), t.appendChild(e);
				break;
			}
		}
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
				header: { t: "string" },
				price: { t: "number" },
				body: {
					t: "list",
					of: {
						t: "record",
						open: !0,
						of: {
							title: { t: "string" },
							value: { t: "string" }
						}
					}
				},
				className: { t: "string" }
			}
		}
	},
	example: [{
		header: "Basic",
		price: 25e4,
		body: [{ title: "1 project" }]
	}]
});
export { r as PricingCardBuilder };
