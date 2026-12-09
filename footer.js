import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/footer/Footer.ts
function r(e) {
	let t = (e ?? "").trim();
	return t ? /^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i.test(t) ? t : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? `mailto:${t}` : /^[+]?[\d][\d\s\-()]{6,}$/.test(t) ? `tel:${t.replace(/[\s\-()]/g, "")}` : "#" : "#";
}
var i = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "row",
					gap: "1rem",
					children: [{
						shape: "bone",
						width: "28%",
						height: "1rem",
						count: 3
					}]
				},
				{
					shape: "row",
					gap: "1rem",
					children: [{
						shape: "line",
						width: "28%",
						count: 3
					}]
				},
				{
					shape: "row",
					gap: "1rem",
					children: [{
						shape: "line",
						width: "28%",
						count: 3
					}]
				},
				{
					shape: "line",
					width: "35%"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "footer"), n(this, "name", "footer"), n(this, "stylesheet", "./Footer.css"), n(this, "config", void 0);
		let t = {
			themeId: "default",
			useInfo: !0,
			useCopyright: !0,
			selectors: {
				"@footer": {
					tagName: "footer",
					className: "footer"
				},
				"@footer>brand": {
					tagName: "div",
					className: "brand"
				},
				"@footer>brand>header": {
					tagName: "h2",
					className: "header"
				},
				"@footer>brand>desc": {
					tagName: "p",
					className: "desc"
				},
				"@footer>row": {
					tagName: "div",
					className: "row"
				},
				"@footer>row>column": {
					tagName: "div",
					className: "column"
				},
				"@footer>row>column>logo": {
					tagName: "img",
					className: "logo"
				},
				"@footer>row>column>header": {
					tagName: "h2",
					className: "header"
				},
				"@footer>row>column>desc": {
					tagName: "p",
					className: "desc"
				},
				"@footer>row>column>list": {
					tagName: "ul",
					className: "unstyled-list"
				},
				"@footer>row>column>list>item": {
					tagName: "li",
					className: "item"
				},
				"@footer>socials": {
					tagName: "div",
					className: "socials"
				},
				"@footer>socials>item": {
					tagName: "a",
					className: "item"
				},
				"@footer>nav": {
					tagName: "nav",
					className: "navigations"
				},
				"@footer>nav>item": {
					tagName: "a",
					className: "link"
				},
				"@footer>copyright": {
					tagName: "div",
					className: "row bottom"
				}
			},
			namespace: null,
			appearance: "default",
			emit: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = e ?? {}, n = this.config.appearance ?? "default", r = this.render("@footer", t), i = Array.isArray(t.contacts) ? t.contacts : [], a = Object.entries(t.navigations ?? {}).filter((e) => Array.isArray(e[1]) && e[1].length > 0), o = (e) => {
			let t = this.render("@footer>row>column", e);
			if (!t) return null;
			if (e.logo) {
				let n = this.render("@footer>row>column>logo", e);
				n && t.appendChild(n);
			}
			if (e.title) {
				let n = this.render("@footer>row>column>header", e);
				n && t.appendChild(n);
			}
			if (e.description) {
				let n = this.render("@footer>row>column>desc", e);
				n && t.appendChild(n);
			}
			let n = Array.isArray(e.contacts) ? e.contacts : [];
			if (n.length) {
				let r = this.render("@footer>row>column>list", e);
				if (r) {
					for (let e of n) {
						let t = this.render("@footer>row>column>list>item", e);
						t && r.appendChild(t);
					}
					t.appendChild(r);
				}
			}
			return t;
		}, s = (e) => {
			if (!e.length) return;
			let n = this.render("@footer>row", t);
			if (n) {
				for (let t of e) {
					let e = o(t);
					e && n.appendChild(e);
				}
				r?.appendChild(n);
			}
		}, c = a.map(([e, t]) => ({
			title: e,
			contacts: t
		}));
		if (this.config.useInfo) {
			if (n === "formal") {
				let e = [];
				t.logo && e.push({ logo: t.logo }), e.push(...c), i.length && e.push({
					title: t.contactsTitle ?? "Contact",
					contacts: i
				}), s(e);
			} else if (n === "details") {
				let e = [];
				(t.logo || t.title || t.description || i.length) && e.push({
					logo: t.logo,
					title: t.title,
					description: t.description,
					contacts: i
				}), Array.isArray(t.columns) && e.push(...t.columns), e.push(...c), s(e);
			} else if (n === "default") {
				let e = (t.company ?? t.title ?? "").trim();
				if (e || t.description) {
					let n = this.render("@footer>brand", t);
					if (n) {
						if (e) {
							let r = this.render("@footer>brand>header", {
								...t,
								title: e
							});
							r && n.appendChild(r);
						}
						if (t.description) {
							let e = this.render("@footer>brand>desc", t);
							e && n.appendChild(e);
						}
						r?.appendChild(n);
					}
				}
			}
		}
		let l = Array.isArray(t.socials) ? t.socials : [], u;
		if (this.config.useInfo && l.length && (u = this.render("@footer>socials", t), u)) {
			for (let e of l) {
				let t = this.render("@footer>socials>item", e);
				t && u.appendChild(t);
			}
			n === "details" && a.length ? (this.load("@footer>row")?.lastElementChild)?.appendChild(u) : n !== "formal" && r?.appendChild(u);
		}
		let d;
		if (this.config.useInfo && (n === "default" || n === "simple") && a.length && (d = this.render("@footer>nav", t), d)) {
			for (let [, e] of a) for (let t of e) {
				let e = this.render("@footer>nav>item", t);
				e && d.appendChild(e);
			}
			n === "simple" && r?.appendChild(d);
		}
		if (this.config.useCopyright) {
			let e = this.render("@footer>copyright", t);
			e && (u && n === "formal" && e.appendChild(u), d && n === "default" && e.appendChild(d), r?.appendChild(e));
		} else u && n === "formal" ? r?.appendChild(u) : d && n === "default" && r?.appendChild(d);
		return this.load("@footer");
	}
	template(e, t, n) {
		if (n) switch (e) {
			case "@footer":
				n.id && (t.id = n.id), n.className && t.classList.add(...String(n.className).split(/\s+/).filter(Boolean)), t.dataset.appearance = this.config.appearance ?? "default";
				break;
			case "@footer>brand>header":
				t.textContent = n.title || n.header || "";
				break;
			case "@footer>brand>desc":
				t.textContent = n.description || "";
				break;
			case "@footer>nav>item": {
				let e = t;
				e.href = r(n.href ?? n.value), e.textContent = String(n.label ?? n.value ?? n.href ?? "");
				break;
			}
			case "@footer>row>column>logo": {
				let e = t;
				e.src = String(n.logo ?? ""), e.alt = String(n.title ?? ""), e.loading = "lazy", e.decoding = "async";
				break;
			}
			case "@footer>socials>item": {
				let e = t;
				e.href = r(n.href ?? n.value);
				let i = String(n.label ?? n.title ?? n.value ?? "");
				if (i && e.setAttribute("aria-label", i), n.title && (e.title = String(n.title)), n.icon) {
					let t = document.createElement("i");
					t.className = `${n.icon} icon`, t.setAttribute("aria-hidden", "true"), e.appendChild(t);
				} else i && (e.textContent = i);
				break;
			}
			case "@footer>row>column>header":
				t.textContent = n.title || n.header || "";
				break;
			case "@footer>row>column>desc":
				t.textContent = n.description || "";
				break;
			case "@footer>row>column>list>item": {
				let e = document.createElement("a");
				n.id && (e.id = n.id), n.className && (e.className = n.className), e.href = r(n.href ?? n.value);
				let i = n.label ?? n.value ?? n.href ?? "";
				if (e.textContent = String(i), i && (e.title = String(i)), n.icon) {
					let t = document.createElement("i");
					t.className = `${n.icon} icon`, t.setAttribute("aria-hidden", "true"), e.prepend(t);
				}
				t.appendChild(e);
				break;
			}
			case "@footer>copyright": {
				let e = document.createElement("p"), r = String((/* @__PURE__ */ new Date()).getFullYear()), i = (n.company ?? n.title ?? "").trim();
				e.textContent = n.copyright ? String(n.copyright).replace(/\{year\}/g, r).replace(/\{company\}/g, i) : `© ${r}${i ? ` ${i}` : ""}. All rights reserved.`, t.appendChild(e);
				break;
			}
		}
	}
	initialize() {}
};
n(i, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			columns: {
				t: "list",
				of: { t: "any" }
			},
			copyright: { t: "string" }
		}
	},
	example: {
		columns: [{
			title: "Product",
			description: "Built for teams",
			contacts: [{
				label: "Docs",
				href: "#docs"
			}]
		}],
		socials: [{
			icon: "instagram logo",
			label: "Instagram",
			href: "https://instagram.com"
		}],
		copyright: "© 2026 AIO"
	}
});
export { i as FooterBuilder };
