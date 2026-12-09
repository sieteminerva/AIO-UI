import { t as e } from "./FormModuleTypes-DWvHrGHJ.js";
import { a as t, n, r } from "./FormMessages-B4DTWswZ.js";
import { t as i } from "./defineProperty-s2S8BXUc.js";
// packages/components/form/adapters/Calculation.ts
var a = class {
	constructor(e, t) {
		i(this, "form", void 0), i(this, "config", void 0), i(this, "summary", []), i(this, "values", {}), i(this, "onChange", null), i(this, "started", !1), i(this, "lastFailureKey", ""), this.form = e, this.config = t;
	}
	create() {
		return this.started || (this.started = !0, this.onChange = () => this.recalculate(), this.form.addEventListener("input", this.onChange), this.form.addEventListener("change", this.onChange), this.form.addEventListener("formCascade", this.onChange), this.recalculate()), this;
	}
	get(e) {
		let t = CSS.escape(e), n = this.form.querySelector(`#${t}, [name="${t}"]`);
		if (!n) return null;
		if (n instanceof HTMLInputElement) {
			if (n.type === "checkbox") return n.checked;
			if (n.type === "radio") return this.form.querySelector(`input[type="radio"][name="${CSS.escape(n.name)}"]:checked`)?.value ?? null;
			if (n.type === "number" || n.type === "range") return n.value === "" ? null : n.valueAsNumber;
		}
		return n instanceof HTMLSelectElement && n.multiple ? n.selectedOptions.length ? Array.from(n.selectedOptions, (e) => e.value).join(",") : null : n.value === "" ? null : n.value;
	}
	getNumber(e) {
		let t = this.get(e);
		if (typeof t == "number") return Number.isFinite(t) ? t : 0;
		if (typeof t == "boolean" || t === null) return 0;
		let n = Number(t);
		return Number.isFinite(n) ? n : 0;
	}
	reportFailures(e) {
		let i = e.map((e) => e.id).sort().join("|");
		if (i === this.lastFailureKey || (this.lastFailureKey = i, e.length === 0)) return;
		for (let t of e) console.warn(`[Form Calculation] Formula "${t.id}" failed:`, t.error);
		if (typeof this.config.notify != "function") return;
		let a = r({
			category: "calculation",
			slot: "failed",
			code: "FORMULA_FAILED",
			formId: this.form.id,
			fallback: `Perhitungan ${e[0].id} tidak dapat dijalankan.`,
			params: { formula: e[0].id }
		}), o = t(this.config.messages, a);
		this.config.notify({
			header: o.title || void 0,
			message: n(this.config.messages, a),
			type: o.type || void 0,
			icon: o.icon || void 0
		});
	}
	getValues() {
		return { ...this.values };
	}
	getTotal(e) {
		return this.getSummary(e).reduce((e, t) => e + t.total, 0);
	}
	getSummary(e) {
		return (e ? this.summary.filter((t) => t.groupId === e) : this.summary).map((e) => ({
			...e,
			details: e.details ? { ...e.details } : void 0
		}));
	}
	recalculate() {
		this.values = this.collectValues();
		let e = [], t = [];
		for (let n of this.config.strategies.formula ?? []) {
			if (n.groupId && !this.isGroupMounted(n.groupId)) {
				this.writeOutput(n.outputId, "");
				continue;
			}
			let r = this.createContext(n);
			try {
				if (n.when && !n.when(r)) {
					this.writeOutput(n.outputId, "");
					continue;
				}
				let t = n.formula(r);
				if (!t || !Number.isFinite(Number(t.total))) {
					this.writeOutput(n.outputId, "");
					continue;
				}
				let i = Number(t.total);
				this.writeOutput(n.outputId, String(i)), e.push({
					...t,
					id: t.id || n.id,
					groupId: t.groupId ?? n.groupId,
					quantity: Number(t.quantity) || 0,
					unitPrice: Number(t.unitPrice) || 0,
					total: i
				});
			} catch (e) {
				this.writeOutput(n.outputId, ""), t.push({
					id: n.id,
					error: e
				});
			}
		}
		this.reportFailures(t), this.summary = e;
		let n = {
			form: this.form,
			total: this.getTotal(),
			summary: this.getSummary(),
			values: this.getValues()
		};
		try {
			this.config.onUpdate?.(n);
		} catch (e) {
			console.warn("[Form Calculation] onUpdate callback failed:", e);
		}
		return this.form.dispatchEvent(new CustomEvent("formCalculation", {
			bubbles: !0,
			detail: n
		})), n;
	}
	destroy() {
		this.onChange && (this.form.removeEventListener("input", this.onChange), this.form.removeEventListener("change", this.onChange), this.form.removeEventListener("formCascade", this.onChange)), this.onChange = null, this.started = !1, this.summary = [], this.values = {}, this.form.calculator === this && delete this.form.calculator;
	}
	createContext(e) {
		let t = (e) => this.get(e);
		return {
			form: this.form,
			groupId: e.groupId,
			data: e.data,
			values: this.getValues(),
			get: t,
			getNumber: (e) => {
				let n = t(e);
				if (typeof n == "number") return Number.isFinite(n) ? n : 0;
				let r = Number(n);
				return Number.isFinite(r) ? r : 0;
			}
		};
	}
	collectValues() {
		let e = {};
		return this.form.querySelectorAll("input[id], input[name], select[id], select[name], textarea[id], textarea[name]").forEach((t) => {
			let n = t.id || t.name;
			n && (e[n] = this.get(n));
		}), e;
	}
	isGroupMounted(e) {
		let t = this.form.querySelector(`#${CSS.escape(e)}`);
		return !!(t && this.form.contains(t));
	}
	writeOutput(e, t) {
		if (!e) return;
		let n = this.form.querySelector(`#${CSS.escape(e)}`);
		n && n.value !== t && (n.value = t);
	}
};
function o(e) {
	let t = [], n = (e, r) => {
		for (let i of e ?? []) {
			if (!i || typeof i != "object" || i instanceof Node) continue;
			let e = i.config?.calculator;
			e && typeof e.formula == "function" && t.push({
				...e,
				groupId: e.groupId ?? r,
				outputId: e.outputId ?? i.id
			}), Array.isArray(i.group) && n(i.group, i.id ?? r);
		}
	};
	return n(e), t;
}
var s = {
	id: e.calculation,
	matches: (e) => e.config.calculation === !0 && e.phase === "initialize",
	load: (e) => {
		let t = new a(e.form, {
			strategies: { formula: o(e.inputs) },
			messages: e.config?.messages,
			notify: (t) => e.showMessage(t)
		}).create();
		return e.form.calculator = t, t;
	},
	destroy: (e) => e.destroy()
};
export { s as n, a as t };
