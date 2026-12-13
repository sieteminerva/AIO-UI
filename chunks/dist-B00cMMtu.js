import { t as e } from "./dist-DXB8X9zX.js";
import { t } from "./defineProperty-s2S8BXUc.js";
import { n, t as r } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as i } from "./classPrivateFieldSet2-D5E7N2qC.js";
import { t as a } from "./helper-9-CKWLcX.js";
import { i as o } from "./dist-DqmRCKoW.js";
import { t as s } from "./classPrivateMethodInitSpec-DqepMMd7.js";
import { t as c } from "./assertClassBrand-ScHe7f4E.js";
import { t as l } from "./dist-TpyrOWIZ.js";
import { t as u } from "./dist-C1fSMld-.js";
// packages/components/input/dist/InputModuleTypes.js
var d = {
	dropdown: "dropdown",
	file: "file",
	controls: "controls",
	popover: "popover",
	picker: "picker"
}, f = /* @__PURE__ */ new WeakMap(), p = class a extends e {
	constructor(e) {
		super(), t(this, "builderId", "dropdown"), t(this, "name", "dropdown"), t(this, "stylesheet", "./Dropdown.css"), t(this, "listId", void 0), t(this, "debounceTimeout", null), t(this, "abortController", new AbortController()), n(this, f, void 0), t(this, "multiple", !1), this.listId = `dl-${Math.random().toString(36).substr(2, 9)}`;
		let r = {
			themeId: "default",
			namespace: null,
			selectors: {
				"@dropdown": {
					tagName: "div",
					className: "dropdown"
				},
				"@dropdown>icon": {
					tagName: "i",
					className: "icon",
					attrs: {
						"aria-hidden": "true",
						hidden: ""
					}
				},
				"@dropdown>label": {
					tagName: "label",
					className: "label"
				},
				"@dropdown>input": {
					tagName: "input",
					attrs: {
						type: "text",
						list: this.listId,
						autocomplete: "off"
					}
				},
				"@dropdown>hidden": {
					tagName: "input",
					attrs: { type: "hidden" }
				},
				"@dropdown>list": {
					tagName: "datalist",
					attrs: { id: this.listId },
					className: "list"
				},
				"@dropdown>list>option": {
					tagName: "option",
					className: "item"
				},
				"@dropdown>menu": {
					tagName: "div",
					className: "menu"
				},
				"@dropdown>menu>item": {
					tagName: "div",
					className: "item"
				},
				"@dropdown>menu>empty": {
					tagName: "div",
					className: "no-results"
				},
				"@dropdown>tags": {
					tagName: "div",
					className: "tags"
				},
				"@dropdown>tags>item": {
					tagName: "span",
					className: "badge"
				}
			},
			emit: null,
			attributes: [],
			apiUrl: null,
			debounceDelay: 400,
			style: "select",
			min: 3,
			max: 10,
			onMultiChange: (e) => {},
			onSelect: () => {}
		};
		this.config = this.resolveConfig(r, e);
	}
	static glyphClass(e) {
		return /(^|\s)icon(\s|$)/.test(e) ? e : `${e} icon`;
	}
	static glyph(e) {
		let t = document.createElement("i");
		return t.className = a.glyphClass(e), t.setAttribute("aria-hidden", "true"), t;
	}
	template(e, t, n) {
		switch (e) {
			case "@dropdown":
				t.dataset.style = this.config.style || "select";
				let e = !this.multiple && n?.value != null ? n?.options?.find((e) => String(e.id) === String(n.value) || e.label === String(n.value)) : void 0, r = this.render("@dropdown>icon", e ?? null), i = this.render("@dropdown>hidden", n), o = this.render("@dropdown>input", n), s = this.config.style === "datalist" ? this.render("@dropdown>list", n?.options || []) : this.render("@dropdown>menu", n?.options || []), c = this.render("@dropdown>tags", n?.selectedMultiItems || []);
				t.append(...[
					r,
					c,
					o,
					i,
					s
				].filter(Boolean));
				break;
			case "@dropdown>icon":
				n?.icon ? (t.className = a.glyphClass(n.icon), t.removeAttribute("hidden")) : (t.className = "icon", t.setAttribute("hidden", ""));
				break;
			case "@dropdown>input":
				n?.id && (t.id = String(n.id)), t.setAttribute("placeholder", n?.placeholder ? String(n.placeholder) : "Select Options"), n?.value != null && (t.value = String(n.value)), t.ariaReadOnly = "true", this.config.style !== "datalist" && t.removeAttribute("list");
				break;
			case "@dropdown>label":
				t.setAttribute("for", String(n.id)), t.textContent = n.title || "";
				break;
			case "@dropdown>hidden":
				n?.name && t.setAttribute("name", n.name), n?.id && (t.id = `${n.id}-value`), n?.value != null && (t.value = String(n.value)), this.applyAttributes(t, n?.attributes || this.config.attributes);
				break;
			case "@dropdown>list":
				let l = this.config.max || 10, u = n.slice(0, l);
				if (Array.isArray(n)) for (let e of u) {
					let n = this.render("@dropdown>list>option", e);
					n && t.appendChild(n);
				}
				break;
			case "@dropdown>list>option":
				n && (t.setAttribute("value", n.label), t.setAttribute("data-id", String(n.id)), n.icon && t.setAttribute("data-icon", n.icon));
				break;
			case "@dropdown>menu":
				if (this.config.style !== "datalist" && (t.setAttribute("popover", "manual"), t.setAttribute("role", "listbox")), Array.isArray(n)) {
					let e = n.slice(0, this.config.max || 10);
					for (let n of e) {
						let e = this.render("@dropdown>menu>item", n);
						e && t.appendChild(e);
					}
					if (e.length === 0) {
						t.classList.add("empty");
						let e = this.render("@dropdown>menu>empty", null);
						e && t.appendChild(e);
					} else t.classList.remove("empty");
				}
				break;
			case "@dropdown>menu>empty":
				t.setAttribute("role", "option"), t.setAttribute("aria-disabled", "true"), t.textContent = "Tidak ada hasil yang cocok";
				break;
			case "@dropdown>menu>item":
				if (n) {
					if (t.setAttribute("role", "option"), t.setAttribute("data-id", String(n.id)), t.setAttribute("data-label", String(n.label)), n.icon) {
						t.setAttribute("data-icon", n.icon);
						let e = document.createElement("span");
						e.className = "text", e.textContent = n.label, t.append(a.glyph(n.icon), e);
					} else t.textContent = n.label;
				}
				break;
			case "@dropdown>tags":
				if (Array.isArray(n)) for (let e of n) {
					let n = this.render("@dropdown>tags>item", e);
					n && t.appendChild(n);
				}
				break;
			case "@dropdown>tags>item": if (n) {
				n.icon && t.append(a.glyph(n.icon));
				let e = document.createElement("span");
				e.className = "text", e.textContent = n.label;
				let r = document.createElement("button");
				r.type = "button", r.className = "remove", r.setAttribute("data-id", String(n.id)), r.innerHTML = "&times;", t.append(e, r);
			}
		}
	}
	prepare(e, t) {
		return this.multiple = e?.multiple === !0, i(f, this, {
			options: Array.isArray(e?.options) ? e.options : [],
			selectedMultiItems: [],
			keyword: "",
			isLoading: !1,
			value: e?.value
		}), this.render("@dropdown", {
			...e,
			...r(f, this)
		});
	}
	initialize(e, t, n) {
		if (!e) return;
		let r = e.dataset.style || "select", i = e.querySelector("input[type='text']"), a = e.querySelector(".tags");
		if (!i || !a) return;
		let o = e.querySelector("input[type='hidden']");
		r === "datalist" ? this.initDatalistMode(e, i, a, o) : this.initSelectMode(e, i, a, o);
	}
	initDatalistMode(e, t, n, i) {
		let a = e.querySelector("datalist");
		a && (r(f, this).options.length > 0 && (a.dataset.options = JSON.stringify(r(f, this).options)), t.addEventListener("input", (e) => {
			r(f, this).keyword = t.value, this.handleSearch(t, a, i);
		}, { signal: this.abortController.signal }), t.addEventListener("blur", () => {
			if (this.multiple) return;
			let e = r(f, this).value, n = t.value;
			if (n === "") {
				r(f, this).value = "";
				let n = t.closest(".dropdown")?.querySelector("input[type='hidden']");
				n && (n.value = ""), this.setControlIcon(t.closest(".dropdown"), null), this.config.onSelect && this.config.onSelect("", null), this.emitChange(n ?? t, e);
			} else if (!a.querySelector(`option[value="${CSS.escape(n)}"]`)) {
				t.value = "", r(f, this).keyword = "", r(f, this).value = "";
				let n = t.closest(".dropdown")?.querySelector("input[type='hidden']");
				n && (n.value = ""), this.setControlIcon(t.closest(".dropdown"), null), this.config.onSelect && this.config.onSelect("", null), this.emitChange(n ?? t, e), this.renderOptions(a);
			}
		}, { signal: this.abortController.signal }), n.addEventListener("click", (e) => {
			let t = e.target;
			if (t.classList.contains("remove")) {
				let e = t.getAttribute("data-id");
				this.removeTag(e, n), this.renderTags(n);
			}
		}, { signal: this.abortController.signal }));
	}
	initSelectMode(e, t, n, i) {
		let a = e.querySelector(".menu");
		if (!a) return;
		r(f, this).options.length > 0 && (a.dataset.options = JSON.stringify(r(f, this).options));
		let o = () => a.parentElement;
		t.setAttribute("aria-haspopup", "listbox"), t.setAttribute("aria-expanded", "false");
		let s = "--field-dropdown-anchor";
		(t.closest(".dropdown") || t).style.setProperty("anchor-name", s), a.style.setProperty("position-anchor", s);
		let c = null, l = !1, u = (e) => {
			let t = o();
			t && !t.contains(e.target) && _();
		}, d = () => {
			l && (document.removeEventListener("mousedown", u), l = !1);
		}, p = () => {
			l || (document.addEventListener("mousedown", u, { signal: this.abortController.signal }), l = !0);
		}, m = () => {
			let e = o()?.getBoundingClientRect();
			if (!e) return;
			a.dataset.placement = "below";
			let t = a.offsetHeight, n = window.innerHeight - e.bottom;
			a.dataset.placement = n < t && e.top > n ? "above" : "below";
		}, h = !1, g = () => {
			h || (window.addEventListener("scroll", m, {
				capture: !0,
				passive: !0,
				signal: this.abortController.signal
			}), window.addEventListener("resize", m, {
				passive: !0,
				signal: this.abortController.signal
			}), h = !0);
		}, ee = () => {
			c && (window.clearTimeout(c), c = null), b(), p(), g(), a.matches(":popover-open") || a.showPopover(), m(), requestAnimationFrame(() => a.classList.add("visible")), t.setAttribute("aria-expanded", "true");
		}, _ = () => {
			d(), a.classList.remove("visible"), t.setAttribute("aria-expanded", "false"), c && window.clearTimeout(c), c = window.setTimeout(() => {
				if (!a.classList.contains("visible") && a.matches(":popover-open")) try {
					a.hidePopover();
				} catch {}
			}, 160);
		}, v = () => a.matches(":popover-open") ? _() : ee(), y = null, te = (e) => {
			let n = o();
			if (!n || !n.contains(e.target)) return;
			let r = e.target;
			r.closest(".item") || r === t || r.closest(".remove") || (v(), t.focus());
		}, b = () => {
			let e = o();
			e && e !== y && (y?.removeEventListener("click", te), e.addEventListener("click", te, { signal: this.abortController.signal }), y = e);
		};
		b(), a.addEventListener("mousedown", (e) => e.preventDefault(), { signal: this.abortController.signal }), t.addEventListener("click", v, { signal: this.abortController.signal }), t.addEventListener("input", () => {
			r(f, this).keyword = t.value, ee(), this.handleSelectSearch(a, t);
		}, { signal: this.abortController.signal }), a.addEventListener("click", (e) => {
			let o = e.target.closest(".item");
			if (!o) return;
			let s = String(o.getAttribute("data-id") ?? ""), c = o.getAttribute("data-label") || o.textContent || "";
			a.querySelectorAll(".item").forEach((e) => {
				if (this.multiple) {
					let t = String(e.getAttribute("data-id") ?? ""), n = r(f, this).selectedMultiItems.some((e) => String(e.id) === t) || e === o;
					e.classList.toggle("selected", n);
				} else e.classList.toggle("selected", e === o);
			});
			let l = r(f, this).value;
			this.multiple ? (r(f, this).selectedMultiItems.some((e) => String(e.id) === s) || r(f, this).selectedMultiItems.push({
				id: s,
				label: c,
				icon: o.getAttribute("data-icon") || void 0
			}), r(f, this).value = r(f, this).selectedMultiItems.map((e) => e.id).join(","), i && (i.value = r(f, this).value), this.config.onMultiChange && this.config.onMultiChange(r(f, this).selectedMultiItems), t.value = "", r(f, this).keyword = "", this.renderTags(n), this.filterMenu(a, ""), t.focus()) : (r(f, this).value = s, i && (i.value = s), t.value = c, r(f, this).keyword = "", this.setControlIcon(t.closest(".dropdown"), o.getAttribute("data-icon")), this.config.onSelect && this.config.onSelect(c, s), _()), this.emitChange(i ?? t, l);
		}, { signal: this.abortController.signal }), n.addEventListener("click", (e) => {
			let t = e.target;
			if (t.classList.contains("remove")) {
				let e = t.getAttribute("data-id");
				this.removeTag(e, n), this.renderTags(n), i && (i.value = r(f, this).value);
			}
		}, { signal: this.abortController.signal }), t.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && (e.preventDefault(), _()), e.key === "Enter") {
				e.preventDefault();
				let t = a.querySelector(".item");
				t && t.click();
			}
		}, { signal: this.abortController.signal });
	}
	handleSelectSearch(e, t) {
		let n = t.value;
		this.config.apiUrl ? (r(f, this).isLoading = !0, this.renderInputState(t), clearTimeout(this.debounceTimeout), this.debounceTimeout = setTimeout(async () => {
			try {
				let t = await (await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(n)}`)).json(), i = this.multiple ? t.filter((e) => !r(f, this).selectedMultiItems.some((t) => String(t.id) === String(e.id))) : t;
				r(f, this).options = i.slice(0, this.config.max || 10), this.renderOptions(e);
			} catch (e) {
				console.error("DropdownBuilder Fetch Error:", e);
			} finally {
				r(f, this).isLoading = !1, this.renderInputState(t);
			}
		}, this.config.debounceDelay)) : this.filterMenu(e, n);
	}
	filterMenu(e, t) {
		let n = e.dataset.options, i = n ? JSON.parse(n) : r(f, this).options, a = t.trim().toLocaleLowerCase();
		r(f, this).options = i.filter((e) => e.label.toLocaleLowerCase().includes(a)).slice(0, this.config.max || 10), this.renderOptions(e);
	}
	handleSearch(e, t, n) {
		let i = r(f, this).keyword, a = r(f, this).value, o = this.config.min ?? 2, s = t.querySelector(`option[value="${CSS.escape(i)}"]`);
		if (s) {
			let o = s.getAttribute("data-id") || "";
			if (this.multiple) {
				if (!r(f, this).selectedMultiItems.some((e) => String(e.id) === String(o))) {
					r(f, this).selectedMultiItems.push({
						id: o,
						label: i,
						icon: s.getAttribute("data-icon") || void 0
					}), r(f, this).value = r(f, this).selectedMultiItems.map((e) => e.id).join(",");
					let t = e.closest(".dropdown")?.querySelector("input[type='hidden']");
					t && (t.value = r(f, this).value), this.config.onMultiChange && this.config.onMultiChange(r(f, this).selectedMultiItems);
				}
				e.value = "", r(f, this).keyword = "", r(f, this).options = [];
			} else {
				r(f, this).value = o;
				let t = e.closest(".dropdown")?.querySelector("input[type='hidden']");
				t && (t.value = o), this.setControlIcon(e.closest(".dropdown"), s.getAttribute("data-icon")), this.config.onSelect && this.config.onSelect(i, o);
			}
			this.multiple && this.renderOptions(t);
			let c = t.parentElement?.querySelector(".tags");
			c && this.renderTags(c), this.emitChange(n ?? e, a);
		} else i.length < o ? this.config.apiUrl ? (r(f, this).options = [], this.renderOptions(t)) : this.renderLocalOptions(t, i) : this.config.apiUrl ? (r(f, this).isLoading = !0, this.renderInputState(e), clearTimeout(this.debounceTimeout), this.debounceTimeout = setTimeout(async () => {
			try {
				let e = (await (await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(i)}`)).json()).filter((e) => !r(f, this).selectedMultiItems.some((t) => String(t.id) === String(e.id))), n = this.config.max || 10;
				r(f, this).options = e.slice(0, n), this.renderOptions(t);
			} catch (e) {
				console.error("DropdownBuilder Fetch Error:", e);
			} finally {
				r(f, this).isLoading = !1, this.renderInputState(e);
			}
		}, this.config.debounceDelay)) : this.renderLocalOptions(t, i);
	}
	renderOptions(e) {
		e.innerHTML = "";
		let t = e.tagName === "DATALIST" ? "@dropdown>list" : "@dropdown>menu";
		this.template(t, e, r(f, this).options);
	}
	renderLocalOptions(e, t) {
		let n = e.dataset.options, i = n ? JSON.parse(n) : r(f, this).options, a = t.trim().toLocaleLowerCase();
		r(f, this).options = i.filter((e) => e.label.toLocaleLowerCase().includes(a)).slice(0, this.config.max || 10), this.renderOptions(e);
	}
	renderTags(e) {
		e.innerHTML = "", this.template("@dropdown>tags", e, r(f, this).selectedMultiItems);
	}
	setControlIcon(e, t) {
		let n = e?.querySelector(":scope > i.icon");
		n && (t ? (n.className = a.glyphClass(t), n.removeAttribute("hidden")) : (n.className = "icon", n.setAttribute("hidden", "")));
	}
	renderInputState(e) {
		e.classList.toggle("loading", r(f, this).isLoading);
	}
	emitChange(e, t) {
		e && t !== r(f, this).value && e.dispatchEvent(new Event("change", { bubbles: !0 }));
	}
	removeTag(e, t) {
		if (!e) return;
		let n = r(f, this).value;
		r(f, this).selectedMultiItems = r(f, this).selectedMultiItems.filter((t) => String(t.id) !== String(e)), r(f, this).value = r(f, this).selectedMultiItems.map((e) => e.id).join(",");
		let i = t.closest(".dropdown")?.querySelector("input[type='hidden']");
		i && (i.value = r(f, this).value), this.config.onMultiChange && this.config.onMultiChange(r(f, this).selectedMultiItems), this.emitChange(i, n);
	}
	destroy(e) {
		this.abortController.abort(), this.debounceTimeout && (clearTimeout(this.debounceTimeout), this.debounceTimeout = null), super.destroy(e);
	}
	applyAttributes(e, t) {
		for (let n of t) n?.name && e.setAttribute(n.name, String(n.value ?? ""));
	}
}, m = /* @__PURE__ */ new WeakMap(), h = class {
	constructor(e) {
		n(this, m, void 0), i(m, this, e);
	}
	renderControl(e) {
		if (e.type !== "dropdown") return null;
		let t = e.config ?? {}, n = (e.options || []).map((e) => typeof e == "string" ? {
			id: e,
			label: e
		} : {
			id: e.value,
			label: e.label,
			icon: e.icon
		}), i = {
			id: e.id,
			title: e.label,
			placeholder: e.placeholder,
			options: n,
			multiple: t.multiple === !0,
			value: e.value,
			name: e.name || e.id,
			attributes: t.attributes || []
		}, a = new p({
			...t.dropdown,
			themeId: r(m, this).builderConfig.themeId || "default",
			namespace: r(m, this).builderConfig.namespace,
			emit: r(m, this).builderConfig.emit
		}).create({
			content: i,
			config: {
				apiUrl: t.apiUrl || null,
				debounceDelay: t.debounceDelay,
				style: t.view || "select",
				min: t.min,
				max: t.max,
				onSelect: t.onSelect,
				onMultiChange: t.onMultiChange
			}
		}), o = a.querySelector("input[type='hidden']");
		return o && e.id && o.setAttribute("name", e.name || e.id), a;
	}
}, g = {
	id: d.dropdown,
	load: (e) => new h(e)
}, ee = "./FileUploader.css", _ = class e {
	constructor(n, r = {}) {
		if (t(this, "input", null), t(this, "container", null), t(this, "viewContainer", null), t(this, "uploadInfo", null), t(this, "filesToUpload", []), t(this, "_selectedFiles", []), t(this, "unAllowedFiles", []), t(this, "_config", {}), o(ee).catch(() => null), n._uploaderInstance) return n._uploaderInstance;
		this.input = n, this.input.title = "You can select or drop the files here to upload.", this.container = n.closest(".field");
		let i = (n.getAttribute("accept") || "").split(",").map((e) => e.trim()).filter(Boolean), a = Array.isArray(r.accept) && r.accept.length > 0 ? r.accept.map((e) => e.trim()).filter(Boolean) : void 0, s = Array.isArray(this.config.accept) && this.config.accept.length > 0 ? this.config.accept.map((e) => e.trim()).filter(Boolean) : void 0, c = Number(n.dataset.maxUpload) || r.maxUpload || this.config.maxUpload, l = a ?? (i.length > 0 ? i : s ?? ["image/*", ".pdf"]);
		this._config = {
			...this.config,
			...r,
			maxUpload: c,
			maxFileSize: Number(n.dataset.maxFileSize) * 1024 * 1024 || r.maxFileSize || this.config.maxFileSize,
			warnFileSize: Number(n.dataset.warnFileSize) * 1024 * 1024 || r.warnFileSize || this.config.warnFileSize,
			groupUnallowed: n.dataset.groupUnallowed ?? r.groupUnallowed ?? this.config.groupUnallowed,
			view: n.dataset.view || r.view || this.config.view,
			accept: l,
			renderThumbnail: n.dataset.thumbnail === void 0 ? r.renderThumbnail ?? this.config.renderThumbnail ?? !0 : n.dataset.thumbnail !== "false"
		}, this._syncInputAttributes(), this.viewContainer = document.createElement("div"), this.viewContainer.className = "file hidden", this.container && this.viewContainer && this.container.append(this.viewContainer), this.uploadInfo = null, this.filesToUpload = [], this._selectedFiles = [], this.unAllowedFiles = [], this._onSelectionChange(), this._onDragNdrop();
		let u = this.input.closest("form");
		u && !u.dataset.uploaderResetBound && u instanceof HTMLFormElement && (u.addEventListener("reset", () => e.reset(u)), u.dataset.uploaderResetBound = "true"), n._uploaderInstance = this;
	}
	_onSelectionChange() {
		this.input && this.input.addEventListener("change", (e) => {
			let t = e.target, n = Array.from(t?.files ?? []);
			this.handleFiles(n, !1);
		});
	}
	_onDragNdrop() {
		this.container && (this.container.addEventListener("dragover", (e) => {
			e.preventDefault(), this.container?.classList.add("dragover");
		}), this.container.addEventListener("dragleave", (e) => {
			this.container?.classList.remove("dragover");
		}), this.container.addEventListener("drop", (e) => {
			e.preventDefault(), this.container?.classList.remove("dragover");
			let t = Array.from(e.dataTransfer?.files ?? []);
			t.length && this.input && this.handleFiles(t);
		}));
	}
	_onCloseRemoveItem(e, t, n) {
		t.addEventListener("click", () => {
			n.remove(), this._selectedFiles = this._selectedFiles.filter((t) => t.name !== e.name), this._selectedFiles.length === 0 ? this.clearView(!0, !0) : this.handleFiles([], !0);
		});
	}
	handleFiles(t, n = !0) {
		let r = (e) => `${e.name}|${e.size}|${e.lastModified || 0}`, i = this.input?.multiple ?? !1, a = this.config.maxUpload ?? Infinity;
		if (Array.isArray(t) && t.length > 0) {
			let e = i && a > 1 ? t : [t[0]];
			if (!i || a <= 1) this._selectedFiles = e.filter(Boolean);
			else {
				let t = new Set(this._selectedFiles.map((e) => r(e)));
				for (let n of e) {
					let e = r(n);
					t.has(e) || (this._selectedFiles.push(n), t.add(e));
				}
			}
		}
		this.filesToUpload.length = 0, this.unAllowedFiles.length = 0;
		let o = this.config.maxUpload ?? Infinity, s = this._selectedFiles.map((e, t) => ({
			file: e,
			base: this.runValidation(e, void 0),
			originalIndex: t
		})), c = s.filter((e) => e.base.allowed === !0).slice(0, o).map((e) => e.file), l = new Set(c.map((e) => r(e))), u = s.map((t) => {
			let { file: n, base: i } = t, a = r(n);
			if (l.has(a)) return {
				file: n,
				validation: {
					...i,
					allowed: !0,
					unAllowedGroup: !1
				}
			};
			if (!i.allowed) return {
				file: n,
				validation: {
					...i,
					allowed: !1
				}
			};
			let s = this.config.messages ?? e.config.messages;
			return {
				file: n,
				validation: {
					...i,
					allowed: !1,
					unAllowedGroup: !0,
					message: s?.tooMany(o) ?? null
				}
			};
		}), d = (e) => e.allowed ? 0 : e.notAccepted || e.unAllowedGroup || e.maxFileSize ? 2 : 1, f = u.map((e, t) => ({
			item: e,
			i: t
		}));
		f.sort((e, t) => {
			let n = d(e.item.validation), r = d(t.item.validation);
			return n === r ? e.i - t.i : n - r;
		});
		let p = f.map((e) => e.item);
		this.filesToUpload = p.filter((e) => e.validation.allowed).map((e) => e.file), this.unAllowedFiles = p.filter((e) => !e.validation.allowed).map((e) => {
			let { name: t, ...n } = e.validation;
			return {
				name: e.file.name,
				file: e.file,
				...n
			};
		});
		try {
			let e = new DataTransfer();
			this.filesToUpload.forEach((t) => e.items.add(t)), this.input && (this.input.files = e.files, n && this.input.dispatchEvent(new Event("change", { bubbles: !0 })));
		} catch (e) {
			console.warn("Could not set input.files programmatically:", e);
		}
		this.renderView(u);
	}
	renderView(e) {
		this.viewContainer && (this.viewContainer.className = `file${this.config.view === "list" ? " list" : " thumbnails"} hidden`, this.viewContainer.replaceChildren(), this.viewContainer.classList.remove("hidden"), e.length ? (this.config.view === "list" ? this._buildListView(e) : this._buildThumbnailsView(e), this.updateUploadInfo(this._selectedFiles.length, this.filesToUpload.length)) : (this.viewContainer.replaceChildren(), this.viewContainer.classList.add("hidden")));
	}
	destroy() {
		this.container && this.container.parentNode && this.container.remove(), this.input && delete this.input._uploaderInstance, this.input = null, this.container = null, this.viewContainer = null, this.uploadInfo = null, this.filesToUpload = [], this._selectedFiles = [], this.unAllowedFiles = [];
	}
	_buildListView(e) {
		let t = this.viewContainer;
		if (!t) return;
		let n = 0;
		if (e.forEach(({ file: e, validation: r }) => {
			if (this.config.groupUnallowed && r.unAllowedGroup) return;
			(this.config.groupUnallowed && r.maxFileSize || this.config.groupUnallowed && r.notAccepted) && n++;
			let i = document.createElement("div");
			i.classList.add("item");
			let a = this.config.renderThumbnail ? this.createImageThumbnail(e) : null, o = document.createElement("div");
			o.classList.add("content"), o.appendChild(this.createMessage(e, r));
			let s = document.createElement("div");
			s.classList.add("label", "filesize"), s.textContent = this._formatFileSize(e.size), r.allowed || s.classList.add("unallowed");
			let c = document.createElement("div");
			c.classList.add("close", "button"), c.insertAdjacentHTML("afterbegin", "<i class=\"icon trash\"></i>"), this._onCloseRemoveItem(e, c, i), a && i.append(a), i.append(o, s, c), t.appendChild(i);
		}), this._config.groupUnallowed) {
			let r = e.find((e) => e.validation.unAllowedGroup);
			if (r) {
				let e = this._selectedFiles.length - (this.filesToUpload.length + n), i = r.validation.message ?? "File is not allowed.", a = this.createUnallowedItem("list", i, e);
				a.title = this.unAllowedFiles.map((e) => e.name).join(", "), t.appendChild(a);
			}
		}
	}
	_buildThumbnailsView(e) {
		let t = this.viewContainer;
		if (!t) return;
		let n = document.createElement("div");
		n.classList.add("filerow");
		let r = document.createElement("div");
		r.classList.add("filerow", "details"), r.insertAdjacentHTML("afterbegin", "<div class=\"title\">Details</div>");
		let i = 0;
		if (e.forEach(({ file: e, validation: t }) => {
			if (this.config.groupUnallowed && t.unAllowedGroup) return;
			(this.config.groupUnallowed && t.maxFileSize || this.config.groupUnallowed && t.notAccepted) && i++;
			let a = document.createElement("div");
			if (a.classList.add("item"), this.config.renderThumbnail) {
				let n = this.createImageThumbnail(e);
				t.allowed || n.classList.add("unallowed"), t.allowed && t.warning && n.classList.add("warning"), a.append(n);
			}
			let o = document.createElement("div");
			o.classList.add("label", "filesize"), o.textContent = this._formatFileSize(e.size);
			let s = document.createElement("div");
			s.classList.add("close", "button"), s.title = `Remove ${e.name}`, s.insertAdjacentHTML("afterbegin", "<i class=\"icon cross\"></i>"), this._onCloseRemoveItem(e, s, a), a.append(o, s), n.appendChild(a), r.appendChild(this.createMessage(e, t));
		}), t.append(n, r), this._config.groupUnallowed) {
			let t = e.find((e) => e.validation.unAllowedGroup);
			if (t) {
				let e = this._selectedFiles.length - (this.filesToUpload.length + i), n = this.createUnallowedItem("thumbnails", t.validation.message, e);
				n.dataset.filename = this.unAllowedFiles.map((e) => e.name).join(", "), r.appendChild(n);
			}
		}
	}
	createUnallowedItem(e, t, n) {
		let r = `${n} file(s) will not be uploaded.`;
		if (e === "list") {
			let e = document.createElement("div");
			e.classList.add("item");
			let n = document.createElement("div");
			n.classList.add("thumbnail", "image"), n.insertAdjacentHTML("afterbegin", "<i class=\"icon file\"></i>");
			let i = document.createElement("div");
			i.classList.add("content");
			let a = document.createElement("div");
			a.classList.add("message", "group");
			let o = document.createElement("div");
			o.classList.add("filename"), o.style.color = "var(--input-file-unallowed-color)", o.textContent = r;
			let s = document.createElement("div");
			s.classList.add("info", "unallowed"), s.textContent = t;
			let c = document.createElement("i");
			return c.classList.add("icon", "cross", "circle"), s.appendChild(c), a.append(o, s), i.appendChild(a), e.append(n, i), e;
		}
		{
			let e = document.createElement("div");
			e.classList.add("message", "unallowed", "group");
			let n = document.createElement("div");
			n.classList.add("filename"), n.style.color = "var(--input-file-unallowed-color)", n.insertAdjacentHTML("afterbegin", `<i class="icon file"></i> ${r}`);
			let i = document.createElement("div");
			i.classList.add("info", "unallowed"), i.textContent = t;
			let a = document.createElement("i");
			return a.classList.add("icon", "close", "circle"), i.appendChild(a), e.append(n, i), e;
		}
	}
	createImageThumbnail(e) {
		let t = document.createElement("div");
		t.classList.add("thumbnail", "image");
		let n = document.createElement("img");
		return e.type.startsWith("image/") ? (n.src = URL.createObjectURL(e), n.onload = () => URL.revokeObjectURL(n.src)) : n.src = this._getSvgThumbnail(e), n.title = e.name, t.appendChild(n), t;
	}
	updateUploadInfo(t, n) {
		let r = this.config.messages ?? e.config.messages;
		if (!this.viewContainer || !r) return;
		let i = `
      <div class="message">
        <i class="copy file icon"></i>
        ${r.selectedFiles(t)}
      </div>`, a = `
      <div class="message allowed">
        <i class="checkmark circle icon"></i>
        ${r.readyFiles(n)}
      </div>`, o = `
      <div class="message unallowed">
        <i class="cross circle icon"></i>
        ${r.unAllowedFiles(t - n)}
      </div>`;
		this.uploadInfo = document.createElement("div"), this.uploadInfo.classList.add("item", "info"), this.viewContainer.prepend(this.uploadInfo), this._selectedFiles.length - this.filesToUpload.length > 0 ? this.uploadInfo.insertAdjacentHTML("beforeend", `${i} ${a} ${o}`) : this.uploadInfo.insertAdjacentHTML("beforeend", `${i} ${a}`);
	}
	createMessage(e, t) {
		let n = document.createElement("div");
		n.classList.add("message");
		let r = {
			allowed: "<i class=\"checkmark circle icon\"></i>",
			unallowed: "<i class=\"cross circle icon\"></i>",
			warning: "<i class=\"error icon\"></i>"
		}, i = document.createElement("div");
		i.classList.add("filename"), i.insertAdjacentHTML("beforeend", this._getFileIconSVG(e) + a(e.name, 15));
		let o = document.createElement("div");
		if (o.classList.add("info"), t.message) {
			let e = t.allowed ? "warning" : "unallowed";
			o.classList.add(e), o.insertAdjacentHTML("beforeend", t.message + " " + r[e]);
		} else o.classList.add("allowed"), o.insertAdjacentHTML("beforeend", "Ready to upload " + r.allowed);
		return n.append(i, o), n;
	}
	clearView(e = !1, t = !1) {
		this.viewContainer && (this.viewContainer.className = "", this.viewContainer.replaceChildren(), this.viewContainer.classList.add("hidden")), this.filesToUpload.length = 0, this.unAllowedFiles.length = 0, e && (this._selectedFiles = [], this.input && (this.input.value = "", t && this.input.dispatchEvent(new Event("change", { bubbles: !0 }))));
	}
	runValidation(t, n) {
		let { maxFileSize: r, maxUpload: i, warnFileSize: a, accept: o } = this.config, s = this.config.messages ?? e.config.messages;
		if (typeof n == "number" && i && n >= i) return {
			allowed: !1,
			unAllowedGroup: !0,
			message: s?.tooMany(i) ?? null,
			name: t.name
		};
		if (o && !this._isAcceptedFile(t, o)) {
			let e = o.map((e) => {
				if (e.startsWith(".")) return e.toUpperCase().replace(".", "");
				if (e.includes("/*")) {
					let t = e.split("/")[0];
					return t.charAt(0).toUpperCase() + t.slice(1) + "s";
				}
				return e.includes("/") ? e.split("/")[1].toUpperCase() : e;
			});
			return {
				allowed: !1,
				notAccepted: !0,
				message: (s?.notAccepted(e.join(", ")) ?? "File type is not accepted.") + ` You tried '${t.type || t.name}'.`,
				name: t.name
			};
		}
		if (r && t.size > r) return {
			allowed: !1,
			maxFileSize: !0,
			message: s?.tooLarge(this._formatFileSize(r)) ?? null,
			name: t.name
		};
		let c = r ?? Infinity;
		return a && t.size > a && t.size < c ? {
			allowed: !0,
			warning: !0,
			message: s?.nearLimit(this._formatFileSize(c)) ?? null,
			name: t.name
		} : {
			allowed: !0,
			message: null,
			name: t.name
		};
	}
	get config() {
		return {
			...e.config,
			...this._config
		};
	}
	static get config() {
		return this._configDefaults || {
			accept: ["image/*", ".pdf"],
			input: "input[type=\"file\"][data-uploader]",
			container: "",
			closeButton: ".close.icon",
			maxFileSize: 5242880,
			maxUpload: 10,
			warnFileSize: 2097152,
			view: "thumbnails",
			renderThumbnail: !0,
			groupUnallowed: !0,
			icons: {
				remove: "<i class=\"close icon\"></i>",
				allowed: "<i class=\"check circle icon\"></i>",
				unallowed: "<i class=\"times circle icon\"></i>",
				warning: "<i class=\"circle exclamation icon\"></i>",
				image: "<i class=\"file image icon\"></i>",
				audio: "<i class=\"file audio icon\"></i>",
				video: "<i class=\"file video icon\"></i>",
				pdf: "<i class=\"file pdf icon\"></i>",
				file: "<i class=\"file icon\"></i>",
				files: "<i class=\"copy file icon\"></i>"
			},
			messages: {
				selectedFiles: (e) => `${e} selected file(s)`,
				readyFiles: (e) => `${e} file(s) ready to upload.`,
				unAllowedFiles: (e) => `${e} file(s) not allowed.`,
				tooMany: (e) => `Maximum of ${e} files allowed.`,
				tooLarge: (e) => `Exceeds the maximum file size of ${e}.`,
				nearLimit: (e) => `Is near the max file size (${e}).`,
				notAccepted: (e) => `Only '${e}' type are allowed.`
			}
		};
	}
	static set config(e) {
		this._configDefaults = {
			...this.config,
			...e
		};
	}
	_syncInputAttributes() {
		if (!this.input) return;
		let e = (this._config.accept ?? []).join(",");
		e ? this.input.setAttribute("accept", e) : this.input.removeAttribute("accept"), (this._config.maxUpload ?? Infinity) > 1 ? (this.input.setAttribute("multiple", ""), this.input.multiple = !0) : (this.input.removeAttribute("multiple"), this.input.multiple = !1);
	}
	static reset(e = null) {
		let t = this.config.input ?? "input[type=\"file\"][data-uploader]";
		if (e instanceof HTMLInputElement) {
			let t = e._uploaderInstance;
			t && t.clearView(!0);
		} else e instanceof HTMLFormElement ? e.querySelectorAll(t).forEach((e) => {
			e._uploaderInstance?.clearView(!0);
		}) : document.querySelectorAll(t).forEach((e) => {
			e._uploaderInstance?.clearView(!0);
		});
	}
	static getFiles(e) {
		let t = e ? document.getElementById(e) : null, n = this.config.input ?? "input[type=\"file\"][data-uploader]", r = (t || document).querySelectorAll(n), i = {};
		return r.forEach((e) => {
			let t = e._uploaderInstance;
			t && e.name && (i[e.name] = Array.from(t.filesToUpload));
		}), i;
	}
	static async getFilesForGoogleDrive(t) {
		return e.toDrivePayload(e.getFiles(t));
	}
	static async toDrivePayload(e) {
		let t = {};
		if (!e || typeof e != "object") return t;
		for (let [n, r] of Object.entries(e)) r && r.length !== 0 && (t[n] = await Promise.all(r.map((e) => new Promise((t, n) => {
			let r = new FileReader();
			r.readAsArrayBuffer(e), r.onload = () => {
				let i = r.result;
				i instanceof ArrayBuffer ? t({
					name: e.name,
					mimeType: e.type,
					size: e.size,
					bytes: Array.from(new Uint8Array(i))
				}) : n(/* @__PURE__ */ Error(`Unable to read file data for '${e.name}'.`));
			}, r.onerror = (t) => {
				console.error(`[FileUploader] Failed to process payload data for '${e.name}':`, t), n(t);
			};
		}))));
		return t;
	}
	static initAll(t = document, n = {}) {
		let r = {
			...this.config,
			...n
		}.input ?? "input[type=\"file\"][data-uploader]", i = t.querySelectorAll(r), a = [];
		return i.forEach((t) => {
			t instanceof HTMLInputElement && t.dataset.uploaderInitialized !== "true" && a.push(new e(t, n));
		}), a;
	}
	_formatFileSize(e) {
		let t = [
			"B",
			"KB",
			"MB",
			"GB"
		], n = 0;
		for (; e >= 1024 && n < t.length - 1;) e /= 1024, n++;
		return `${e.toFixed(1)} ${t[n]}`;
	}
	_isAcceptedFile(e, t) {
		if (!t || t.length === 0) return !0;
		let n = e.name.toLowerCase(), r = e.type.toLowerCase();
		return t.some((e) => (e = e.toLowerCase().trim(), e.startsWith(".") ? n.endsWith(e) : e.endsWith("/*") ? r.startsWith(e.replace("/*", "")) : r === e));
	}
	_getFileIconSVG(e) {
		let t = e.type;
		return t.startsWith("image/") ? "<i class=\"file jpg icon\"></i>" : t.startsWith("audio/") ? "<i class=\"file mp3 icon\"></i>" : t.startsWith("video/") ? "<i class=\"file mp4 icon\"></i>" : t === "application/pdf" ? "<i class=\"file pdf icon\"></i>" : "<i class=\"file icon\"></i>";
	}
	_getSvgThumbnail(e) {
		let t = (e.name.split(".").pop() || "").toLowerCase(), n = "#888";
		["pdf"].includes(t) && (n = "#e63946"), ["doc", "docx"].includes(t) && (n = "#457b9d"), ["xls", "xlsx"].includes(t) && (n = "#2a9d8f"), ["ppt", "pptx"].includes(t) && (n = "#f4a261"), ["zip", "rar"].includes(t) && (n = "#6d597a");
		let r = `
        <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"${n}\">
          <path d=\"M6 2C5.4477 2 5 2.4477 5 3V21C5 21.5523 5.4477 22 6 22H18C18.5523 22 19 21.5523 19 21V8L13 2H6Z\"/>
          <text x=\"12\" y=\"17\" text-anchor=\"middle\" font-size=\"5\" fill=\"white\" font-family=\"Arial, sans-serif\">
            ${t.toUpperCase()}
          </text>
        </svg>
      `;
		return `data:image/svg+xml;base64,${btoa(r)}`;
	}
};
t(_, "_configDefaults", void 0);
var v = class {
	decorate(e, t, n, r) {
		if (n.type === "file" && t instanceof HTMLInputElement) {
			t.__fileSelectedBound || (t.__fileSelectedBound = !0, t.addEventListener("change", () => {
				let e = Array.from(t.files ?? []), i = n.config?.onFileSelected;
				if (typeof i == "function") try {
					i(e, n);
				} catch (e) {
					console.error("[InputBuilder] onFileSelected failed:", e);
				}
				r.builderConfig.emit?.("elementChanged", {
					builder: "input",
					type: "@field>file",
					element: t,
					data: {
						field: n.id,
						files: e
					}
				});
			}));
			try {
				new _(t);
			} catch (e) {
				console.warn("[InputBuilder] file adapter init failed:", e);
			}
		}
	}
	mount(e) {
		try {
			_.initAll(e);
		} catch (e) {
			console.warn("[InputBuilder] file adapter init failed:", e);
		}
	}
	getFiles(e) {
		return _.getFiles(e);
	}
	getFilesForGoogleDrive(e) {
		return _.getFilesForGoogleDrive(e);
	}
}, y = {
	id: d.file,
	load: () => new v()
}, te = /* @__PURE__ */ new Set([
	"file",
	"submit",
	"button",
	"reset",
	"image"
]);
function b(e, t = {}) {
	let n = Array.from(typeof HTMLFieldSetElement < "u" && e instanceof HTMLFieldSetElement || e instanceof HTMLFormElement ? e.elements : e.querySelectorAll("input, select, textarea")), r = [];
	for (let e of n) e && e.name && (te.has(e.type) || e.disabled || (e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? r.push({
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
	return t.excludeEmpty ? ne(ie(r)) : ie(r);
}
function ne(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r !== "" && r !== !1 && (Array.isArray(r) && r.length === 0 || (t[n] = r));
	return t;
}
function re(e) {
	return e.value === "on" || e.value;
}
function ie(e) {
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
		a.length ? s.length && (n[e] = re(s[0])) : n[e] = o.length === 1 ? o[0].checked ? re(o[0]) : !1 : s.map(re);
	}
	return n;
}
// packages/components/input/dist/InputControls/InputControls.js
var ae = "input, select, textarea", oe = 1200, se = /* @__PURE__ */ new Set([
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
]), ce = /* @__PURE__ */ new Set([
	"button",
	"submit",
	"reset",
	"image",
	"hidden"
]), x = /* @__PURE__ */ new WeakMap(), le = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new WeakMap(), C = /* @__PURE__ */ new WeakSet(), ue = class extends e {
	constructor(e) {
		super(), s(this, C), t(this, "builderId", "input-controls"), t(this, "name", "input-controls"), t(this, "stylesheet", "./InputControls.css"), n(this, x, /* @__PURE__ */ new WeakMap()), n(this, le, /* @__PURE__ */ new WeakSet()), n(this, S, /* @__PURE__ */ new WeakSet());
		let r = {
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
		this.config = this.resolveConfig(r, e);
	}
	prepare(e) {
		let t = e, n = t.actions ?? [], r = t.position, i = t.input ?? null, a = t.scope ?? t.parentElement ?? null, o = this.render("@controls", r);
		o.__payload = {
			actions: n,
			scope: a,
			input: i
		}, a && c(C, this, be).call(this, a, n);
		for (let e of n) {
			let t = `@controls>${e.type === "remove" ? "delete" : e.type}`, n = this.render(t, {
				scope: a,
				parentElement: a,
				input: i,
				action: e
			});
			o.appendChild(n);
		}
		return o.querySelectorAll("button").forEach((e) => {
			e.type = "button";
		}), o;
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
		r && (c(C, this, me).call(this, r, n), e.querySelectorAll("button").forEach((t) => {
			this.bindButton(t, e, n);
		}), n.some((e) => e.type === "search") && c(C, this, ge).call(this, r, e), c(C, this, fe).call(this, e, n), c(C, this, be).call(this, r, n), n.some((e) => e.type === "delete" || e.type === "remove") && c(C, this, A).call(this, c(C, this, k).call(this, r), {
			scope: r,
			controls: e
		}));
	}
	bindButton(e, t, n) {
		e.onclick = async (r) => {
			r.preventDefault();
			let i = e.__payload, a = i?.scope ?? i?.parentElement, o = i?.action;
			if (!a || !o) return;
			let s = c(C, this, E).call(this, a), l = {
				parentElement: a,
				input: i?.input ?? null,
				action: o.type,
				button: e,
				element: s[0] ?? null,
				value: c(C, this, ve).call(this, a, s),
				values: c(C, this, D).call(this, a),
				event: r
			};
			switch (o.type) {
				case "copy": {
					let t = s.length === 1 ? l.value ?? "" : l.values ?? {};
					await this.copy(t) && c(C, this, pe).call(this, e), l.result = t;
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
				case "remove": l.result = this.delete(a, o);
			}
			this.emit(o.type, l), o.type === "search" && c(C, this, _e).call(this, a, !0);
			let u = o.onClick(a, l);
			if (o.type === "search") try {
				await u;
			} finally {
				c(C, this, _e).call(this, a, !1);
			}
		};
	}
	toggleEdit(e, t, n, r) {
		let i = c(C, this, de).call(this, t, r, n);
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
		let n = e.cloneNode(!0), i = e.parentElement ?? e, a = c(C, this, ye).call(this, e, i), o = `-${a}`, s = ` ${a}`;
		n.id && (n.id += o), n.querySelectorAll("[id]").forEach((e) => {
			e.id += o;
		}), n.querySelectorAll("label").forEach((e) => {
			e.textContent?.trim() && (e.textContent += s);
		}), n.querySelectorAll("input,select,textarea").forEach((e) => {
			e.name && (e.name += o), e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? e.checked = !1 : e.value = "";
		}), e.after(n);
		let l = c(C, this, E).call(this, e);
		c(C, this, E).call(this, n).forEach((e, t) => {
			let n = r(x, this).get(l[t]), i = c(C, this, T).call(this, e);
			n ? (e.disabled = n.disabled, c(C, this, O).call(this, e) && (e.readOnly = n.readonly), i && (i.disabled = n.valueDisabled ?? !1)) : c(C, this, he).call(this, e) || (e.disabled = !1, c(C, this, O).call(this, e) && (e.readOnly = !1), i && (i.disabled = !1));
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
		})), c(C, this, A).call(this, c(C, this, k).call(this, n)), n;
	}
	delete(e, t) {
		if (e.tagName === "FORM") return !1;
		let n = !!e.dataset.repeat, r = n ? c(C, this, k).call(this, e) : [e];
		if (n) {
			let n = r[0] === e, i = t?.removable ?? !0;
			if (n && !i) return console.warn("[input-controls] delete refused: this repeater's source row declares removable: false."), c(C, this, A).call(this, r), !1;
		}
		return e.remove(), n && c(C, this, A).call(this, r), !0;
	}
	update(e) {
		this._lock(e);
		for (let t of c(C, this, E).call(this, e)) t.dispatchEvent(new Event("change", { bubbles: !0 }));
		return !0;
	}
	search(e) {
		let t = c(C, this, D).call(this, e);
		return e.dispatchEvent(new CustomEvent("search", {
			detail: {
				query: t,
				scope: e
			},
			bubbles: !0
		})), t;
	}
	_lock(e) {
		for (let t of c(C, this, E).call(this, e)) {
			if (c(C, this, he).call(this, t)) continue;
			let e = c(C, this, w).call(this, t), n = e ? c(C, this, T).call(this, t) : null;
			r(x, this).has(t) || r(x, this).set(t, {
				readonly: c(C, this, O).call(this, t) ? t.readOnly : !1,
				disabled: t.disabled,
				valueDisabled: n?.disabled
			}), e ? (t.disabled = !0, n && (n.disabled = !0), e.setAttribute("data-locked", "true")) : t instanceof HTMLSelectElement ? t.disabled = !0 : c(C, this, O).call(this, t) ? t.readOnly = !0 : t.disabled = !0;
		}
		e.setAttribute("data-locked", "true"), e.classList.add("locked");
	}
	_unlock(e, t = !1) {
		for (let n of c(C, this, E).call(this, e)) {
			let e = r(x, this).get(n), i = c(C, this, w).call(this, n), a = i ? c(C, this, T).call(this, n) : null;
			e ? (n.disabled = e.disabled, c(C, this, O).call(this, n) && (n.readOnly = e.readonly), a && (a.disabled = e.valueDisabled ?? !1), r(x, this).delete(n)) : t && (n.disabled = !1, c(C, this, O).call(this, n) && (n.readOnly = !1), a && (a.disabled = !1)), i?.removeAttribute("data-locked");
		}
		e.removeAttribute("data-locked"), e.classList.remove("locked");
	}
};
function de(e, t, n) {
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
function fe(e, t) {
	if (!t.some((e) => e.type === "edit")) return;
	let n = e.querySelector("button.save");
	if (e.querySelector("button.edit")) {
		n?.remove();
		return;
	}
	let r = c(C, this, de).call(this, e, t, "edit");
	r && (n ? n.replaceWith(r) : e.appendChild(r), this.bindButton(r, e, t));
}
function pe(e) {
	if (r(S, this).has(e)) return;
	let t = e.querySelector("i"), n = Array.from(e.childNodes).find((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
	if (!t && !n) return;
	let i = t?.className ?? null, a = n?.textContent ?? null;
	r(S, this).add(e), t && (t.className = "icon checkmark"), n && (n.textContent = "Copied"), window.setTimeout(() => {
		t && i !== null && (t.className = i), n && a !== null && (n.textContent = a), r(S, this).delete(e);
	}, oe);
}
function me(e, t) {
	t.some((e) => e.type === "edit") ? this._lock(e) : (e.getAttribute("data-locked") === "true" || c(C, this, E).call(this, e).some((e) => r(x, this).has(e))) && this._unlock(e, !0);
}
function w(e) {
	let t = e.parentElement?.closest(".dropdown") ?? null;
	return t && t !== e ? t : null;
}
function T(e) {
	return c(C, this, w).call(this, e)?.querySelector("input[type='hidden']") ?? null;
}
function he(e) {
	return !!e.closest("[data-editable='true']");
}
function ge(e, t) {
	r(le, this).has(e) || (r(le, this).add(e), e.addEventListener("keydown", (n) => {
		if (n.key !== "Enter") return;
		let r = n.target;
		if (!(r instanceof HTMLElement) || r instanceof HTMLTextAreaElement || !c(C, this, E).call(this, e).includes(r)) return;
		let i = t.querySelector("button.search");
		i && (n.preventDefault(), i.click());
	}));
}
function _e(e, t) {
	e.classList.toggle("searching", t), t ? e.setAttribute("aria-busy", "true") : e.removeAttribute("aria-busy");
}
function E(e) {
	return Array.from(e.querySelectorAll(ae)).filter((e) => !(e instanceof HTMLInputElement && ce.has(e.type)));
}
function ve(e, t) {
	if (t.length === 1) return t[0].value;
	let n = c(C, this, D).call(this, e);
	return Object.entries(n).map(([e, t]) => `${e}=${Array.isArray(t) ? t.join(",") : String(t)}`).join("&");
}
function D(e) {
	if (e instanceof HTMLFormElement || typeof HTMLFieldSetElement < "u" && e instanceof HTMLFieldSetElement) return b(e, { excludeEmpty: !0 });
	let t = c(C, this, E).call(this, e)[0];
	return t?.name ? t instanceof HTMLInputElement && (t.type === "checkbox" || t.type === "radio") ? t.checked ? { [t.name]: !0 } : {} : t.value === "" ? {} : { [t.name]: t.value } : {};
}
function O(e) {
	return e instanceof HTMLSelectElement ? !1 : e instanceof HTMLTextAreaElement || se.has(e.type);
}
function ye(e, t) {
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
function be(e, t) {
	t.some((e) => e.type === "add") && t.some((e) => e.type === "delete" || e.type === "remove") && !e.dataset.repeat && (e.dataset.repeat = `${e.tagName.toLowerCase()}.${[...e.classList].sort().join(".")}`);
}
function k(e) {
	let t = e.dataset.repeat, n = e.parentElement;
	return !t || !n ? [e] : Array.from(n.children).filter((e) => e instanceof HTMLElement && e.dataset.repeat === t);
}
function xe(e) {
	return e.querySelector(":scope > .controls > button.delete, :scope > .controls > button.remove");
}
function Se(e) {
	return e.querySelector(":scope > button.delete, :scope > button.remove");
}
function A(e, t) {
	let n = e.filter((e) => e.isConnected);
	for (let e of n) {
		let r = c(C, this, xe).call(this, e) ?? (t && e === t.scope ? c(C, this, Se).call(this, t.controls) : null);
		if (!r) continue;
		let i = r.__payload?.action, a = !!e.dataset.repeat && e === n[0], o = a && i?.removable === !1;
		r.hidden = a && (i?.hideOnSource ?? !1), r.disabled = o, r.title = o ? "The source row is locked (removable: false)" : `Click to ${i?.label ?? "delete"}`;
	}
}
var Ce = /* @__PURE__ */ new WeakMap(), we = class {
	constructor(e) {
		n(this, Ce, void 0), i(Ce, this, e);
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
		let n = De(t.actions);
		return n.length ? new ue(r(Ce, this).builderConfig).create({ content: {
			scope: e,
			parentElement: e,
			position: t.position || "right",
			actions: n,
			input: t.input ?? null
		} }) : null;
	}
}, Te = {
	editor: ["edit", "save"],
	repeater: ["add", "delete"]
}, Ee = {
	add: "Add",
	delete: "Delete",
	remove: "Remove",
	edit: "Edit",
	save: "Save",
	copy: "Copy",
	search: "Search",
	custom: "Custom"
};
function De(e) {
	if (!e) return [];
	let t = Array.isArray(e) ? e.filter(Boolean) : Object.entries(e).map(([e, t]) => ({
		...t,
		type: e
	})), n = [];
	for (let e of t) {
		let t = typeof e == "string" ? (Te[e] ?? [e]).map((e) => ({
			type: e,
			label: Ee[e] ?? e,
			onClick: () => {}
		})) : (Te[e.type] ?? [e.type]).map((t) => ({
			...e,
			type: t,
			label: e.label ?? Ee[t] ?? t
		}));
		n.push(...t);
	}
	return n;
}
var Oe = {
	id: d.controls,
	load: (e) => new we(e)
}, ke = {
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
function Ae(e) {
	return (e ?? []).map((e) => typeof e == "string" ? {
		value: e,
		label: e
	} : {
		...e,
		value: String(e.value)
	});
}
var j = /* @__PURE__ */ new WeakMap(), M = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakMap(), P = /* @__PURE__ */ new WeakMap(), F = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakMap(), B = /* @__PURE__ */ new WeakMap(), V = /* @__PURE__ */ new WeakMap(), H = /* @__PURE__ */ new WeakMap(), je = /* @__PURE__ */ new WeakMap(), U = /* @__PURE__ */ new WeakSet(), Me = /* @__PURE__ */ new WeakMap(), Ne = class extends e {
	constructor(e = {}) {
		super(), s(this, U), t(this, "builderId", "input-picker"), t(this, "name", "input-picker"), t(this, "stylesheet", "./InputPicker.css"), t(this, "config", void 0), n(this, j, []), n(this, M, !1), n(this, N, /* @__PURE__ */ new Map()), n(this, P, null), n(this, F, null), n(this, I, null), n(this, L, null), n(this, R, null), n(this, z, null), n(this, B, null), n(this, V, null), n(this, H, []), n(this, je, ""), n(this, Me, (e) => {
			c(U, this, Fe).call(this) && r(P, this) && (r(P, this).contains(e.target) || this.close());
		}), this.config = this.resolveConfig({
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: ke,
			kind: "icon",
			expanded: !1,
			searchable: !0,
			columns: 6,
			placeholder: "Choose…"
		}, e);
	}
	get value() {
		return [...r(j, this)];
	}
	select(e) {
		let t = Array.isArray(e) ? e : [e];
		i(j, this, r(M, this) ? [...new Set(t)] : t.slice(0, 1)), c(U, this, Re).call(this);
	}
	prepare(e = {}) {
		i(H, this, Ae(e.options)), i(M, this, e.multiple === !0), i(je, this, e.placeholder || this.config.placeholder), i(j, this, c(U, this, Ve).call(this, e.value)), r(N, this).clear();
		let t = this.render("@picker", e);
		if (i(P, this, t), !this.config.expanded) {
			let n = this.render("@picker>trigger", e);
			i(L, this, this.render("@picker>trigger>preview", e)), i(I, this, this.render("@picker>trigger>label", e)), n.append(r(L, this), r(I, this)), n.setAttribute("aria-haspopup", "listbox"), n.setAttribute("aria-expanded", "false"), i(F, this, n), t.appendChild(n);
		}
		let n = this.render("@picker>menu", e);
		if (i(R, this, n), !this.config.expanded && r(F, this)) {
			n.setAttribute("popover", "manual");
			let e = "--field-dropdown-anchor";
			r(F, this).style.setProperty("anchor-name", e), n.style.setProperty("position-anchor", e);
		}
		if (this.config.searchable) {
			let t = this.render("@picker>menu>search", e);
			t.type = "search", t.placeholder = "Search here…", t.setAttribute("aria-label", `${e.title ?? "Pilihan"}: filter`), i(z, this, t), n.appendChild(t);
		}
		let a = this.render("@picker>menu>grid", e);
		for (let e of r(H, this)) {
			let t = this.render("@picker>menu>grid>option", e);
			t.dataset.value = e.value, t.setAttribute("role", "option");
			let n = this.render("@picker>menu>grid>option>preview", e), i = this.render("@picker>menu>grid>option>name", e);
			n.appendChild(c(U, this, ze).call(this, e)), t.append(n, i), (e.label || e.value) && (t.title = e.label ?? e.value), r(N, this).set(e.value, t), a.appendChild(t);
		}
		let o = this.render("@picker>menu>empty", e);
		o.textContent = "No item found.", o.hidden = !0, i(B, this, o), n.append(a, o), t.appendChild(n);
		let s = this.render("@picker>value", e);
		return s.name = e.name || e.id || this.config.namespace || "picker", s.value = r(j, this).join(","), i(V, this, s), t.appendChild(s), c(U, this, Re).call(this), t;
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
		let e = r(P, this);
		e && (r(F, this)?.addEventListener("click", () => {
			this.config.expanded || (c(U, this, Fe).call(this) ? this.close() : this.open());
		}), r(R, this)?.addEventListener("click", (e) => {
			let t = e.target?.closest("[role='option']");
			t?.dataset.value !== void 0 && c(U, this, Ie).call(this, t.dataset.value);
		}), r(z, this)?.addEventListener("input", () => c(U, this, Le).call(this, r(z, this)?.value ?? "")), r(R, this)?.addEventListener("keydown", (e) => {
			e.key !== "Escape" || this.config.expanded || (e.preventDefault(), this.close(), r(F, this)?.focus());
		}), document.addEventListener("pointerdown", r(Me, this)), e.addEventListener("picker:destroy", () => {
			document.removeEventListener("pointerdown", r(Me, this));
		}, { once: !0 }));
	}
	open() {
		r(R, this) && !this.config.expanded && (r(R, this).dataset.open = "true", r(F, this)?.setAttribute("aria-expanded", "true"), c(U, this, Pe).call(this, !0), r(z, this)?.focus());
	}
	close() {
		r(R, this) && !this.config.expanded && (delete r(R, this).dataset.open, r(F, this)?.setAttribute("aria-expanded", "false"), c(U, this, Pe).call(this, !1));
	}
};
function Pe(e) {
	let t = r(R, this);
	if (t && typeof t.showPopover == "function") try {
		e ? t.showPopover() : t.hidePopover();
	} catch {}
}
function Fe() {
	return r(R, this)?.dataset.open === "true";
}
function Ie(e) {
	r(M, this) ? i(j, this, r(j, this).includes(e) ? r(j, this).filter((t) => t !== e) : [...r(j, this), e]) : (i(j, this, [e]), this.close()), c(U, this, Re).call(this), c(U, this, He).call(this);
}
function Le(e) {
	let t = e.trim().toLowerCase(), n = 0;
	for (let e of r(H, this)) {
		let i = r(N, this).get(e.value);
		if (!i) continue;
		let a = `${e.label ?? ""} ${e.value}`.toLowerCase(), o = !t || a.includes(t);
		i.hidden = !o, o && (n += 1);
	}
	r(B, this) && (r(B, this).hidden = n > 0);
}
function Re() {
	for (let [e, t] of r(N, this)) t.setAttribute("aria-selected", String(r(j, this).includes(e)));
	let e = r(H, this).find((e) => e.value === r(j, this)[0]);
	r(L, this) && (r(L, this).replaceChildren(), e && r(L, this).appendChild(c(U, this, ze).call(this, e))), r(I, this) && (r(I, this).textContent = e ? r(j, this).length > 1 ? `${e.label ?? e.value} +${r(j, this).length - 1}` : e.label ?? e.value : r(je, this), r(I, this).classList.toggle("is-placeholder", !e)), r(V, this) && (r(V, this).value = r(j, this).join(",")), r(P, this)?.classList.toggle("is-empty", r(j, this).length === 0);
}
function ze(e) {
	let t = this.config.kind;
	if (t === "swatch") return this.render("@picker>visual>swatch", e);
	if (t === "image" || t === "media") {
		let t = this.render("@picker>visual>image", e);
		if (!e.src) {
			let t = e.icon;
			return t ? this.render("@picker>visual>icon", t) : c(U, this, Be).call(this, e);
		}
		return t;
	}
	let n = e.icon ?? e.value;
	return n ? this.render("@picker>visual>icon", n) : c(U, this, Be).call(this, e);
}
function Be(e) {
	let t = document.createElement("span");
	return t.className = "letter", t.textContent = (e.label ?? e.value).charAt(0).toUpperCase(), t;
}
function Ve(e) {
	return Array.isArray(e) ? e.map(String) : typeof e == "string" && e ? e.split(",").map((e) => e.trim()).filter(Boolean) : [];
}
function He() {
	let e = {
		value: r(j, this).join(","),
		values: this.value,
		name: r(V, this)?.name ?? ""
	};
	r(V, this)?.dispatchEvent(new Event("change", { bubbles: !0 })), r(P, this)?.dispatchEvent(new CustomEvent("picker:change", {
		detail: e,
		bubbles: !0
	})), this.config.emit?.("picker:change", e);
}
var Ue = [
	["view", "kind"],
	["column", "columns"],
	["expanded", "expanded"],
	["searchable", "searchable"],
	["placeholder", "placeholder"]
], W = /* @__PURE__ */ new WeakMap(), We = class {
	constructor(e) {
		n(this, W, void 0), i(W, this, e);
	}
	renderControl(e) {
		if (e.type !== "picker") return null;
		let t = e.config ?? {}, n = {};
		for (let [e, r] of Ue) {
			let i = t[e];
			i !== void 0 && (n[r] = i);
		}
		let i = {
			id: e.id,
			title: e.label,
			name: e.name || e.id,
			placeholder: e.placeholder,
			value: e.value,
			options: e.options ?? [],
			multiple: t.multiple === !0
		};
		return new Ne({
			...n,
			themeId: r(W, this).builderConfig.themeId || "default",
			namespace: r(W, this).builderConfig.namespace,
			emit: r(W, this).builderConfig.emit
		}).create({ content: i });
	}
};
Ue.map(([e]) => e);
var Ge = {
	id: d.picker,
	load: (e) => new We(e)
}, G = [
	"placeholder",
	"name",
	"required",
	"disabled",
	"readonly"
], K = [
	"name",
	"value",
	"required",
	"disabled"
], Ke = /* @__PURE__ */ "type.id.name.label.value.config.info.input.group.row.column.wide.span.condition.then.table.legend.description.infos.position.useLabel.display.editable.actions.popover.view.shape.error.loading.calculator.onFileSelected.attributes.thumbnail.maxUpload.maxFileSize.groupUnallowed.expanded.searchable.apiUrl.debounceDelay.onSelect.onMultiChange.dropdown.csv.options.multiple.steps.step.isLast.formId.modules".split("."), qe = {
	text: {
		control: "@field>input",
		attributes: [
			...G,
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
			...G,
			"rows",
			"cols",
			"maxlength",
			"minlength",
			"value"
		]
	},
	number: {
		control: "@field>input",
		attributes: [
			...G,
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
		attributes: [...K]
	},
	checkbox: {
		control: "@field>checkbox",
		attributes: [...K, "checked"]
	},
	radio: {
		control: "@field>radio",
		attributes: [...K, "checked"]
	},
	range: {
		control: "@field>input",
		attributes: [
			...K,
			"min",
			"max",
			"step"
		]
	},
	date: {
		control: "@field>input",
		attributes: [
			...K,
			"min",
			"max"
		]
	},
	time: {
		control: "@field>input",
		attributes: [
			...K,
			"min",
			"max"
		]
	},
	"datetime-local": {
		control: "@field>input",
		attributes: [
			...K,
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
		attributes: [...K]
	},
	email: {
		control: "@field>input",
		attributes: [
			...G,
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
			...G,
			"maxlength",
			"minlength",
			"pattern",
			"value"
		]
	},
	url: {
		control: "@field>input",
		attributes: [
			...G,
			"maxlength",
			"pattern",
			"inputmode",
			"value"
		]
	},
	tel: {
		control: "@field>input",
		attributes: [
			...G,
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
function Je(e) {
	return qe[e ?? "text"] ?? qe.text;
}
function Ye(e, t) {
	let n = Je(e), r = [], i = [], a = [];
	for (let e of Object.keys(t)) Ke.includes(e) ? a.push(e) : n.attributes.includes(e) ? r.push(e) : i.push(e);
	return {
		accepted: r,
		rejected: i,
		structural: a
	};
}
// packages/components/input/dist/InputRegistry.js
function Xe(e) {
	return typeof e.load == "function";
}
function Ze(e, t) {
	let n = e.filter(Xe), r = e.filter((e) => !Xe(e));
	if (!n.length) return {
		adapters: r,
		dispose: () => {}
	};
	let i = new u("input", n);
	return {
		adapters: [...i.resolveAll(t), ...r],
		dispose: () => i.unloadAll()
	};
}
var Qe = [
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
function $e(e, t) {
	if (!t?.length) return;
	let { adapters: n, dispose: r } = Ze(t, { builderConfig: { themeId: "default" } });
	for (let t of n) t.mount?.(e);
	r();
}
function et(e, t, n = "right", r) {
	if (!r?.length) return null;
	let { adapters: i, dispose: a } = Ze(r, { builderConfig: { themeId: "default" } }), o = i.find((e) => typeof e.renderActions == "function")?.renderActions?.(e, {
		actions: t,
		position: n
	}) ?? null;
	return a(), o;
}
function tt(e, t) {
	if (!t?.length) return {};
	let { adapters: n, dispose: r } = Ze(t, { builderConfig: { themeId: "default" } }), i = n.find((e) => typeof e.getFiles == "function"), a = i?.getFiles ? i.getFiles(e) : {};
	return r(), a;
}
// packages/components/input/dist/Missing.js
function nt(e, t = {}) {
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
// packages/components/input/dist/Input.js
var rt = [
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
], it = /* @__PURE__ */ new Set([
	"required",
	"disabled",
	"readonly",
	"multiple"
]), q = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakMap(), Y = /* @__PURE__ */ new WeakMap(), X = /* @__PURE__ */ new WeakMap(), at = /* @__PURE__ */ new WeakMap(), Z = /* @__PURE__ */ new WeakMap(), Q = /* @__PURE__ */ new WeakSet(), ot = class extends e {
	loading() {
		return l.create({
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
		super(), s(this, Q), t(this, "builderId", "input"), t(this, "name", "input"), t(this, "stylesheet", "./Input.css"), n(this, q, { type: "text" }), n(this, J, void 0), n(this, Y, void 0), n(this, X, void 0), n(this, at, /* @__PURE__ */ new Set()), n(this, Z, []);
		let a = {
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
		if (this.config = this.resolveConfig(a, e), Array.isArray(this.config.modules)) {
			let e = this.config.modules, t = e.filter((e) => typeof e.load == "function");
			i(Y, this, e.filter((e) => typeof e.load != "function")), i(J, this, t.length ? new u("input", t) : null);
		} else i(Y, this, []), i(J, this, this.config.modules ?? new u("input", []));
		i(X, this, new Set(r(J, this)?.ids() ?? []));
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
		i(q, this, this.resolvePayload(e));
		let n = r(q, this).config ?? {}, a = Je(r(q, this).type);
		i(Z, this, [...r(J, this)?.resolveAll(st.call(c(Q, this))) ?? [], ...r(Y, this)]), n.actions && !c(Q, this, ct).call(this, "renderActions") && c(Q, this, $).call(this, "actions", d.controls, "@aio-ui/input/controls (inputControlsInputModule)", "the declared action buttons would never render.", "error");
		let o = this.render("@field", r(q, this)), s = Array.isArray(r(q, this).options) ? r(q, this).options : [], l = (r(q, this).type === "radio" || r(q, this).type === "checkbox") && s.length > 0, u = r(q, this).label, f = r(q, this).type === "checkbox" || r(q, this).type === "radio", p = n.position ?? (f ? "right" : void 0), m = u && n.useLabel !== !1 ? this.render("@field>label", {
			text: u,
			position: l ? "top" : p,
			id: l ? void 0 : r(q, this).id,
			required: !!(r(q, this).required ?? r(q, this).config?.required)
		}) : null;
		m && o.appendChild(m);
		let h = null;
		if (l) this.renderChoices(o);
		else for (let e of r(Z, this)) {
			let t = e.renderControl?.(r(q, this), st.call(c(Q, this)));
			if (t) {
				h = t;
				break;
			}
		}
		let g = !l && r(q, this).type === "radio" && c(Q, this, ut).call(this) ? "@field>toggle" : a.control;
		if (!l && !h && g && (h = this.render(g, r(q, this))), !l && !h && (h = g ? this.render("@field>input", r(q, this)) : this.render("@field>select", r(q, this)), !g)) {
			let e = String(r(q, this).type ?? ""), t = d[e] ?? e;
			c(Q, this, $).call(this, e, t, `@aio-ui/input/${t} (${t}InputModule)`, "the field falls back to a native select over the same options.");
		}
		if (r(q, this).type === "file" && !c(Q, this, ct).call(this, "getFiles") && c(Q, this, $).call(this, "file", d.file, "@aio-ui/input/file-uploader (fileUploaderInputModule)", "the field is a plain file input: no preview, and onFileSelected never fires."), h && this.applyAttributes(h, r(q, this)), h && n.loading === !0 && h.classList.add("loading"), n.editable === !0 && o.setAttribute("data-editable", "true"), h && (h.__outer ? o.appendChild(h.__outer) : o.appendChild(h)), h) {
			for (let e of r(Z, this)) e.decorate?.(o, h, r(q, this), st.call(c(Q, this)));
			n.popover && lt.call(c(Q, this)) && c(Q, this, $).call(this, "popover", d.popover, "@aio-ui/input (popoverInputModule)", "config.popover is ignored and no anchor attaches to the control.");
		}
		if (n.error && (o.setAttribute("data-error", typeof n.error == "string" ? n.error : "true"), typeof n.error == "string" && o.appendChild(this.render("@field>error", n.error))), r(q, this).info) {
			let e = this.render("@field>info", r(q, this).info);
			o.appendChild(e);
		}
		return o;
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
		let i = r(q, this).config?.popover;
		i && e && (e.querySelector("[popover]") || (i instanceof HTMLElement ? e.appendChild(i) : typeof i == "string" && e.insertAdjacentHTML("beforeend", i)));
	}
	renderChoices(e) {
		let t = r(q, this), n = t.config ?? {}, i = String(t.name || t.id), a = this.choiceValues();
		e.classList.add("choice"), e.setAttribute("role", t.type === "radio" ? "radiogroup" : "group"), (t.options ?? []).forEach((r, o) => {
			let s = typeof r == "string" ? r : String(r.value ?? ""), c = typeof r == "string" ? r : r.label ?? s, l = `${t.id}-${o}`, u = this.render("@field>radio", {
				type: t.type,
				checked: a.includes(s)
			});
			u.type = t.type === "checkbox" ? "checkbox" : "radio", u.id = l, u.name = i, u.value = s, u.checked = a.includes(s), n.disabled && (u.disabled = !0), n.required && (u.required = !0);
			let d = document.createElement("label");
			d.className = "choice-item", d.setAttribute("for", l);
			let f = document.createElement("span");
			f.className = "choice-label", f.textContent = c, d.append(u, f), e.appendChild(d);
		});
	}
	choiceValues() {
		let e = r(q, this).value;
		return Array.isArray(e) ? e.map(String) : typeof e == "string" ? e ? e.split(",").map((e) => e.trim()).filter(Boolean) : [] : e == null ? [] : [String(e)];
	}
	applyAttributes(e, t) {
		let n = t.config ?? {}, r = Je(t.type).attributes;
		e.id = t.id, e.name = t.name ? String(t.name) : t.id;
		let i = (e) => t[e] === void 0 ? n[e] : t[e];
		for (let t of rt) {
			if (!r.includes(t)) continue;
			let n = i(t);
			if (t === "value") n != null && "value" in e && (e.value = String(n));
			else if (t === "checked") e instanceof HTMLInputElement && (e.checked = !!n);
			else if (it.has(t)) {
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
function st() {
	return { builderConfig: this.config };
}
function ct(e) {
	return r(Z, this).some((t) => typeof t[e] == "function");
}
function lt() {
	return r(X, this).size > 0 ? !r(X, this).has(d.popover) : r(Z, this).length === 0;
}
function $(e, t, n, i, a = "warn") {
	nt({
		capability: e,
		module: t,
		fix: n,
		consequence: i,
		severity: a
	}, {
		owner: "InputBuilder",
		seen: r(at, this),
		emit: this.config.emit
	});
}
function ut() {
	let e = r(q, this).config ?? {};
	return String(e.view ?? "").toLowerCase() === "toggle";
}
t(ot, "contract", {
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
var dt = /* @__PURE__ */ new WeakSet(), ft = class {
	constructor() {
		s(this, dt);
	}
	decorate(e, t, n) {
		let r = n.config?.popover;
		if (!r) return;
		let i = typeof r == "string" ? c(dt, this, pt).call(this, r) : r;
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
function pt(e) {
	let t = document.createElement("div");
	return t.innerHTML = e.trim(), t.firstElementChild;
}
var mt = {
	id: d.popover,
	load: () => new ft()
}, ht = {
	label: "",
	name: "",
	value: "",
	required: !1,
	disabled: !1
}, gt = class {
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
		let a = () => new ot({ modules: t.modules }), o = {
			...ht,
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
		let r = Ye(e, t), i = r.rejected.filter((e) => n.includes(e)), a = r.rejected.filter((e) => !n.includes(e));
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
t(gt, "inputs", {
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
}), t(gt, "attributes", {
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
// packages/components/input/dist/index.js
var _t = [
	g,
	Ge,
	y,
	Oe,
	mt
];
_t.map((e) => String(e.id));
export { tt as a, b as c, Qe as i, g as l, ot as n, et as o, nt as r, $e as s, _t as t, d as u };
