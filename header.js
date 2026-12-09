import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/header/Header.kit.ts
var r = {
	"@header": {
		tagName: "header",
		className: "header"
	},
	"@header>icon": {
		tagName: "i",
		className: "icon"
	},
	"@header>title": {
		tagName: "h3",
		className: "title"
	},
	"@header>subtitle": {
		tagName: "p",
		className: "subtitle"
	},
	"@header>meta": {
		tagName: "div",
		className: "meta"
	},
	"@header>meta>item": { tagName: "span" },
	"@header>divider": {
		tagName: "span",
		className: "divider"
	}
}, i = {
	huge: "h2",
	medium: "h4",
	normal: "h3",
	small: "h5"
}, a = "normal";
function o(e) {
	return i[e] ?? i.normal;
}
var s = {
	author: "author",
	date: "datePublished",
	published: "datePublished",
	updated: "dateModified"
};
function c(e) {
	return s[e.toLowerCase()];
}
function l(e) {
	return !!e && typeof e == "object" && typeof e.textContent == "string" && typeof e.className == "string";
}
function u(e) {
	return typeof HTMLElement < "u" && e instanceof HTMLElement;
}
function d(e) {
	return !e || typeof e != "object" || Array.isArray(e) ? [] : Object.entries(e);
}
function f(e) {
	return typeof e == "string" ? e : l(e) ? e.textContent : "";
}
// packages/components/header/Header.ts
var p = {
	title: "--header-title-color",
	subtitle: "--header-subtitle-color",
	icon: "--header-accent-color",
	metadata: "--header-meta-color",
	block: "--header-surface-bg",
	border: "--header-surface-border"
}, m = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "circle",
						width: "1.5rem"
					}, {
						shape: "bone",
						width: "60%",
						height: "2rem"
					}]
				},
				{
					shape: "line",
					width: "40%"
				},
				{
					shape: "line",
					width: "70%"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "header"), n(this, "name", "header"), n(this, "stylesheet", "./Header.css"), n(this, "config", void 0);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: {
				...r,
				"@header>title": {
					...r["@header>title"],
					tagName: o(e.size)
				}
			},
			useDivider: !1,
			size: a,
			appearance: "normal",
			alignment: "left",
			iconPosition: "top",
			structuredData: !1,
			color: {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = e ?? {}, n = this.render("@header", t);
		if (!n) throw Error("[Builder:header] selector \"@header\" is missing");
		if (t.icon) {
			let e = this.render("@header>icon", t);
			e && n.appendChild(e);
		}
		if (t.title) {
			let e = this.render("@header>title", t);
			e && n.appendChild(e);
		}
		if (t.subtitle) {
			let e = this.render("@header>subtitle", t);
			e && n.appendChild(e);
		}
		let r = d(t.metadata);
		if (r.length) {
			let e = this.render("@header>meta", t);
			if (e) {
				for (let [t, n] of r) {
					if (u(n)) {
						e.appendChild(n);
						continue;
					}
					let r = this.render("@header>meta>item", {
						key: t,
						value: n
					});
					r && e.appendChild(r);
				}
				n.appendChild(e);
			}
		}
		if (this.config.useDivider) {
			let e = this.render("@header>divider", t);
			e && n.appendChild(e);
		}
		return this.load("@header");
	}
	template(e, t, n) {
		switch (e) {
			case "@header":
				t.dataset.size = this.config.size, t.dataset.appearance = this.config.appearance, t.dataset.alignment = this.config.alignment, this.config.structuredData && (t.setAttribute("itemscope", ""), t.setAttribute("itemtype", "https://schema.org/Article"));
				for (let [e, n] of Object.entries(this.config.color ?? {})) n && t.style.setProperty(p[e], n);
				break;
			case "@header>icon":
				t.setAttribute("aria-hidden", "true"), t.setAttribute("focusable", "false"), t.dataset.position = this.config.iconPosition, n?.icon && (t.className = `${n.icon} icon`);
				break;
			case "@header>title":
				t.textContent = n?.title ?? "", this.config.structuredData && t.setAttribute("itemprop", "headline");
				break;
			case "@header>subtitle":
				t.textContent = n?.subtitle ?? "";
				break;
			case "@header>meta>item": {
				let e = String(n?.key ?? ""), r = n?.value;
				if (e && t.classList.add(e), l(r) && r.className && t.classList.add(r.className), t.textContent = f(r), this.config.structuredData) {
					let n = c(e);
					n && t.setAttribute("itemprop", n);
				}
				break;
			}
			case "@header>divider": t.setAttribute("aria-hidden", "true");
		}
	}
	initialize() {}
};
n(m, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			title: {
				t: "string",
				req: !0
			},
			subtitle: { t: "string" },
			icon: { t: "string" },
			metadata: {
				t: "record",
				open: !0
			}
		}
	},
	example: {
		title: "Merawat kaos katun agar tidak melar",
		subtitle: "Example subtitle",
		icon: "user",
		metadata: {
			author: {
				textContent: "Oleh: Rina",
				className: "author"
			},
			date: "12 Januari 2026"
		}
	}
});
export { m as HeaderBuilder };
