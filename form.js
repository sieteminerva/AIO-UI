import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/FormModuleTypes-DWvHrGHJ.js";
import { a as r, c as i, i as a, l as o, n as s, o as c, r as l, s as ee, t as u, u as d } from "./chunks/dist-B7PSMC_p.js";
import { t as f } from "./chunks/dist-C1fSMld-.js";
import { t as p } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { n as m, t as h } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as g } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as _ } from "./chunks/assertClassBrand-ScHe7f4E.js";
import { a as v, c as y, i as b, o as x, r as S, s as C } from "./chunks/Cascade-C62ysgJ-.js";
import { t as w } from "./chunks/defineProperty-s2S8BXUc.js";
import { a as T, n as E, r as te, t as ne } from "./chunks/FormMessages-B4DTWswZ.js";
import { n as re } from "./chunks/Calculation-DVSXcDAj.js";
import { n as ie } from "./chunks/Multistep-DMFHI_tr.js";
import { n as D } from "./chunks/Validation-PqAiyHNh.js";
// packages/components/form/Input.FormAdapter.ts
function ae(e) {
	return {
		content: e.content ?? {},
		config: e.config ?? {}
	};
}
var O = /* @__PURE__ */ new WeakMap(), k = /* @__PURE__ */ new WeakSet(), oe = class {
	constructor(e) {
		p(this, k), m(this, O, void 0), g(O, this, e);
	}
	renderField(e, t) {
		let { content: n, config: r } = ae(e), { selectors: i, ...a } = r;
		return new s({
			...h(O, this).builderConfig,
			formId: t,
			modules: A.call(_(k, this)),
			...i ? { selectors: i } : {}
		}).create({
			content: n,
			config: a
		});
	}
	mount(e) {
		ee(e, A.call(_(k, this)));
	}
	renderActions(e, t) {
		let n = c(e, t.actions, t.position ?? "right", A.call(_(k, this)));
		return !n && ce(t.actions) && l({
			capability: "actions",
			module: d.controls,
			fix: "@aio-ui/input/controls (inputControlsInputModule)",
			consequence: "the declared action buttons would never render.",
			severity: "error"
		}, {
			owner: "FormBuilder",
			emit: h(O, this).builderConfig?.emit
		}), n ? [n] : null;
	}
	async beforeSubmit(e) {
		let t = h(O, this).config.files;
		if (typeof t != "function") return;
		se.call(_(k, this)) || l({
			capability: "file",
			module: d.file,
			fix: "@aio-ui/input/file-uploader (fileUploaderInputModule) — @aio-ui/form already includes it",
			consequence: "config.files receives no files and the selected bytes are dropped.",
			severity: "error"
		}, {
			owner: "FormBuilder",
			emit: h(O, this).builderConfig?.emit
		});
		let n = r(h(O, this).form.id, A.call(_(k, this)));
		Object.assign(e, await t(n, h(O, this).form));
	}
};
function A() {
	return h(O, this).inputModules?.length ? h(O, this).inputModules : void 0;
}
function se() {
	return (A.call(_(k, this)) ?? []).some((e) => typeof e.getFiles == "function" || String(e.id) === d.file);
}
function ce(e) {
	return e ? Array.isArray(e) ? e.filter(Boolean).length > 0 : Object.keys(e).length > 0 : !1;
}
var j = {
	id: n.input,
	load: (e) => new oe(e)
};
// packages/components/form/Form.ts
function M(e) {
	if (typeof e == "string" || typeof HTMLElement < "u" && e instanceof HTMLElement) return !0;
	if (!e || typeof e != "object") return !1;
	let t = e;
	if ("group" in t || "row" in t) return !0;
	let n = t.content?.type;
	return typeof n == "string" && n.trim().length > 0;
}
var N = [o];
function P(e) {
	let t = new Set(e.map((e) => String(e.id))), n = N.filter((e) => !t.has(String(e.id)));
	return n.length ? [...e, ...n] : e;
}
var F = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakMap(), B = /* @__PURE__ */ new WeakMap(), V = /* @__PURE__ */ new WeakMap(), H = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakMap(), W = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakSet(), K = class extends e {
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
		super(), p(this, G), w(this, "builderId", "form"), w(this, "name", "form"), w(this, "stylesheet", "./Form.css"), w(this, "submitButtonId", void 0), m(this, F, []), m(this, I, null), m(this, L, null), m(this, R, null), m(this, z, null), m(this, B, void 0), m(this, V, []), m(this, H, []), m(this, U, null), m(this, W, /* @__PURE__ */ new Map());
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
		this.config = this.resolveConfig(t, e), g(B, this, this.config.modules ?? new f("form", [j])), g(H, this, P([...this.config.inputModules ?? []]));
	}
	prepare(e, t = {}) {
		if (!q.call(_(G, this)).ids().length && !h(W, this).size) throw Error("[FormBuilder] An explicitly empty module loader leaves no adapter that can render a field. Omit `modules` to use the built-in floor (`inputFormAdapter`), or pass the stack: new ModuleLoader(\"form\", FORM_ADAPTER_DEFINITIONS) — those definitions are exported by @aio-ui/form.");
		let r = Array.isArray(e) ? e : [e];
		if (g(F, this, r.filter(M)), h(F, this).length !== r.length) {
			let e = r.length - h(F, this).length;
			console.warn(`[FormBuilder] ${e} schema entr${e === 1 ? "y" : "ies"} named no field type, group, row or markup, so nothing was rendered for them.`);
		}
		_(G, this, Y).call(this), q.call(_(G, this)).unloadAll(), g(V, this, []), g(I, this, null), g(L, this, null), g(R, this, null), g(z, this, null);
		let i = this.render("@form", e), a = i.id, o = this.config.cascading === !0;
		this.config.title && i.appendChild(this.render("@form>title", this.config.title)), this.config.description && i.appendChild(this.render("@form>desc", this.config.description));
		let s = this._buildModuleContext(i, "prepare");
		g(V, this, _(G, this, le).call(this, s)), g(R, this, _(G, this, X).call(this, n.validation)), g(I, this, _(G, this, X).call(this, n.cascade)), g(L, this, _(G, this, X).call(this, n.multistep));
		for (let [e, t] of Object.entries(h(F, this))) if (t instanceof HTMLElement) {
			let e = this.scanForSubmitButton(t, a);
			e ? (this.submitButtonId = e.id || this.submitButtonId, i.append(e)) : i.append(t);
		} else if (typeof t == "string") {
			let e = this.scanForSubmitButton(t, a);
			e ? (this.submitButtonId = e.id, i.appendChild(e)) : i.insertAdjacentHTML("beforeend", t);
		} else if (t && typeof t == "object" && "group" in t) {
			if (o && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(i, String(e), t);
				continue;
			}
			if (this.config.multistep) {
				h(L, this)?.hold(i, Number(e), t);
				continue;
			}
			let n = this.renderGroup(t, a, o ? String(e) : void 0);
			t.id && (n.id = t.id), t.className && n.classList.add(...String(t.className).split(/\s+/).filter(Boolean)), i.appendChild(n);
		} else if (t && typeof t == "object" && "row" in t) {
			if (o && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(i, String(e), t);
				continue;
			}
			i.appendChild(this.renderRow(t, a, o ? String(e) : void 0));
		} else {
			if (o && h(I, this)?.isCascadeItem(t)) {
				h(I, this)?.hold(i, String(e), t);
				continue;
			}
			let n = this._renderField(t, a);
			i.append(n);
		}
		if ((o || this.config.autoDisableNextStep === !0) && h(I, this)?.attach(i), !this.submitButtonId && this.config.submitButton && !this.config.multistep) {
			let e = this.render("@form>actions>submit", {
				isGroupBtn: !1,
				formId: a
			});
			this.submitButtonId = e.id, i.append(e);
		}
		if (this.config.footer) {
			if (this.config.footer instanceof HTMLElement) i.appendChild(this.config.footer);
			else {
				let e = this.render("@form>footer", this.config.footer);
				i.appendChild(e);
			}
		}
		return i;
	}
	renderGroup(e, t, n) {
		let r = this.render("@form>group", e), i = C(e);
		i && b(r, i);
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
			let c = y(e);
			i && s && c !== null && v(s, c);
		}), e.submitButton) {
			let e = this.render("@form>actions>submit", {
				isGroupBtn: !0,
				formId: t
			});
			this.submitButtonId = e.id, r.appendChild(e);
		}
		return _(G, this, Z).call(this, r, e), i && x(r, i), r;
	}
	renderRow(e, t, n) {
		let r = this.render("@form>row", e), i = C(e) || 2;
		b(r, i), e.id && (r.id = e.id), e.className && r.classList.add(...String(e.className).split(" ").filter(Boolean)), e.label && r.appendChild(this.render("@form>row>title", e.label)), e.description && r.appendChild(this.render("@form>group>desc", e.description));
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
			let l = y(e);
			l !== null && v(s, l), r.appendChild(s);
		}), _(G, this, Z).call(this, r, e), x(r, i), r;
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
		e && this.config.createEventListener && this.attachFormListener(e), h(V, this).push(..._(G, this, J).call(this, this._buildModuleContext(e, "initialize")));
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
		q.call(_(G, this)).unloadAll(), g(V, this, []), g(R, this, null), g(I, this, null), g(L, this, null), g(z, this, null), this.destroy();
	}
	attachFormListener(e) {
		let t = 3e4, n = null, r = () => {
			n !== null && (clearTimeout(n), n = null), e.classList.remove("loading");
		}, a = () => {
			n !== null && clearTimeout(n), n = setTimeout(() => {
				n = null, e.classList.remove("loading"), console.warn(`[FormBuilder] no \`complete()\` was called within ${t} ms — the \`.loading\` class is released anyway. Call \`detail.complete(...)\` from the \`formSubmit\` listener so the spinner ends when the request does.`);
			}, t);
		}, o = (t) => {
			r(), e.querySelectorAll(".field").forEach((e) => e.classList.remove("error")), t || e.querySelectorAll(".field").forEach((e) => e.classList.add("error"));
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
			let n = i(e, { excludeEmpty: this.config.excludeEmpty });
			try {
				for (let e of h(V, this)) await e.beforeSubmit?.(n);
				if (this.config.resetOnSubmit && _(G, this, Q).call(this, e), typeof this.config.onSubmit == "function") try {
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
								(r || this.config.resetOnComplete) && _(G, this, Q).call(this, e);
							}
						},
						reset: () => _(G, this, Q).call(this, e)
					}
				}));
			} catch (e) {
				console.error("[FormBuilder] submit pipeline failed:", e), r();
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
function q() {
	return h(U, this) ?? h(B, this);
}
function le(e) {
	return [..._(G, this, J).call(this, e), ...h(W, this).values()];
}
function J(e) {
	let t = new Set(Object.values(d)), n = [];
	for (let r of q.call(_(G, this)).ids()) {
		if (t.has(r) || q.call(_(G, this)).isLoaded(r)) continue;
		let i = q.call(_(G, this)).load(r, e);
		i && n.push(i);
	}
	return n;
}
function Y() {
	let e = new Set(Object.values(d)), t = [];
	for (let n of q.call(_(G, this)).ids()) {
		if (!e.has(n) || h(H, this).some((e) => String(e.id) === n)) continue;
		let r = q.call(_(G, this)).resolve(n);
		r && t.push(r);
	}
	t.length && g(H, this, [...h(H, this), ...t]), g(H, this, P(h(H, this)));
}
function X(e) {
	return h(W, this).has(e) ? h(W, this).get(e) : q.call(_(G, this)).loaded(e) ?? null;
}
function Z(e, t) {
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
function Q(e) {
	e.reset();
	for (let t of h(V, this)) try {
		t.reset?.(e);
	} catch (e) {
		console.warn("[FormBuilder] module reset failed:", e);
	}
}
w(K, "contract", {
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
});
// packages/components/form/FormRegistry.ts
var ue = [
	{
		id: "validation",
		path: "@aio-ui/form/validation-adapter",
		export: "validationFormAdapter",
		scope: "form"
	},
	{
		id: "cascade",
		path: "@aio-ui/form/cascade-adapter",
		export: "cascadeFormAdapter",
		scope: "form"
	},
	{
		id: "multistep",
		path: "@aio-ui/form/multistep-adapter",
		export: "multistepFormAdapter",
		scope: "form"
	},
	{
		id: "calculation",
		path: "@aio-ui/form/calculation-adapter",
		export: "calculationFormAdapter",
		scope: "form"
	},
	{
		id: "input",
		path: "@aio-ui/form",
		export: "inputFormAdapter",
		scope: "form"
	},
	...a.map((e) => ({
		...e,
		scope: "input"
	}))
], $ = [
	D,
	S,
	ie,
	re,
	j,
	...u
], de = $.map((e) => String(e.id));
export { ne as DEFAULT_FORM_MESSAGES, $ as FORM_ADAPTER_DEFINITIONS, de as FORM_ADAPTER_IDS, ue as FORM_ADAPTER_MANIFEST, n as FORM_MODULE_IDS, K as FormBuilder, E as composeMessage, j as inputFormAdapter, te as messageDraft, T as resolveStyle };
