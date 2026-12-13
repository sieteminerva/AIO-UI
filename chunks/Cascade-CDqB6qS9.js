import { t as e } from "./FormModuleTypes-DWvHrGHJ.js";
import { t } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as n } from "./defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./classPrivateFieldSet2-D5E7N2qC.js";
import { t as o } from "./assertClassBrand-ScHe7f4E.js";
function s(e) {
	if (e == null || e === "") return 2;
	let t = typeof e == "number" ? e : Number(e);
	return Number.isFinite(t) ? Math.min(16, Math.max(1, Math.round(t))) : 2;
}
function c(e) {
	let t = e?.column;
	return t == null || t === "" ? 0 : s(t);
}
function l(e) {
	if (e === "auto" || e === "full") return 100;
	let t = typeof e == "number" ? e : Number(String(e ?? "").replace("%", "").trim());
	if (!Number.isFinite(t) || t <= 0) return 100;
	let n = t <= 1 ? t * 100 : t;
	return Math.min(100, Math.max(1, Math.round(n)));
}
function u(e) {
	if (!e || typeof e != "object") return null;
	let t = e, n = t.config?.wide ?? t.wide;
	return n == null || n === "" ? null : l(n);
}
function d(e, t) {
	e.dataset.span = String(t), e.style.setProperty("--span", String(t));
}
function f(e, t) {
	e.dataset.column = String(t);
}
function p(e, t) {
	let n = t > 0, r = n ? t : 2 ** 53 - 1, i = 1, a = 0, o = 0, s = () => {
		if (!n) return 100;
		let e = Math.max(1, r - a);
		return Math.max(1, Math.ceil((100 - o) / e));
	};
	for (let t of Array.from(e.children)) {
		if (!(t instanceof HTMLElement)) continue;
		if (!t.matches(".field, .form-group")) {
			a > 0 && (i += 1, a = 0, o = 0), t.style.gridRow = String(i), t.style.gridColumn = "1 / -1", i += 1, a = 0, o = 0;
			continue;
		}
		let e = Number(t.style.getPropertyValue("--span")) || 0, n = () => e || s();
		(a >= r || o > 0 && o + n() > 100) && (i += 1, a = 0, o = 0);
		let c = n();
		d(t, c), t.style.gridRow = String(i), t.style.gridColumn = `${o + 1} / span ${c}`, o += c, a += 1;
	}
}
// packages/components/form/adapters/Cascade.ts
var m = class {
	static isCascadeItem(e) {
		return !(!e || typeof e != "object" || e instanceof Node || e.condition == null);
	}
	static walkInputs(e, t, n) {
		e?.forEach((e, r) => {
			if (!e || typeof e != "object" || e instanceof Node) return;
			let i = `${t}${r}`;
			n(e, i) !== !1 && (Array.isArray(e.group) && this.walkInputs(e.group, `${i}.group.`, n), Array.isArray(e.row) && this.walkInputs(e.row, `${i}.row.`, n));
		});
	}
	static keyOf(e) {
		let t = e?.name ?? e?.id ?? e?.content?.name ?? e?.content?.id;
		return t ? String(t) : "";
	}
	static collectFieldSteps(e) {
		let t = /* @__PURE__ */ new Map(), n = (e, r) => {
			if (!e || typeof e != "object" || e instanceof Node) return;
			let i = this.keyOf(e);
			i && t.set(i, r), Array.isArray(e.group) && e.group.forEach((e) => n(e, r)), Array.isArray(e.row) && e.row.forEach((e) => n(e, r));
		};
		return e.forEach((e, t) => n(e, t)), t;
	}
	static normalizeCondition(e) {
		return typeof e == "function" ? { when: e } : e && typeof e == "object" ? e : {};
	}
	static isEmptyValue(e) {
		return e == null || e === "" || Array.isArray(e) && e.length === 0;
	}
	static looseEqual(e, t) {
		if (e === t) return !0;
		let n = (e) => e === !0 || e === "true" || e === 1 || e === "1" || e === "on";
		return n(e) && n(t) ? !0 : e != null && t != null && String(e) === String(t);
	}
	static matchRule(e, t) {
		return e.filled ? !this.isEmptyValue(t) : e.in === void 0 ? e.notIn === void 0 ? e.notEquals === void 0 ? e.equals === void 0 ? !this.isEmptyValue(t) : this.looseEqual(e.equals, t) : !this.looseEqual(e.notEquals, t) : ![].concat(e.notIn).some((e) => this.looseEqual(e, t)) : [].concat(e.in).some((e) => this.looseEqual(e, t));
	}
	static conditionMet(e, t, n) {
		try {
			if (typeof e.when == "function") {
				let r = e.field ? [].concat(e.field) : [];
				return !!e.when(r.length ? t(String(r[0])) : void 0, n);
			}
			let r = e.field ? [].concat(e.field).map(String) : [];
			return r.length ? r.every((n) => this.matchRule(e, t(n))) : !1;
		} catch (e) {
			return console.warn("[Form Cascade] condition evaluation failed:", e), !1;
		}
	}
	static collectValues(e) {
		let t = {};
		return e?.querySelectorAll("input[name], select[name], textarea[name]").forEach((n) => {
			t[n.name || n.id] = this.readControlValue(e, n);
		}), t;
	}
	static readControlValue(e, t) {
		if (t instanceof HTMLInputElement) {
			if (t.type === "checkbox") return t.checked ? t.value && t.value !== "on" ? t.value : !0 : null;
			if (t.type === "radio") {
				let n = e?.querySelector(`input[type="radio"][name="${CSS.escape(t.name)}"]:checked`);
				return n ? n.value : null;
			}
			return t.type === "file" ? t.files?.length || null : t.value;
		}
		return t instanceof HTMLSelectElement && t.multiple ? Array.from(t.selectedOptions).map((e) => e.value) : t.value;
	}
	static findSchemaValue(e, t) {
		for (let n of e || []) {
			if (!n || typeof n != "object" || n instanceof Node) continue;
			if ((n.name || n.id) === t) return n.type === "checkbox" || n.type === "radio" ? n.checked ? n.value ?? !0 : null : n.value;
			let e = this.findSchemaValue(n.group, t);
			if (e !== void 0) return e;
		}
	}
	static resolveFieldValue(e, t, n) {
		let r = this.findControl(n, t) ?? this.findControl(e.form, t);
		return r ? this.readControlValue(e.form, r) : this.findSchemaValue(e.inputs, t);
	}
	static findControl(e, t) {
		if (!e) return null;
		let n = e.querySelector(`[name="${CSS.escape(t)}"], #${CSS.escape(t)}`);
		if (n) return n;
		let r = RegExp(`^${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-\\d+$`), i = e.querySelectorAll("[name], [id]");
		for (let e of Array.from(i)) if (r.test(e.getAttribute("name") ?? "") || r.test(e.id)) return e;
		return null;
	}
}, h = /* @__PURE__ */ new WeakMap(), g = /* @__PURE__ */ new WeakSet(), _ = class {
	constructor(e) {
		t(this, g), n(this, "host", void 0), n(this, "form", null), n(this, "placeholders", /* @__PURE__ */ new Map()), n(this, "onChange", null), n(this, "onPress", null), n(this, "lastBlockedInfo", null), r(this, h, void 0), n(this, "hiddenItems", /* @__PURE__ */ new Map()), this.host = e, a(h, this, e.cascadeMode === "hidden" ? "hidden" : "template");
	}
	isCascadeItem(e) {
		return m.isCascadeItem(e);
	}
	hold(e, t, n) {
		if (i(h, this) === "hidden" && n) {
			let r = e.closest("form")?.id ?? "", i = o(g, this, S).call(this, n, r, t);
			i.dataset.cascade = t, o(g, this, w).call(this, i, n, e), i.hidden = !0, i.setAttribute("data-cascade-hidden", ""), e.appendChild(i), this.hiddenItems.set(t, i);
			return;
		}
		let r = document.createElement("template");
		r.dataset.cascade = t, this.placeholders.set(t, r), e.appendChild(r);
	}
	attach(e) {
		this.form = e, this.onChange = () => this.sync(), e.addEventListener("input", this.onChange), e.addEventListener("change", this.onChange), this.onPress = (t) => {
			let n = t.target?.closest?.("button.next");
			n && n.disabled && this.reportBlocked(e);
		}, e.addEventListener("pointerdown", this.onPress), this.sync();
	}
	reportBlocked(e) {
		let t = e ?? this.form;
		if (t && this.lastBlockedInfo) {
			this.lastBlockedInfo = {
				...this.lastBlockedInfo,
				form: t
			};
			try {
				this.host.reportCascadeBlocked?.(this.lastBlockedInfo);
			} catch (e) {
				console.warn("[Form Cascade] reportCascadeBlocked failed:", e);
			}
		}
	}
	setValue(e, t) {
		let n = this.form;
		if (!n) return;
		let r = n.querySelector(`[name="${CSS.escape(e)}"], #${CSS.escape(e)}`);
		r && (r.value = String(t), r.dispatchEvent(new Event("change", { bubbles: !0 })));
	}
	sync() {
		let e = this.form;
		if (!e) return;
		let t = m.collectValues(e), n = (t, n) => m.resolveFieldValue({
			form: e,
			inputs: this.host.inputs
		}, n, t);
		if (i(h, this) === "hidden") {
			let r = 0, i = 0;
			do
				i = 0, m.walkInputs(this.host.inputs, "", (r, a) => {
					if (!m.isCascadeItem(r)) return;
					let s = o(g, this, v).call(this, e, a);
					if (!s.length) return !1;
					let c = m.normalizeCondition(r.condition);
					for (let o of s) {
						let s = o.closest("[data-instance]") ?? o.parentElement, l = m.conditionMet(c, (e) => n(s, e), t);
						l !== !o.hidden && (o.hidden = !l, o.toggleAttribute("data-cascade-hidden", !l), i++, this.emit(e, l ? "mount" : "unmount", o, r, a));
					}
					return !0;
				}), r++;
			while (i && r < 10);
			this.host.multistep && this.host.refreshSteps?.(e), this.gate(e);
			return;
		}
		let r = !1, a = 0;
		do
			r = !1, m.walkInputs(this.host.inputs, "", (i, a) => {
				if (!m.isCascadeItem(i)) return;
				let s = o(g, this, y).call(this, e, a);
				if (!s.length) return !1;
				let c = s.filter((e) => e instanceof HTMLTemplateElement), l = s.filter((e) => !(e instanceof HTMLTemplateElement)), u = m.normalizeCondition(i.condition);
				for (let s of c) {
					let c = s.closest("[data-instance]");
					if (!m.conditionMet(u, (e) => n(c ?? s.parentElement, e), t)) continue;
					let l = o(g, this, x).call(this, i, e.id, a, c);
					s.replaceWith(l), o(g, this, w).call(this, l, i, l.parentElement), r = !0, this.emit(e, "mount", l, i, a);
				}
				for (let s of l) {
					let c = s.parentElement;
					m.conditionMet(u, (e) => n(c, e), t) || (s.replaceWith(o(g, this, b).call(this, a)), r = !0, this.emit(e, "unmount", s, i, a));
				}
				return l.length > 0;
			}), a++;
		while (r && a < 10);
		this.host.multistep && r && this.host.refreshSteps?.(e), this.gate(e);
	}
	gate(e) {
		let t = e ?? this.form;
		if (!t || !this.host.multistep) return;
		let n = t.querySelector(":scope > .buttons.set > button.next");
		if (!n) return;
		let r = (e, t) => {
			n.disabled = e, e ? n.title = t : n.removeAttribute("title");
		};
		if (!this.host.autoDisableNextStep) {
			r(!1, "");
			return;
		}
		let i = t.querySelector("fieldset[data-index].active");
		if (!i) return;
		let a = Number(i.dataset.index), o = m.collectValues(t), s = (e) => m.resolveFieldValue({
			form: t,
			inputs: this.host.inputs
		}, e), c = m.collectFieldSteps(this.host.inputs), l = !!t.querySelector("[data-cascade]:not(template)"), u = !1, d = "", f = null, p = "";
		m.walkInputs(this.host.inputs.slice(0, a + 2), "", (e, t) => {
			if (!m.isCascadeItem(e)) return;
			if (u) return !1;
			let n = m.keyOf(e);
			if ((n ? c.get(n) ?? -1 : -1) > a) return;
			let r = [].concat(e.condition?.field ?? []).map((e) => c.get(String(e)) ?? -1);
			if (!(r.length > 0 && r.every((e) => e > a)) && !m.conditionMet(m.normalizeCondition(e.condition), s, o) && !(Array.isArray(e.group) && l)) return u = !0, f = m.normalizeCondition(e.condition), p = t, d = typeof e.condition?.message == "string" ? e.condition.message : "Lengkapi isian sebelumnya untuk membuka langkah berikutnya.", !1;
		}), r(u, d), this.lastBlockedInfo = u ? {
			form: t,
			guidance: d,
			condition: f,
			step: a,
			path: p
		} : null;
	}
	emit(e, t, n, r, i) {
		let a = {
			action: t,
			key: i,
			element: n,
			descriptor: r ?? null,
			condition: m.normalizeCondition(r?.condition ?? {}),
			state: m.collectValues(e)
		};
		if (typeof this.host.onCascade == "function") try {
			this.host.onCascade(a);
		} catch (e) {
			console.warn("[Form Cascade] onCascade listener error:", e);
		}
		if (typeof this.host.emit == "function") try {
			this.host.emit("elementChanged", {
				builder: this.host.builder,
				type: "@form",
				element: n,
				data: a
			});
		} catch {}
		e.dispatchEvent(new CustomEvent("formCascade", {
			bubbles: !0,
			detail: a
		}));
	}
	dispose() {
		this.form && (this.onChange && (this.form.removeEventListener("input", this.onChange), this.form.removeEventListener("change", this.onChange)), this.onPress && this.form.removeEventListener("pointerdown", this.onPress)), this.form = null, this.onChange = null, this.onPress = null, this.lastBlockedInfo = null, this.placeholders.clear();
	}
};
function v(e, t) {
	return o(g, this, y).call(this, e, t).filter((e) => !(e instanceof HTMLTemplateElement));
}
function y(e, t) {
	return Array.from(e.querySelectorAll(`[data-cascade="${CSS.escape(t)}"]`));
}
function b(e) {
	let t = document.createElement("template");
	return t.dataset.cascade = e, this.placeholders.set(e, t), t;
}
function x(e, t, n, r) {
	let i = o(g, this, S).call(this, e, t, n), a = r ? /(-\d+)$/.exec(r.id)?.[1] ?? "" : "";
	return a && (i.id && (i.id += a), i.querySelectorAll("[id]").forEach((e) => {
		e.id += a;
	}), i.querySelectorAll("input, select, textarea").forEach((e) => {
		e.name && (e.name += a);
	})), i;
}
function S(e, t, n) {
	let r = null;
	if (e && typeof e == "object" && "group" in e ? (r = this.host.renderGroup(e, t, n), r && (e.id && (r.id = e.id), e.className && r.classList.add(...String(e.className).split(/\s+/).filter(Boolean)), this.host.multistep && !n.includes(".") && (r.dataset.index = n), this.host.mountInputs?.(r))) : r = e && typeof e == "object" && "row" in e ? o(g, this, C).call(this, e, t, n) : this.host.renderField(e, t), !r) {
		let t = e && (e.id || e.name || e.type);
		throw Error(`[Form Cascade] Gagal membangun elemen kaskade pada path "${n}"` + (t ? ` untuk "${t}"` : "") + ". Pastikan selektor '@form>group' terkonfigurasi & host.renderField mengembalikan elemen yang valid.");
	}
	return r.dataset.cascade = n, r;
}
function C(e, t, n) {
	return this.host.renderRow(e, t, n);
}
function w(e, t, n) {
	let r = Number(n?.dataset.column);
	if (!Number.isFinite(r) || r <= 0) return;
	let i = u(t);
	i !== null && d(e, i), p(n, r);
}
var T = {
	id: e.cascade,
	requires: [e.validation],
	matches: (e) => e.config.cascading === !0 || e.config.autoDisableNextStep === !0,
	load: (e) => new _(e.cascadeHost()),
	destroy: (e) => e.dispose()
};
export { d as a, u as c, f as i, m as n, p as o, T as r, c as s, _ as t };
