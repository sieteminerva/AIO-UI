import { t as e } from "./dist-DXB8X9zX.js";
import { t } from "./InputModuleTypes-AYnCpt_6.js";
import { t as n } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as r } from "./defineProperty-s2S8BXUc.js";
import { n as i, t as a } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as o } from "./assertClassBrand-ScHe7f4E.js";
import { t as s } from "./classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/input/InputPicker/InputPicker.ts
var c = [
	"@picker",
	"@picker>trigger",
	"@picker>trigger>preview",
	"@picker>trigger>label",
	"@picker>menu",
	"@picker>menu>search",
	"@picker>menu>grid",
	"@picker>menu>grid>option",
	"@picker>menu>grid>option>preview",
	"@picker>menu>grid>option>name",
	"@picker>menu>empty",
	"@picker>value",
	"@picker>visual>icon",
	"@picker>visual>image",
	"@picker>visual>swatch"
], l = {
	"@picker": {
		tagName: "div",
		className: "picker"
	},
	"@picker>trigger": {
		tagName: "button",
		className: "trigger",
		attrs: { type: "button" }
	},
	"@picker>trigger>preview": {
		tagName: "span",
		className: "preview"
	},
	"@picker>trigger>label": {
		tagName: "span",
		className: "label"
	},
	"@picker>menu": {
		tagName: "div",
		className: "menu"
	},
	"@picker>menu>search": {
		tagName: "input",
		className: "search"
	},
	"@picker>menu>grid": {
		tagName: "div",
		className: "grid"
	},
	"@picker>menu>grid>option": {
		tagName: "button",
		className: "cell",
		attrs: { type: "button" }
	},
	"@picker>menu>grid>option>preview": {
		tagName: "span",
		className: "preview"
	},
	"@picker>menu>grid>option>name": {
		tagName: "span",
		className: "name"
	},
	"@picker>menu>empty": {
		tagName: "p",
		className: "empty"
	},
	"@picker>value": {
		tagName: "input",
		className: "value",
		attrs: { type: "hidden" }
	},
	"@picker>visual>icon": {
		tagName: "i",
		className: "icon"
	},
	"@picker>visual>image": {
		tagName: "img",
		className: "image"
	},
	"@picker>visual>swatch": {
		tagName: "span",
		className: "swatch"
	}
};
function u(e) {
	return (e ?? []).map((e) => typeof e == "string" ? {
		value: e,
		label: e
	} : {
		...e,
		value: String(e.value)
	});
}
var d = /* @__PURE__ */ new WeakMap(), f = /* @__PURE__ */ new WeakMap(), p = /* @__PURE__ */ new WeakMap(), m = /* @__PURE__ */ new WeakMap(), h = /* @__PURE__ */ new WeakMap(), g = /* @__PURE__ */ new WeakMap(), _ = /* @__PURE__ */ new WeakMap(), v = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new WeakMap(), C = /* @__PURE__ */ new WeakMap(), w = /* @__PURE__ */ new WeakSet(), T = /* @__PURE__ */ new WeakMap(), E = class extends e {
	constructor(e = {}) {
		super(), n(this, w), r(this, "builderId", "input-picker"), r(this, "name", "input-picker"), r(this, "stylesheet", "./InputPicker.css"), r(this, "config", void 0), i(this, d, []), i(this, f, !1), i(this, p, /* @__PURE__ */ new Map()), i(this, m, null), i(this, h, null), i(this, g, null), i(this, _, null), i(this, v, null), i(this, y, null), i(this, b, null), i(this, x, null), i(this, S, []), i(this, C, ""), i(this, T, (e) => {
			o(w, this, O).call(this) && a(m, this) && (a(m, this).contains(e.target) || this.close());
		}), this.config = this.resolveConfig({
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: l,
			kind: "icon",
			expanded: !1,
			searchable: !0,
			columns: 6,
			placeholder: "Choose…"
		}, e);
	}
	get value() {
		return [...a(d, this)];
	}
	select(e) {
		let t = Array.isArray(e) ? e : [e];
		s(d, this, a(f, this) ? [...new Set(t)] : t.slice(0, 1)), o(w, this, j).call(this);
	}
	prepare(e = {}) {
		s(S, this, u(e.options)), s(f, this, e.multiple === !0), s(C, this, e.placeholder || this.config.placeholder), s(d, this, o(w, this, P).call(this, e.value)), a(p, this).clear();
		let t = this.render("@picker", e);
		if (s(m, this, t), !this.config.expanded) {
			let n = this.render("@picker>trigger", e);
			s(_, this, this.render("@picker>trigger>preview", e)), s(g, this, this.render("@picker>trigger>label", e)), n.append(a(_, this), a(g, this)), n.setAttribute("aria-haspopup", "listbox"), n.setAttribute("aria-expanded", "false"), s(h, this, n), t.appendChild(n);
		}
		let n = this.render("@picker>menu", e);
		if (s(v, this, n), !this.config.expanded && a(h, this)) {
			n.setAttribute("popover", "manual");
			let e = "--field-dropdown-anchor";
			a(h, this).style.setProperty("anchor-name", e), n.style.setProperty("position-anchor", e);
		}
		if (this.config.searchable) {
			let t = this.render("@picker>menu>search", e);
			t.type = "search", t.placeholder = "Search here…", t.setAttribute("aria-label", `${e.title ?? "Pilihan"}: filter`), s(y, this, t), n.appendChild(t);
		}
		let r = this.render("@picker>menu>grid", e);
		for (let e of a(S, this)) {
			let t = this.render("@picker>menu>grid>option", e);
			t.dataset.value = e.value, t.setAttribute("role", "option");
			let n = this.render("@picker>menu>grid>option>preview", e), i = this.render("@picker>menu>grid>option>name", e);
			n.appendChild(o(w, this, M).call(this, e)), t.append(n, i), (e.label || e.value) && (t.title = e.label ?? e.value), a(p, this).set(e.value, t), r.appendChild(t);
		}
		let i = this.render("@picker>menu>empty", e);
		i.textContent = "No item found.", i.hidden = !0, s(b, this, i), n.append(r, i), t.appendChild(n);
		let c = this.render("@picker>value", e);
		return c.name = e.name || e.id || this.config.namespace || "picker", c.value = a(d, this).join(","), s(x, this, c), t.appendChild(c), o(w, this, j).call(this), t;
	}
	template(e, t, n) {
		switch (e) {
			case "@picker":
				t.dataset.kind = this.config.kind, t.dataset.expanded = String(this.config.expanded), t.style.setProperty("--picker-columns", String(this.config.columns));
				break;
			case "@picker>menu>grid>option>name":
				t.textContent = n?.label ?? n?.value ?? "";
				break;
			case "@picker>menu>grid>option>preview": {
				let e = n;
				e?.label && t.setAttribute("aria-label", e.label), t.setAttribute("aria-hidden", "true");
				break;
			}
			case "@picker>visual>icon":
				if (typeof n == "string" && n) {
					let e = n.split(/[.\s]+/).filter(Boolean);
					e.length && t.classList.add(...e);
				}
				break;
			case "@picker>visual>image":
				n?.src && (t.src = n.src, t.alt = n.label ?? n.value ?? "", t.loading = "lazy");
				break;
			case "@picker>visual>swatch":
				n?.color && t.style.setProperty("--picker-swatch", n.color);
				break;
			case "@picker>value": t.setAttribute("type", "hidden");
		}
	}
	initialize() {
		let e = a(m, this);
		e && (a(h, this)?.addEventListener("click", () => {
			this.config.expanded || (o(w, this, O).call(this) ? this.close() : this.open());
		}), a(v, this)?.addEventListener("click", (e) => {
			let t = e.target?.closest("[role='option']");
			t?.dataset.value !== void 0 && o(w, this, k).call(this, t.dataset.value);
		}), a(y, this)?.addEventListener("input", () => o(w, this, A).call(this, a(y, this)?.value ?? "")), a(v, this)?.addEventListener("keydown", (e) => {
			e.key !== "Escape" || this.config.expanded || (e.preventDefault(), this.close(), a(h, this)?.focus());
		}), document.addEventListener("pointerdown", a(T, this)), e.addEventListener("picker:destroy", () => {
			document.removeEventListener("pointerdown", a(T, this));
		}, { once: !0 }));
	}
	open() {
		a(v, this) && !this.config.expanded && (a(v, this).dataset.open = "true", a(h, this)?.setAttribute("aria-expanded", "true"), o(w, this, D).call(this, !0), a(y, this)?.focus());
	}
	close() {
		a(v, this) && !this.config.expanded && (delete a(v, this).dataset.open, a(h, this)?.setAttribute("aria-expanded", "false"), o(w, this, D).call(this, !1));
	}
};
function D(e) {
	let t = a(v, this);
	if (t && typeof t.showPopover == "function") try {
		e ? t.showPopover() : t.hidePopover();
	} catch {}
}
function O() {
	return a(v, this)?.dataset.open === "true";
}
function k(e) {
	a(f, this) ? s(d, this, a(d, this).includes(e) ? a(d, this).filter((t) => t !== e) : [...a(d, this), e]) : (s(d, this, [e]), this.close()), o(w, this, j).call(this), o(w, this, F).call(this);
}
function A(e) {
	let t = e.trim().toLowerCase(), n = 0;
	for (let e of a(S, this)) {
		let r = a(p, this).get(e.value);
		if (!r) continue;
		let i = `${e.label ?? ""} ${e.value}`.toLowerCase(), o = !t || i.includes(t);
		r.hidden = !o, o && (n += 1);
	}
	a(b, this) && (a(b, this).hidden = n > 0);
}
function j() {
	for (let [e, t] of a(p, this)) t.setAttribute("aria-selected", String(a(d, this).includes(e)));
	let e = a(S, this).find((e) => e.value === a(d, this)[0]);
	a(_, this) && (a(_, this).replaceChildren(), e && a(_, this).appendChild(o(w, this, M).call(this, e))), a(g, this) && (a(g, this).textContent = e ? a(d, this).length > 1 ? `${e.label ?? e.value} +${a(d, this).length - 1}` : e.label ?? e.value : a(C, this), a(g, this).classList.toggle("is-placeholder", !e)), a(x, this) && (a(x, this).value = a(d, this).join(",")), a(m, this)?.classList.toggle("is-empty", a(d, this).length === 0);
}
function M(e) {
	let t = this.config.kind;
	if (t === "swatch") return this.render("@picker>visual>swatch", e);
	if (t === "image" || t === "media") {
		let t = this.render("@picker>visual>image", e);
		if (!e.src) {
			let t = e.icon;
			return t ? this.render("@picker>visual>icon", t) : o(w, this, N).call(this, e);
		}
		return t;
	}
	let n = e.icon ?? e.value;
	return n ? this.render("@picker>visual>icon", n) : o(w, this, N).call(this, e);
}
function N(e) {
	let t = document.createElement("span");
	return t.className = "letter", t.textContent = (e.label ?? e.value).charAt(0).toUpperCase(), t;
}
function P(e) {
	return Array.isArray(e) ? e.map(String) : typeof e == "string" && e ? e.split(",").map((e) => e.trim()).filter(Boolean) : [];
}
function F() {
	let e = {
		value: a(d, this).join(","),
		values: this.value,
		name: a(x, this)?.name ?? ""
	};
	a(x, this)?.dispatchEvent(new Event("change", { bubbles: !0 })), a(m, this)?.dispatchEvent(new CustomEvent("picker:change", {
		detail: e,
		bubbles: !0
	})), this.config.emit?.("picker:change", e);
}
var I = [
	["view", "kind"],
	["column", "columns"],
	["expanded", "expanded"],
	["searchable", "searchable"],
	["placeholder", "placeholder"]
], L = /* @__PURE__ */ new WeakMap(), R = class {
	constructor(e) {
		i(this, L, void 0), s(L, this, e);
	}
	renderControl(e) {
		if (e.type !== "picker") return null;
		let t = e.config ?? {}, n = {};
		for (let [e, r] of I) {
			let i = t[e];
			i !== void 0 && (n[r] = i);
		}
		let r = {
			id: e.id,
			title: e.label,
			name: e.name || e.id,
			placeholder: e.placeholder,
			value: e.value,
			options: e.options ?? [],
			multiple: t.multiple === !0
		};
		return new E({
			...n,
			themeId: a(L, this).builderConfig.themeId || "default",
			namespace: a(L, this).builderConfig.namespace,
			emit: a(L, this).builderConfig.emit
		}).create({ content: r });
	}
}, z = I.map(([e]) => e), B = {
	id: t.picker,
	load: (e) => new R(e)
};
export { B as a, E as i, l as n, z as r, c as t };
