import { t as e } from "./dist-DXB8X9zX.js";
import { t } from "./InputModuleTypes-AYnCpt_6.js";
import { t as n } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as r } from "./defineProperty-s2S8BXUc.js";
import { n as i, t as a } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as o } from "./assertClassBrand-ScHe7f4E.js";
import { t as s } from "./classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/input/FormValues.ts
var c = /* @__PURE__ */ new Set([
	"file",
	"submit",
	"button",
	"reset",
	"image"
]);
function l(e, t = {}) {
	let n = Array.from(typeof HTMLFieldSetElement < "u" && e instanceof HTMLFieldSetElement || e instanceof HTMLFormElement ? e.elements : e.querySelectorAll("input, select, textarea")), r = [];
	for (let e of n) e && e.name && (c.has(e.type) || e.disabled || (e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? r.push({
		name: e.name,
		kind: "toggle",
		toggle: e.type,
		value: e.value,
		checked: e.checked
	}) : e instanceof HTMLSelectElement && e.multiple ? r.push({
		name: e.name,
		kind: "field",
		toggle: null,
		value: Array.from(e.selectedOptions).map((e) => e.value),
		checked: !0
	}) : r.push({
		name: e.name,
		kind: "field",
		toggle: null,
		value: e.value,
		checked: !0
	})));
	return t.excludeEmpty ? u(f(r)) : f(r);
}
function u(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== "" && r !== !1 && (Array.isArray(r) && r.length === 0 || (t[n] = r));
	return t;
}
function d(e) {
	return e.value === "on" || e.value;
}
function f(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = t.get(n.name);
		e ? e.push(n) : t.set(n.name, [n]);
	}
	let n = {};
	for (let [e, r] of t) {
		let t = r.filter((e) => e.kind === "field"), i = r.filter((e) => e.kind === "toggle");
		if (t.length) {
			n[e] = t[t.length - 1].value;
			continue;
		}
		let a = i.filter((e) => e.toggle === "radio"), o = i.filter((e) => e.toggle === "checkbox"), s = i.filter((e) => e.checked);
		a.length ? s.length && (n[e] = d(s[0])) : n[e] = o.length === 1 ? o[0].checked ? d(o[0]) : !1 : s.map(d);
	}
	return n;
}
// packages/components/input/InputControls/InputControls.ts
var p = "input, select, textarea", m = 1200, h = /* @__PURE__ */ new Set([
	"text",
	"search",
	"url",
	"tel",
	"email",
	"password",
	"number",
	"date",
	"month",
	"week",
	"time",
	"datetime-local"
]), g = /* @__PURE__ */ new Set([
	"button",
	"submit",
	"reset",
	"image",
	"hidden"
]), _ = /* @__PURE__ */ new WeakMap(), v = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakSet(), x = class extends e {
	constructor(e) {
		super(), n(this, b), r(this, "builderId", "input-controls"), r(this, "name", "input-controls"), r(this, "stylesheet", "./InputControls.css"), i(this, _, /* @__PURE__ */ new WeakMap()), i(this, v, /* @__PURE__ */ new WeakSet()), i(this, y, /* @__PURE__ */ new WeakSet());
		let t = {
			themeId: "default",
			namespace: null,
			selectors: {
				"@controls": {
					tagName: "div",
					className: "controls"
				},
				"@controls>add": {
					tagName: "button",
					className: "add",
					icon: "icon plus"
				},
				"@controls>delete": {
					tagName: "button",
					className: "delete",
					icon: "icon trash"
				},
				"@controls>save": {
					tagName: "button",
					className: "save",
					icon: "icon checkmark"
				},
				"@controls>edit": {
					tagName: "button",
					className: "edit",
					icon: "icon edit"
				},
				"@controls>copy": {
					tagName: "button",
					className: "copy",
					icon: "icon copy file"
				},
				"@controls>search": {
					tagName: "button",
					className: "search",
					icon: "icon search"
				},
				"@controls>custom": {
					tagName: "button",
					className: "custom"
				}
			},
			emit: null
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = e, n = t.actions ?? [], r = t.position, i = t.input ?? null, a = t.scope ?? t.parentElement ?? null, s = this.render("@controls", r);
		s.__payload = {
			actions: n,
			scope: a,
			input: i
		}, a && o(b, this, I).call(this, a, n);
		for (let e of n) {
			let t = `@controls>${e.type === "remove" ? "delete" : e.type}`, n = this.render(t, {
				scope: a,
				parentElement: a,
				input: i,
				action: e
			});
			s.appendChild(n);
		}
		return s.querySelectorAll("button").forEach((e) => {
			e.type = "button";
		}), s;
	}
	template(e, t, n, r) {
		switch (e) {
			case "@controls":
				typeof n == "string" && n && t.setAttribute("position", n);
				break;
			default:
				let e = t, { action: i } = n;
				if (e.title = "Click to " + i.label, e.type = "button", i?.label && (e.textContent = i.label), i.icon || r?.icon) {
					let t = document.createElement("i");
					t.className = i.icon || r?.icon, e.appendChild(t);
				}
				e.__payload = n;
		}
	}
	initialize(e, t) {
		if (!e) return;
		let n = t?.content?.actions ?? e.__payload?.actions ?? [], r = t?.content?.scope ?? t?.content?.parentElement ?? e.__payload?.scope ?? e.__payload?.parentElement;
		r && (o(b, this, T).call(this, r, n), e.querySelectorAll("button").forEach((t) => {
			this.bindButton(t, e, n);
		}), n.some((e) => e.type === "search") && o(b, this, k).call(this, r, e), o(b, this, C).call(this, e, n), o(b, this, I).call(this, r, n), n.some((e) => e.type === "delete" || e.type === "remove") && o(b, this, B).call(this, o(b, this, L).call(this, r), {
			scope: r,
			controls: e
		}));
	}
	bindButton(e, t, n) {
		e.onclick = async (r) => {
			r.preventDefault();
			let i = e.__payload, a = i?.scope ?? i?.parentElement, s = i?.action;
			if (!a || !s) return;
			let c = o(b, this, j).call(this, a), l = {
				parentElement: a,
				input: i?.input ?? null,
				action: s.type,
				button: e,
				element: c[0] ?? null,
				value: o(b, this, M).call(this, a, c),
				values: o(b, this, N).call(this, a),
				event: r
			};
			switch (s.type) {
				case "copy": {
					let t = c.length === 1 ? l.value ?? "" : l.values ?? {};
					await this.copy(t) && o(b, this, w).call(this, e), l.result = t;
					break;
				}
				case "edit":
					this._unlock(a), l.result = !0, this.toggleEdit(e, t, "save", n);
					break;
				case "save":
					l.result = this.update(a), this.toggleEdit(e, t, "edit", n);
					break;
				case "add":
					l.result = this.duplicate(a, n);
					break;
				case "search":
					l.result = this.search(a);
					break;
				case "delete":
				case "remove": l.result = this.delete(a, s);
			}
			this.emit(s.type, l), s.type === "search" && o(b, this, A).call(this, a, !0);
			let u = s.onClick(a, l);
			if (s.type === "search") try {
				await u;
			} finally {
				o(b, this, A).call(this, a, !1);
			}
		};
	}
	toggleEdit(e, t, n, r) {
		let i = o(b, this, S).call(this, t, r, n);
		if (!i) return;
		let a = document.activeElement === e;
		e.replaceWith(i), this.bindButton(i, t, r), a && i.focus();
	}
	emit(e, t) {
		this.config.emit?.("elementChanged", {
			builder: this.builderId,
			type: `@controls>${e}`,
			element: t.parentElement,
			data: {
				action: e,
				value: t.value,
				values: t.values,
				input: t.input,
				result: t.result
			}
		});
	}
	async copy(e) {
		try {
			let t = typeof e == "string" ? e : JSON.stringify(e);
			return await navigator.clipboard.writeText(t), !0;
		} catch (e) {
			return console.error("[input] clipboard write failed:", e), !1;
		}
	}
	duplicate(e, t) {
		let n = e.cloneNode(!0), r = e.parentElement ?? e, i = o(b, this, F).call(this, e, r), s = `-${i}`, c = ` ${i}`;
		n.id && (n.id += s), n.querySelectorAll("[id]").forEach((e) => {
			e.id += s;
		}), n.querySelectorAll("label").forEach((e) => {
			e.textContent?.trim() && (e.textContent += c);
		}), n.querySelectorAll("input,select,textarea").forEach((e) => {
			e.name && (e.name += s), e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? e.checked = !1 : e.value = "";
		}), e.after(n);
		let l = o(b, this, j).call(this, e);
		o(b, this, j).call(this, n).forEach((e, t) => {
			let n = a(_, this).get(l[t]), r = o(b, this, D).call(this, e);
			n ? (e.disabled = n.disabled, o(b, this, P).call(this, e) && (e.readOnly = n.readonly), r && (r.disabled = n.valueDisabled ?? !1)) : o(b, this, O).call(this, e) || (e.disabled = !1, o(b, this, P).call(this, e) && (e.readOnly = !1), r && (r.disabled = !1));
		}), n.removeAttribute("data-locked"), n.classList.remove("locked"), n.querySelectorAll("[data-locked]").forEach((e) => e.removeAttribute("data-locked")), n.setAttribute("data-instance", "true");
		let u = n.querySelector(".controls"), d = e.querySelectorAll(".controls button");
		return u?.querySelectorAll("button").forEach((e, t) => {
			let r = d[t]?.__payload;
			r && (e.__payload = {
				...r,
				scope: n,
				parentElement: n
			});
		}), u && (u.__payload = {
			actions: t,
			scope: n,
			parentElement: n,
			input: d[0]?.__payload?.input ?? null
		}, this.initialize(u, { content: {
			actions: t,
			scope: n
		} })), n.dispatchEvent(new CustomEvent("scopeAdded", {
			bubbles: !0,
			detail: { scope: n }
		})), o(b, this, B).call(this, o(b, this, L).call(this, n)), n;
	}
	delete(e, t) {
		if (e.tagName === "FORM") return !1;
		let n = !!e.dataset.repeat, r = n ? o(b, this, L).call(this, e) : [e];
		if (n) {
			let n = r[0] === e, i = t?.removable ?? !0;
			if (n && !i) return console.warn("[input-controls] delete refused: this repeater's source row declares removable: false."), o(b, this, B).call(this, r), !1;
		}
		return e.remove(), n && o(b, this, B).call(this, r), !0;
	}
	update(e) {
		this._lock(e);
		for (let t of o(b, this, j).call(this, e)) t.dispatchEvent(new Event("change", { bubbles: !0 }));
		return !0;
	}
	search(e) {
		let t = o(b, this, N).call(this, e);
		return e.dispatchEvent(new CustomEvent("search", {
			detail: {
				query: t,
				scope: e
			},
			bubbles: !0
		})), t;
	}
	_lock(e) {
		for (let t of o(b, this, j).call(this, e)) {
			if (o(b, this, O).call(this, t)) continue;
			let e = o(b, this, E).call(this, t), n = e ? o(b, this, D).call(this, t) : null;
			a(_, this).has(t) || a(_, this).set(t, {
				readonly: o(b, this, P).call(this, t) ? t.readOnly : !1,
				disabled: t.disabled,
				valueDisabled: n?.disabled
			}), e ? (t.disabled = !0, n && (n.disabled = !0), e.setAttribute("data-locked", "true")) : t instanceof HTMLSelectElement ? t.disabled = !0 : o(b, this, P).call(this, t) ? t.readOnly = !0 : t.disabled = !0;
		}
		e.setAttribute("data-locked", "true"), e.classList.add("locked");
	}
	_unlock(e, t = !1) {
		for (let n of o(b, this, j).call(this, e)) {
			let e = a(_, this).get(n), r = o(b, this, E).call(this, n), i = r ? o(b, this, D).call(this, n) : null;
			e ? (n.disabled = e.disabled, o(b, this, P).call(this, n) && (n.readOnly = e.readonly), i && (i.disabled = e.valueDisabled ?? !1), a(_, this).delete(n)) : t && (n.disabled = !1, o(b, this, P).call(this, n) && (n.readOnly = !1), i && (i.disabled = !1)), r?.removeAttribute("data-locked");
		}
		e.removeAttribute("data-locked"), e.classList.remove("locked");
	}
};
function S(e, t, n) {
	let r = e.__payload ?? {}, i = t.find((e) => e.type === n) ?? {
		type: n,
		label: n,
		onClick: () => {}
	};
	return this.render(`@controls>${n}`, {
		scope: r.scope ?? r.parentElement ?? null,
		parentElement: r.scope ?? r.parentElement ?? null,
		input: r.input ?? null,
		action: i
	});
}
function C(e, t) {
	if (!t.some((e) => e.type === "edit")) return;
	let n = e.querySelector("button.save");
	if (e.querySelector("button.edit")) {
		n?.remove();
		return;
	}
	let r = o(b, this, S).call(this, e, t, "edit");
	r && (n ? n.replaceWith(r) : e.appendChild(r), this.bindButton(r, e, t));
}
function w(e) {
	if (a(y, this).has(e)) return;
	let t = e.querySelector("i"), n = Array.from(e.childNodes).find((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
	if (!t && !n) return;
	let r = t?.className ?? null, i = n?.textContent ?? null;
	a(y, this).add(e), t && (t.className = "icon checkmark"), n && (n.textContent = "Copied"), window.setTimeout(() => {
		t && r !== null && (t.className = r), n && i !== null && (n.textContent = i), a(y, this).delete(e);
	}, m);
}
function T(e, t) {
	t.some((e) => e.type === "edit") ? this._lock(e) : (e.getAttribute("data-locked") === "true" || o(b, this, j).call(this, e).some((e) => a(_, this).has(e))) && this._unlock(e, !0);
}
function E(e) {
	let t = e.parentElement?.closest(".dropdown") ?? null;
	return t && t !== e ? t : null;
}
function D(e) {
	return o(b, this, E).call(this, e)?.querySelector("input[type='hidden']") ?? null;
}
function O(e) {
	return !!e.closest("[data-editable='true']");
}
function k(e, t) {
	a(v, this).has(e) || (a(v, this).add(e), e.addEventListener("keydown", (n) => {
		if (n.key !== "Enter") return;
		let r = n.target;
		if (!(r instanceof HTMLElement) || r instanceof HTMLTextAreaElement || !o(b, this, j).call(this, e).includes(r)) return;
		let i = t.querySelector("button.search");
		i && (n.preventDefault(), i.click());
	}));
}
function A(e, t) {
	e.classList.toggle("searching", t), t ? e.setAttribute("aria-busy", "true") : e.removeAttribute("aria-busy");
}
function j(e) {
	return Array.from(e.querySelectorAll(p)).filter((e) => !(e instanceof HTMLInputElement && g.has(e.type)));
}
function M(e, t) {
	if (t.length === 1) return t[0].value;
	let n = o(b, this, N).call(this, e);
	return Object.entries(n).map(([e, t]) => `${e}=${Array.isArray(t) ? t.join(",") : String(t)}`).join("&");
}
function N(e) {
	if (e instanceof HTMLFormElement || typeof HTMLFieldSetElement < "u" && e instanceof HTMLFieldSetElement) return l(e, { excludeEmpty: !0 });
	let t = o(b, this, j).call(this, e)[0];
	return t?.name ? t instanceof HTMLInputElement && (t.type === "checkbox" || t.type === "radio") ? t.checked ? { [t.name]: !0 } : {} : t.value === "" ? {} : { [t.name]: t.value } : {};
}
function P(e) {
	return e instanceof HTMLSelectElement ? !1 : e instanceof HTMLTextAreaElement || h.has(e.type);
}
function F(e, t) {
	let n = e.id || e.tagName.toLowerCase(), r = /* @__PURE__ */ new Set();
	Array.from(t.children).forEach((e) => {
		let t = e.id;
		if (!t || !t.startsWith(`${n}-`)) return;
		let i = Number(t.slice(n.length + 1));
		Number.isInteger(i) && i >= 1 && r.add(i);
	});
	let i = 1;
	for (; r.has(i);) i += 1;
	return i;
}
function I(e, t) {
	t.some((e) => e.type === "add") && t.some((e) => e.type === "delete" || e.type === "remove") && !e.dataset.repeat && (e.dataset.repeat = `${e.tagName.toLowerCase()}.${[...e.classList].sort().join(".")}`);
}
function L(e) {
	let t = e.dataset.repeat, n = e.parentElement;
	return !t || !n ? [e] : Array.from(n.children).filter((e) => e instanceof HTMLElement && e.dataset.repeat === t);
}
function R(e) {
	return e.querySelector(":scope > .controls > button.delete, :scope > .controls > button.remove");
}
function z(e) {
	return e.querySelector(":scope > button.delete, :scope > button.remove");
}
function B(e, t) {
	let n = e.filter((e) => e.isConnected);
	for (let e of n) {
		let r = o(b, this, R).call(this, e) ?? (t && e === t.scope ? o(b, this, z).call(this, t.controls) : null);
		if (!r) continue;
		let i = r.__payload?.action, a = !!e.dataset.repeat && e === n[0], s = a && i?.removable === !1;
		r.hidden = a && (i?.hideOnSource ?? !1), r.disabled = s, r.title = s ? "The source row is locked (removable: false)" : `Click to ${i?.label ?? "delete"}`;
	}
}
var V = /* @__PURE__ */ new WeakMap(), H = class {
	constructor(e) {
		i(this, V, void 0), s(V, this, e);
	}
	decorate(e, t, n) {
		let r = n.config ?? {};
		if (!r.actions) return;
		let i = this.renderActions(e, {
			actions: r.actions,
			position: r.position || "right",
			input: n
		});
		i && (e.classList.add("actions"), e.appendChild(i));
	}
	renderActions(e, t) {
		let n = G(t.actions);
		return n.length ? new x(a(V, this).builderConfig).create({ content: {
			scope: e,
			parentElement: e,
			position: t.position || "right",
			actions: n,
			input: t.input ?? null
		} }) : null;
	}
}, U = {
	editor: ["edit", "save"],
	repeater: ["add", "delete"]
}, W = {
	add: "Add",
	delete: "Delete",
	remove: "Remove",
	edit: "Edit",
	save: "Save",
	copy: "Copy",
	search: "Search",
	custom: "Custom"
};
function G(e) {
	if (!e) return [];
	let t = Array.isArray(e) ? e.filter(Boolean) : Object.entries(e).map(([e, t]) => ({
		...t,
		type: e
	})), n = [];
	for (let e of t) {
		let t = typeof e == "string" ? (U[e] ?? [e]).map((e) => ({
			type: e,
			label: W[e] ?? e,
			onClick: () => {}
		})) : (U[e.type] ?? [e.type]).map((t) => ({
			...e,
			type: t,
			label: e.label ?? W[t] ?? t
		}));
		n.push(...t);
	}
	return n;
}
var K = {
	id: t.controls,
	load: (e) => new H(e)
};
export { l as i, K as n, G as r, x as t };
