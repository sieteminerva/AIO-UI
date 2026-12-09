import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as t, t as n } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
// packages/modules/dom-renderer/src/DOMRenderer.ts
var r = /* @__PURE__ */ new Map(), i = () => ({
	register: (e, t, n) => r.set(`${e}:${t}`, n),
	unregister: (e, t) => r.delete(`${e}:${t}`)
});
function a(e, t = "", n = "", r) {
	let i = t || "", a = `${e}${n ? "-" + n : ""}`, o = i ? `${i}:${a}` : a;
	return {
		tree: {
			scope: i,
			key: a,
			template: r || a,
			parent: null,
			children: []
		},
		key: o
	};
}
function o(e, t, n) {
	if (!e || !t) return;
	let r = t.map((e) => ({
		...e,
		relations: e?.relations ? {
			...e.relations,
			children: e.relations.children ? [...e.relations.children] : []
		} : null
	}));
	e.getMetadata = (e) => {
		if (!e) return r;
		let t = e.scopeId ?? "", n = e.parentKey ?? null, i = /* @__PURE__ */ new Map();
		return r.forEach((e) => {
			let n = e.relations || {}, r = a(n.key, n.scope).key, o = a(n.key, t).key;
			i.set(r, o);
		}), r.forEach((e) => {
			let r = e.relations || {}, o = a(r.key, r.scope).key, s = i.get(o) || a(r.key, t).key;
			e.relations || (e.relations = {}), e.relations.scope = t, e.relations.template = r.template || r.key, r.parent === null || r.parent === void 0 || r.parent === "" ? e.relations.parent = n : r.parent && (e.relations.parent = i.get(r.parent) || r.parent);
			let c = Array.isArray(r.children) ? r.children : [];
			e.relations.children = c.map((e) => i.get(e) || e), e.relations.key = s;
		}), r;
	};
}
function s(e, t) {
	if (t && typeof t == "object") for (let [n, r] of Object.entries(t)) r != null && e.setAttribute(n, String(r));
}
function c(e, t) {
	if (Array.isArray(t)) for (let n of t) n && typeof n == "object" && n.name && (typeof n.value == "function" && n.name.startsWith("on") ? e[n.name] = n.value : e.setAttribute(n.name, n.value));
}
var l = /* @__PURE__ */ new WeakMap(), u = class {
	constructor(n) {
		e(this, "config", void 0), t(this, l, /* @__PURE__ */ new Map()), e(this, "records", []);
		let r = {
			selectors: {
				container: {
					tagName: "main",
					name: "page",
					className: "page"
				},
				grid: {
					tagName: "div",
					isClass: !0,
					name: "grid",
					className: "grid"
				},
				row: {
					tagName: "div",
					isClass: !0,
					name: "row",
					className: "row"
				},
				column: {
					tagName: "div",
					isClass: !0,
					name: "column",
					className: "column"
				}
			},
			separator: {
				id: "#",
				class: ".",
				ignored: "$",
				include: "-"
			}
		};
		this.config = {
			...r,
			...n,
			selectors: {
				...r.selectors,
				...n?.selectors
			}
		};
	}
	parseKey(e) {
		let { id: t, class: n, ignored: r } = this.config.separator, i = e.includes(r) ? e.split(r)[0] : e, a = {}, o = /\[\s*([a-zA-Z0-8_-]+)\s*=\s*['"]?([^'"]*)['"]?\s*\]/g, s;
		for (; (s = o.exec(i)) !== null;) {
			let e = s[1];
			a[e] = s[2];
		}
		i = i.replace(/\[[^\]]*\]/g, "");
		let c = t.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), l = n.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), u = i.match(RegExp(`^([^${c}${l}]+)`)), d = u ? u[1] : "div", f = i.match(RegExp(`${c}([^${c}${l}]+)`)), p = f ? f[1] : void 0, m = RegExp(`${l}([^${c}${l}]+)`, "g"), h = [], g;
		for (; (g = m.exec(i)) !== null;) h.push(g[1]);
		return {
			id: p,
			classNames: h,
			baseName: d.replace(/-/g, " "),
			parsedAttrs: a
		};
	}
	render(e, t, n, r) {
		let i = document.createDocumentFragment();
		this.records = [], this.buildStructure(e, i, t, n, {
			scopeId: r?.scopeId || "",
			parentKey: r?.parentKey || null,
			pathMap: /* @__PURE__ */ new Map()
		});
		let a;
		return i.childNodes.length === 1 && i.firstChild instanceof HTMLElement ? a = i.firstChild : (a = document.createElement("div"), a.appendChild(i)), o(a, this.records, ""), a;
	}
	buildStructure(e, t, n, r, i = {
		scopeId: "",
		parentKey: null,
		pathMap: /* @__PURE__ */ new Map()
	}) {
		let o = /* @__PURE__ */ new Map();
		for (let [s, c] of Object.entries(e)) {
			if (!c || typeof c != "object") continue;
			let l = s.split(">"), u = l.length > 1, d = u ? l[l.length - 1] : s, { id: f, classNames: p, baseName: m, parsedAttrs: h } = this.parseKey(d);
			if (u) {
				let t = e[l.slice(0, -1).join(">")];
				if (t && (t.isArray || s.includes("$isArray"))) continue;
			}
			let g = s;
			!c.builder && (c.content instanceof HTMLElement || c.isRoot) && (g = c.content instanceof HTMLElement ? c.content.tagName.toLowerCase() : m);
			let _ = a(g, i.scopeId, "", s).key, v = globalThis.ElementCreatedEventBus?.relay?.(_), y = v || this.nodeFactory(m, c);
			if (v && y.replaceChildren(), typeof c.builder == "string" && c.isRoot === !0 && typeof c.onCreated != "function" && r) {
				let e = r(c.builder, c);
				e && e !== y ? y = e : e || c.builder;
			}
			this.attributeProcessor(y, c, f, p, h);
			let b = a(g, i.scopeId, "", s), x = b.key, S = i.parentKey;
			if (u) {
				let e = l.slice(0, -1).join(">");
				S = i.pathMap.get(e) || i.parentKey;
			}
			if (b.tree.parent = S, i.pathMap.set(s, b.key), this.attachMetadata(x, y, c, b.tree), this.mountHandler(x, y, b.tree), this.contentEvaluator(y, c, n, r, {
				scopeId: i.scopeId,
				parentKey: x,
				pathMap: i.pathMap
			}), o.set(s, y), u) {
				let e = l.slice(0, -1).join(">"), t = o.get(e);
				if (t) {
					t.appendChild(y);
					continue;
				}
			}
			let C = [
				"content",
				"onCreated",
				"onDestroy",
				"builder",
				"attrs",
				"attributes",
				"isRoot",
				"isArray",
				"config",
				"selectors",
				"options"
			], w = Object.keys(c).filter((e) => !C.includes(e));
			if (w.length > 0) {
				let e = document.createDocumentFragment(), t = {};
				for (let e of w) t[e] = c[e];
				this.buildStructure(t, e, n, r, {
					scopeId: i.scopeId,
					parentKey: x,
					pathMap: i.pathMap
				}), y.appendChild(e);
			}
			this.lifecycleManager(y, c, n, r), t.appendChild(y);
		}
	}
	attachMetadata(e, t, n, r) {
		let i = `${t.tagName ? t.tagName.toLowerCase() : "div"}${t.id ? `#${t.id}` : ""}${t.className && typeof t.className == "string" ? `.${t.className.trim().split(/\s+/).filter(Boolean).join(".")}` : ""}`, s = typeof n?.builder == "string" ? n.builder : null, c = !!s && !!n?.isRoot, l = e, u = c ? `@${s}` : null, d = {
			key: e,
			element: t,
			payload: null,
			relations: r
		};
		d.relations && (c ? (d.relations.key = i, d.relations.template = u || d.relations.template || i) : d.relations.template = d.relations.template || d.relations.key), this.records.push(d);
		let f = n.builder && n.content && typeof n.content.getMetadata == "function" ? n.content : c && typeof t.getMetadata == "function" ? t : null;
		if (f) {
			let t = f.getMetadata({
				scopeId: r.scope,
				parentKey: l
			});
			if (t && t.length > 0) {
				let n = t.find((e) => !e || !e.relations ? !1 : e.relations.key === u || e.relations.parent === null) || t[0], i = Array.isArray(n?.relations?.children) ? [...n.relations.children] : [];
				d.relations && (d.relations.children = i, d.payload = n?.payload ?? d.payload), t.forEach((t) => {
					if (!t) return;
					let i = t?.relations?.scope || r.scope || "", o = a(t?.relations?.key || t?.relations?.template || "", i).key;
					if (t === n || t.relations?.key === u) t.relations.scope = i, t.relations.parent = e, t.relations.key = e, t.relations.template = u || t.relations.template || t.relations.key;
					else if (this.records.some((e) => e.element === t.element) || this.records.push(t), t.relations.parent === e || t.relations.parent === null) {
						t.relations.scope = i, t.relations.parent = t.relations.parent || e, t.relations.template = t.relations.template || t.relations.key;
						let n = d.relations;
						n.children || (n.children = []), n.children.includes(o) || (n.children.push(o), console.log(n.children), console.log(`📌 [JIT Emitter Bridge -> Connected]: Linked dynamic builder "${o}" into static parent trunk "${l}"`));
					}
				});
			}
		}
		o(t, this.records);
		let p = r?.parent;
		if (p) {
			let e = this.records.find((e) => a(e.relations?.key || "", e.relations?.scope || "").key === p);
			e && e.relations && (e.relations.children || (e.relations.children = []), e.relations.children.includes(l) || e.relations.children.push(l));
		}
	}
	mountHandler(e, t, n) {
		t.mount = (r) => {
			if (!r) return;
			let i = r.element || (r instanceof HTMLElement ? r : null);
			i && (t.appendChild(i), r.metadata && r.metadata.records && r.metadata.records.forEach((t) => {
				if (t.relations && t.relations.parent === null) {
					let r = a(t.relations.template || t.relations.key || "", t.relations.scope || "").key;
					t.relations.parent = e, n?.children && !n.children.includes(r) && (n.children.push(r), console.log(`🚀 [JIT .mount Link]: Fast-linked dynamic child node "${r}" into trunk "${e}"`));
				}
			}));
		};
	}
	nodeFactory(e, t) {
		return t.content instanceof HTMLElement ? t.content : e ? document.createElement(e) : document.createElement("div");
	}
	attributeProcessor(e, t, n, r, i) {
		if (n && !e.id && (e.id = n), r.length > 0) {
			let t = e.className ? e.className.trim().split(/\s+/) : [], n = new Set([...t, ...r].filter(Boolean));
			e.className = Array.from(n).join(" ");
		}
		s(e, i), s(e, t.attrs), c(e, t.attributes);
	}
	lifecycleManager(e, t, r, a) {
		typeof t.onCreated == "function" && t.onCreated(e, (e) => r ? r(e) : null, (e, t) => a ? a(e, t) : null, {
			register: (e, t, n) => {
				console.log(`[DOMRenderer Lifecycle] Manual template registration triggered for token: "${t}"`), i().register(e, t, n);
			},
			unregister: (e, t) => {
				i().unregister(e, t);
			}
		}), typeof t.onDestroy == "function" && n(l, this).set(e, t.onDestroy);
	}
	contentEvaluator(e, t, n, r, i = {
		scopeId: "page",
		parentKey: null,
		pathMap: /* @__PURE__ */ new Map()
	}) {
		if (t.content === void 0 || t.builder) return;
		let a = t.content, o = i.parentKey;
		if (a instanceof Node) a !== e && !e.contains(a) && e.appendChild(a);
		else if (Array.isArray(a)) {
			let t = document.createDocumentFragment();
			a.forEach((e) => {
				e && typeof e == "object" && this.buildStructure(e, t, n, r, {
					scopeId: i.scopeId,
					parentKey: o,
					pathMap: i.pathMap
				});
			}), e.appendChild(t);
		} else if (typeof a == "object" && a) {
			let t = document.createDocumentFragment();
			this.buildStructure(a, t, n, r, {
				scopeId: i.scopeId,
				parentKey: o,
				pathMap: i.pathMap
			}), e.appendChild(t);
		} else e.insertAdjacentHTML("afterbegin", a);
	}
	unmount(e) {
		n(l, this).forEach((t, r) => {
			if (e.contains(r) || e === r) {
				try {
					t(r);
				} catch (e) {
					console.error("Failed to execute onDestroy lifecycle hook:", e);
				}
				n(l, this).delete(r);
			}
		}), e.parentNode && e.parentNode.removeChild(e);
	}
};
e(u, "slot", "renderer");
// packages/modules/dom-renderer/src/Inspect.ts
function d(e) {
	let t = e?.getMetadata?.() ?? [];
	return {
		html: e ? e.outerHTML : "",
		records: t,
		nodeCount: t.length
	};
}
export { u as DOMRenderer, d as inspectPage };
