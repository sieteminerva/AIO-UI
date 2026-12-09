import { t as e } from "./FormModuleTypes-DWvHrGHJ.js";
import { a as t, n, r } from "./FormMessages-B4DTWswZ.js";
import { t as i } from "./defineProperty-s2S8BXUc.js";
// packages/components/form/adapters/Validation.ts
var a = [
	["valueMissing", "VALUE_MISSING"],
	["typeMismatch", "TYPE_MISMATCH"],
	["patternMismatch", "PATTERN_MISMATCH"],
	["tooLong", "TOO_LONG"],
	["tooShort", "TOO_SHORT"],
	["rangeOverflow", "RANGE_OVERFLOW"],
	["rangeUnderflow", "RANGE_UNDERFLOW"],
	["stepMismatch", "STEP_MISMATCH"],
	["badInput", "BAD_INPUT"],
	["customError", "CUSTOM_ERROR"]
];
function o(e) {
	for (let [t, n] of a) if (e.validity[t]) return n;
	return "INVALID";
}
function s(e) {
	let t = (t) => {
		let n = parseFloat(e.getAttribute(t) ?? "");
		return Number.isFinite(n) ? n : void 0;
	};
	return {
		min: t("min"),
		max: t("max"),
		minLength: t("minlength"),
		maxLength: t("maxlength"),
		step: t("step"),
		pattern: e.getAttribute("pattern") ?? void 0
	};
}
var c = class e {
	constructor(e = {}) {
		i(this, "options", void 0), this.options = e;
	}
	dispose() {
		this.options = {};
	}
	static resolveLabel(e, t) {
		let n = t.name || "";
		if (n) {
			let t = e.querySelector(`label[for="${CSS.escape(n)}"]`)?.textContent?.trim();
			if (t) return t;
		}
		return (t.closest?.(".field, .ui-action-field"))?.querySelector("label")?.textContent?.trim() || t.id || n || t.type || "field";
	}
	static collectInvalidFields(e, t) {
		let n = t === void 0 ? e : e.querySelector(`fieldset[data-index="${t}"]`) ?? e, r = [];
		return n.querySelectorAll("input[name], select[name], textarea[name], input:not([name])").forEach((e) => {
			e.disabled || e.validity.valid || r.push({
				name: e.name || void 0,
				id: e.id || void 0,
				type: e.type || e.tagName.toLowerCase(),
				label: this.resolveLabel(n, e),
				message: e.validationMessage || "Isian ini belum diisi / tidak valid.",
				code: o(e),
				params: s(e)
			});
		}), r;
	}
	buildNativeDetail(t, i) {
		let a = e.collectInvalidFields(t, i), o = a[0], s = r(o ? {
			category: "validation",
			slot: "field",
			code: o.code ?? "INVALID",
			formId: t.id,
			fallback: o.message || "Isian belum valid.",
			field: {
				id: o.id,
				name: o.name,
				label: o.label,
				type: o.type
			},
			params: o.params ?? {}
		} : {
			category: "validation",
			slot: "form",
			code: "FORM_INVALID",
			formId: t.id,
			fallback: "Pastikan seluruh isian wajib telah diisi dengan benar.",
			params: { count: a.length }
		});
		return {
			formId: t.id,
			builder: this.options.builder,
			reason: "native",
			valid: a.length === 0,
			step: i,
			message: n(this.options.messages, s),
			fields: a,
			compose: s
		};
	}
	buildCascadeDetail(e) {
		let t = r({
			category: "cascade",
			slot: "gate",
			code: "GATE_BLOCKED",
			formId: e.form.id,
			fallback: e.guidance || "Lengkapi isian sebelumnya untuk membuka langkah berikutnya.",
			params: { stepIndex: e.step }
		});
		return {
			formId: e.form.id,
			builder: this.options.builder,
			reason: "cascade",
			valid: !1,
			step: e.step,
			message: n(this.options.messages, t),
			condition: e.condition,
			path: e.path,
			compose: t
		};
	}
	report(e, n) {
		if (typeof this.options.emit == "function") try {
			this.options.emit("formValidation", e);
		} catch (e) {
			console.warn("[Form Validation] emit failed:", e);
		}
		if (n) try {
			n.dispatchEvent(new CustomEvent("formValidation", {
				bubbles: !0,
				detail: e
			}));
		} catch (e) {
			console.warn("[Form Validation] dispatch failed:", e);
		}
		if (typeof this.options.showMessage == "function") try {
			let n = e.compose ?? r({
				category: e.reason === "cascade" ? "cascade" : "validation",
				slot: e.reason === "cascade" ? "gate" : e.fields?.length ? "field" : "form",
				code: e.reason === "cascade" ? "GATE_BLOCKED" : "INVALID",
				formId: e.formId,
				fallback: e.message
			}), i = t(this.options.messages, n);
			this.options.showMessage({
				header: i.title || void 0,
				message: e.message,
				type: i.type || void 0,
				icon: i.icon || void 0
			});
		} catch (e) {
			console.warn("[Form Validation] showMessage failed:", e);
		}
		return e;
	}
	reportNative(e, t) {
		return this.report(this.buildNativeDetail(e, t), e);
	}
	reportCascadeBlocked(e) {
		return this.report(this.buildCascadeDetail(e), e.form);
	}
}, l = {
	id: e.validation,
	load: (e) => new c({
		builder: e.builder,
		emit: e.emit ?? void 0,
		showMessage: e.showMessage,
		messages: e.config?.messages
	}),
	destroy: (e) => e.dispose()
};
export { s as i, l as n, o as r, c as t };
