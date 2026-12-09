import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
import { i as t } from "./chunks/dist-DqmRCKoW.js";
import { t as n } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as o } from "./chunks/assertClassBrand-ScHe7f4E.js";
import { i as s } from "./chunks/dist-DzUjrA9Z.js";
// packages/modules/http-service/dist/HttpService.js
var c = class {
	constructor(t = {}) {
		e(this, "_destroyed", !1), e(this, "_abortControllers", /* @__PURE__ */ new Set()), e(this, "config", void 0);
		let n = {
			url: "",
			cacheEnabled: !1,
			cacheTtlDays: 1,
			cachePrefix: "app",
			timeout: 1e4,
			delay: 1e3
		};
		this.config = {
			...n,
			...t
		}, this.config.cacheEnabled && this._validateCache();
	}
	destroy() {
		this._destroyed = !0;
		for (let e of this._abortControllers) try {
			e.abort();
		} catch {}
		this._abortControllers.clear();
	}
	async get(e) {
		let t = this._constructCacheKey(e, "get"), n = !1, r = null;
		if (this.config.cacheEnabled) {
			let e = this._loadCache(t);
			e && (n = !0, r = e);
		}
		r || (n = !1, r = await this._fetchAPI(e), this.config.cacheEnabled && this._writeCache(t, r));
		try {
			return n && this.config.delay > 0 && await new Promise((e) => setTimeout(e, this.config.delay)), this.config.debug && console.log(`[HttpService] ${n ? "cache" : "api"}`, e, r), r;
		} catch (e) {
			throw localStorage.removeItem(`${this.config.cachePrefix}:${t}`), e;
		}
	}
	async post(e, t) {
		let n = {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(t)
		}, r = await this._fetchAPI(e, n);
		if (this.config.cacheEnabled) {
			let t = this._constructCacheKey(e, "post");
			this._writeCache(t, r);
		}
		return this.config.debug && console.log("[HttpService] POST", e, r), r;
	}
	_constructCacheKey(e, t) {
		return `${Object.entries(e ?? {}).filter(([, e]) => e != null).sort(([e], [t]) => e.localeCompare(t)).map(([e, t]) => `${e}-${String(t)}`).join("|") || "root"}-${t}`;
	}
	_buildUrl(e) {
		let t = (this.config.url ?? "").replace(/\/+$/, ""), n = new URLSearchParams();
		for (let [t, r] of Object.entries(e)) r != null && n.append(t, r);
		return n.toString() ? `${t}?${n.toString()}` : t;
	}
	async _fetchAPI(e = {}, t = {}, n = 1e4) {
		if (this._destroyed) return;
		let r = new AbortController();
		this._abortControllers.add(r);
		let i = this.config.timeout ?? n, a;
		typeof AbortSignal.timeout == "function" ? t.signal = AbortSignal.any([r.signal, AbortSignal.timeout(i)]) : (a = setTimeout(() => r.abort(), i), t.signal = r.signal);
		let o = this.config.endpoint?.(e) ?? this._buildUrl(e);
		this.config.debug && console.log(`[HttpService] GET ${o}`, e);
		try {
			let e = await fetch(o, t);
			if (a && clearTimeout(a), !e.ok) throw Error(e.statusText || `HTTP Error ${e.status}`);
			let n = await e.json();
			if (n && (n.success === !0 || n.status === "success")) return n;
			throw Error(n?.message || "Invalid response");
		} catch (e) {
			throw console.error("❌ Fetching Data Faild", e), a && clearTimeout(a), e instanceof Error && e.name === "AbortError" ? Error("Request timed out") : e;
		} finally {
			this._abortControllers.delete(r);
		}
	}
	_validateCache(e = !1) {
		if (this.config.cacheEnabled) try {
			let t = `${this.config.cachePrefix}:expired-time`, n = localStorage.getItem(t), r = Date.now();
			if (e || !n || parseInt(n, 10) <= r) {
				for (let e = localStorage.length - 1; e >= 0; e--) {
					let t = localStorage.key(e);
					t?.startsWith(this.config.cachePrefix + ":") && localStorage.removeItem(t);
				}
				let e = this.config.cacheTtlDays * 24 * 3600 * 1e3;
				localStorage.setItem(t, (r + e).toString()), console.info("Cache namespace synchronized and cleared.");
			}
		} catch (e) {
			console.warn("Cache clear failed", e);
		}
	}
	_writeCache(e, t) {
		try {
			let n = this.config.cacheTtlDays * 24 * 3600 * 1e3, r = {
				data: t,
				expire: Date.now() + n
			};
			localStorage.setItem(`${this.config.cachePrefix}:${e}`, JSON.stringify(r));
		} catch (e) {
			console.warn("⚠️ localStorage quota exceeded or unavailable. Skipping write.", e), this._purgeExpiredKeysOnly();
		}
	}
	_loadCache(e) {
		let t = `${this.config.cachePrefix}:${e}`;
		try {
			let e = localStorage.getItem(t);
			if (!e) return null;
			let n = JSON.parse(e);
			return !n || typeof n.expire != "number" || n.expire <= Date.now() ? (localStorage.removeItem(t), null) : n.data;
		} catch (e) {
			return console.warn("Cache load failed", e), localStorage.removeItem(t), null;
		}
	}
	_purgeExpiredKeysOnly() {
		try {
			for (let e = localStorage.length - 1; e >= 0; e--) {
				let t = localStorage.key(e);
				if (t?.startsWith(this.config.cachePrefix + ":") && !t.endsWith(":expired-time")) {
					let e = localStorage.getItem(t);
					if (e) {
						let n = JSON.parse(e);
						n && typeof n.expire == "number" && n.expire <= Date.now() && localStorage.removeItem(t);
					}
				}
			}
		} catch {}
	}
};
e(c, "slot", "http");
// packages/components/id-address/id-address-adapter.ts
var l = (e, t) => (e.innerHTML = "", e && e.tagName === "INPUT" && e instanceof HTMLInputElement ? e.placeholder = t : e.textContent = t, e);
function u(e, t, n = "loading", r = null) {
	n === "start" ? (l(r, `Loading ${t} `), e instanceof HTMLInputElement && e?.parentElement?.classList.add("loading"), e instanceof HTMLSelectElement && e.classList.add("loading")) : n === "complete" ? (e.classList.remove("error"), e instanceof HTMLInputElement && e?.parentElement?.classList.remove("loading"), e instanceof HTMLSelectElement && e.classList.remove("loading"), l(r, t === "kodepos" ? "Isi kodepos tujuan" : `Pilih ${t}`)) : (e.classList.remove("error"), e instanceof HTMLInputElement && e?.parentElement?.classList.remove("loading"), e instanceof HTMLSelectElement && e.classList.remove("loading"));
}
function d(e, t, n, r = null) {
	e.classList.remove("loading"), e.classList.add("error"), l(r, `Terjadi kesalahan saat memuat ${t}`);
}
// packages/components/id-address/id-address-adapter.native.ts
var f = {
	init(e) {},
	setOptions(e, t) {
		let n = e.dataset.level, r = e instanceof HTMLInputElement && e.type === "hidden" && !!n, i = r ? e.parentElement?.querySelector("input.dropdown") : e, { options: a = [], state: o = "complete", onLevelChange: s } = t, c = e instanceof HTMLSelectElement ? e.options[0] : e;
		if (!c && e instanceof HTMLSelectElement && (c = document.createElement("option"), c.classList.add("placeholder"), e.add(c, 1)), r || e instanceof HTMLInputElement && e.classList.contains("dropdown")) {
			let t = i || e, r = t.getAttribute("list"), c = r ? document.getElementById(r) : null;
			c && (c.dataset.options = JSON.stringify(a.map((e) => ({
				id: e[`${n}_id`],
				label: e[`${n}_name`]
			}))), c.replaceChildren(...a.map((e) => {
				let t = document.createElement("option");
				return t.value = e[`${n}_name`], t.dataset.id = String(e[`${n}_id`]), t;
			}))), e.__onLevelChange = s, u(t, n, o, t);
		} else {
			if (e.tagName === "SELECT" && e instanceof HTMLSelectElement) for (; e.options.length > 1;) e.remove(1);
			if (u(e, n, o, c), e.tagName === "INPUT" && e instanceof HTMLInputElement && o === "complete") e.value = a?.[0][`${n}_name`];
			else if (e.tagName === "SELECT" && e instanceof HTMLSelectElement && o === "complete") {
				for (let t of a) {
					let r = document.createElement("option");
					r.value = t[`${n}_id`], r.textContent = t[`${n}_name`], e.appendChild(r);
				}
				e.__onLevelChange = s;
			}
		}
	},
	setSelectedOption(e, t) {
		if (e.classList.contains("error") && e.classList.remove("error"), e instanceof HTMLInputElement && (e.type === "hidden" || e.classList.contains("dropdown"))) {
			let n = e.type === "hidden" ? e.parentElement?.querySelector("input.dropdown") : e, r = n?.getAttribute("list"), i = r ? document.getElementById(r)?.querySelector(`option[data-id="${CSS.escape(String(t))}"]`) : null;
			if (n && (n.value = i?.getAttribute("value") || String(t)), e.type !== "hidden") {
				let n = e.parentElement?.querySelector("input[type='hidden']");
				n && (n.value = String(t));
			} else e.value = String(t);
		} else if (e.value = t, e.tagName === "SELECT" && e instanceof HTMLSelectElement) {
			let t = e.selectedOptions?.[0];
			t?.setAttribute("selected", ""), t?.classList.add("active", "selected");
		}
	},
	onLevelChange(e) {
		let t = e.dataset.level;
		if (!(e instanceof HTMLInputElement && (e.type === "hidden" || e.classList.contains("dropdown"))) && e.tagName === "SELECT" && e instanceof HTMLSelectElement) {
			let n = e;
			n.__nativeChangeHandler && n.removeEventListener("change", n.__nativeChangeHandler), n.__nativeChangeHandler = (r) => {
				let i = {
					[`${t}_id`]: Number(e.value),
					[`${t}_name`]: e.selectedOptions?.[0]?.textContent
				}, a = e.selectedOptions?.[0];
				a?.setAttribute("selected", ""), a?.classList.add("active", "selected"), n.__onLevelChange?.(e.value === "" ? null : i);
			}, n.addEventListener("change", n.__nativeChangeHandler);
		}
	},
	onError(e, t) {
		let n = e.dataset.level;
		e.classList.add("error"), e.value = "", d(e, n, t, e.tagName === "SELECT" && e instanceof HTMLSelectElement ? e.options[0] : e);
	},
	getValue(e) {
		return e.value;
	},
	clear(e) {
		if (e instanceof HTMLInputElement && (e.type === "hidden" || e.classList.contains("dropdown"))) {
			let t = e.type === "hidden" ? e.parentElement?.querySelector("input.dropdown") : e;
			t && (t.value = ""), e.type === "hidden" && (e.value = "");
			let n = t?.getAttribute("list");
			document.getElementById(n || "")?.replaceChildren(), t?.classList.remove("loading");
		} else {
			if (e.tagName === "SELECT" && e instanceof HTMLSelectElement) {
				let t = e.options[0].cloneNode(!0);
				t.textContent = "Pilih " + e.dataset.level, e.innerHTML = "", e.appendChild(t);
			}
			e.value = "", e.classList.remove("loading");
		}
	},
	destroy(e) {
		e.__nativeChangeHandler && (e.removeEventListener("change", e.__nativeChangeHandler), delete e.__nativeChangeHandler), delete e.__onLevelChange, delete e.__isDropdown, e.classList.remove("loading", "error", "active", "selected");
	}
}, p = {
	init(e) {
		console.info("IAddressBuilder Headless/Base Adapter Initialized");
	},
	setOptions() {},
	setSelectedOption() {},
	onLevelChange() {},
	onError() {},
	getValue() {
		return null;
	},
	clear() {},
	destroy() {}
};
// packages/components/id-address/id-address-adapter.aio.ts
function m(e) {
	return e ? e.querySelector(":scope > input[type=\"text\"], :scope > input:not([type=\"hidden\"])") : null;
}
function h(e) {
	let t = e.closest(".dropdown"), n = e instanceof HTMLInputElement && e.type === "hidden" ? e : null;
	if (e instanceof HTMLElement && e.classList.contains("dropdown")) {
		let n = t?.querySelector(":scope > input[type=\"hidden\"]") ?? null;
		return {
			visible: m(t) ?? e,
			hidden: n,
			box: t
		};
	}
	return n ? {
		visible: m(t) ?? n,
		hidden: n,
		box: t
	} : e instanceof HTMLInputElement ? {
		visible: e,
		hidden: t?.querySelector(":scope > input[type=\"hidden\"]") ?? null,
		box: t
	} : {
		visible: e,
		hidden: null,
		box: t
	};
}
function g(e) {
	return e.closest(".field");
}
function _(e) {
	return e?.querySelector(":scope > .menu") ?? null;
}
function v(e) {
	let t = e.querySelector("option.placeholder");
	if (t) return t;
	let n = document.createElement("option");
	return n.className = "placeholder", n.value = "", n.disabled = !0, n.selected = !0, e.prepend(n), n;
}
function y(e, t) {
	return t === "start" || t === "loading" ? `Loading ${e} ` : t === "empty" ? `Tidak ada ${e}` : t === "error" ? `Gagal memuat ${e}` : e === "kodepos" ? "Isi kodepos tujuan" : `Pilih ${e}`;
}
function b(e, t) {
	if (e instanceof HTMLSelectElement) {
		let n = v(e);
		n.textContent = t, n.selected = !0;
	} else e.placeholder = t;
}
function x(e, t, n) {
	if (e instanceof HTMLSelectElement) {
		for (; e.options.length > 1;) e.remove(1);
		e.selectedIndex = 0;
		return;
	}
	_(n)?.replaceChildren();
	let r = t.getAttribute("list");
	r && document.getElementById(r)?.replaceChildren(), t.value = "";
}
var S = "__aioSyntheticAnswer";
function C(e) {
	return !!e[S];
}
function w(e) {
	for (let t of ["change", "input"]) {
		let n = new Event(t, { bubbles: !0 });
		n[S] = !0, e.dispatchEvent(n);
	}
}
var T = {
	init(e) {},
	setOptions(e, t) {
		let n = e.dataset.level, { options: r = [], state: i = "complete", onLevelChange: a } = t ?? {}, { visible: o, hidden: s, box: c } = h(e), l = g(e), u = i === "start" || i === "loading";
		if (c ? (c.classList.toggle("loading", u), l?.classList.remove("loading")) : (e.classList.toggle("loading", u), e instanceof HTMLSelectElement || l?.classList.toggle("loading", u)), l?.classList.toggle("error", i === "error"), b(e instanceof HTMLSelectElement ? e : o, y(n, i)), i !== "complete") {
			x(e, o, c), s && (s.value = ""), e.__onLevelChange = a;
			return;
		}
		if (e instanceof HTMLSelectElement) {
			x(e, o, c);
			for (let t of r) {
				let r = document.createElement("option");
				r.value = String(t[`${n}_id`]), r.textContent = String(t[`${n}_name`]), r.dataset.id = String(t[`${n}_id`]), e.appendChild(r);
			}
			e.__onLevelChange = a;
			return;
		}
		let d = _(c);
		if (d) {
			let t = r.map((e) => ({
				id: String(e[`${n}_id`]),
				label: String(e[`${n}_name`])
			}));
			d.dataset.options = JSON.stringify(t), d.replaceChildren(...t.map((e) => {
				let t = document.createElement("div");
				return t.className = "item", t.dataset.id = e.id, t.dataset.label = e.label, t.textContent = e.label, t;
			})), o.value = "", o instanceof HTMLInputElement && !o.placeholder && (o.placeholder = `Pilih ${n}`), s && (s.value = ""), e.__onLevelChange = a;
			return;
		}
		let f = o.getAttribute("list"), p = f ? document.getElementById(f) : null;
		if (p) {
			p.replaceChildren(...r.map((e) => {
				let t = document.createElement("option");
				return t.value = String(e[`${n}_name`]), t.dataset.id = String(e[`${n}_id`]), t;
			})), p.dataset.options = JSON.stringify(r.map((e) => ({
				id: e[`${n}_id`],
				label: e[`${n}_name`]
			}))), o.value = "", s && (s.value = ""), e.__onLevelChange = a;
			return;
		}
		let m = r[0];
		if (m) {
			let e = m[`${n}_name`] ?? m[`${n}_id`] ?? "";
			o.value = e == null ? "" : String(e);
		}
		e.__onLevelChange = a;
	},
	setSelectedOption(e, t) {
		if (e.classList.contains("error") && e.classList.remove("error"), e instanceof HTMLSelectElement) {
			e.value = t;
			let n = e.selectedOptions?.[0] ?? null;
			e.querySelectorAll("option[selected]").forEach((e) => e.removeAttribute("selected")), n?.setAttribute("selected", ""), n?.classList.add("active", "selected"), w(e);
			return;
		}
		let { visible: n, hidden: r } = h(e), i = n.getAttribute("list");
		n.value = (i ? document.getElementById(i) : null)?.querySelector(`option[data-id="${CSS.escape(String(t))}"]`)?.getAttribute("value") ?? _(e.closest(".dropdown"))?.querySelector(`.item[data-id="${CSS.escape(String(t))}"]`)?.textContent ?? String(t), r ? r.value = String(t) : e !== n && (e.value = String(t)), _(e.closest(".dropdown"))?.querySelectorAll(".item").forEach((e) => {
			e.classList.toggle("selected", e.getAttribute("data-id") === String(t));
		}), w(r ?? n);
	},
	onLevelChange(e) {
		let t = e.dataset.level, { hidden: n } = h(e), r = n ?? e;
		r.dataset.level !== t && (r.dataset.level = String(t)), r.__aioChangeHandler && r.removeEventListener("change", r.__aioChangeHandler), r.__aioChangeHandler = (n) => {
			if (C(n)) return;
			let r = h(e), i = r.hidden ? r.hidden.value : (e instanceof HTMLSelectElement, e.value), a = r.hidden ? r.visible.value : e instanceof HTMLSelectElement ? e.selectedOptions?.[0]?.textContent?.trim() : e.value;
			e.__onLevelChange?.(i === "" || i == null ? null : {
				[`${t}_id`]: i,
				[`${t}_name`]: a
			});
		}, r.addEventListener("change", r.__aioChangeHandler);
	},
	onError(e, t) {
		let n = e.dataset.level, { visible: r, hidden: i, box: a } = h(e);
		e.classList.add("error"), a?.classList.add("error"), g(e)?.classList.add("error"), x(e, r, a), e.value = "", i && (i.value = ""), r !== e && (r.value = ""), b(e instanceof HTMLSelectElement ? e : r, t || y(n, "error")), e.dataset.error = t;
	},
	getValue(e) {
		let { hidden: t } = h(e);
		return t ? t.value : e.value;
	},
	clear(e) {
		let { visible: t, hidden: n, box: r } = h(e);
		if (r?.classList.remove("loading", "error", "selected"), g(e)?.classList.remove("loading", "error"), e.classList.remove("loading", "error", "active", "selected"), e instanceof HTMLSelectElement) {
			let t = v(e);
			for (; e.options.length > 1;) e.remove(1);
			e.selectedIndex = 0, t.selected = !0, w(e);
			return;
		}
		_(r)?.replaceChildren();
		let i = t.getAttribute("list");
		document.getElementById(i ?? "")?.replaceChildren(), t.value = "", n && (n.value = ""), t !== e && (e.value = "");
	},
	destroy(e) {
		let { hidden: t } = h(e), n = t ?? e;
		n.__aioChangeHandler && (n.removeEventListener("change", n.__aioChangeHandler), delete n.__aioChangeHandler), delete e.__onLevelChange, delete e.__isDropdown, e.classList.remove("loading", "error", "active", "selected"), g(e)?.classList.remove("loading", "error");
	}
}, E = [
	"propinsi",
	"propinsi_id",
	"propinsi_name",
	"kota",
	"kota_id",
	"kota_name",
	"kecamatan",
	"kecamatan_id",
	"kecamatan_name",
	"kelurahan",
	"kelurahan_id",
	"kelurahan_name",
	"kodepos",
	"kodepos_id",
	"kodepos_name",
	"latitude",
	"longitude",
	"formatted_address"
];
function D(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.entries(e);
	for (let [e, n] of t) {
		if (!E.includes(e)) return console.error(`Invalid key: "${e}" is not a valid IdAddressDetailKey.`), !1;
		if (!O(e, n)) return console.error(`Invalid value type for key "${e}":`, n), !1;
	}
	return !0;
}
function O(e, t) {
	return t == null ? !0 : e.endsWith("_id") ? typeof t == "number" || typeof t == "string" && t.trim() !== "" && !Number.isNaN(Number(t)) : e.endsWith("_name") ? typeof t == "string" || e === "kodepos_name" && typeof t == "number" : e === "latitude" || e === "longitude" ? typeof t == "number" || typeof t == "string" && t.trim() !== "" && !Number.isNaN(Number(t)) : e === "formatted_address" && typeof t == "string";
}
// packages/components/id-address/IdAddressBuilder.ts
var k = [
	"propinsi",
	"kota",
	"kecamatan",
	"kelurahan",
	"kodepos"
], A = {
	url: null,
	geocode: !1,
	cache: {
		enabled: !0,
		ttlDays: 1,
		prefix: "IdAddressBuilder",
		delay: 0,
		timeout: 1e4
	},
	container: null,
	useAdapter: null,
	headless: !1,
	textContent: {
		loading: "Loading #{level}  ",
		placeholder: "Pilih #{level}",
		notFound: "Tidak menemukan hasil",
		error: "Terjadi kesalahan"
	}
}, j = /* @__PURE__ */ new WeakMap(), M = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakSet(), P = class {
	constructor(t) {
		if (n(this, N), e(this, "_config", void 0), e(this, "adapters", void 0), e(this, "_destroyed", void 0), e(this, "_initialized", void 0), r(this, j, null), r(this, M, !1), e(this, "containerEl", void 0), e(this, "_detail", void 0), e(this, "schema", void 0), e(this, "_listeners", void 0), e(this, "_skipChangeListener", void 0), e(this, "_kodeposRunId", 0), e(this, "_loadedLevels", /* @__PURE__ */ new Set()), e(this, "_levelOrder", void 0), this._config = {
			...A,
			...t,
			cache: {
				...A.cache,
				...t?.cache
			},
			textContent: {
				...A.textContent,
				...t?.textContent
			}
		}, this.adapters = {
			base: p,
			native: f,
			aio: T
		}, this._destroyed = !1, this._initialized = !1, this.containerEl = null, this._detail = {}, this.schema = [], this._listeners = {}, this._skipChangeListener = !1, !this.config.container) throw Error("[IdAddressBuilder] container is required");
		this._levelOrder = [...k];
	}
	registerAdapter(e, t) {
		let n = [
			"setOptions",
			"setSelectedOption",
			"onLevelChange",
			"clear"
		];
		if (!e || typeof e != "string") throw TypeError("[IdAddressBuilder] adapter name must be a non-empty string");
		if (!t || typeof t != "object") throw TypeError(`[IdAddressBuilder] adapter '${e}' must be an object`);
		let r = n.filter((e) => typeof t[e] != "function");
		if (r.length) throw TypeError(`[IdAddressBuilder] adapter '${e}' is missing required method(s): ${r.join(", ")}`);
		this.adapters[e] = t;
	}
	get config() {
		return this._config;
	}
	set config(e) {
		this._config = {
			...this._config,
			...e,
			cache: {
				...this._config.cache,
				...e?.cache
			},
			textContent: {
				...this._config.textContent,
				...e?.textContent
			}
		};
	}
	_levelNodes(e) {
		let t = [...e.querySelectorAll("[data-level]")].filter((e) => e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement), n = /* @__PURE__ */ new Set();
		return t.filter((e) => {
			let t = e.dataset.level ?? "";
			return !n.has(t) && (n.add(t), !0);
		});
	}
	init() {
		if (this._initialized) {
			console.warn("IdAddressBuilder already initialized.");
			return;
		}
		t("./IdAddress.css").catch(() => null), this._initialized = !0, this._destroyed = !1;
		let e = null;
		if (!this.config.url && !this.config.service && typeof this.config.loader != "function") throw Error("[IdAddressBuilder] a loader, service or url is required");
		if (typeof this.config.container == "string") e = document.querySelector(this.config.container);
		else if (this.config.container instanceof HTMLElement) e = this.config.container;
		else throw Error("Invalid Type Container");
		if (!e) throw Error("[IdAddressBuilder] container not found");
		this.containerEl = e;
		let n = [];
		this.config.headless ? (this.config.useAdapter = "base", n = this._levelOrder.map((e) => ({
			dataset: { level: e },
			__virtual: !0
		}))) : n = this._levelNodes(e), this.schema = n.map((e, t) => {
			let n = this.config.useAdapter, r = this.adapters[n] ?? (this.config.headless ? this.adapters.base : this.adapters.native);
			if (!r) throw Error(`[Adapter '${n}' not found]`);
			let i = e.dataset.level, a = i !== "kodepos";
			e.__isDropdown = a, r.init?.(e), r.onLevelChange?.(e);
			let o = {
				el: e,
				name: i,
				adapterName: n,
				adapter: r,
				isDropdown: a,
				getDetail: () => this.detail,
				next: null,
				index: t,
				load: (e = void 0, t = null) => this._loadLevel(o, e, t),
				select: async () => {}
			};
			return o;
		}), this.schema.forEach((e, t) => {
			e.next = this.schema[t + 1] ?? null;
		}), this._bindInternalEvents(), this._loadLevel(this.schema[0], void 0, null).catch((e) => {
			this._throwError(this.schema[0], "Error loading root level:", e);
		});
		let r = this.schema.find((e) => e.name === "kodepos");
		r && this._bindKodeposInputListener(r);
	}
	destroy() {
		if (!this._destroyed) {
			console.log("Destroying IdAddressBuilder..."), this._destroyed = !0, this._initialized = !1, i(M, this) && i(j, this)?.destroy(), a(j, this, null);
			for (let e of this.schema) try {
				let { el: t, adapter: n } = e;
				t?.__kodeposHandler && (t.removeEventListener("change", t.__kodeposHandler), t.removeEventListener("input", t.__kodeposHandler), delete t.__kodeposHandler), delete t.__onLevelChange, delete t.__isDropdown, n?.destroy?.(t);
			} catch (t) {
				console.error(`Destroy failed for schema '${e?.name}':`, t);
			}
			this.schema = [], this._listeners = {}, this._detail = {}, this.containerEl = null, console.log("IdAddressBuilder destroyed.");
		}
	}
	_bindKodeposInputListener(e) {
		let { el: t, name: n } = e;
		if (!this.config.headless) {
			t.removeEventListener("change", t.__kodeposHandler), t.removeEventListener("input", t.__kodeposHandler);
			let r = null;
			t.__kodeposHandler = async (i) => {
				if (this._skipChangeListener) return;
				let a = t.parentElement?.querySelector(".error");
				a && a.classList.remove("error");
				let o = String(i.target?.value ?? "").trim();
				if (!o || i.type === "input" && !/^\d{5}$/.test(o) || o === r) return;
				r = o;
				let s = ++this._kodeposRunId, c = { [`${n}_name`]: Number(o) };
				this._setDetail(c, !0), this.__emitChange("onLevelChanged", {
					schema: e,
					data: c,
					state: "complete"
				}), this._setLevelsState("loading");
				try {
					let t = await this.getDetailByKodepos(o, this.config.geocode);
					if (s !== this._kodeposRunId || this._destroyed) return;
					if (!t || !t[0]) throw Error("Kodepos not found");
					this._setDetail({ [`${n}_id`]: t[0][`${n}_id`] }), this.config.geocode && this.__emitChange("onGeocodeLoaded", {
						schema: e,
						data: t[0],
						state: "complete"
					}), await this._updateLevelsByKodepos(t[0], s);
				} catch (t) {
					if (s !== this._kodeposRunId) return;
					r = null, this._settleLevels(s), this._throwError(e, "Failed lookup detail from kodepos", t instanceof Error ? t : Error(String(t)));
				}
			}, t.addEventListener("change", t.__kodeposHandler), t.addEventListener("input", t.__kodeposHandler);
		}
	}
	async _loadLevel(e, t = void 0, n = null) {
		if (this._destroyed || !e) return;
		let r = e.name;
		if (r !== "propinsi" && !t && n == null) return;
		this.__emitChange("onLevelLoaded", {
			schema: e,
			data: [],
			state: "start",
			complete: (e = "start") => e
		});
		let i = [];
		try {
			if (i = await this.getRegionalData({
				level: r,
				parentId: t
			}), this._destroyed) return;
			if (!i) throw Error(`Failed to fetch ${r}`);
			r === "kodepos" && this.__emitChange("onLevelChanged", {
				schema: e,
				data: { ...i[0] },
				state: "complete",
				complete: () => "complete"
			});
		} catch (t) {
			this._throwError(e, `Failed to fetch ${r}:`, t instanceof Error ? t : Error(String(t)));
			return;
		}
		if (!i || i.length === 0) {
			this.__emitChange("onLevelLoaded", {
				schema: e,
				data: [],
				state: "empty",
				complete: () => "empty",
				onLevelChange: void 0
			});
			return;
		}
		let a = async (t) => {
			try {
				if (!t) {
					this.clearNextLevel(r, !0), this.__emitChange("onLevelChanged", {
						schema: e,
						data: {},
						state: "complete",
						complete: () => "complete"
					});
					return;
				}
				if (!this._skipChangeListener && (this.clearNextLevel(r), this.__emitChange("onLevelChanged", {
					schema: e,
					data: { ...t },
					state: "complete",
					complete: () => "complete"
				}), await this._loadLevel(e.next, t[r + "_id"]), e.next?.name === "kodepos" && this.config.geocode)) {
					let t = await this.getGeocodeLocation(e.getDetail());
					if (this._destroyed) return;
					this.__emitChange("onGeocodeLoaded", {
						schema: e,
						data: t,
						state: "complete"
					});
				}
			} catch (t) {
				this._throwError(e, "Error during cascade onChange", t instanceof Error ? t : Error(String(t)));
			}
		};
		e.select = a, this._loadedLevels.add(r), this.__emitChange("onLevelLoaded", {
			schema: e,
			data: i,
			state: "complete",
			complete: () => "complete",
			onLevelChange: a
		}), n != null && this.__emitChange("onLevelChanged", {
			schema: e,
			data: { [`${r}_id`]: n },
			state: "complete",
			complete: () => "complete"
		});
	}
	async _updateLevelsByKodepos(e = {}, t) {
		this._skipChangeListener = !0;
		try {
			for (let n of this.schema) {
				if (t !== void 0 && t !== this._kodeposRunId) return;
				let r = n.name, i = e[r + "_id"];
				if (i && n.isDropdown) {
					let t = e[`${this._getRelatedLevel(r, !1)}_id`];
					try {
						this._setDetail({
							[r + "_id"]: e[r + "_id"],
							[r + "_name"]: e[r + "_name"]
						}), await this._loadLevel(n, t, i);
					} catch (e) {
						this._throwError(n, "Error during reverse-fill by kodepos", e instanceof Error ? e : Error(String(e)));
					} finally {
						i = null;
					}
				}
			}
		} finally {
			(t === void 0 || t === this._kodeposRunId) && (this._skipChangeListener = !1, this._settleLevels(t));
		}
	}
	_throwError(e, t, n = null) {
		if (console.error(`[${e?.name ?? "unknown"}] ❌`, t, n), !e) return;
		let { el: r, adapter: i } = e;
		if (i?.onError) try {
			i.onError(r, t);
			return;
		} catch (e) {
			console.warn("adapter.onError failed:", e);
		}
		r.classList.add("error");
	}
	clearNextLevel(e, t = !1) {
		let n = this.schema.find((t) => t.name === e);
		t && this._setDetail({
			[`${e}_id`]: null,
			[`${e}_name`]: null
		});
		let r = n?.next;
		if (!this._skipChangeListener) for (; r;) this._setDetail({
			[`${r.name}_id`]: null,
			[`${r.name}_name`]: null
		}), r.adapter.clear?.(r.el), r = r.next;
	}
	_setLevelsState(e) {
		for (let t of this.schema) t.isDropdown && (this._setDetail({
			[`${t.name}_id`]: null,
			[`${t.name}_name`]: null
		}), this._loadedLevels.delete(t.name), e === "loading" ? (this.__emitChange("onLevelLoaded", {
			schema: t,
			data: [],
			state: "start",
			complete: () => "start"
		}), delete t.el.__onLevelChange) : t.adapter.clear?.(t.el));
	}
	_settleLevels(e) {
		if (e === void 0 || e === this._kodeposRunId) for (let e of this.schema) e.isDropdown && (this._loadedLevels.has(e.name) || e.adapter.clear?.(e.el));
	}
	async loadNextLevel(e, t, n = null) {
		let r = this.schema.find((t) => t.name === e);
		if (!r) throw Error(`Level '${e}' not found`);
		return this._loadLevel(r, t, n);
	}
	async getRegionalData(e) {
		return typeof this.config.loader == "function" ? this.config.loader(e) : this._fetchAPI(e);
	}
	async getDetailByKodepos(e, t = !1) {
		return await this.getRegionalData({
			level: "detail",
			kodepos: String(e),
			location: t
		});
	}
	async getGeocodeLocation(e) {
		let t = {
			kodepos: e.kodepos_name,
			kelurahan: e.kelurahan_name,
			kecamatan: e.kecamatan_name,
			kota: e.kota_name,
			propinsi: e.propinsi_name
		};
		return await this._fetchAPI({
			level: "geocode",
			...t
		});
	}
	get detail() {
		for (let e in this._detail) Object.hasOwn(this._detail, e) && this._detail[e] === null && delete this._detail[e];
		return this._detail;
	}
	_setDetail(e, t = !1) {
		if (!D(e)) throw TypeError("Invalid value: expected an IAddressDetail-like object");
		t && (this._detail = {}), this._detail = {
			...this.detail,
			...e
		};
	}
	async _fetchAPI(e) {
		if (this._destroyed) return;
		if (!this.config.service && !this.config.url) throw Error("[IdAddress] No data source configured. Pass a `loader` (preferred), a `service`, or a `url` when constructing the picker.");
		let t = await o(N, this, F).call(this).get(e);
		return t && typeof t == "object" && "data" in t ? t.data : t;
	}
	_getRelatedLevel(e, t = !0) {
		let n = this._levelOrder.indexOf(e), r = n + (t ? 1 : -1);
		return n >= 0 && r >= 0 && r < this._levelOrder.length ? this._levelOrder[r] : null;
	}
	_bindInternalEvents() {
		this.__on("onLevelLoaded", (e, t, n, r) => {
			if (!this._destroyed) try {
				let { el: i, adapter: a } = e, o = r?.onLevelChange;
				a.setOptions?.(i, {
					options: t,
					state: n(),
					onLevelChange: o
				});
			} catch (e) {
				console.error("onLevelLoaded handler failed:", e);
			}
		}), this.__on("onLevelChanged", (e, t) => {
			if (!this._destroyed) try {
				let { el: n, adapter: r, name: i } = e;
				this._skipChangeListener || this._setDetail(t), t?.[`${i}_id`] && n.__isDropdown && r.setSelectedOption?.(n, t[`${i}_id`]);
			} catch (e) {
				console.error("onLevelChanged handler failed:", e);
			}
		});
	}
	__on(e, t) {
		this._listeners[e] || (this._listeners[e] = []), this._listeners[e].push(t);
	}
	__emitChange(e, t = {}) {
		let { schema: n = null, data: r = {}, state: i = "start", complete: a = (e = i) => e, ...o } = t || {}, s = this._listeners?.[e];
		if (s && s.length) for (let t of s) try {
			t(n, r, a, o);
		} catch (t) {
			console.error(`[IdAddressBuilder:_emit] Listener error on '${e}':`, t);
		}
	}
	__emitLevelChange(e, t) {
		this.__emitChange(`${e}Changed`, t), this.__emitChange("onLevelChanged", t), this._setDetail(t?.data);
	}
	onLevelLoaded(e) {
		this.__on("onLevelLoaded", e);
	}
	onLevelChanged(e) {
		this.__on("onLevelChanged", e);
	}
	onGeocodeLoaded(e) {
		this.__on("onGeocodeLoaded", e);
	}
};
function F() {
	return i(j, this) || (a(M, this, !this.config.service), a(j, this, this.config.service ?? new c({
		url: this.config.url ?? "",
		cacheEnabled: this.config.cache?.enabled ?? !0,
		cacheTtlDays: this.config.cache?.ttlDays ?? 1,
		cachePrefix: this.config.cache?.prefix ?? "IdAddressBuilder",
		delay: this.config.cache?.delay ?? 0,
		timeout: this.config.cache?.timeout ?? 1e4
	}))), i(j, this);
}
// packages/components/id-address/IdAddress.FormAdapter.ts
var I = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakMap(), z = class {
	constructor(e) {
		r(this, I, void 0), r(this, L, null), r(this, R, !1), a(I, this, e);
	}
	mount(e) {
		if (i(L, this) || i(I, this).form.querySelectorAll("[data-level]").length <= 1) return;
		let t = i(I, this).config.address;
		t?.loader || t?.url || t?.service ? (a(L, this, new P({
			container: i(I, this).form,
			url: t?.url ?? null,
			loader: t?.loader ?? null,
			service: t?.service ?? null,
			geocode: t?.geocode ?? !1,
			useAdapter: t?.useAdapter ?? null
		})), i(L, this).init()) : i(R, this) || (a(R, this, !0), console.warn("[FormBuilder] Address fields found, but no address source is configured. Set config.address.loader(query) (preferred) or config.address.url."));
	}
	beforeSubmit(e) {
		let t = i(L, this)?.detail;
		if (t) for (let n of Object.keys(t)) {
			if (!n.endsWith("_name")) continue;
			let r = n.replace("_name", "");
			r in e && (e[r] = String(t[n]).toLowerCase());
		}
	}
	destroy() {
		i(L, this)?.destroy(), a(L, this, null);
	}
}, B = {
	id: s.idAddress,
	load: (e) => new z(e),
	destroy: (e) => e.destroy()
};
export { T as IdAddressAdapterAio, p as IdAddressAdapterBase, f as IdAddressAdapterNative, P as IdAddressBuilder, B as idAddressFormAdapter };
