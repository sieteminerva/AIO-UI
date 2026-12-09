import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/menu/Menu.kit.ts
var r = {
	"@container": {
		tagName: "aside",
		className: "sidebar"
	},
	"@menu": {
		tagName: "nav",
		className: "nav"
	},
	"@menu>brand": {
		tagName: "div",
		className: "brand",
		attrs: { src: "" }
	},
	"@menu>hamburger": {
		tagName: "button",
		className: "hamburger-btn",
		attrs: { "aria-label": "Toggle menu" }
	},
	"@menu>navigations": {
		tagName: "ul",
		className: "menus navigations"
	},
	"@menu>navigations>item": {
		tagName: "li",
		className: "item"
	},
	"@menu>actions": {
		tagName: "div",
		className: "actions"
	},
	"@menu>menus": {
		tagName: "ul",
		className: "menus"
	},
	"@menu>menus>item": {
		tagName: "li",
		className: "item"
	},
	"@menu>item>link": { tagName: "a" },
	"@menu>item>icon": {
		tagName: "i",
		className: "icon"
	}
};
// packages/components/menu/Menu.engine.ts
function i(e) {
	let t = Array.isArray(e?.navigations) ? e.navigations : e?.navigations ? [e.navigations] : [], n = e?.brand ? e.brand : t[0] ?? {
		label: "Brand",
		href: "#home"
	}, r = e?.brand ? t : t.slice(1), i = (e) => e?.className === "button" || !!e?.href?.includes("tel:"), a = Array.isArray(e?.actions) ? [...e.actions] : e?.actions ? [e.actions] : [], o = r.find(i);
	return o && !a.includes(o) && a.push(o), {
		brand: n,
		navigations: r.filter((e) => !i(e)),
		actions: a
	};
}
// packages/components/menu/Menu.ts
var a = class extends e {
	loading() {
		return t.create({
			shape: "row",
			gap: "1rem",
			children: [
				{
					shape: "bone",
					width: "5rem",
					height: "1.75rem"
				},
				{
					shape: "line",
					width: "3rem",
					count: 4
				},
				{
					shape: "bone",
					width: "2.5rem",
					height: "1.75rem"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "menu"), n(this, "name", "menu"), n(this, "stylesheet", "./Menu.css"), n(this, "isMenuOpened", !1), n(this, "hamburger", null), n(this, "navigations", null), n(this, "handleEscape", (e) => {
			e.key === "Escape" && this.closeSubmenus();
		}), n(this, "handleToggle", () => {
			this.isMenuOpened = !this.isMenuOpened;
			let e = !1;
			this.config.emit?.("builder:menu-toggle", {
				opened: this.isMenuOpened,
				element: this.hamburger,
				preventDefault: () => {
					e = !0;
				}
			}), e ? this.isMenuOpened = !this.isMenuOpened : this.setOpen(this.isMenuOpened);
		});
		let t = r, i = {
			themeId: "default",
			defaultRoute: "home",
			routes: [
				"home",
				"package",
				"gallery",
				"dashboard",
				"wizard"
			],
			emit: () => {},
			onNavigate(e) {
				return !!e;
			},
			namespace: null,
			position: "top",
			multilevel: null,
			...e,
			selectors: {
				...t,
				...e?.selectors || {}
			}
		};
		this.config = this.resolveConfig(i, e);
	}
	prepare(e, t) {
		let n = this.resolvePayload(e), r = this.render("@menu", n["@menu"]), i = this.render("@menu>brand", n["@menu>brand"]), a = this.render("@menu>hamburger", n["@menu>hamburger"]), o = this.render("@menu>navigations", n["@menu>navigations"]), s = this.render("@menu>actions", n["@menu>actions"]);
		if (i && r.appendChild(i), a && r.appendChild(a), o && (o.id = "primary-navigations", r.appendChild(o), a?.setAttribute("aria-controls", o.id)), s && r.appendChild(s), this.config.position === "left" || this.config.position === "right") {
			let t = this.render("@container", e);
			return t.appendChild(r), t;
		}
		return r;
	}
	resolvePayload(e) {
		let { brand: t, navigations: n, actions: r } = i(e);
		return {
			"@menu": e,
			"@menu>brand": t,
			"@menu>hamburger": {},
			"@menu>navigations": n,
			"@menu>navigations>item": null,
			"@menu>menus": null,
			"@menu>menus>item": null,
			"@menu>actions": r
		};
	}
	initialize(e) {
		let t = e ?? this.load("@menu");
		if (!t) return;
		let n = t.querySelector(".hamburger-btn"), r = t.querySelector(".navigations");
		n && r && (this.hamburger = n, this.navigations = r, n.removeEventListener("click", this.handleToggle), n.addEventListener("click", this.handleToggle), t.removeEventListener("keydown", this.handleEscape), t.addEventListener("keydown", this.handleEscape), this.setOpen(this.isMenuOpened));
	}
	setOpen(e) {
		this.navigations?.classList.toggle("open", e), this.hamburger?.classList.toggle("active", e), this.hamburger?.setAttribute("aria-expanded", e ? "true" : "false");
	}
	template(e, t, n, r) {
		switch (e) {
			case "@container":
				n.id && (t.id = n.id);
				break;
			case "@menu":
				t.dataset.position = this.config.position, this.config.multilevel && typeof this.config.multilevel.activation == "string" && (t.dataset.multilevel = this.config.multilevel.activation);
				break;
			case "@menu>brand":
				let e = this.render("@menu>item>link", n);
				e && t.appendChild(e);
				break;
			case "@menu>navigations":
				this.paintList(t, n, "@menu>navigations>item");
				break;
			case "@menu>menus":
				this.paintList(t, n, "@menu>menus>item");
				break;
			case "@menu>navigations>item":
			case "@menu>menus>item":
				this.paintItem(t, n);
				break;
			case "@menu>item>link":
				if (n?.className) for (let e of String(n.className).split(/\s+/).filter(Boolean)) t.classList.add(e);
				if (n?.src) {
					let e = document.createElement("img");
					e.src = n.src, e.alt = n.label || "logo", e.className = "logo", t.appendChild(e);
				} else n?.label && (t.textContent = n.label);
				if (n.title && (t.title = n.title), n?.icon) {
					let e = this.render("@menu>item>icon", n.icon);
					t.appendChild(e);
				}
				if (n?.attrs) for (let e in n.attrs) {
					if (!Object.hasOwn(n.attrs, e)) continue;
					let r = n.attrs[e];
					t.setAttribute(e, r);
				}
				n?.onClick && typeof n.onClick == "function" ? t.addEventListener("click", n.onClick) : this.bindNavigation(t, n?.href);
				break;
			case "@menu>item>icon":
				t.className = n;
				break;
			case "@menu>actions": {
				let e = Array.isArray(n) ? n : [];
				for (let n of e) {
					let e = this.render("@menu>item>link", n);
					e && (n.title && (e.title = n.title), e.classList.add("item"), t.appendChild(e));
				}
				break;
			}
			case "@menu>hamburger": if (r.tagName?.toLowerCase() === "button" && (t.type = "button"), t.setAttribute("aria-expanded", "false"), !t.firstChild) {
				let e = "http://www.w3.org/2000/svg", n = document.createElementNS(e, "svg");
				n.setAttribute("width", "24"), n.setAttribute("height", "24"), n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("fill", "none"), n.setAttribute("stroke", "currentColor"), n.setAttribute("stroke-width", "2"), n.setAttribute("aria-hidden", "true");
				let r = document.createElementNS(e, "path");
				r.setAttribute("d", "M3 12h18M3 6h18M3 18h18"), n.appendChild(r), t.appendChild(n);
			}
		}
	}
	childrenOf(e) {
		let t = this.config.multilevel?.property ?? "children", n = e?.[t];
		if (!n) return null;
		let r = Array.isArray(n) ? n : [n];
		return r.length ? r : null;
	}
	paintList(e, t, n) {
		let r = Array.isArray(t) ? t : t ? [t] : [];
		for (let t of r) {
			let r = this.render(n, t);
			r && e.appendChild(r);
		}
	}
	paintItem(e, t) {
		let n = this.childrenOf(t), r = this.config.multilevel?.activation ?? "hover";
		if (!n) {
			let n = this.render("@menu>item>link", t);
			n && e.appendChild(n);
			return;
		}
		e.classList.add("submenu"), e.classList.toggle("open", r === "always"), e.classList.toggle("closed", r !== "always"), n.some((e) => /\bis-active\b/.test(String(e?.className ?? ""))) && e.classList.add("is-active");
		let i = e.classList.contains("open"), a = this.render("@menu>item>link", {
			...t,
			icon: t?.icon ?? "icon arrow right",
			onClick: (n) => {
				n.preventDefault(), r !== "always" && this.toggleSubmenu(e), t?.onClick?.(n);
			}
		});
		if (!a) return;
		a.setAttribute("aria-haspopup", "true"), a.setAttribute("aria-expanded", String(i)), a.setAttribute("tabindex", "0"), a.setAttribute("role", "button"), a.addEventListener("keydown", (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), a.click());
		}), e.appendChild(a);
		let o = this.render("@menu>menus", n);
		o && e.appendChild(o);
	}
	toggleSubmenu(e) {
		let t = e.classList.toggle("open");
		e.classList.toggle("closed", !t), e.querySelector(":scope > a")?.setAttribute("aria-expanded", String(t));
	}
	closeSubmenus() {
		if (this.config.multilevel?.activation === "always") return;
		let e = this.load("@menu");
		for (let t of e?.querySelectorAll(".item.submenu.open") ?? []) t.classList.remove("open"), t.classList.add("closed"), t.querySelector(":scope > a")?.setAttribute("aria-expanded", "false");
	}
	navigate(e) {
		e && (window.location.hash = e.replace(/^#/, ""));
	}
	bindNavigation(e, t) {
		let n = (t || e.getAttribute("href") || this.config.defaultRoute || "home").trim();
		(n.includes(window.location.origin) || n.includes(window.location.host)) && n.includes("#") && (n = n.split("#").filter(Boolean).filter((e) => !e.includes("://") && !e.includes("localhost") && !e.includes(".com")).join("#").trim()), e.href = n.startsWith("#") ? n : `#${n}`, e.addEventListener("click", (e) => {
			if (e.preventDefault(), !n.includes("://") && !n.startsWith("//") && !n.startsWith("www.")) {
				let e = String(n).replace(/^#/, "").trim();
				e.includes(":") && (e = String(e.split(":")[0]).trim()), e.includes("?") && (e = String(e.split("?")[0]).trim());
				let t = e || "home";
				if (this.config.onNavigate(t) === !0) return;
				this.navigate(t);
			} else window.open(n, "_blank");
		});
	}
};
n(a, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			brand: { t: "any" },
			actions: {
				t: "list",
				of: { t: "any" }
			},
			navigations: {
				t: "list",
				single: !0,
				of: {
					t: "record",
					open: !0,
					of: {
						label: { t: "string" },
						href: { t: "string" },
						className: { t: "string" }
					}
				}
			}
		}
	},
	example: { navigations: [{
		label: "Home",
		href: "#home"
	}, {
		label: "Contact",
		href: "tel:+620000",
		className: "button"
	}] }
});
export { a as MenuBuilder };
