import { t as e } from "./dist-DXB8X9zX.js";
import { t } from "./InputModuleTypes-AYnCpt_6.js";
import { t as n } from "./defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/input/Dropdown/Dropdown.ts
var o = /* @__PURE__ */ new WeakMap(), s = class t extends e {
	constructor(e) {
		super(), n(this, "builderId", "dropdown"), n(this, "name", "dropdown"), n(this, "stylesheet", "./Dropdown.css"), n(this, "listId", void 0), n(this, "debounceTimeout", null), n(this, "abortController", new AbortController()), r(this, o, void 0), n(this, "multiple", !1), this.listId = `dl-${Math.random().toString(36).substr(2, 9)}`;
		let t = {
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
		this.config = this.resolveConfig(t, e);
	}
	static glyphClass(e) {
		return /(^|\s)icon(\s|$)/.test(e) ? e : `${e} icon`;
	}
	static glyph(e) {
		let n = document.createElement("i");
		return n.className = t.glyphClass(e), n.setAttribute("aria-hidden", "true"), n;
	}
	template(e, n, r) {
		switch (e) {
			case "@dropdown":
				n.dataset.style = this.config.style || "select";
				let e = !this.multiple && r?.value != null ? (r?.options)?.find((e) => String(e.id) === String(r.value) || e.label === String(r.value)) : void 0, i = this.render("@dropdown>icon", e ?? null), a = this.render("@dropdown>hidden", r), o = this.render("@dropdown>input", r), s = this.config.style === "datalist" ? this.render("@dropdown>list", r?.options || []) : this.render("@dropdown>menu", r?.options || []), c = this.render("@dropdown>tags", r?.selectedMultiItems || []);
				n.append(...[
					i,
					c,
					o,
					a,
					s
				].filter(Boolean));
				break;
			case "@dropdown>icon":
				r?.icon ? (n.className = t.glyphClass(r.icon), n.removeAttribute("hidden")) : (n.className = "icon", n.setAttribute("hidden", ""));
				break;
			case "@dropdown>input":
				r?.id && (n.id = String(r.id)), n.setAttribute("placeholder", r?.placeholder ? String(r.placeholder) : "Select Options"), r?.value != null && (n.value = String(r.value)), n.ariaReadOnly = "true", this.config.style !== "datalist" && n.removeAttribute("list");
				break;
			case "@dropdown>label":
				n.setAttribute("for", String(r.id)), n.textContent = r.title || "";
				break;
			case "@dropdown>hidden":
				r?.name && n.setAttribute("name", r.name), r?.id && (n.id = `${r.id}-value`), r?.value != null && (n.value = String(r.value)), this.applyAttributes(n, r?.attributes || this.config.attributes);
				break;
			case "@dropdown>list":
				let l = this.config.max || 10, u = r.slice(0, l);
				if (Array.isArray(r)) for (let e of u) {
					let t = this.render("@dropdown>list>option", e);
					t && n.appendChild(t);
				}
				break;
			case "@dropdown>list>option":
				r && (n.setAttribute("value", r.label), n.setAttribute("data-id", String(r.id)), r.icon && n.setAttribute("data-icon", r.icon));
				break;
			case "@dropdown>menu":
				if (this.config.style !== "datalist" && (n.setAttribute("popover", "manual"), n.setAttribute("role", "listbox")), Array.isArray(r)) {
					let e = r.slice(0, this.config.max || 10);
					for (let t of e) {
						let e = this.render("@dropdown>menu>item", t);
						e && n.appendChild(e);
					}
					if (e.length === 0) {
						n.classList.add("empty");
						let e = this.render("@dropdown>menu>empty", null);
						e && n.appendChild(e);
					} else n.classList.remove("empty");
				}
				break;
			case "@dropdown>menu>empty":
				n.setAttribute("role", "option"), n.setAttribute("aria-disabled", "true"), n.textContent = "Tidak ada hasil yang cocok";
				break;
			case "@dropdown>menu>item":
				if (r) {
					if (n.setAttribute("role", "option"), n.setAttribute("data-id", String(r.id)), n.setAttribute("data-label", String(r.label)), r.icon) {
						n.setAttribute("data-icon", r.icon);
						let e = document.createElement("span");
						e.className = "text", e.textContent = r.label, n.append(t.glyph(r.icon), e);
					} else n.textContent = r.label;
				}
				break;
			case "@dropdown>tags":
				if (Array.isArray(r)) for (let e of r) {
					let t = this.render("@dropdown>tags>item", e);
					t && n.appendChild(t);
				}
				break;
			case "@dropdown>tags>item": if (r) {
				r.icon && n.append(t.glyph(r.icon));
				let e = document.createElement("span");
				e.className = "text", e.textContent = r.label;
				let i = document.createElement("button");
				i.type = "button", i.className = "remove", i.setAttribute("data-id", String(r.id)), i.innerHTML = "&times;", n.append(e, i);
			}
		}
	}
	prepare(e, t) {
		return this.multiple = e?.multiple === !0, a(o, this, {
			options: Array.isArray(e?.options) ? e.options : [],
			selectedMultiItems: [],
			keyword: "",
			isLoading: !1,
			value: e?.value
		}), this.render("@dropdown", {
			...e,
			...i(o, this)
		});
	}
	initialize(e, t, n) {
		if (!e) return;
		let r = e.dataset.style || "select", i = e.querySelector("input[type='text']"), a = e.querySelector(".tags");
		if (!i || !a) return;
		let o = e.querySelector("input[type='hidden']");
		r === "datalist" ? this.initDatalistMode(e, i, a, o) : this.initSelectMode(e, i, a, o);
	}
	initDatalistMode(e, t, n, r) {
		let a = e.querySelector("datalist");
		a && (i(o, this).options.length > 0 && (a.dataset.options = JSON.stringify(i(o, this).options)), t.addEventListener("input", (e) => {
			i(o, this).keyword = t.value, this.handleSearch(t, a, r);
		}, { signal: this.abortController.signal }), t.addEventListener("blur", () => {
			if (this.multiple) return;
			let e = i(o, this).value, n = t.value;
			if (n === "") {
				i(o, this).value = "";
				let n = t.closest(".dropdown")?.querySelector("input[type='hidden']");
				n && (n.value = ""), this.setControlIcon(t.closest(".dropdown"), null), this.config.onSelect && this.config.onSelect("", null), this.emitChange(n ?? t, e);
			} else if (!a.querySelector(`option[value="${CSS.escape(n)}"]`)) {
				t.value = "", i(o, this).keyword = "", i(o, this).value = "";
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
	initSelectMode(e, t, n, r) {
		let a = e.querySelector(".menu");
		if (!a) return;
		i(o, this).options.length > 0 && (a.dataset.options = JSON.stringify(i(o, this).options));
		let s = () => a.parentElement;
		t.setAttribute("aria-haspopup", "listbox"), t.setAttribute("aria-expanded", "false");
		let c = "--field-dropdown-anchor";
		(t.closest(".dropdown") || t).style.setProperty("anchor-name", c), a.style.setProperty("position-anchor", c);
		let l = null, u = !1, d = (e) => {
			let t = s();
			t && !t.contains(e.target) && v();
		}, f = () => {
			u && (document.removeEventListener("mousedown", d), u = !1);
		}, p = () => {
			u || (document.addEventListener("mousedown", d, { signal: this.abortController.signal }), u = !0);
		}, m = () => {
			let e = s()?.getBoundingClientRect();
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
		}, _ = () => {
			l && (window.clearTimeout(l), l = null), S(), p(), g(), a.matches(":popover-open") || a.showPopover(), m(), requestAnimationFrame(() => a.classList.add("visible")), t.setAttribute("aria-expanded", "true");
		}, v = () => {
			f(), a.classList.remove("visible"), t.setAttribute("aria-expanded", "false"), l && window.clearTimeout(l), l = window.setTimeout(() => {
				if (!a.classList.contains("visible") && a.matches(":popover-open")) try {
					a.hidePopover();
				} catch {}
			}, 160);
		}, y = () => a.matches(":popover-open") ? v() : _(), b = null, x = (e) => {
			let n = s();
			if (!n || !n.contains(e.target)) return;
			let r = e.target;
			r.closest(".item") || r === t || r.closest(".remove") || (y(), t.focus());
		}, S = () => {
			let e = s();
			e && e !== b && (b?.removeEventListener("click", x), e.addEventListener("click", x, { signal: this.abortController.signal }), b = e);
		};
		S(), a.addEventListener("mousedown", (e) => e.preventDefault(), { signal: this.abortController.signal }), t.addEventListener("click", y, { signal: this.abortController.signal }), t.addEventListener("input", () => {
			i(o, this).keyword = t.value, _(), this.handleSelectSearch(a, t);
		}, { signal: this.abortController.signal }), a.addEventListener("click", (e) => {
			let s = e.target.closest(".item");
			if (!s) return;
			let c = String(s.getAttribute("data-id") ?? ""), l = s.getAttribute("data-label") || s.textContent || "";
			a.querySelectorAll(".item").forEach((e) => {
				if (this.multiple) {
					let t = String(e.getAttribute("data-id") ?? ""), n = i(o, this).selectedMultiItems.some((e) => String(e.id) === t) || e === s;
					e.classList.toggle("selected", n);
				} else e.classList.toggle("selected", e === s);
			});
			let u = i(o, this).value;
			this.multiple ? (i(o, this).selectedMultiItems.some((e) => String(e.id) === c) || i(o, this).selectedMultiItems.push({
				id: c,
				label: l,
				icon: s.getAttribute("data-icon") || void 0
			}), i(o, this).value = i(o, this).selectedMultiItems.map((e) => e.id).join(","), r && (r.value = i(o, this).value), this.config.onMultiChange && this.config.onMultiChange(i(o, this).selectedMultiItems), t.value = "", i(o, this).keyword = "", this.renderTags(n), this.filterMenu(a, ""), t.focus()) : (i(o, this).value = c, r && (r.value = c), t.value = l, i(o, this).keyword = "", this.setControlIcon(t.closest(".dropdown"), s.getAttribute("data-icon")), this.config.onSelect && this.config.onSelect(l, c), v()), this.emitChange(r ?? t, u);
		}, { signal: this.abortController.signal }), n.addEventListener("click", (e) => {
			let t = e.target;
			if (t.classList.contains("remove")) {
				let e = t.getAttribute("data-id");
				this.removeTag(e, n), this.renderTags(n), r && (r.value = i(o, this).value);
			}
		}, { signal: this.abortController.signal }), t.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && (e.preventDefault(), v()), e.key === "Enter") {
				e.preventDefault();
				let t = a.querySelector(".item");
				t && t.click();
			}
		}, { signal: this.abortController.signal });
	}
	handleSelectSearch(e, t) {
		let n = t.value;
		this.config.apiUrl ? (i(o, this).isLoading = !0, this.renderInputState(t), clearTimeout(this.debounceTimeout), this.debounceTimeout = setTimeout(async () => {
			try {
				let t = await (await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(n)}`)).json(), r = this.multiple ? t.filter((e) => !i(o, this).selectedMultiItems.some((t) => String(t.id) === String(e.id))) : t;
				i(o, this).options = r.slice(0, this.config.max || 10), this.renderOptions(e);
			} catch (e) {
				console.error("DropdownBuilder Fetch Error:", e);
			} finally {
				i(o, this).isLoading = !1, this.renderInputState(t);
			}
		}, this.config.debounceDelay)) : this.filterMenu(e, n);
	}
	filterMenu(e, t) {
		let n = e.dataset.options, r = n ? JSON.parse(n) : i(o, this).options, a = t.trim().toLocaleLowerCase();
		i(o, this).options = r.filter((e) => e.label.toLocaleLowerCase().includes(a)).slice(0, this.config.max || 10), this.renderOptions(e);
	}
	handleSearch(e, t, n) {
		let r = i(o, this).keyword, a = i(o, this).value, s = this.config.min ?? 2, c = t.querySelector(`option[value="${CSS.escape(r)}"]`);
		if (c) {
			let s = c.getAttribute("data-id") || "";
			if (this.multiple) {
				if (!i(o, this).selectedMultiItems.some((e) => String(e.id) === String(s))) {
					i(o, this).selectedMultiItems.push({
						id: s,
						label: r,
						icon: c.getAttribute("data-icon") || void 0
					}), i(o, this).value = i(o, this).selectedMultiItems.map((e) => e.id).join(",");
					let t = e.closest(".dropdown")?.querySelector("input[type='hidden']");
					t && (t.value = i(o, this).value), this.config.onMultiChange && this.config.onMultiChange(i(o, this).selectedMultiItems);
				}
				e.value = "", i(o, this).keyword = "", i(o, this).options = [];
			} else {
				i(o, this).value = s;
				let t = e.closest(".dropdown")?.querySelector("input[type='hidden']");
				t && (t.value = s), this.setControlIcon(e.closest(".dropdown"), c.getAttribute("data-icon")), this.config.onSelect && this.config.onSelect(r, s);
			}
			this.multiple && this.renderOptions(t);
			let l = t.parentElement?.querySelector(".tags");
			l && this.renderTags(l), this.emitChange(n ?? e, a);
		} else r.length < s ? this.config.apiUrl ? (i(o, this).options = [], this.renderOptions(t)) : this.renderLocalOptions(t, r) : this.config.apiUrl ? (i(o, this).isLoading = !0, this.renderInputState(e), clearTimeout(this.debounceTimeout), this.debounceTimeout = setTimeout(async () => {
			try {
				let e = (await (await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(r)}`)).json()).filter((e) => !i(o, this).selectedMultiItems.some((t) => String(t.id) === String(e.id))), n = this.config.max || 10;
				i(o, this).options = e.slice(0, n), this.renderOptions(t);
			} catch (e) {
				console.error("DropdownBuilder Fetch Error:", e);
			} finally {
				i(o, this).isLoading = !1, this.renderInputState(e);
			}
		}, this.config.debounceDelay)) : this.renderLocalOptions(t, r);
	}
	renderOptions(e) {
		e.innerHTML = "";
		let t = e.tagName === "DATALIST" ? "@dropdown>list" : "@dropdown>menu";
		this.template(t, e, i(o, this).options);
	}
	renderLocalOptions(e, t) {
		let n = e.dataset.options, r = n ? JSON.parse(n) : i(o, this).options, a = t.trim().toLocaleLowerCase();
		i(o, this).options = r.filter((e) => e.label.toLocaleLowerCase().includes(a)).slice(0, this.config.max || 10), this.renderOptions(e);
	}
	renderTags(e) {
		e.innerHTML = "", this.template("@dropdown>tags", e, i(o, this).selectedMultiItems);
	}
	setControlIcon(e, n) {
		let r = e?.querySelector(":scope > i.icon");
		r && (n ? (r.className = t.glyphClass(n), r.removeAttribute("hidden")) : (r.className = "icon", r.setAttribute("hidden", "")));
	}
	renderInputState(e) {
		e.classList.toggle("loading", i(o, this).isLoading);
	}
	emitChange(e, t) {
		e && t !== i(o, this).value && e.dispatchEvent(new Event("change", { bubbles: !0 }));
	}
	removeTag(e, t) {
		if (!e) return;
		let n = i(o, this).value;
		i(o, this).selectedMultiItems = i(o, this).selectedMultiItems.filter((t) => String(t.id) !== String(e)), i(o, this).value = i(o, this).selectedMultiItems.map((e) => e.id).join(",");
		let r = t.closest(".dropdown")?.querySelector("input[type='hidden']");
		r && (r.value = i(o, this).value), this.config.onMultiChange && this.config.onMultiChange(i(o, this).selectedMultiItems), this.emitChange(r, n);
	}
	destroy(e) {
		this.abortController.abort(), this.debounceTimeout && (clearTimeout(this.debounceTimeout), this.debounceTimeout = null), super.destroy(e);
	}
	applyAttributes(e, t) {
		for (let n of t) n?.name && e.setAttribute(n.name, String(n.value ?? ""));
	}
}, c = /* @__PURE__ */ new WeakMap(), l = class {
	constructor(e) {
		r(this, c, void 0), a(c, this, e);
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
		}), r = {
			id: e.id,
			title: e.label,
			placeholder: e.placeholder,
			options: n,
			multiple: t.multiple === !0,
			value: e.value,
			name: e.name || e.id,
			attributes: t.attributes || []
		}, a = new s({
			...t.dropdown,
			themeId: i(c, this).builderConfig.themeId || "default",
			namespace: i(c, this).builderConfig.namespace,
			emit: i(c, this).builderConfig.emit
		}).create({
			content: r,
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
}, u = {
	id: t.dropdown,
	load: (e) => new l(e)
};
export { u as n, s as t };
