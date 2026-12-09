import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/modules/http-service/HttpService.ts
var t = class {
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
e(t, "slot", "http");
export { t as HttpService };
