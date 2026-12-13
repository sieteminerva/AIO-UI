import { t as e } from "./dist-DXB8X9zX.js";
import { t } from "./dist-TpyrOWIZ.js";
import { a as n, c as r, i, l as a, n as o, o as s, r as c, s as l, t as u, u as d } from "./dist-B00cMMtu.js";
import { t as f } from "./dist-C1fSMld-.js";
import { t as p } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { n as m, t as h } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as g } from "./classPrivateFieldSet2-D5E7N2qC.js";
import { t as _ } from "./assertClassBrand-ScHe7f4E.js";
import { t as v } from "./defineProperty-s2S8BXUc.js";
// packages/components/form/dist/FormModuleTypes.js
var y = {
	validation: "validation",
	cascade: "cascade",
	multistep: "multistep",
	calculation: "calculation",
	input: "input",
	idAddress: "idAddress",
	table: "table",
	message: "message"
};
// packages/components/form/dist/Input.FormAdapter.js
function ee(e) {
	return {
		content: e.content ?? {},
		config: e.config ?? {}
	};
}
var b = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakSet(), te = class {
	constructor(e) {
		p(this, x), m(this, b, void 0), g(b, this, e);
	}
	renderField(e, t) {
		let { content: n, config: r } = ee(e), { selectors: i, ...a } = r;
		return new o({
			...h(b, this).builderConfig,
			formId: t,
			modules: S.call(_(x, this)),
			...i ? { selectors: i } : {}
		}).create({
			content: n,
			config: a
		});
	}
	mount(e) {
		l(e, S.call(_(x, this)));
	}
	renderActions(e, t) {
		let n = s(e, t.actions, t.position ?? "right", S.call(_(x, this)));
		return !n && re(t.actions) && c({
			capability: "actions",
			module: d.controls,
			fix: "@aio-ui/input/controls (inputControlsInputModule)",
			consequence: "the declared action buttons would never render.",
			severity: "error"
		}, {
			owner: "FormBuilder",
			emit: h(b, this).builderConfig?.emit
		}), n ? [n] : null;
	}
	async beforeSubmit(e) {
		let t = h(b, this).config.files;
		if (typeof t != "function") return;
		ne.call(_(x, this)) || c({
			capability: "file",
			module: d.file,
			fix: "@aio-ui/input/file-uploader (fileUploaderInputModule) — @aio-ui/form already includes it",
			consequence: "config.files receives no files and the selected bytes are dropped.",
			severity: "error"
		}, {
			owner: "FormBuilder",
			emit: h(b, this).builderConfig?.emit
		});
		let r = n(h(b, this).form.id, S.call(_(x, this)));
		Object.assign(e, await t(r, h(b, this).form));
	}
};
function S() {
	return h(b, this).inputModules?.length ? h(b, this).inputModules : void 0;
}
function ne() {
	return (S.call(_(x, this)) ?? []).some((e) => typeof e.getFiles == "function" || String(e.id) === d.file);
}
function re(e) {
	return e ? Array.isArray(e) ? e.filter(Boolean).length > 0 : Object.keys(e).length > 0 : !1;
}
var C = {
	id: y.input,
	load: (e) => new te(e)
};
function ie(e) {
	if (e == null || e === "") return 2;
	let t = typeof e == "number" ? e : Number(e);
	return Number.isFinite(t) ? Math.min(16, Math.max(1, Math.round(t))) : 2;
}
function w(e) {
	let t = e?.column;
	return t == null || t === "" ? 0 : ie(t);
}
function ae(e) {
	if (e === "auto" || e === "full") return 100;
	let t = typeof e == "number" ? e : Number(String(e ?? "").replace("%", "").trim());
	if (!Number.isFinite(t) || t <= 0) return 100;
	let n = t <= 1 ? t * 100 : t;
	return Math.min(100, Math.max(1, Math.round(n)));
}
function T(e) {
	if (!e || typeof e != "object") return null;
	let t = e, n = t.config?.wide ?? t.wide;
	return n == null || n === "" ? null : ae(n);
}
function E(e, t) {
	e.dataset.span = String(t), e.style.setProperty("--span", String(t));
}
function D(e, t) {
	e.dataset.column = String(t);
}
function O(e, t) {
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
		E(t, c), t.style.gridRow = String(i), t.style.gridColumn = `${o + 1} / span ${c}`, o += c, a += 1;
	}
}
// packages/components/form/dist/FormMessages.js
var k = {
	validation: {
		title: "Periksa Kembali",
		type: "error",
		icon: "icon error",
		invalidField: "{label} belum diisi / tidak valid.",
		field: "\"{label}\" — {fallback}",
		form: "Pastikan seluruh isian wajib telah diisi dengan benar."
	},
	cascade: {
		title: "Selangkah Lagi",
		type: "warning",
		icon: "notification icon",
		gate: "Lengkapi isian sebelumnya untuk membuka langkah berikutnya.",
		branch: "Pilihan ini tidak tersedia untuk cabang yang sedang aktif."
	},
	multistep: {
		title: "Langkah Belum Lengkap",
		type: "warning",
		icon: "notification icon",
		incomplete: "Lengkapi langkah {stepIndex} sebelum melanjutkan.",
		lastStep: "Ini langkah terakhir — gunakan tombol kirim."
	},
	calculation: {
		title: "Perhitungan Gagal",
		type: "warning",
		icon: "notification icon",
		failed: "Perhitungan {formula} tidak dapat dijalankan."
	},
	submit: {
		titles: {
			success: "Operasi Sukses!",
			error: "Terjadi Kendala"
		},
		types: {
			success: "success",
			error: "error"
		},
		icons: {
			success: "checkmark circle icon",
			error: "icon error"
		},
		durations: {
			success: 4e3,
			error: 6e3
		},
		success: "Data Anda telah diproses.",
		error: "Data Anda gagal diproses. Silakan coba lagi."
	}
};
function A(e, t) {
	if (!e || typeof e != "object") return;
	let n = e[t];
	return typeof n == "string" || typeof n == "function" ? n : void 0;
}
function oe(e, t) {
	let n = {
		...t.params,
		label: t.field?.label,
		name: t.field?.name,
		id: t.field?.id,
		type: t.field?.type,
		formId: t.formId,
		code: t.code,
		slot: t.slot,
		category: t.category,
		fallback: t.fallback
	};
	return e.replace(/\{(\w+)\}/g, (e, t) => {
		let r = n[t];
		return r == null ? "" : String(r);
	});
}
function se(e, t) {
	return typeof e == "function" ? e(t) : typeof e == "string" ? oe(e, t) : t.fallback;
}
function j(e, t) {
	let n = e?.[t.category], r = k[t.category];
	return se(n?.codes?.[t.code] ?? A(n, t.slot) ?? A(r, t.slot), t) || t.fallback;
}
function M(e, t) {
	let n = e?.[t.category] ?? {}, r = k[t.category], i = n.titles?.[t.slot] ?? n.title ?? r.titles?.[t.slot] ?? r.title, a = n.types?.[t.slot] ?? n.type ?? r.types?.[t.slot] ?? r.type, o = n.icons?.[t.slot] ?? n.icon ?? r.icons?.[t.slot] ?? r.icon, s = n.durations?.[t.slot] ?? n.duration ?? r.durations?.[t.slot] ?? r.duration;
	return {
		title: se(i, t),
		type: typeof a == "string" ? a : "",
		icon: typeof o == "string" ? o : "",
		duration: typeof s == "number" ? s : void 0
	};
}
function N(e) {
	return {
		...e,
		params: e.params ?? {}
	};
}
// packages/components/form/dist/Form.js
function ce(e) {
	if (typeof e == "string" || typeof HTMLElement < "u" && e instanceof HTMLElement) return !0;
	if (!e || typeof e != "object") return !1;
	let t = e;
	if ("group" in t || "row" in t) return !0;
	let n = t.content?.type;
	return typeof n == "string" && n.trim().length > 0;
}
var le = [a];
function P(e) {
	let t = new Set(e.map((e) => String(e.id))), n = le.filter((e) => !t.has(String(e.id)));
	return n.length ? [...e, ...n] : e;
}
var F = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakMap(), B = /* @__PURE__ */ new WeakMap(), V = /* @__PURE__ */ new WeakMap(), H = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakSet(), ue = class extends e {
	provideModules(e) {
		super.provideModules(e);
		let t = new Set(Object.values(d)), n = [];
		g(H, this, []), h(W, this).clear(), g(U, this, null);
		for (let [r, i] of Object.entries(e)) t.has(r) ? h(H, this).push(i) : typeof i?.load == "function" ? n.push(i) : h(W, this).set(r, i);
		n.length && g(U, this, new f("form", n));
	}
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "line",
					width: "40%"
				},
				{
					shape: "stack",
					count: 3,
					children: [{
						shape: "line",
						width: "25%"
					}, {
						shape: "bone",
						height: "2.75rem"
					}]
				},
				{
					shape: "bone",
					width: "30%",
					height: "2.75rem"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), p(this, G), v(this, "builderId", "form"), v(this, "name", "form"), v(this, "stylesheet", "./Form.css"), v(this, "submitButtonId", void 0), m(this, F, []), m(this, I, null), m(this, L, null), m(this, R, null), m(this, z, null), m(this, B, void 0), m(this, V, []), m(this, H, []), m(this, U, null), m(this, W, /* @__PURE__ */ new Map());
		let t = {
			id: "",
			name: "",
			title: "",
			description: "",
			method: "post",
			action: "submit",
			className: "",
			submitButton: !0,
			buttonText: "Submit",
			buttonClass: "",
			resetOnSubmit: !1,
			resetOnComplete: !0,
			createEventListener: !0,
			minHeight: "400px",
			footer: null,
			themeId: "default",
			selectors: {
				"@container": {
					tagName: "div",
					className: "form-widget-wrapper"
				},
				"@form": {
					tagName: "form",
					className: "native form"
				},
				"@form>group": { tagName: "fieldset" },
				"@form>group>legend": {
					tagName: "legend",
					className: "title"
				},
				"@form>group>desc": {
					tagName: "p",
					className: "desc"
				},
				"@form>title": {
					tagName: "h2",
					className: "title"
				},
				"@form>desc": {
					tagName: "p",
					className: "desc"
				},
				"@form>row": {
					tagName: "div",
					className: "field group"
				},
				"@form>row>title": {
					tagName: "p",
					className: "title"
				},
				"@form>actions": { tagName: "div" },
				"@form>actions>submit": {
					tagName: "button",
					className: "submit",
					type: "submit"
				},
				"@form>actions>submit-group": {
					tagName: "button",
					className: "submit",
					type: "button"
				},
				"@form>footer": {
					tagName: "div",
					className: "footer"
				},
				"@form>buttons-set": {
					tagName: "div",
					className: "buttons set"
				}
			},
			multistep: !1,
			cascading: !1,
			cascadeMode: "template",
			autoDisableNextStep: !1,
			onCascade: null,
			calculation: !1,
			namespace: null,
			emit: null,
			onSubmit: (e) => {},
			files: "ignore",
			excludeEmpty: !1,
			address: null,
			modules: null,
			inputModules: null,
			messages: {}
		};
		this.config = this.resolveConfig(t, e), g(B, this, this.config.modules ?? new f("form", [C])), g(H, this, P([...this.config.inputModules ?? []]));
	}
	prepare(e, t = {}) {
		if (!K.call(_(G, this)).ids().length && !h(W, this).size) throw Error("[FormBuilder] An explicitly empty module loader leaves no adapter that can render a field. Omit `modules` to use the built-in floor (`inputFormAdapter`), or pass the stack: new ModuleLoader(\"form\", FORM_ADAPTER_DEFINITIONS) — those definitions are exported by @aio-ui/form.");
		let n = Array.isArray(e) ? e : [e];
		if (g(F, this, n.filter(ce)), h(F, this).length !== n.length) {
			let e = n.length - h(F, this).length;
			console.warn(`[FormBuilder] ${e} schema entr${e === 1 ? "y" : "ies"} named no field type, group, row or markup, so nothing was rendered for them.`);
		}
		_(G, this, fe).call(this), K.call(_(G, this)).unloadAll(), g(V, this, []), g(I, this, null), g(L, this, null), g(R, this, null), g(z, this, null);
		let r = this.render("@form", e), i = r.id, a = this.config.cascading === !0;
		this.config.title && r.appendChild(this.render("@form>title", this.config.title)), this.config.description && r.appendChild(this.render("@form>desc", this.config.description));
		let o = this._buildModuleContext(r, "prepare");
		g(V, this, _(G, this, de).call(this, o)), g(R, this, _(G, this, J).call(this, y.validation)), g(I, this, _(G, this, J).call(this, y.cascade)), g(L, this, _(G, this, J).call(this, y.multistep));
		for (let [e, t] of Object.entries(h(F, this))) if (t instanceof HTMLElement) {
			let e = this.scanForSubmitButton(t, i);
			e ? (this.submitButtonId = e.id || this.submitButtonId, r.append(e)) : r.append(t);
		} else if (typeof t == "string") {
			let e = this.scanForSubmitButton(t, i);
			e ? (this.submitButtonId = e.id, r.appendChild(e)) : r.insertAdjacentHTML("beforeend", t);
		} else if (t && typeof t == "object" && "group" in t) {
			if (a && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(r, String(e), t);
				continue;
			}
			if (this.config.multistep) {
				h(L, this)?.hold(r, Number(e), t);
				continue;
			}
			let n = this.renderGroup(t, i, a ? String(e) : void 0);
			t.id && (n.id = t.id), t.className && n.classList.add(...String(t.className).split(/\s+/).filter(Boolean)), r.appendChild(n);
		} else if (t && typeof t == "object" && "row" in t) {
			if (a && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(r, String(e), t);
				continue;
			}
			r.appendChild(this.renderRow(t, i, a ? String(e) : void 0));
		} else {
			if (a && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(r, String(e), t);
				continue;
			}
			let n = this._renderField(t, i);
			r.append(n);
		}
		if ((a || this.config.autoDisableNextStep === !0) && h(I, this)?.attach(r), !this.submitButtonId && this.config.submitButton && !this.config.multistep) {
			let e = this.render("@form>actions>submit", {
				isGroupBtn: !1,
				formId: i
			});
			this.submitButtonId = e.id, r.append(e);
		}
		if (this.config.footer) {
			if (this.config.footer instanceof HTMLElement) r.appendChild(this.config.footer);
			else {
				let e = this.render("@form>footer", this.config.footer);
				r.appendChild(e);
			}
		}
		return r;
	}
	renderGroup(e, t, n) {
		let r = this.render("@form>group", e), i = w(e);
		i && D(r, i);
		let a = this.config.cascading === !0 && n !== void 0;
		if (e.group && Array.isArray(e.group) && e.group.forEach((e, o) => {
			if (a && h(I, this)?.isCascadeItem(e)) {
				h(I, this)?.hold(r, `${n}.group.${o}`, e);
				return;
			}
			let s = null;
			if (typeof e == "string") {
				let n = this.scanForSubmitButton(e, t);
				n && (this.submitButtonId = n.id), r.insertAdjacentHTML("beforeend", e);
				let i = r.querySelector("[type='submit']");
				i && (i.id = this.submitButtonId);
			} else if (e && typeof e == "object" && "row" in e) {
				let i = this.renderRow(e, t, a ? `${n}.group.${o}` : void 0);
				e.id && (i.id = e.id), r.appendChild(i), s = i;
			} else if (e && typeof e == "object" && "group" in e) {
				let i = this.renderGroup(e, t, a ? `${n}.group.${o}` : void 0);
				if (e.id && (i.id = e.id), e.table !== void 0) {
					let t = this.render("@form>actions>submit", {
						isGroupBtn: !1,
						groupId: e.id
					});
					for (let n of h(V, this)) {
						let r = n.renderTable?.(e.table, {
							fieldset: i,
							submitButton: t,
							groupId: e.id
						});
						if (r && r.length) {
							i.append(t, ...r);
							break;
						}
					}
				}
				r.appendChild(i), s = i;
			} else {
				let n = e instanceof HTMLElement ? e : this._renderField(e, t), i = this.scanForSubmitButton(n, t);
				i && (this.submitButtonId = i.id), r.append(n), s = n;
			}
			let c = T(e);
			i && s && c !== null && E(s, c);
		}), e.submitButton) {
			let e = this.render("@form>actions>submit", {
				isGroupBtn: !0,
				formId: t
			});
			this.submitButtonId = e.id, r.appendChild(e);
		}
		return _(G, this, pe).call(this, r, e), i && O(r, i), r;
	}
	renderRow(e, t, n) {
		let r = this.render("@form>row", e), i = w(e) || 2;
		D(r, i), e.id && (r.id = e.id), e.className && r.classList.add(...String(e.className).split(" ").filter(Boolean)), e.label && r.appendChild(this.render("@form>row>title", e.label)), e.description && r.appendChild(this.render("@form>group>desc", e.description));
		let a = this.config.cascading === !0 && n !== void 0;
		return (Array.isArray(e.row) ? e.row : []).forEach((e, i) => {
			let o = `${n}.row.${i}`;
			if (a && h(I, this)?.isCascadeItem(e)) {
				h(I, this)?.hold(r, o, e);
				return;
			}
			let s = null;
			if (typeof e == "string" ? (r.insertAdjacentHTML("beforeend", e), s = r.lastElementChild) : s = e instanceof HTMLElement ? e : e && typeof e == "object" && "row" in e ? this.renderRow(e, t, a ? o : void 0) : e && typeof e == "object" && "group" in e ? this.renderGroup(e, t, a ? o : void 0) : this._renderField(e, t), !s) return;
			let c = this.scanForSubmitButton(s, t);
			c && (this.submitButtonId = c.id);
			let l = T(e);
			l !== null && E(s, l), r.appendChild(s);
		}), _(G, this, pe).call(this, r, e), O(r, i), r;
	}
	_renderField(e, t) {
		for (let n of h(V, this)) {
			let r = n.renderField?.(e, t);
			if (r) return r;
		}
		throw Error("[FormBuilder] No module rendered the field. Register the input module in the loader preset.");
	}
	_buildModuleContext(e, t) {
		return {
			builder: String(this.builderId),
			form: e,
			inputs: h(F, this),
			phase: t,
			emit: typeof this.config.emit == "function" ? this.config.emit : null,
			builderConfig: {
				themeId: this.config.themeId,
				namespace: this.config.namespace,
				emit: typeof this.config.emit == "function" ? this.config.emit : null
			},
			inputModules: h(H, this),
			showMessage: (t) => this._notify(e, !1, t),
			config: this.config,
			cascadeHost: () => this._buildCascadeHost(),
			multistepHost: () => this._buildMultistepHost()
		};
	}
	_buildCascadeHost() {
		return {
			builder: this.builderId,
			inputs: h(F, this),
			multistep: this.config.multistep === !0,
			cascadeMode: this.config.cascadeMode ?? "template",
			autoDisableNextStep: this.config.autoDisableNextStep ?? (this.config.cascading === !0 && this.config.multistep === !0),
			onCascade: typeof this.config.onCascade == "function" ? this.config.onCascade : null,
			emit: typeof this.config.emit == "function" ? this.config.emit : null,
			renderGroup: (e, t, n) => this.renderGroup(e, t, n),
			renderRow: (e, t, n) => this.renderRow(e, t, n),
			renderField: (e, t) => this._renderField(e, t),
			mountInputs: (e) => {
				for (let t of h(V, this)) t.mount?.(e);
			},
			refreshSteps: (e) => h(L, this)?.refresh(e),
			reportCascadeBlocked: (e) => h(R, this)?.reportCascadeBlocked(e)
		};
	}
	_buildMultistepHost() {
		return {
			builder: this.builderId,
			inputs: h(F, this),
			renderGroup: (e, t, n) => this.renderGroup(e, t, n),
			renderButtonsSet: (e) => this.render("@form>buttons-set", e),
			onStepMount: (e) => h(z, this)?.call(this, e),
			onStepChange: () => h(I, this)?.gate(),
			reportNativeInvalid: (e, t) => h(R, this)?.reportNative(e, t)
		};
	}
	setCascadeValue(e, t) {
		h(I, this)?.setValue(e, t);
	}
	initialize(e) {
		e && this.config.createEventListener && this.attachFormListener(e), h(V, this).push(..._(G, this, q).call(this, this._buildModuleContext(e, "initialize")));
	}
	template(e, t, n) {
		switch (e) {
			case "@form": {
				let e = t, n = Math.random().toString(36).substring(7);
				e.id = this.config.id ? `form-${this.config.id}`.replace(/\s+/g, "-") : `form-${n}`, this.config.className && e.classList.add(...String(this.config.className).split(/\s+/).filter(Boolean)), this.config.multistep && e.classList.add("multistep"), e.method = this.config.method, this.config.action && (e.action = this.config.action), this.config.name && (e.name = String(this.config.name)), this.config.minHeight && e.style.setProperty("--form-min-height", this.config.minHeight);
				break;
			}
			case "@form>group": {
				n?.class && (t.className = `${t.className} ${n.class}`.trim());
				let e = n?.legend || n?.title;
				if (e) {
					let n = document.createElement("legend");
					n.className = "title", n.textContent = String(e), t.appendChild(n);
				}
				if (n?.description) {
					let e = document.createElement("p");
					e.className = "desc", e.textContent = String(n.description), t.appendChild(e);
				}
				if (n?.infos) {
					let e = document.createElement("ul");
					if (e.className = "group-infos", Array.isArray(n.infos)) for (let t of n.infos) {
						let n = document.createElement("li");
						n.className = "item", n.textContent = String(t), e.appendChild(n);
					}
					t.appendChild(e);
				}
				break;
			}
			case "@form>row>title":
				t.textContent = typeof n == "string" ? n : String(n?.label ?? "");
				break;
			case "@form>title":
			case "@form>desc":
				t.textContent = typeof n == "string" ? n : String(n?.label ?? n?.description ?? "");
				break;
			case "@form>group>desc":
				t.textContent = typeof n == "string" ? n : String(n?.description ?? "");
				break;
			case "@form>actions>submit": {
				let e = t;
				e.className = `${this.config.buttonClass} ${e.className || ""}`.trim(), e.type = "submit", e.textContent = this.config.buttonText;
				let r = document.createElement("i");
				r.className = "icon checkmark", e.appendChild(r), e.id = n?.isGroupBtn ? n.formId ? `btn-${n.formId}` : `btn-group-${Math.random().toString(36).substring(7)}` : `btn-${n?.formId || "default"}`;
				break;
			}
			case "@form>buttons-set": {
				let e = document.createElement("button");
				e.className = "next", e.type = "button";
				let r = document.createElement("i");
				r.className = "icon arrow right", e.textContent = "next", e.appendChild(r);
				let i = document.createElement("button");
				i.className = "back", i.type = "button";
				let a = document.createElement("i");
				if (a.className = "icon arrow left", i.textContent = "back", i.prepend(a), n.isFirst && n.isLast) t.append(this.render("@form>actions>submit"));
				else if (n.isFirst) t.append(e);
				else if (n.isLast) {
					let e = this.render("@form>actions>submit");
					t.append(i, e);
				} else t.append(i, e);
				break;
			}
			case "@form>footer": t.textContent = typeof n == "string" ? n : n?.text || "";
		}
	}
	unmount() {
		K.call(_(G, this)).unloadAll(), g(V, this, []), g(R, this, null), g(I, this, null), g(L, this, null), g(z, this, null), this.destroy();
	}
	attachFormListener(e) {
		let t = 3e4, n = null, i = () => {
			n !== null && (clearTimeout(n), n = null), e.classList.remove("loading");
		}, a = () => {
			n !== null && clearTimeout(n), n = setTimeout(() => {
				n = null, e.classList.remove("loading"), console.warn(`[FormBuilder] no \`complete()\` was called within ${t} ms — the \`.loading\` class is released anyway. Call \`detail.complete(...)\` from the \`formSubmit\` listener so the spinner ends when the request does.`);
			}, t);
		}, o = (t) => {
			i(), e.querySelectorAll(".field").forEach((e) => e.classList.remove("error")), t || e.querySelectorAll(".field").forEach((e) => e.classList.add("error"));
		};
		e.addEventListener("scopeAdded", () => {
			h(I, this)?.sync(), h(L, this)?.refresh(e);
		}), g(z, this, (e) => {
			for (let t of h(V, this)) t.mount?.(e);
			h(I, this)?.sync();
		}), h(L, this)?.attach(e);
		for (let t of h(V, this)) t.mount?.(e);
		e.addEventListener("submit", async (t) => {
			if (t.preventDefault(), !e.checkValidity()) {
				h(R, this)?.reportNative(e);
				return;
			}
			e.classList.add("loading"), a();
			let n = r(e, { excludeEmpty: this.config.excludeEmpty });
			try {
				for (let e of h(V, this)) await e.beforeSubmit?.(n);
				if (this.config.resetOnSubmit && _(G, this, Y).call(this, e), typeof this.config.onSubmit == "function") try {
					this.config.onSubmit(n);
				} catch (e) {
					console.error("[FormBuilder] onSubmit failed:", e);
				}
				e.dispatchEvent(new CustomEvent("formSubmit", {
					bubbles: !0,
					detail: {
						formId: e.id,
						data: n,
						complete: (t, n, r) => {
							o(t);
							try {
								this._notify(e, t, n);
							} finally {
								(r || this.config.resetOnComplete) && _(G, this, Y).call(this, e);
							}
						},
						reset: () => _(G, this, Y).call(this, e)
					}
				}));
			} catch (e) {
				console.error("[FormBuilder] submit pipeline failed:", e), i();
			}
		}), e.addEventListener("click", (t) => {
			let n = t.target?.closest?.("button[type=submit], input[type=submit]");
			n && (e.contains(n) || n.getAttribute("form") === e.id) && (t.preventDefault(), e.checkValidity() ? e.requestSubmit(n) : h(R, this)?.reportNative(e));
		});
	}
	_notify(e, t, n) {
		if (n) {
			for (let r of h(V, this)) if (r.notify) {
				r.notify(n, {
					form: e,
					success: t
				});
				return;
			}
			console.warn("[FormBuilder] No module handles messages. Register the message module in the loader preset.");
		}
	}
	scanForSubmitButton(e, t) {
		if (!e) return null;
		let n = null;
		if (e instanceof HTMLButtonElement) n = e.type === "submit" ? e : e.querySelector("button[type=submit], input[type=submit]");
		else if (typeof e == "string") {
			let t = document.createElement("div");
			t.insertAdjacentHTML("beforeend", e.trim()), n = t.querySelector("button[type=submit], input[type=submit]");
		}
		return n ? (n.id || (n.id = `btn-${t}`), n.setAttribute("form", t), n) : null;
	}
};
function K() {
	return h(U, this) ?? h(B, this);
}
function de(e) {
	return [..._(G, this, q).call(this, e), ...h(W, this).values()];
}
function q(e) {
	let t = new Set(Object.values(d)), n = [];
	for (let r of K.call(_(G, this)).ids()) {
		if (t.has(r) || K.call(_(G, this)).isLoaded(r)) continue;
		let i = K.call(_(G, this)).load(r, e);
		i && n.push(i);
	}
	return n;
}
function fe() {
	let e = new Set(Object.values(d)), t = [];
	for (let n of K.call(_(G, this)).ids()) {
		if (!e.has(n) || h(H, this).some((e) => String(e.id) === n)) continue;
		let r = K.call(_(G, this)).resolve(n);
		r && t.push(r);
	}
	t.length && g(H, this, [...h(H, this), ...t]), g(H, this, P(h(H, this)));
}
function J(e) {
	return h(W, this).has(e) ? h(W, this).get(e) : K.call(_(G, this)).loaded(e) ?? null;
}
function pe(e, t) {
	let n = t.actions ?? t.config?.actions;
	if (n) for (let r of h(V, this)) {
		let i = r.renderActions?.(e, {
			actions: n,
			position: t.actionsPosition ?? t.config?.position
		});
		if (i && i.length) {
			e.append(...i);
			return;
		}
	}
}
function Y(e) {
	e.reset();
	for (let t of h(V, this)) try {
		t.reset?.(e);
	} catch (e) {
		console.warn("[FormBuilder] module reset failed:", e);
	}
}
v(ue, "contract", {
	schema: {
		t: "list",
		single: !0,
		of: {
			t: "record",
			open: !0,
			of: { group: {
				t: "list",
				of: { t: "any" }
			} }
		}
	},
	example: [{
		id: "group-1",
		title: "Shipping",
		group: [{
			type: "text",
			id: "name",
			title: "Name"
		}]
	}]
}), [...i.map((e) => ({
	...e,
	scope: "input"
}))];
// packages/components/form/dist/adapters/Calculation.js
var me = class {
	constructor(e, t) {
		v(this, "form", void 0), v(this, "config", void 0), v(this, "summary", []), v(this, "values", {}), v(this, "onChange", null), v(this, "started", !1), v(this, "lastFailureKey", ""), this.form = e, this.config = t;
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
		let t = e.map((e) => e.id).sort().join("|");
		if (t === this.lastFailureKey || (this.lastFailureKey = t, e.length === 0)) return;
		for (let t of e) console.warn(`[Form Calculation] Formula "${t.id}" failed:`, t.error);
		if (typeof this.config.notify != "function") return;
		let n = N({
			category: "calculation",
			slot: "failed",
			code: "FORMULA_FAILED",
			formId: this.form.id,
			fallback: `Perhitungan ${e[0].id} tidak dapat dijalankan.`,
			params: { formula: e[0].id }
		}), r = M(this.config.messages, n);
		this.config.notify({
			header: r.title || void 0,
			message: j(this.config.messages, n),
			type: r.type || void 0,
			icon: r.icon || void 0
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
function he(e) {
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
var ge = {
	id: y.calculation,
	matches: (e) => e.config.calculation === !0 && e.phase === "initialize",
	load: (e) => {
		let t = new me(e.form, {
			strategies: { formula: he(e.inputs) },
			messages: e.config?.messages,
			notify: (t) => e.showMessage(t)
		}).create();
		return e.form.calculator = t, t;
	},
	destroy: (e) => e.destroy()
}, X = class {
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
}, Z = /* @__PURE__ */ new WeakMap(), Q = /* @__PURE__ */ new WeakSet(), _e = class {
	constructor(e) {
		p(this, Q), v(this, "host", void 0), v(this, "form", null), v(this, "placeholders", /* @__PURE__ */ new Map()), v(this, "onChange", null), v(this, "onPress", null), v(this, "lastBlockedInfo", null), m(this, Z, void 0), v(this, "hiddenItems", /* @__PURE__ */ new Map()), this.host = e, g(Z, this, e.cascadeMode === "hidden" ? "hidden" : "template");
	}
	isCascadeItem(e) {
		return X.isCascadeItem(e);
	}
	hold(e, t, n) {
		if (h(Z, this) === "hidden" && n) {
			let r = e.closest("form")?.id ?? "", i = _(Q, this, Se).call(this, n, r, t);
			i.dataset.cascade = t, _(Q, this, we).call(this, i, n, e), i.hidden = !0, i.setAttribute("data-cascade-hidden", ""), e.appendChild(i), this.hiddenItems.set(t, i);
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
		let t = X.collectValues(e), n = (t, n) => X.resolveFieldValue({
			form: e,
			inputs: this.host.inputs
		}, n, t);
		if (h(Z, this) === "hidden") {
			let r = 0, i = 0;
			do
				i = 0, X.walkInputs(this.host.inputs, "", (r, a) => {
					if (!X.isCascadeItem(r)) return;
					let o = _(Q, this, ve).call(this, e, a);
					if (!o.length) return !1;
					let s = X.normalizeCondition(r.condition);
					for (let c of o) {
						let o = c.closest("[data-instance]") ?? c.parentElement, l = X.conditionMet(s, (e) => n(o, e), t);
						l !== !c.hidden && (c.hidden = !l, c.toggleAttribute("data-cascade-hidden", !l), i++, this.emit(e, l ? "mount" : "unmount", c, r, a));
					}
					return !0;
				}), r++;
			while (i && r < 10);
			this.host.multistep && this.host.refreshSteps?.(e), this.gate(e);
			return;
		}
		let r = !1, i = 0;
		do
			r = !1, X.walkInputs(this.host.inputs, "", (i, a) => {
				if (!X.isCascadeItem(i)) return;
				let o = _(Q, this, ye).call(this, e, a);
				if (!o.length) return !1;
				let s = o.filter((e) => e instanceof HTMLTemplateElement), c = o.filter((e) => !(e instanceof HTMLTemplateElement)), l = X.normalizeCondition(i.condition);
				for (let o of s) {
					let s = o.closest("[data-instance]");
					if (!X.conditionMet(l, (e) => n(s ?? o.parentElement, e), t)) continue;
					let c = _(Q, this, xe).call(this, i, e.id, a, s);
					o.replaceWith(c), _(Q, this, we).call(this, c, i, c.parentElement), r = !0, this.emit(e, "mount", c, i, a);
				}
				for (let o of c) {
					let s = o.parentElement;
					X.conditionMet(l, (e) => n(s, e), t) || (o.replaceWith(_(Q, this, be).call(this, a)), r = !0, this.emit(e, "unmount", o, i, a));
				}
				return c.length > 0;
			}), i++;
		while (r && i < 10);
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
		let a = Number(i.dataset.index), o = X.collectValues(t), s = (e) => X.resolveFieldValue({
			form: t,
			inputs: this.host.inputs
		}, e), c = X.collectFieldSteps(this.host.inputs), l = !!t.querySelector("[data-cascade]:not(template)"), u = !1, d = "", f = null, p = "";
		X.walkInputs(this.host.inputs.slice(0, a + 2), "", (e, t) => {
			if (!X.isCascadeItem(e)) return;
			if (u) return !1;
			let n = X.keyOf(e);
			if ((n ? c.get(n) ?? -1 : -1) > a) return;
			let r = [].concat(e.condition?.field ?? []).map((e) => c.get(String(e)) ?? -1);
			if (!(r.length > 0 && r.every((e) => e > a)) && !X.conditionMet(X.normalizeCondition(e.condition), s, o) && !(Array.isArray(e.group) && l)) return u = !0, f = X.normalizeCondition(e.condition), p = t, d = typeof e.condition?.message == "string" ? e.condition.message : "Lengkapi isian sebelumnya untuk membuka langkah berikutnya.", !1;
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
			condition: X.normalizeCondition(r?.condition ?? {}),
			state: X.collectValues(e)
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
function ve(e, t) {
	return _(Q, this, ye).call(this, e, t).filter((e) => !(e instanceof HTMLTemplateElement));
}
function ye(e, t) {
	return Array.from(e.querySelectorAll(`[data-cascade="${CSS.escape(t)}"]`));
}
function be(e) {
	let t = document.createElement("template");
	return t.dataset.cascade = e, this.placeholders.set(e, t), t;
}
function xe(e, t, n, r) {
	let i = _(Q, this, Se).call(this, e, t, n), a = r ? /(-\d+)$/.exec(r.id)?.[1] ?? "" : "";
	return a && (i.id && (i.id += a), i.querySelectorAll("[id]").forEach((e) => {
		e.id += a;
	}), i.querySelectorAll("input, select, textarea").forEach((e) => {
		e.name && (e.name += a);
	})), i;
}
function Se(e, t, n) {
	let r = null;
	if (e && typeof e == "object" && "group" in e ? (r = this.host.renderGroup(e, t, n), r && (e.id && (r.id = e.id), e.className && r.classList.add(...String(e.className).split(/\s+/).filter(Boolean)), this.host.multistep && !n.includes(".") && (r.dataset.index = n), this.host.mountInputs?.(r))) : r = e && typeof e == "object" && "row" in e ? _(Q, this, Ce).call(this, e, t, n) : this.host.renderField(e, t), !r) {
		let t = e && (e.id || e.name || e.type);
		throw Error(`[Form Cascade] Gagal membangun elemen kaskade pada path "${n}"` + (t ? ` untuk "${t}"` : "") + ". Pastikan selektor '@form>group' terkonfigurasi & host.renderField mengembalikan elemen yang valid.");
	}
	return r.dataset.cascade = n, r;
}
function Ce(e, t, n) {
	return this.host.renderRow(e, t, n);
}
function we(e, t, n) {
	let r = Number(n?.dataset.column);
	if (!Number.isFinite(r) || r <= 0) return;
	let i = T(t);
	i !== null && E(e, i), O(n, r);
}
var Te = {
	id: y.cascade,
	requires: [y.validation],
	matches: (e) => e.config.cascading === !0 || e.config.autoDisableNextStep === !0,
	load: (e) => new _e(e.cascadeHost()),
	destroy: (e) => e.dispose()
}, $ = /* @__PURE__ */ new WeakSet(), Ee = class {
	constructor(e) {
		p(this, $), v(this, "host", void 0), v(this, "form", null), v(this, "currentStep", 0), v(this, "pending", /* @__PURE__ */ new Map()), v(this, "onClick", null), v(this, "navBar", null), this.host = e;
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
		let n = t.classList.contains("next"), r = t.classList.contains("back");
		if (!n && !r) return;
		let i = this.form;
		if (i) {
			if (e.preventDefault(), n) {
				let e = this._mountedFieldset(i, this.currentStep);
				if (e && !_($, this, De).call(this, e)) {
					try {
						this.host.reportNativeInvalid?.(i, this.currentStep);
					} catch (e) {
						console.warn("[Form Multistep] reportNativeInvalid failed:", e);
					}
					return;
				}
				let t = this._candidateIndexes(i).find((e) => e > this.currentStep);
				t !== void 0 && this.goTo(t);
			} else {
				let e = this._candidateIndexes(i).filter((e) => e < this.currentStep).pop();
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
function De(e) {
	let t = Array.from(e.querySelectorAll("input, select, textarea")).filter((e) => !e.disabled && e.willValidate).filter((e) => !e.checkValidity());
	return t.length === 0 || (t[0].reportValidity(), !1);
}
var Oe = {
	id: y.multistep,
	matches: (e) => e.config.multistep === !0,
	load: (e) => new Ee(e.multistepHost()),
	destroy: (e) => e.dispose()
}, ke = [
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
function Ae(e) {
	for (let [t, n] of ke) if (e.validity[t]) return n;
	return "INVALID";
}
function je(e) {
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
var Me = class e {
	constructor(e = {}) {
		v(this, "options", void 0), this.options = e;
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
				code: Ae(e),
				params: je(e)
			});
		}), r;
	}
	buildNativeDetail(t, n) {
		let r = e.collectInvalidFields(t, n), i = r[0], a = N(i ? {
			category: "validation",
			slot: "field",
			code: i.code ?? "INVALID",
			formId: t.id,
			fallback: i.message || "Isian belum valid.",
			field: {
				id: i.id,
				name: i.name,
				label: i.label,
				type: i.type
			},
			params: i.params ?? {}
		} : {
			category: "validation",
			slot: "form",
			code: "FORM_INVALID",
			formId: t.id,
			fallback: "Pastikan seluruh isian wajib telah diisi dengan benar.",
			params: { count: r.length }
		});
		return {
			formId: t.id,
			builder: this.options.builder,
			reason: "native",
			valid: r.length === 0,
			step: n,
			message: j(this.options.messages, a),
			fields: r,
			compose: a
		};
	}
	buildCascadeDetail(e) {
		let t = N({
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
			message: j(this.options.messages, t),
			condition: e.condition,
			path: e.path,
			compose: t
		};
	}
	report(e, t) {
		if (typeof this.options.emit == "function") try {
			this.options.emit("formValidation", e);
		} catch (e) {
			console.warn("[Form Validation] emit failed:", e);
		}
		if (t) try {
			t.dispatchEvent(new CustomEvent("formValidation", {
				bubbles: !0,
				detail: e
			}));
		} catch (e) {
			console.warn("[Form Validation] dispatch failed:", e);
		}
		if (typeof this.options.showMessage == "function") try {
			let t = e.compose ?? N({
				category: e.reason === "cascade" ? "cascade" : "validation",
				slot: e.reason === "cascade" ? "gate" : e.fields?.length ? "field" : "form",
				code: e.reason === "cascade" ? "GATE_BLOCKED" : "INVALID",
				formId: e.formId,
				fallback: e.message
			}), n = M(this.options.messages, t);
			this.options.showMessage({
				header: n.title || void 0,
				message: e.message,
				type: n.type || void 0,
				icon: n.icon || void 0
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
};
[
	{
		id: y.validation,
		load: (e) => new Me({
			builder: e.builder,
			emit: e.emit ?? void 0,
			showMessage: e.showMessage,
			messages: e.config?.messages
		}),
		destroy: (e) => e.dispose()
	},
	Te,
	Oe,
	ge,
	C,
	...u
].map((e) => String(e.id));
export { y as i, N as n, M as r, j as t };
