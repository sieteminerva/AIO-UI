import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as t, t as n } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
// packages/modules/animations/behaviours/typewriter.ts
var i = class {
	static getCharacters(e) {
		return [...new Intl.Segmenter(document.documentElement.lang || "id", { granularity: "grapheme" }).segment(e)].map((e) => e.segment);
	}
	static sleep(e) {
		return new Promise((t) => setTimeout(t, e));
	}
	static rng(e, t) {
		return Math.floor(Math.random() * (t - e) + e);
	}
	static async _typingInterval(e, t = 1) {
		Array.isArray(e.interval) ? await this.sleep(e.interval[this.rng(0, e.interval.length)] * t) : await this.sleep(e.interval * t);
	}
	static _punctuationRhythm(e, t, n, r) {
		let i = [
			".",
			"!",
			"?"
		], a = [
			",",
			";",
			":"
		];
		if (i.includes(e)) {
			if (!t || t === " " || t === "\n") return {
				pauseMs: r.rewrite ? r.delay / 2 : r.delay,
				swallowNextChar: !1
			};
		} else if (a.includes(e)) {
			let e = t === " ";
			return e && (n.textContent += t), {
				pauseMs: r.delay / 6,
				swallowNextChar: e
			};
		}
		return {
			pauseMs: 0,
			swallowNextChar: !1
		};
	}
	static async _typeOut(e, t, n, r, i = () => !1) {
		for (let a = 0; a < n.length; a++) {
			if (!e.isConnected || i()) return;
			let o = n[a];
			t.textContent += o, await this._typingInterval(r);
			let s = this._punctuationRhythm(o, n[a + 1], t, r);
			if (s.swallowNextChar && a++, s.pauseMs > 0) {
				if (t.classList.remove("tw-writing"), await this.sleep(s.pauseMs), !e.isConnected || i()) return;
				t.classList.add("tw-writing");
			}
		}
	}
	static async _deleteBackwards(e, t, n, r, i = () => !1) {
		if (!r || n.loop) {
			for (t.classList.add("tw-writing"); t.textContent !== "";) {
				if (!e.isConnected || i()) return;
				let r = this.getCharacters(t.textContent);
				r.pop(), t.textContent = r.join(""), await this._typingInterval(n, .1);
			}
			await this.sleep(200);
		} else t.classList.remove("tw-writing");
	}
	static async _typewriterEffect(e, t, n, r, i, a = () => !1) {
		let o = this.getCharacters(n);
		t.textContent = "", t.style.whiteSpace = "normal", t.style.wordBreak = "break-word", t.classList.add("tw-writing"), await this._typeOut(e, t, o, r, a), e.isConnected && !a() && (t.classList.remove("tw-writing"), await this.sleep(r.delay), e.isConnected && !a() && await this._deleteBackwards(e, t, r, i, a));
	}
	static _extractRewriteBlocks(e) {
		let t = new Intl.Segmenter(document.documentElement.lang || "id", { granularity: "sentence" });
		return e.map((e) => {
			let n = (e.textContent || "").trim().replace(/\s+/g, " "), r = [...t.segment(n)].map((e) => e.segment.trim()).filter(Boolean);
			return e.textContent = "", e.style.visibility = "hidden", {
				el: e,
				sentences: r
			};
		});
	}
	static async _rewritePass(e, t, n, r = () => !1) {
		for (let i of t) {
			i.el.style.display = "", i.el.style.visibility = "visible";
			for (let a = 0; a < i.sentences.length; a++) {
				if (!e.isConnected || r()) return;
				let o = i === t[t.length - 1], s = a === i.sentences.length - 1, c = o && s;
				await this._typewriterEffect(e, i.el, i.sentences[a], n, c, r);
			}
			(i !== t[t.length - 1] || n.loop) && (i.el.style.display = "none");
		}
	}
	static async _rewriteEngine(e, t, n, r = () => !1) {
		let i = [...Array.from(e.children)], a = i.length > 0 ? i : [e], o = this._extractRewriteBlocks(a);
		if (t.loop) for (; e.isConnected && !r();) await this._rewritePass(e, o, t, r);
		else await this._rewritePass(e, o, t, r), n();
	}
	static async _loopMultiElement(e, t, n = () => !1) {
		let r = [...Array.from(e.children)].map((e) => e.textContent || ""), i = e.firstElementChild, a = i ? i.tagName.toLowerCase() : "p";
		for (; e.firstChild;) e.removeChild(e.firstChild);
		let o = document.createElement(a);
		for (e.appendChild(o); e.isConnected && !n();) for (let i of r) {
			if (!e.isConnected || n()) break;
			await this._typewriterEffect(e, o, i, t, !1, n);
		}
	}
	static _hasSingleTextNode(e) {
		return e.childNodes.length === 1 && e.childNodes[0].nodeType === Node.TEXT_NODE;
	}
	static async _runSequential(e, t, n, r = () => !1) {
		let i = [...Array.from(e.children)].map((e) => {
			let t = e.textContent || "";
			return e.textContent = "", {
				el: e,
				text: t
			};
		});
		for (let n = 0; n < i.length; n++) {
			if (!e.isConnected || r()) return;
			let a = i[n];
			a.el.textContent = a.text, await this._typewriterEffect(e, a.el, a.text, t, !0, r);
		}
		n();
	}
	static async animate(e, t, n, r = () => !1) {
		let i = t.loop;
		if (e.hasAttribute("data-tw-loop")) {
			let t = e.getAttribute("data-tw-loop");
			if (t === "true") i = !0;
			else if (t === "false") i = !1;
			else {
				let e = parseInt(t || "", 10);
				i = !isNaN(e) && e;
			}
		}
		let a = e.hasAttribute("data-tw-rewrite") ? e.getAttribute("data-tw-rewrite") === "true" : t.rewrite, o = {
			...t,
			loop: i,
			rewrite: a
		};
		e.style.visibility = "visible", o.rewrite ? await this._rewriteEngine(e, o, n, r) : o.loop ? await this._loopMultiElement(e, o, r) : this._hasSingleTextNode(e) || e.children.length === 0 ? (await this._typewriterEffect(e, e, e.textContent || "", o, !0, r), n()) : await this._runSequential(e, o, n, r);
	}
}, a = {
	type: "typewriter",
	animate: ({ node: e, options: t, delay: n, stopped: r, done: a }) => i.animate(e, {
		...t,
		delay: n
	}, () => a(), r)
}, o = class {
	static _toMs(e) {
		return e.endsWith("ms") ? parseFloat(e) : parseFloat(e) * 1e3;
	}
	static _buildSegments(e, t) {
		if (t === "line") {
			if (e.children.length > 0) return [...Array.from(e.children)];
			let t = (e.textContent || "").split("\n").filter((e) => e.trim() !== "");
			e.textContent = "";
			let n = [];
			return t.forEach((t) => {
				let r = document.createElement("p");
				r.textContent = t, e.appendChild(r), n.push(r);
			}), n;
		}
		let n = (e.textContent || "").trim();
		e.textContent = "";
		let r = [...new Intl.Segmenter(document.documentElement.lang || "id", { granularity: "sentence" }).segment(n)].map((e) => e.segment.trim()), i = [];
		return r.forEach((t) => {
			if (t) {
				let n = document.createElement("span");
				n.textContent = t + " ", n.style.display = "inline-block", e.appendChild(n), i.push(n);
			}
		}), i;
	}
	static animate(e, t, n) {
		let r = e.getAttribute("data-stagger-mode") || "sentence", i = this._toMs(t.duration);
		this._buildSegments(e, r).forEach((e, r) => {
			e.style.opacity = "0", e.style.transform = "translateY(15px)", e.animate([{
				opacity: 0,
				transform: "translateY(15px)"
			}, {
				opacity: 1,
				transform: "translateY(0)"
			}], {
				duration: i,
				delay: r * t.delay,
				easing: "cubic-bezier(0.25, 1, 0.5, 1)",
				fill: "forwards"
			}).finished.then(() => {
				e.isConnected && n(e);
			}).catch((e) => {
				e instanceof DOMException && e.name === "AbortError" || console.error("[StaggerFadeBehaviour] Animation failed:", e);
			});
		});
	}
}, s = {
	type: "stagger-fade",
	optionKey: "staggerFade",
	animate: ({ node: e, options: t, done: n }) => {
		o.animate(e, t, (e) => n(e));
	}
}, c = class {
	static async animate(e, t, n) {
		let r = e.getAttribute("data-fade-delay") || "0s";
		e.style.setProperty("--fade-delay", r), e.style.setProperty("--fade-duration", t.duration), e.style.visibility = "visible", e.animate([{
			opacity: 0,
			transform: "translateY(10px)"
		}, {
			opacity: 1,
			transform: "translateY(0)"
		}], {
			duration: 500,
			easing: "ease-out",
			fill: "forwards"
		}).finished.then(() => {
			e.isConnected && n();
		}).catch((e) => {
			e instanceof DOMException && e.name === "AbortError" || console.error("[FadeInBehaviour] Animation failed:", e);
		});
	}
}, l = {
	type: "fade-in",
	optionKey: "fade",
	animate: ({ node: e, options: t, done: n }) => c.animate(e, t, () => n())
}, u = class {
	static sleep(e) {
		return new Promise((t) => setTimeout(t, e));
	}
	static rng(e, t) {
		return Math.floor(Math.random() * (t - e) + e);
	}
	static async animate(e, t, n, r = () => !1) {
		let i = (e.textContent || "").trim();
		e.textContent = "", e.style.opacity = "1";
		let a = t.chars, o = t.speed, s = [...new Intl.Segmenter(document.documentElement.lang || "id", { granularity: "grapheme" }).segment(i)].map((e) => e.segment), c = Array(s.length).fill("");
		for (let t = 0; t < s.length; t++) {
			if (!e.isConnected || r()) return;
			for (let n = 0; n < 12; n++) {
				if (!e.isConnected || r()) return;
				c[t] = a[this.rng(0, a.length)];
				for (let e = t + 1; e < Math.min(t + 3, s.length); e++) c[e] = a[this.rng(0, a.length)];
				e.textContent = c.join(""), await this.sleep(o / 2);
			}
			c[t] = s[t], e.textContent = c.join(""), await this.sleep(o);
		}
		n();
	}
}, d = {
	type: "text-scramble",
	optionKey: "scramble",
	animate: ({ node: e, options: t, stopped: n, done: r }) => u.animate(e, t, () => r(), n)
}, f = class {
	static animate(e) {
		let t = parseInt(e.textContent || "", 10) || 0;
		e.setAttribute("data-target-number", String(t));
	}
}, p = {
	type: "count-up",
	animate: ({ node: e, done: t }) => {
		f.animate(e), t();
	}
}, m = class {
	static async animate(e, t, n, r = () => !1) {
		let i = e.getAttribute("data-duration"), a = i === null ? NaN : parseInt(i, 10), o = Number.isFinite(a) ? a : Number(t.duration) || 500, s = Number.isFinite(o) ? Math.max(0, o) : 0;
		window.setTimeout(() => {
			if (r()) return;
			if (!e.isConnected) {
				n();
				return;
			}
			let i = Math.max(200, parseInt(String(t.instantRevealDelayTime ?? 200), 10) || 200);
			e.classList.remove("anim-placeholder-active"), (() => {
				let n = e.getAttribute("data-anim-hold-opacity");
				n !== null && (n.trim() === "" ? t.restoreFallbackOpacity !== void 0 && String(t.restoreFallbackOpacity).trim() !== "" ? e.style.opacity = String(t.restoreFallbackOpacity) : e.style.removeProperty("opacity") : e.style.opacity = n);
			})(), e.removeAttribute("data-anim-hold-opacity"), e.getAttribute("animation") === "loading-placeholder" && e.removeAttribute("animation"), window.setTimeout(() => {
				e.style.removeProperty("transition");
			}, i), n();
		}, s);
	}
}, h = [
	a,
	s,
	l,
	d,
	p,
	{
		type: "loading-placeholder",
		optionKey: "loadingPlaceholder",
		animate: ({ node: e, options: t, stopped: n, done: r }) => m.animate(e, t, () => r(), n)
	}
], g = h.map((e) => e.type);
function _(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		if (!n?.type) throw Error("[animations] A behaviour definition is missing its `type`.");
		if (t.has(n.type)) throw Error(`[animations] Duplicate animation behaviour: "${n.type}".`);
		t.set(n.type, n);
	}
	return t;
}
// packages/modules/animations/Animations.ts
var v = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = class {
	constructor(n = {}) {
		e(this, "globalDelay", void 0), e(this, "config", void 0), e(this, "records", /* @__PURE__ */ new Map()), e(this, "scopes", /* @__PURE__ */ new Map()), e(this, "mutationObserver", null), e(this, "viewObserver", null), t(this, v, void 0), t(this, y, /* @__PURE__ */ new Set()), t(this, b, null), r(v, this, _([...h, ...n.behaviours ?? []])), this.globalDelay = n.delay ?? 500, this.config = {
			typewriter: {
				loop: n.typewriter?.loop ?? !1,
				interval: n.typewriter?.interval ?? 30,
				delay: n.typewriter?.delay ?? this.globalDelay,
				rewrite: n.typewriter?.rewrite ?? !1
			},
			fade: { duration: n.fade?.duration ?? "0.5s" },
			staggerFade: {
				delay: n.staggerFade?.delay ?? 5e3,
				duration: n.staggerFade?.duration ?? "0.6s"
			},
			scramble: {
				chars: n.scramble?.chars ?? "!<>-_\\/[]{}—=+*^?#________",
				speed: n.scramble?.speed ?? 40
			},
			loadingPlaceholder: { duration: n.loadingPlaceholder?.duration ?? this.globalDelay },
			...n
		}, this._observeMutations();
	}
	init(e = document.body) {
		return this.scan(e), this;
	}
	use(e) {
		if (!e?.type) throw Error("[AnimationsService] A behaviour definition is missing its `type`.");
		return n(v, this).set(e.type, e), this;
	}
	get types() {
		return [...n(v, this).keys()];
	}
	scan(e = document.body) {
		if (!e || typeof e.querySelectorAll != "function") return [];
		let t = [];
		return e instanceof HTMLElement && e.hasAttribute("animation") && t.push(e), t.push(...Array.from(e.querySelectorAll("[animation]"))), t.forEach((e) => this.mount(e)), this.scopes.forEach((e, t) => {
			this._inViewport(t) && this._startScope(t);
		}), t.forEach((e) => {
			let t = this.records.get(e);
			t && !t.chained && this._inViewport(e) && this.trigger(e);
		}), t;
	}
	mount(e) {
		if (this.records.has(e)) return;
		let t = e.getAttribute("animation") || "";
		if (!n(v, this).has(t)) {
			console.warn(`[AnimationsService] Unknown animation type: "${t}"`);
			return;
		}
		let r = e.getAttribute("animation-chain") === "true", i = e.getAttribute("animated-once") === "true", a = this._scope(e), o = {
			opacity: e.style.opacity,
			pointerEvents: e.style.pointerEvents,
			html: e.innerHTML,
			text: e.textContent || ""
		}, s = {
			node: e,
			type: t,
			chained: r,
			once: i,
			played: !1,
			scope: a,
			state: r ? "waiting" : "idle",
			snapshot: o,
			controller: new AbortController()
		};
		if (r) {
			let n = this.scopes.get(a);
			n || (n = [], this.scopes.set(a, n)), n.includes(e) || (n.push(e), n.sort((e, t) => e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)), n.indexOf(e) > 0 && t !== "fade-in" && t !== "typewriter" && (e.style.opacity = "0", e.style.pointerEvents = "none");
		}
		this.records.set(e, s), this.observe(e);
	}
	unmount(e) {
		let t = this.records.get(e);
		if (t) {
			if (this.stop(e), t.chained) {
				let n = this.scopes.get(t.scope);
				if (n) {
					let r = n.indexOf(e);
					r !== -1 && n.splice(r, 1), n.length === 0 && (this.scopes.delete(t.scope), this.viewObserver?.unobserve(t.scope));
				}
			} else this.viewObserver?.unobserve(e);
			this.records.delete(e);
		}
	}
	observe(e) {
		this._ensureViewObserver();
		let t = this.records.get(e);
		t && (t.chained ? this.viewObserver?.observe(t.scope) : this.viewObserver?.observe(e));
	}
	unobserve(e) {
		if (!this.viewObserver) return;
		let t = this.records.get(e);
		this.viewObserver.unobserve(t?.chained ? t.scope : e);
	}
	trigger(e) {
		let t = this.records.get(e);
		if (!t || t.once && t.played) return;
		let r = n(v, this).get(t.type);
		if (!r) return;
		t.state === "running" && this.stop(e), t.state = "running", t.played = !0, t.controller = new AbortController();
		let i = t.controller.signal;
		this._release(e, t.snapshot);
		let a = () => i.aborted || !e.isConnected, o = !1, s = {
			node: e,
			options: this._optionsOf(r),
			delay: this._delay(e),
			signal: i,
			stopped: a,
			done: (n) => {
				o || t.state !== "running" || (o = !0, t.state = "done", this._dispatch(n ?? e, "animation:done"), t.chained && this.next(t.scope));
			}
		};
		try {
			let e = r.animate(s);
			e && typeof e.catch == "function" && e.catch((e) => {
				a() || console.error(`[AnimationsService] Behaviour "${t.type}" failed:`, e);
			});
		} catch (e) {
			console.error(`[AnimationsService] Behaviour "${t.type}" failed:`, e), t.state = "idle";
		}
	}
	next(e) {
		let t = this.scopes.get(e);
		if (!t || t.length === 0) return;
		let n = t.find((e) => {
			let t = this.records.get(e);
			return t && (t.state === "waiting" || t.state === "idle");
		});
		n ? this.trigger(n) : this._dispatch(e, "animation:scope-done");
	}
	stop(e) {
		let t = this.records.get(e);
		t && (t.controller.abort(), t.state === "running" && (t.state = "idle"), typeof e.getAnimations == "function" && e.getAnimations().forEach((e) => e.cancel()));
	}
	reset(e) {
		e ? e instanceof HTMLElement && this.records.has(e) ? this._resetNode(e) : this.records.forEach((t, n) => {
			(e.contains(n) || e === n) && this._resetNode(n);
		}) : this.records.forEach((e, t) => this._resetNode(t));
	}
	clear(e) {
		this.reset(e);
	}
	release(e = document.body) {
		e && typeof e.querySelectorAll == "function" && e.querySelectorAll("[animation=\"loading-placeholder\"]").forEach((e) => this.trigger(e));
	}
	releaseLoadingPlaceholders(e = document.body) {
		this.release(e);
	}
	destroy() {
		this.mutationObserver && (this.mutationObserver.disconnect(), this.mutationObserver = null), this.viewObserver && (this.viewObserver.disconnect(), this.viewObserver = null), this.records.forEach((e, t) => {
			e.controller.abort(), this.stop(t);
		}), n(b, this) !== null && (cancelAnimationFrame(n(b, this)), r(b, this, null)), n(y, this).clear(), this.records.clear(), this.scopes.clear();
	}
	_ensureViewObserver() {
		this.viewObserver || (this.viewObserver = new IntersectionObserver((e) => {
			e.forEach((e) => {
				let t = e.target;
				if (t.isConnected) {
					if (e.isIntersecting) {
						this.scopes.has(t) && this._startScope(t);
						let e = this.records.get(t);
						e && !e.chained && e.state === "idle" && this.trigger(t);
					} else this.records.has(t) && this.reset(t);
				}
			});
		}, { threshold: 0 }));
	}
	_startScope(e) {
		let t = this.scopes.get(e);
		t && t.length !== 0 && (t.some((e) => this.records.get(e)?.state === "running") || t.every((e) => this.records.get(e)?.state === "done") || this.next(e));
	}
	_resetNode(e) {
		let t = this.records.get(e);
		t && (t.once && t.played || (this.stop(e), t.chained ? (t.state = "waiting", e.style.opacity = "0", e.style.pointerEvents = "none") : (t.state = "idle", t.snapshot.opacity === "" ? e.style.removeProperty("opacity") : e.style.opacity = t.snapshot.opacity, t.snapshot.pointerEvents === "" ? e.style.removeProperty("pointer-events") : e.style.pointerEvents = t.snapshot.pointerEvents), t.type === "typewriter" && t.snapshot.html !== void 0 ? (e.innerHTML = t.snapshot.html, e.classList.remove("tw-writing")) : t.type === "text-scramble" && t.snapshot.text !== void 0 && (e.textContent = t.snapshot.text), e.style.removeProperty("visibility")));
	}
	_release(e, t) {
		t.pointerEvents === "" ? e.style.removeProperty("pointer-events") : e.style.pointerEvents = t.pointerEvents, t.opacity === "" ? e.style.removeProperty("opacity") : e.style.opacity = t.opacity;
	}
	_scope(e) {
		return e.closest("fieldset, form, section, article, dialog, aside, header, footer, main, [data-animation-scope]") || document.body;
	}
	_inViewport(e) {
		let t = e.getBoundingClientRect();
		return t.bottom > 0 && t.right > 0 && t.top < (window.innerHeight || document.documentElement.clientHeight) && t.left < (window.innerWidth || document.documentElement.clientWidth) && t.width > 0 && t.height > 0;
	}
	_delay(e) {
		if (!e.hasAttribute("data-delay")) return this.globalDelay;
		let t = parseInt(e.getAttribute("data-delay") || "", 10);
		return Number.isFinite(t) ? t : this.globalDelay;
	}
	_optionsOf(e) {
		let t = e.optionKey ?? e.type, n = this.config[t];
		return {
			...e.defaults ?? {},
			...n ?? {}
		};
	}
	_dispatch(e, t, n) {
		let r = new CustomEvent(t, {
			bubbles: !0,
			composed: !0,
			detail: {
				origin: e,
				...n
			}
		});
		e.dispatchEvent(r);
	}
	_observeMutations() {
		this.mutationObserver = new MutationObserver((e) => {
			e.forEach((e) => {
				e.removedNodes.forEach((e) => {
					e instanceof HTMLElement && (this.records.has(e) && this.unmount(e), e.querySelectorAll("[animation]").forEach((e) => {
						this.unmount(e);
					}));
				}), e.addedNodes.forEach((e) => {
					e instanceof HTMLElement && this._queueScan(e);
				});
			});
		}), this.mutationObserver.observe(document.body, {
			childList: !0,
			subtree: !0
		});
	}
	_queueScan(e) {
		n(y, this).add(e), n(b, this) === null && r(b, this, requestAnimationFrame(() => {
			r(b, this, requestAnimationFrame(() => {
				r(b, this, null);
				let e = [...n(y, this)];
				n(y, this).clear(), e.forEach((e) => {
					e.isConnected && this.scan(e);
				});
			}));
		}));
	}
};
e(x, "slot", "animation");
export { h as ANIMATION_BEHAVIOURS, g as ANIMATION_TYPES, x as AnimationsService, _ as indexBehaviours };
