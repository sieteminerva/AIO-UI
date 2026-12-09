import { t as e } from "./FormModuleTypes-DWvHrGHJ.js";
import { t } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as n } from "./defineProperty-s2S8BXUc.js";
import { t as r } from "./assertClassBrand-ScHe7f4E.js";
// packages/components/form/adapters/Multistep.ts
var i = /* @__PURE__ */ new WeakSet(), a = class {
	constructor(e) {
		t(this, i), n(this, "host", void 0), n(this, "form", null), n(this, "currentStep", 0), n(this, "pending", /* @__PURE__ */ new Map()), n(this, "onClick", null), n(this, "navBar", null), this.host = e;
	}
	hold(e, t, n) {
		let r = document.createElement("template");
		r.dataset.step = String(t), this.pending.set(t, {
			index: t,
			item: n,
			placeholder: r
		}), e.appendChild(r);
	}
	attach(e) {
		this.form = e, this.onClick = (e) => this._handleClick(e), e.addEventListener("click", this.onClick);
		let t = this._candidateIndexes(e)[0];
		t === void 0 ? console.warn("[Form Multistep] Tidak ada langkah group pada skema form; engine tidak diaktifkan.") : (this.currentStep = t, this.goTo(t));
	}
	_handleClick(e) {
		let t = e.target?.closest?.("button");
		if (!t || !t.closest(".buttons.set")) return;
		let n = t.classList.contains("next"), a = t.classList.contains("back");
		if (!n && !a) return;
		let s = this.form;
		if (s) {
			if (e.preventDefault(), n) {
				let e = this._mountedFieldset(s, this.currentStep);
				if (e && !r(i, this, o).call(this, e)) {
					try {
						this.host.reportNativeInvalid?.(s, this.currentStep);
					} catch (e) {
						console.warn("[Form Multistep] reportNativeInvalid failed:", e);
					}
					return;
				}
				let t = this._candidateIndexes(s).find((e) => e > this.currentStep);
				t !== void 0 && this.goTo(t);
			} else {
				let e = this._candidateIndexes(s).filter((e) => e < this.currentStep).pop();
				e !== void 0 && this.goTo(e);
			}
		}
	}
	_candidateIndexes(e) {
		let t = this._mountedSteps(e).map((e) => Number(e.dataset.index));
		return [.../* @__PURE__ */ new Set([...t, ...this.pending.keys()])].sort((e, t) => e - t);
	}
	_mount(e, t) {
		let n = this._mountedFieldset(e, t);
		if (n) return n;
		let r = this.pending.get(t);
		if (!r) throw Error(`[Form Multistep] Langkah ke-${t} tidak dikenal: tidak ada placeholder tertahan dan belum terpasang di DOM. Pastikan setiap langkah group diteruskan lewat hold() pada skema form.`);
		let i = r.item, a = this.host.renderGroup(i, e.id, String(t));
		if (!a) {
			let e = i && (i.id || i.title || i.legend);
			throw Error(`[Form Multistep] Gagal membangun fieldset langkah ke-${t}` + (e ? ` untuk "${e}"` : "") + ". Pastikan selektor '@form>group' terkonfigurasi & renderGroup mengembalikan elemen (render() mengembalikan undefined bila selektor tidak dikenal).");
		}
		return i?.id && (a.id = i.id), i?.className && (a.className = `${a.className} ${i.className}`.trim()), a.dataset.index = String(t), r.placeholder.replaceWith(a), this.pending.delete(t), this.host.onStepMount?.(a), a;
	}
	goTo(e) {
		let t = this.form;
		if (!t) return;
		this._mount(t, e);
		let n = e === this.currentStep ? null : e > this.currentStep ? "next" : "back";
		this.currentStep = e, this._syncButtons(t, e, n), this._syncActive(t), this.host.onStepChange?.(e);
	}
	_syncButtons(e, t, n) {
		let r = this._candidateIndexes(e), i = r[0] === t, a = r[r.length - 1] === t, o = this.host.renderButtonsSet?.({
			index: t,
			isFirst: i,
			isLast: a,
			formId: e.id
		});
		o && (o.dataset.index = String(t), n && o.setAttribute("animate", n), this.navBar?.parentNode ? this.navBar.replaceWith(o) : e.appendChild(o), this.navBar = o);
	}
	refresh(e) {
		let t = e ?? this.form;
		if (!t) return;
		let n = this._mountedSteps(t);
		if (!n.length) return;
		let r = null;
		if (!n.some((e) => Number(e.dataset.index) === this.currentStep)) {
			let e = n.filter((e) => Number(e.dataset.index) < this.currentStep).pop() ?? n[0];
			this.currentStep = Number(e.dataset.index), r = "back", e.setAttribute("animate", "back");
		}
		this._syncButtons(t, this.currentStep, r), this._syncActive(t);
	}
	_syncActive(e) {
		let t = this._mountedSteps(e);
		t.forEach((e, n) => {
			Number(e.dataset.index) === this.currentStep ? (e.classList.add("active"), n < t.length - 1 && t[n + 1].setAttribute("animate", "next"), n > 0 && t[n - 1].setAttribute("animate", "back")) : e.classList.remove("active");
		});
	}
	_mountedSteps(e) {
		return Array.from(e.querySelectorAll("fieldset[data-index]")).sort((e, t) => Number(e.dataset.index) - Number(t.dataset.index));
	}
	_mountedFieldset(e, t) {
		return e.querySelector(`fieldset[data-index="${t}"]`);
	}
	dispose() {
		this.form && this.onClick && this.form.removeEventListener("click", this.onClick), this.form = null, this.onClick = null, this.navBar = null, this.pending.clear();
	}
};
function o(e) {
	let t = Array.from(e.querySelectorAll("input, select, textarea")).filter((e) => !e.disabled && e.willValidate).filter((e) => !e.checkValidity());
	return t.length === 0 || (t[0].reportValidity(), !1);
}
var s = {
	id: e.multistep,
	matches: (e) => e.config.multistep === !0,
	load: (e) => new a(e.multistepHost()),
	destroy: (e) => e.dispose()
};
export { s as n, a as t };
