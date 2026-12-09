import { n as e } from "./chunks/Dropdown-hVSGJUPi.js";
import { r as t } from "./chunks/FileUploader-DaAZG0MR.js";
import { i as n, n as r } from "./chunks/InputControls-D1SG1XXU.js";
import { a as i } from "./chunks/InputPicker-BIVLR-H-.js";
import { t as a } from "./chunks/dist-DXB8X9zX.js";
import { t as o } from "./chunks/dist-TpyrOWIZ.js";
import { t as s } from "./chunks/dist-C1fSMld-.js";
import { t as c } from "./chunks/InputModuleTypes-AYnCpt_6.js";
import { t as l } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as u } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as d, t as f } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as p } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as m } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/input/FieldTypes.ts
var h = [
	"placeholder",
	"name",
	"required",
	"disabled",
	"readonly"
], g = [
	"name",
	"value",
	"required",
	"disabled"
], _ = /* @__PURE__ */ "type.id.name.label.value.config.info.input.group.row.column.wide.span.condition.then.table.legend.description.infos.position.useLabel.display.editable.actions.popover.view.shape.error.loading.calculator.onFileSelected.attributes.thumbnail.maxUpload.maxFileSize.groupUnallowed.expanded.searchable.apiUrl.debounceDelay.onSelect.onMultiChange.dropdown.csv.options.multiple.steps.step.isLast.formId.modules".split("."), v = {
	text: {
		control: "@field>input",
		attributes: [
			...h,
			"maxlength",
			"minlength",
			"pattern",
			"autocomplete",
			"inputmode",
			"value"
		]
	},
	textarea: {
		control: "@field>textarea",
		attributes: [
			...h,
			"rows",
			"cols",
			"maxlength",
			"minlength"
		]
	},
	number: {
		control: "@field>input",
		attributes: [
			...h,
			"min",
			"max",
			"step",
			"inputmode",
			"value"
		]
	},
	select: {
		control: "@field>select",
		attributes: [
			"name",
			"required",
			"disabled",
			"multiple",
			"value"
		]
	},
	dropdown: {
		control: null,
		attributes: [
			"name",
			"required",
			"disabled",
			"value"
		]
	},
	picker: {
		control: null,
		attributes: [
			"name",
			"required",
			"disabled",
			"value"
		]
	},
	actions: {
		control: "@field>input",
		attributes: [...g]
	},
	checkbox: {
		control: "@field>checkbox",
		attributes: [...g, "checked"]
	},
	radio: {
		control: "@field>radio",
		attributes: [...g, "checked"]
	},
	range: {
		control: "@field>input",
		attributes: [
			...g,
			"min",
			"max",
			"step"
		]
	},
	date: {
		control: "@field>input",
		attributes: [
			...g,
			"min",
			"max"
		]
	},
	time: {
		control: "@field>input",
		attributes: [
			...g,
			"min",
			"max"
		]
	},
	"datetime-local": {
		control: "@field>input",
		attributes: [
			...g,
			"min",
			"max"
		]
	},
	file: {
		control: "@field>file",
		attributes: [
			"name",
			"required",
			"disabled",
			"accept",
			"multiple"
		]
	},
	color: {
		control: "@field>input",
		attributes: [...g]
	},
	email: {
		control: "@field>input",
		attributes: [
			...h,
			"maxlength",
			"minlength",
			"pattern",
			"inputmode",
			"value"
		]
	},
	password: {
		control: "@field>input",
		attributes: [
			...h,
			"maxlength",
			"minlength",
			"pattern",
			"value"
		]
	},
	url: {
		control: "@field>input",
		attributes: [
			...h,
			"maxlength",
			"pattern",
			"inputmode",
			"value"
		]
	},
	tel: {
		control: "@field>input",
		attributes: [
			...h,
			"maxlength",
			"pattern",
			"inputmode",
			"value"
		]
	},
	hidden: {
		control: "@field>input",
		attributes: [
			"name",
			"value",
			"required",
			"disabled"
		]
	}
};
function y(e) {
	return v[e ?? "text"] ?? v.text;
}
function b(e, t) {
	return y(e).attributes.includes(t);
}
function x(e, t) {
	let n = y(e), r = [], i = [], a = [];
	for (let e of Object.keys(t)) _.includes(e) ? a.push(e) : n.attributes.includes(e) ? r.push(e) : i.push(e);
	return {
		accepted: r,
		rejected: i,
		structural: a
	};
}
// packages/components/input/InputRegistry.ts
function S(e) {
	return typeof e.load == "function";
}
function C(e, t) {
	let n = e.filter(S), r = e.filter((e) => !S(e));
	if (!n.length) return {
		adapters: r,
		dispose: () => {}
	};
	let i = new s("input", n);
	return {
		adapters: [...i.resolveAll(t), ...r],
		dispose: () => i.unloadAll()
	};
}
var w = [
	{
		id: "dropdown",
		path: "@aio-ui/input/dropdown",
		export: "dropdownInputModule"
	},
	{
		id: "picker",
		path: "@aio-ui/input/picker",
		export: "pickerInputModule"
	},
	{
		id: "file",
		path: "@aio-ui/input/file-uploader",
		export: "fileUploaderInputModule"
	},
	{
		id: "controls",
		path: "@aio-ui/input/controls",
		export: "inputControlsInputModule"
	},
	{
		id: "popover",
		path: "@aio-ui/input",
		export: "popoverInputModule"
	}
];
function T(e, t) {
	if (!t?.length) return;
	let { adapters: n, dispose: r } = C(t, { builderConfig: { themeId: "default" } });
	for (let t of n) t.mount?.(e);
	r();
}
function E(e, t, n = "right", r) {
	if (!r?.length) return null;
	let { adapters: i, dispose: a } = C(r, { builderConfig: { themeId: "default" } }), o = i.find((e) => typeof e.renderActions == "function")?.renderActions?.(e, {
		actions: t,
		position: n
	}) ?? null;
	return a(), o;
}
function D(e, t) {
	if (!t?.length) return {};
	let { adapters: n, dispose: r } = C(t, { builderConfig: { themeId: "default" } }), i = n.find((e) => typeof e.getFiles == "function"), a = i?.getFiles ? i.getFiles(e) : {};
	return r(), a;
}
// packages/components/input/Missing.ts
function O(e, t = {}) {
	let { owner: n = "InputBuilder", seen: r, emit: i = null } = t, a = {
		builder: n,
		capability: e.capability,
		module: e.module,
		fix: e.fix,
		consequence: e.consequence,
		severity: e.severity
	};
	if (e.severity === "error") throw i?.("moduleMissing", a), Error(`[${n}] ${e.capability}: the "${e.module}" module is not in this builder's set, so ${e.consequence} Add it with ${e.fix}.`);
	r?.has(e.capability) || (r?.add(e.capability), console.warn(`[${n}] ${e.capability}: the "${e.module}" module is not in this builder's set, so ${e.consequence} Add it with ${e.fix}.`), i?.("moduleMissing", a));
}
// packages/components/input/Input.ts
var k = [
	"value",
	"checked",
	"placeholder",
	"required",
	"disabled",
	"readonly",
	"multiple",
	"accept",
	"min",
	"max",
	"minlength",
	"maxlength",
	"step",
	"pattern",
	"rows",
	"cols",
	"autocomplete",
	"inputmode"
], A = /* @__PURE__ */ new Set([
	"required",
	"disabled",
	"readonly",
	"multiple"
]), j = /* @__PURE__ */ new WeakMap(), M = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakMap(), P = /* @__PURE__ */ new WeakMap(), F = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakSet(), R = class extends a {
	loading() {
		return o.create({
			shape: "stack",
			children: [{
				shape: "line",
				width: "25%"
			}, {
				shape: "bone",
				height: "2.75rem"
			}]
		});
	}
	constructor(e = {}) {
		super(), l(this, L), u(this, "builderId", "input"), u(this, "name", "input"), u(this, "stylesheet", "./Input.css"), d(this, j, { type: "text" }), d(this, M, void 0), d(this, N, void 0), d(this, P, void 0), d(this, F, /* @__PURE__ */ new Set()), d(this, I, []);
		let t = {
			themeId: "default",
			selectors: {
				"@field": {
					tagName: "div",
					className: "field"
				},
				"@field>label": { tagName: "label" },
				"@field>input": { tagName: "input" },
				"@field>textarea": { tagName: "textarea" },
				"@field>select": { tagName: "select" },
				"@field>select>option": { tagName: "option" },
				"@field>checkbox": {
					tagName: "input",
					type: "checkbox",
					wrapper: ".switch.control"
				},
				"@field>radio": {
					tagName: "input",
					type: "radio"
				},
				"@field>toggle": {
					tagName: "input",
					wrapper: ".switch.control"
				},
				"@field>file": {
					tagName: "input",
					type: "file"
				},
				"@field>error": {
					tagName: "small",
					className: "error"
				},
				"@field>info": {
					tagName: "small",
					className: "info"
				}
			},
			namespace: null,
			emit: () => {},
			modules: null
		};
		if (this.config = this.resolveConfig(t, e), Array.isArray(this.config.modules)) {
			let e = this.config.modules, t = e.filter((e) => typeof e.load == "function");
			p(N, this, e.filter((e) => typeof e.load != "function")), p(M, this, t.length ? new s("input", t) : null);
		} else p(N, this, []), p(M, this, this.config.modules ?? new s("input", []));
		p(P, this, new Set(f(M, this)?.ids() ?? []));
	}
	resolvePayload(e) {
		let t = e ?? {}, n = this._sanitizeId(t.id || `input-${Math.random().toString(36).slice(2, 10)}`), r = {
			type: "text",
			placeholder: "",
			...t,
			id: n,
			label: t.label ?? "",
			config: {
				attributes: [],
				useLabel: !0,
				...t.config ?? {}
			}
		};
		return Array.isArray(r.options) && (r.options = r.options.map((e) => typeof e == "string" ? {
			value: e,
			label: e
		} : e)), !r.placeholder && r.label && (r.placeholder = r.type === "select" || r.type === "textarea" ? `Pilih ${r.label}` : `Isi ${r.label}`), r;
	}
	create(e) {
		let t = e?.content, n = e?.config;
		return super.create({ content: {
			...t,
			config: n
		} });
	}
	prepare(e, t) {
		p(j, this, this.resolvePayload(e));
		let n = f(j, this).config ?? {}, r = y(f(j, this).type);
		p(I, this, [...f(M, this)?.resolveAll(z.call(m(L, this))) ?? [], ...f(N, this)]), n.actions && !m(L, this, B).call(this, "renderActions") && m(L, this, H).call(this, "actions", c.controls, "@aio-ui/input/controls (inputControlsInputModule)", "the declared action buttons would never render.", "error");
		let i = this.render("@field", f(j, this)), a = Array.isArray(f(j, this).options) ? f(j, this).options : [], o = (f(j, this).type === "radio" || f(j, this).type === "checkbox") && a.length > 0, s = f(j, this).label, l = f(j, this).type === "checkbox" || f(j, this).type === "radio", u = n.position ?? (l ? "right" : void 0), d = s && n.useLabel !== !1 ? this.render("@field>label", {
			text: s,
			position: o ? "top" : u,
			id: o ? void 0 : f(j, this).id,
			required: !!(f(j, this).required ?? f(j, this).config?.required)
		}) : null;
		d && i.appendChild(d);
		let h = null;
		if (o) this.renderChoices(i);
		else for (let e of f(I, this)) {
			let t = e.renderControl?.(f(j, this), z.call(m(L, this)));
			if (t) {
				h = t;
				break;
			}
		}
		let g = !o && f(j, this).type === "radio" && m(L, this, U).call(this) ? "@field>toggle" : r.control;
		if (!o && !h && g && (h = this.render(g, f(j, this))), !o && !h && (h = g ? this.render("@field>input", f(j, this)) : this.render("@field>select", f(j, this)), !g)) {
			let e = String(f(j, this).type ?? ""), t = c[e] ?? e;
			m(L, this, H).call(this, e, t, `@aio-ui/input/${t} (${t}InputModule)`, "the field falls back to a native select over the same options.");
		}
		if (f(j, this).type === "file" && !m(L, this, B).call(this, "getFiles") && m(L, this, H).call(this, "file", c.file, "@aio-ui/input/file-uploader (fileUploaderInputModule)", "the field is a plain file input: no preview, and onFileSelected never fires."), h && this.applyAttributes(h, f(j, this)), h && n.loading === !0 && h.classList.add("loading"), n.editable === !0 && i.setAttribute("data-editable", "true"), h && (h.__outer ? i.appendChild(h.__outer) : i.appendChild(h)), h) {
			for (let e of f(I, this)) e.decorate?.(i, h, f(j, this), z.call(m(L, this)));
			n.popover && V.call(m(L, this)) && m(L, this, H).call(this, "popover", c.popover, "@aio-ui/input (popoverInputModule)", "config.popover is ignored and no anchor attaches to the control.");
		}
		if (n.error && (i.setAttribute("data-error", typeof n.error == "string" ? n.error : "true"), typeof n.error == "string" && i.appendChild(this.render("@field>error", n.error))), f(j, this).info) {
			let e = this.render("@field>info", f(j, this).info);
			i.appendChild(e);
		}
		return i;
	}
	template(e, t, n) {
		if (!n) return;
		let r = n.config;
		switch (e) {
			case "@field":
				r.display && t.setAttribute("data-display", r.display);
				break;
			case "@field>label":
				if (n.id && t.setAttribute("for", n.id), t.textContent = n.text, n.position && t.setAttribute("data-position", n.position), n.required) {
					let e = document.createElement("sup");
					e.className = "required", e.setAttribute("aria-hidden", "true"), e.textContent = "*", t.appendChild(e);
				}
				break;
			case "@field>checkbox":
				t.type = "checkbox";
				let e = document.createElement("div");
				e.className = "slider", e.setAttribute("data-shape", "round"), t.__outer.appendChild(e);
				break;
			case "@field>input":
				t.type = n.type || "text", t.autocomplete = "off";
				break;
			case "@field>textarea":
				t.rows = r.rows ?? 3;
				break;
			case "@field>select":
				let i = document.createElement("option");
				i.value = "", i.textContent = n.placeholder || "Pilih Opsi...", i.disabled = !0, i.selected = !0, t.appendChild(i);
				let a = n.options || [];
				for (let e of a) {
					let r = this.render("@field>select>option", {
						option: e,
						parentValue: n.value
					});
					t.appendChild(r), i.selected && r.hasAttribute("selected") && (i.selected = !1);
				}
				break;
			case "@field>radio":
				t.type = n.type, t.checked = n.checked === !0;
				break;
			case "@field>toggle": {
				let e = t;
				e.type = n.type === "radio" ? "radio" : "checkbox", e.checked = n.checked === !0;
				let r = document.createElement("div");
				r.className = "slider", r.setAttribute("data-shape", n.config?.shape ?? "round"), t.__outer.appendChild(r);
				break;
			}
			case "@field>file":
				t.type = "file", t.setAttribute("data-uploader", ""), t.setAttribute("data-view", `${r.view || "list"}`), t.setAttribute("data-render-thumbnail", `${r.thumbnail ?? "true"}`), r.csv === !0 && t.setAttribute("data-uploader-csv", "");
				break;
			case "@field>select>option":
				let o = t;
				o.value = n.option.value, o.textContent = n.option.label, n.parentValue !== void 0 && String(n.option.value) === String(n.parentValue) && o.setAttribute("selected", "selected");
				break;
			case "@field>error":
				t.textContent = n;
				break;
			case "@field>info": t.textContent = n;
		}
	}
	initialize(e, t, n) {
		let r = f(j, this).config?.popover;
		r && e && (e.querySelector("[popover]") || (r instanceof HTMLElement ? e.appendChild(r) : typeof r == "string" && e.insertAdjacentHTML("beforeend", r)));
	}
	renderChoices(e) {
		let t = f(j, this), n = t.config ?? {}, r = String(t.name || t.id), i = this.choiceValues();
		e.classList.add("choice"), e.setAttribute("role", t.type === "radio" ? "radiogroup" : "group"), (t.options ?? []).forEach((a, o) => {
			let s = typeof a == "string" ? a : String(a.value ?? ""), c = typeof a == "string" ? a : a.label ?? s, l = `${t.id}-${o}`, u = this.render("@field>radio", {
				type: t.type,
				checked: i.includes(s)
			});
			u.type = t.type === "checkbox" ? "checkbox" : "radio", u.id = l, u.name = r, u.value = s, u.checked = i.includes(s), n.disabled && (u.disabled = !0), n.required && (u.required = !0);
			let d = document.createElement("label");
			d.className = "choice-item", d.setAttribute("for", l);
			let f = document.createElement("span");
			f.className = "choice-label", f.textContent = c, d.append(u, f), e.appendChild(d);
		});
	}
	choiceValues() {
		let e = f(j, this).value;
		return Array.isArray(e) ? e.map(String) : typeof e == "string" ? e ? e.split(",").map((e) => e.trim()).filter(Boolean) : [] : e == null ? [] : [String(e)];
	}
	applyAttributes(e, t) {
		let n = t.config ?? {}, r = y(t.type).attributes;
		e.id = t.id, e.name = t.name ? String(t.name) : t.id;
		let i = (e) => t[e] === void 0 ? n[e] : t[e];
		for (let t of k) {
			if (!r.includes(t)) continue;
			let n = i(t);
			if (t === "value") n != null && "value" in e && (e.value = String(n));
			else if (t === "checked") e instanceof HTMLInputElement && (e.checked = !!n);
			else if (A.has(t)) {
				if (!n) continue;
				e.setAttribute(t, ""), t in e && (e[t] = !0);
			} else n != null && n !== "" && e.setAttribute(t, String(n));
		}
		e instanceof HTMLInputElement && e.type === "number" && !e.getAttribute("step") && (e.step = "any"), n?.attributes && Array.isArray(n.attributes) && n.attributes.forEach((t) => {
			t?.name && (typeof t.value == "function" && t.name.startsWith("on") ? e[t.name] = t.value : e.setAttribute(t.name, t.value));
		});
	}
	_sanitizeId(e) {
		return e.toLowerCase().trim().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
	}
};
function z() {
	return { builderConfig: this.config };
}
function B(e) {
	return f(I, this).some((t) => typeof t[e] == "function");
}
function V() {
	return f(P, this).size > 0 ? !f(P, this).has(c.popover) : f(I, this).length === 0;
}
function H(e, t, n, r, i = "warn") {
	O({
		capability: e,
		module: t,
		fix: n,
		consequence: r,
		severity: i
	}, {
		owner: "InputBuilder",
		seen: f(F, this),
		emit: this.config.emit
	});
}
function U() {
	let e = f(j, this).config ?? {};
	return String(e.view ?? "").toLowerCase() === "toggle";
}
u(R, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			type: { t: "string" },
			id: { t: "string" },
			name: { t: "string" },
			label: { t: "string" },
			placeholder: { t: "string" },
			required: { t: "boolean" }
		}
	},
	example: {
		type: "text",
		id: "email",
		label: "Email address",
		placeholder: "you@example.com"
	}
});
var W = /* @__PURE__ */ new WeakSet(), G = class {
	constructor() {
		l(this, W);
	}
	decorate(e, t, n) {
		let r = n.config?.popover;
		if (!r) return;
		let i = typeof r == "string" ? m(W, this, K).call(this, r) : r;
		if (!i) return;
		i.hasAttribute("popover") || i.setAttribute("popover", "manual");
		let a = "--field-dropdown-anchor";
		t.style.setProperty("anchor-name", a), i.style.setProperty("position-anchor", a), t.insertAdjacentElement("afterend", i), t.addEventListener("focus", () => {
			typeof HTMLElement.prototype.showPopover == "function" && i.showPopover();
		}), t.addEventListener("blur", (e) => {
			let n = e.relatedTarget;
			n && i.contains(n) ? i.addEventListener("blur", (e) => {
				let n = e.relatedTarget;
				if (i.contains(n) || n === t) return;
				let r = i.querySelector("textarea, input, select");
				r && "value" in t && (t.value = r.value, t.dispatchEvent(new Event("input", { bubbles: !0 })), t.dispatchEvent(new Event("change", { bubbles: !0 }))), typeof HTMLElement.prototype.hidePopover == "function" && i.hidePopover();
			}, {
				capture: !0,
				once: !0
			}) : typeof HTMLElement.prototype.hidePopover == "function" && i.hidePopover();
		});
	}
};
function K(e) {
	let t = document.createElement("div");
	return t.innerHTML = e.trim(), t.firstElementChild;
}
var q = {
	id: c.popover,
	load: () => new G()
}, J = {
	label: "",
	name: "",
	value: "",
	required: !1,
	disabled: !1
}, Y = class {
	static resolveMinMaxType(e, t) {
		if (!["min", "max"].includes(t)) return null;
		switch (e) {
			case "date": return "date";
			case "time": return "time";
			case "datetime-local": return "datetime-local";
			default: return "number";
		}
	}
	static buildSchemaForType(e = { content: {} }, t = {}) {
		let n = { ...e.content || {} }, r = { ...e.config || {} }, i = n.type || "text";
		n.type = i;
		let a = () => new R({ modules: t.modules }), o = {
			...J,
			...this.inputs[i],
			...n,
			...r,
			type: i
		}, s = String(n.id || n.name || n.label || i), c = s.toLowerCase().replace(/[\s_]+/g, "-"), l = {};
		for (let e in this.attributes) {
			let t = e, n = this.attributes[t];
			if (!n || !(t in o)) continue;
			let r = o[t], s = n.type;
			if (["min", "max"].includes(t)) {
				let e = this.resolveMinMaxType(i, t);
				e && (s = e);
			}
			let u = {
				type: s,
				id: `${c}-${n.name}`,
				label: n.label ?? n.name,
				value: r
			};
			n.options && (u.options = n.options), l[t] = {
				input: s,
				value: r,
				...n.config ? { config: n.config } : {},
				template: a().create({
					content: u,
					config: n.config
				})
			};
		}
		return {
			field: {
				content: n,
				config: r
			},
			template: a().create({
				content: n,
				config: r
			}),
			typeControl: a().create({ content: {
				type: "select",
				id: `${c}-type`,
				name: "type",
				label: "type",
				value: i,
				options: Object.keys(this.inputs)
			} }),
			attributes: l,
			type: i,
			id: s,
			label: String(n.label ?? s)
		};
	}
	static scan(e, t, n = []) {
		let r = x(e, t), i = r.rejected.filter((e) => n.includes(e)), a = r.rejected.filter((e) => !n.includes(e));
		return {
			type: e,
			accepted: [...r.accepted, ...i],
			rejected: a,
			structural: r.structural,
			ok: a.length === 0
		};
	}
	static scanUnallowedAttrs(e, t, n = []) {
		return this.scan(e, t, n).ok;
	}
	static create(e = [], t = {}) {
		return e.map((e) => this.buildSchemaForType(e, t));
	}
};
u(Y, "inputs", {
	text: {
		placeholder: "Enter text",
		maxlength: 255
	},
	textarea: {
		placeholder: "Enter your message",
		rows: 3,
		cols: 30
	},
	number: {
		placeholder: "Enter a number",
		value: 50,
		min: 0,
		max: 100,
		step: 1
	},
	select: {
		placeholder: "Select an option",
		range: "sheet_range",
		form: "form_id",
		multiple: !1
	},
	dropdown: {
		placeholder: "Select an option",
		range: "sheet_range",
		form: "form_id",
		multiple: !1
	},
	picker: {
		placeholder: "Select an option",
		multiple: !1
	},
	checkbox: {
		value: "default_value",
		checked: !1
	},
	radio: {
		value: "default_value",
		range: "sheet_range"
	},
	range: {
		value: 50,
		min: 0,
		max: 100,
		step: 1,
		orient: "horizontal"
	},
	actions: { config: { actions: ["editor"] } },
	date: {
		min: "yyyy-MM-dd",
		max: "yyyy-MM-dd"
	},
	time: {},
	"datetime-local": {
		min: "YYYY-MM-DDTHH:mm",
		max: "YYYY-MM-DDTHH:mm"
	},
	file: {
		accept: "image/*,.pdf",
		multiple: !1,
		"data-max-upload": 10,
		"data-max-file-size": 5,
		"data-group-unallowed": !0,
		"data-thumbnail": !0,
		"data-view": "thumbnails"
	},
	color: { value: "#000000" },
	email: { placeholder: "Enter email" },
	password: {
		placeholder: "Enter password",
		minlength: 8,
		maxlength: 255
	},
	url: {
		placeholder: "Enter URL",
		pattern: "https://.*"
	},
	tel: {
		placeholder: "Enter phone number",
		pattern: ""
	},
	hidden: { value: "hidden_value" }
}), u(Y, "attributes", {
	value: {
		name: "value",
		type: "text",
		value: ""
	},
	placeholder: {
		name: "placeholder",
		type: "text",
		value: ""
	},
	required: {
		name: "required",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	},
	disabled: {
		name: "disabled",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	},
	min: {
		name: "min",
		type: "number",
		value: ""
	},
	max: {
		name: "max",
		type: "number",
		value: ""
	},
	minlength: {
		name: "minlength",
		type: "number",
		value: ""
	},
	maxlength: {
		name: "maxlength",
		type: "number",
		value: ""
	},
	step: {
		name: "step",
		type: "number",
		value: 1
	},
	rows: {
		name: "rows",
		type: "number",
		value: 3
	},
	cols: {
		name: "cols",
		type: "number",
		value: 30
	},
	accept: {
		name: "accept",
		type: "text",
		value: ""
	},
	multiple: {
		name: "multiple",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	},
	checked: {
		name: "checked",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	},
	orient: {
		name: "orient",
		type: "text",
		value: "horizontal"
	},
	pattern: {
		name: "pattern",
		type: "text",
		value: ""
	},
	"data-max-upload": {
		name: "data-max-upload",
		label: "max upload",
		type: "number",
		value: 10
	},
	"data-max-file-size": {
		name: "data-max-file-size",
		label: "max file size",
		type: "number",
		value: 5
	},
	"data-view": {
		name: "data-view",
		type: "select",
		value: "thumbnails",
		options: ["thumbnails", "list"]
	},
	"data-group-unallowed": {
		name: "data-group-unallowed",
		label: "group unallowed",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	},
	"data-thumbnail": {
		name: "data-thumbnail",
		label: "display thumbnail",
		type: "checkbox",
		config: {
			view: "toggle",
			position: "left"
		},
		value: !1
	}
});
// packages/components/input/index.ts
var X = [
	e,
	i,
	t,
	r,
	q
], Z = X.map((e) => String(e.id));
export { X as INPUT_MODULE_DEFINITIONS, Z as INPUT_MODULE_DEFINITION_IDS, c as INPUT_MODULE_IDS, w as INPUT_MODULE_MANIFEST, _ as INPUT_STRUCTURAL_KEYS, v as INPUT_TYPE_REGISTRY, Y as InputAttributeBuilder, R as InputBuilder, n as collectFormValues, D as inputFilesOf, y as inputTypeOf, b as isInputAttributeAllowed, E as mountControls, T as mountInputModules, q as popoverInputModule, O as reportMissing, x as scanInputAttributes };
