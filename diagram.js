import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/diagram/engines/sequence.ts
var o = "[A-Za-z0-9_.]+";
function s(e) {
	let t = [], n = /* @__PURE__ */ new Map(), r = [], i = (e, r) => {
		let i = n.get(e);
		if (i) {
			r?.trim() && (i.label = r.trim());
			return;
		}
		let a = {
			id: e,
			label: r?.trim() || e
		};
		n.set(e, a), t.push(a);
	}, a = RegExp(`^participant\\s+(${o})(?:\\s+as\\s+(.+))?$`, "i"), s = RegExp(`^(${o})\\s*(-->>|->>|-->|->)\\s*(${o})\\s*:\\s*(.*)$`);
	for (let t of e) {
		let e = t.trim();
		if (!e || e.startsWith("%%") || /^sequenceDiagram\b/i.test(e)) continue;
		let n = e.match(a);
		if (n) {
			i(n[1], n[2]);
			continue;
		}
		let o = e.match(s);
		if (!o) continue;
		let [, c, l, u, d] = o;
		if (i(c), i(u), r.push({
			from: c,
			to: u,
			text: d.trim(),
			dashed: l.startsWith("--")
		}), r.length >= 400) break;
	}
	return {
		participants: t,
		messages: r
	};
}
// packages/components/diagram/engines/flowchart.ts
var c = /^(?:graph|flowchart)\s+(TD|TB|LR|RL)\b/i, l = /^([A-Za-z0-9_.]+)\s*(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?$/;
function u(e) {
	let t = "TD", n = /* @__PURE__ */ new Map(), r = [], i = [], a = (e, t, i) => {
		let a = n.get(e);
		a ? (t !== void 0 && (a.label = t), i && (a.shape = i)) : (n.set(e, {
			id: e,
			label: t ?? e,
			shape: i ?? "rect"
		}), r.push(e));
	};
	for (let r of e) for (let e of r.split(";")) {
		let r = e.trim();
		if (!r || r.startsWith("%%")) continue;
		let o = r.match(c);
		if (o && (t = o[1].toUpperCase().startsWith("L") ? "LR" : "TD", r = r.slice(o[0].length).trim(), !r)) continue;
		let s = r.split("-->"), l = null;
		for (let e = 0; e < s.length; e++) {
			let t = s[e].trim(), r;
			if (e > 0) {
				let e = t.match(/^\|([^|]*)\|\s*(.*)$/);
				e && (r = e[1].trim() || void 0, t = e[2].trim());
			}
			let o = d(t);
			if (o && (a(o.id, o.label, o.shape), l && i.push({
				from: l,
				to: o.id,
				label: r
			}), l = o.id, n.size >= 400)) break;
		}
	}
	return {
		direction: t,
		nodes: r.map((e) => n.get(e)),
		edges: i
	};
}
function d(e) {
	let t = e.match(l);
	if (!t) return null;
	let [, n, r, i, a] = t;
	return r === void 0 ? i === void 0 ? a === void 0 ? { id: n } : {
		id: n,
		label: a.trim() || n,
		shape: "decision"
	} : {
		id: n,
		label: i.trim() || n,
		shape: "rounded"
	} : {
		id: n,
		label: r.trim() || n,
		shape: "rect"
	};
}
// packages/components/diagram/engines/gantt.ts
var f = /^(.+?)\s*:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
function p(e) {
	let t, n = [];
	for (let r of e) {
		let e = r.trim();
		if (!e || e.startsWith("%%") || /^gantt\b/i.test(e)) continue;
		let i = e.match(/^title\s+(.+)$/i);
		if (i) {
			t = i[1].trim();
			continue;
		}
		if (/^section\s+/i.test(e)) continue;
		let a = e.match(f);
		if (!a) continue;
		let o = Number(a[2]), s = Number(a[3]);
		if (Number.isFinite(o) && Number.isFinite(s) && (n.push({
			name: a[1].trim(),
			start: Math.min(o, s),
			end: Math.max(o, s)
		}), n.length >= 400)) break;
	}
	let r = Math.max(1, ...n.map((e) => e.end));
	return {
		title: t,
		tasks: n,
		max: r
	};
}
// packages/components/diagram/Diagram.engine.ts
var m = [
	"file-structure",
	"sequence",
	"flowchart",
	"gantt"
], h = 2e3;
function g(e) {
	return typeof e == "string" ? { source: e } : !e || typeof e != "object" ? { source: "" } : {
		source: typeof e.source == "string" ? e.source : "",
		type: _(e.type) ? e.type : void 0,
		caption: typeof e.caption == "string" && e.caption.trim() ? e.caption.trim() : void 0
	};
}
function _(e) {
	return typeof e == "string" && m.includes(e);
}
function v(e) {
	let t = (e.replace(/^\uFEFF/, "").split(/\r?\n/).map((e) => e.trim()).find((e) => e && !e.startsWith("%%")) ?? "").toLowerCase();
	return t.startsWith("sequencediagram") ? "sequence" : /^(graph|flowchart)\b/.test(t) ? "flowchart" : t === "gantt" || t.startsWith("gantt ") ? "gantt" : "file-structure";
}
function y(e, t) {
	let n = e.split(/\r?\n/).slice(0, h);
	try {
		switch (t) {
			case "file-structure": return {
				type: t,
				entries: ee(n)
			};
			case "sequence": return {
				type: t,
				...s(n)
			};
			case "flowchart": return {
				type: t,
				...u(n)
			};
			case "gantt": return {
				type: t,
				...p(n)
			};
		}
	} catch {}
	return {
		type: "file-structure",
		entries: []
	};
}
function ee(e) {
	let t = [];
	for (let n of e) {
		if (!n.trim()) continue;
		let e = n.replace(/\t/g, "  "), r = e.length - e.trimStart().length, i = e.trim(), a = i.indexOf("#"), o;
		if (a === 0 || (a > 0 && (o = i.slice(a + 1).trim() || void 0, i = i.slice(0, a).trim()), !i)) continue;
		let s = i.endsWith("/"), c = (s ? i.slice(0, -1) : i).trim();
		if (c && (t.push({
			indent: r,
			name: c,
			folder: s,
			comment: o
		}), t.length >= 400)) break;
	}
	let n = te(t.map((e) => e.indent)), r = [], i = [];
	for (let e of t) {
		let t = n ? Math.floor(e.indent / n) : 0, a = {
			name: e.name,
			folder: e.folder,
			comment: e.comment,
			children: []
		};
		for (; i.length && i[i.length - 1].level >= t;) i.pop();
		let o = i[i.length - 1];
		(o ? o.entry.children : r).push(a), i.push({
			level: t,
			entry: a
		});
	}
	return r;
}
function te(e) {
	let t = 0;
	for (let n of e) n > 0 && (t === 0 || n < t) && (t = n);
	return t;
}
// packages/components/diagram/renderers/dom-tree.ts
function b(e, t) {
	let n = t.html("ul", "diagram-tree");
	for (let r of e) n.appendChild(ne(r, t));
	return n;
}
function ne(e, t) {
	let n = t.html("li", `diagram-tree-item ${e.folder ? "folder" : "file"}`), r = t.html("span", `diagram-tree-icon ${e.folder ? "folder" : "file"}`);
	r.setAttribute("aria-hidden", "true"), n.appendChild(r);
	let i = t.html("span", "diagram-tree-name");
	if (i.appendChild(t.text(e.name)), n.appendChild(i), e.comment) {
		let r = t.html("span", "diagram-tree-comment");
		r.appendChild(t.text(e.comment)), n.appendChild(r);
	}
	return e.folder && e.children.length && n.appendChild(b(e.children, t)), n;
}
// packages/components/diagram/renderers/svg-sequence.ts
var x = 40, S = 220, re = 30, C = 38, w = 16, T = 132, E = 0;
function D(e, t) {
	let n = e.participants.length ? e.participants : [{
		id: "?",
		label: "?"
	}], r = new Map(n.map((e, t) => [e.id, t])), i = 80 + (n.length - 1) * S, a = 108 + Math.max(e.messages.length - 1, 0) * C + C / 2 + w, o = t.svg("svg", {
		viewBox: `0 0 ${i} ${a}`,
		class: "diagram-svg",
		role: "img",
		"aria-label": "Sequence diagram"
	}), s = `diagram-sequence-arrow-${++E}`;
	o.appendChild(ae(t, s));
	let c = (e) => x + (r.get(e) ?? 0) * S;
	for (let e of n) {
		let n = c(e.id), r = t.svg("rect", {
			x: n - T / 2,
			y: x,
			width: T,
			height: re,
			rx: 6,
			class: "diagram-node"
		});
		o.appendChild(r), o.appendChild(O(t, n, 59, e.label, "diagram-text", "middle")), o.appendChild(t.svg("line", {
			x1: n,
			y1: 70,
			x2: n,
			y2: a - w,
			class: "diagram-lifeline"
		}));
	}
	return e.messages.forEach((e, n) => {
		let r = 108 + n * C;
		o.appendChild(ie(t, e, r, c(e.from), c(e.to), s));
	}), o;
}
function ie(e, t, n, r, i, a) {
	let o = e.svg("g");
	if (r === i) {
		let i = `M ${r} ${n - 8} h 36 v 18 h -36`;
		return o.appendChild(e.svg("path", {
			d: i,
			class: "diagram-edge",
			"marker-end": `url(#${a})`
		})), o.appendChild(O(e, r + 44, n - 4, t.text, "diagram-label", "start")), o;
	}
	return o.appendChild(e.svg("line", {
		x1: r,
		y1: n,
		x2: i,
		y2: n,
		class: "diagram-edge",
		"marker-end": `url(#${a})`,
		...t.dashed ? { "stroke-dasharray": "5 4" } : {}
	})), o.appendChild(O(e, (r + i) / 2, n - 7, t.text, "diagram-label", "middle")), o;
}
function O(e, t, n, r, i, a) {
	let o = e.svg("text", {
		x: t,
		y: n,
		class: i,
		"text-anchor": a
	});
	return o.appendChild(e.text(r)), o;
}
function ae(e, t) {
	let n = e.svg("defs"), r = e.svg("marker", {
		id: t,
		viewBox: "0 0 10 10",
		refX: 9,
		refY: 5,
		markerWidth: 8,
		markerHeight: 8,
		orient: "auto-start-reverse"
	});
	return r.appendChild(e.svg("path", {
		d: "M 0 0 L 10 5 L 0 10 z",
		class: "diagram-arrow"
	})), n.appendChild(r), n;
}
// packages/components/diagram/renderers/svg-flowchart.ts
var k = 24, A = 40, j = 62, oe = 138, se = 48, ce = 280, le = 116, M = 76, N = 56, P = 6.6, F = 16, I = 30, L = 0;
function R(e, t) {
	let n = e.nodes, r = new Map(n.map((e) => [e.id, V(e)])), i = (e) => r.get(e.id), a = z(n, e.edges), o = /* @__PURE__ */ new Map(), s = e.direction === "LR", c = a.map((e) => Math.max(...e.map((e) => s ? i(e).w : i(e).h), 1)), l = s ? A : j, u = c.reduce((e, t) => e + t, 0) + Math.max(c.length - 1, 0) * l, d = (e) => {
		let t = s ? j : A;
		return e.reduce((e, t) => e + (s ? i(t).h : i(t).w), 0) + Math.max(e.length - 1, 0) * t;
	}, f = Math.max(...a.map(d), 1), p = s ? 48 + u : Math.max(f + 48, 420), m = s ? Math.max(f + 48, 420) : 48 + u, h = (e) => {
		let t = k;
		for (let n = 0; n < e; n++) t += c[n] + l;
		return t;
	};
	a.forEach((e, t) => {
		let n = s ? j : A, r = h(t), a = s ? k : (p - d(e)) / 2;
		for (let t of e) {
			let { w: e, h: c } = i(t), l = s ? r + e / 2 : a + e / 2, u = s ? a + c / 2 : r + c / 2;
			o.set(t.id, {
				node: t,
				cx: l,
				cy: u,
				w: e,
				h: c
			}), a += (s ? c : e) + n;
		}
	});
	let g = t.svg("svg", {
		viewBox: `0 0 ${Math.round(p)} ${Math.round(m)}`,
		class: "diagram-svg",
		role: "img",
		"aria-label": "Flowchart"
	}), _ = `diagram-flow-arrow-${++L}`, v = t.svg("defs"), y = t.svg("marker", {
		id: _,
		viewBox: "0 0 10 10",
		refX: 9,
		refY: 5,
		markerWidth: 8,
		markerHeight: 8,
		orient: "auto-start-reverse"
	});
	y.appendChild(t.svg("path", {
		d: "M 0 0 L 10 5 L 0 10 z",
		class: "diagram-arrow"
	})), v.appendChild(y), g.appendChild(v);
	for (let n of e.edges) {
		let e = o.get(n.from), r = o.get(n.to);
		e && r && g.appendChild(ue(t, e, r, n, s, _));
	}
	for (let e of o.values()) g.appendChild(U(t, e));
	return g;
}
function z(e, t) {
	let n = e.map((e) => e.id), r = new Set(n), i = new Map(n.map((e) => [e, []])), a = new Map(n.map((e) => [e, 0]));
	for (let e of t) r.has(e.from) && r.has(e.to) && e.from !== e.to && (i.get(e.from).push(e.to), a.set(e.to, (a.get(e.to) ?? 0) + 1));
	let o = new Map(n.map((e) => [e, 0])), s = n.filter((e) => (a.get(e) ?? 0) === 0), c = /* @__PURE__ */ new Set();
	for (; s.length;) {
		let e = s.shift();
		if (!c.has(e)) {
			c.add(e);
			for (let t of i.get(e) ?? []) o.set(t, Math.max(o.get(t) ?? 0, (o.get(e) ?? 0) + 1)), a.set(t, (a.get(t) ?? 1) - 1), (a.get(t) ?? 0) === 0 && s.push(t);
		}
	}
	let l = Math.max(...B(o)) + 1;
	for (let e of n) c.has(e) || (o.set(e, l), c.add(e), l++);
	let u = [];
	for (let t of e) {
		let e = o.get(t.id) ?? 0;
		(u[e] ?? (u[e] = [])).push(t);
	}
	return u.filter(Boolean);
}
function B(e) {
	return e.size ? [...e.values()] : [0];
}
function V(e) {
	let t = H(e.label), n = Math.max(...t.map((e) => e.length), 1) * P, r = t.length * F;
	return e.shape === "decision" ? {
		w: Math.max(le, Math.min(336, n * 1.5 + N)),
		h: Math.max(M, r * 1.8 + 28),
		lines: t
	} : {
		w: Math.max(oe, Math.min(ce, n + 28)),
		h: Math.max(se, r + 20),
		lines: t
	};
}
function H(e, t = I) {
	let n = String(e ?? "").trim().split(/\s+/).filter(Boolean);
	if (!n.length) return [""];
	let r = [], i = "";
	for (let e of n) {
		if (!i && e.length > t) {
			for (let n = 0; n < e.length; n += t) r.push(e.slice(n, n + t));
			continue;
		}
		let n = i ? `${i} ${e}` : e;
		n.length <= t ? i = n : (r.push(i), i = e);
	}
	return i && r.push(i), r.length ? r : [""];
}
function U(e, t) {
	let { node: n, cx: r, cy: i, w: a, h: o } = t, { lines: s } = V(n);
	if (n.shape === "decision") {
		let t = [
			`${r},${i - o / 2}`,
			`${r + a / 2},${i}`,
			`${r},${i + o / 2}`,
			`${r - a / 2},${i}`
		].join(" ");
		return W(e, e.svg("polygon", {
			points: t,
			class: "diagram-node"
		}), s, r, i);
	}
	return W(e, e.svg("rect", {
		x: r - a / 2,
		y: i - o / 2,
		width: a,
		height: o,
		rx: n.shape === "rounded" ? o / 2 : 6,
		class: "diagram-node"
	}), s, r, i);
}
function W(e, t, n, r, i) {
	let a = e.svg("g");
	a.appendChild(t);
	let o = e.svg("text", {
		x: r,
		y: i - (n.length - 1) * F / 2 + 4,
		class: "diagram-text",
		"text-anchor": "middle"
	});
	return n.forEach((t, n) => {
		let i = e.svg("tspan", {
			x: r,
			dy: n === 0 ? 0 : F
		});
		i.appendChild(e.text(t)), o.appendChild(i);
	}), a.appendChild(o), a;
}
function ue(e, t, n, r, i, a) {
	let o = e.svg("g"), s = i ? t.cx + t.w / 2 : t.cx, c = i ? t.cy : t.cy + t.h / 2, l = i ? n.cx - n.w / 2 : n.cx, u = i ? n.cy : n.cy - n.h / 2, d = i ? `C ${s + (l - s) / 2} ${c}, ${l - (l - s) / 2} ${u}, ${l} ${u}` : `C ${s} ${c + (u - c) / 2}, ${l} ${u - (u - c) / 2}, ${l} ${u}`;
	if (o.appendChild(e.svg("path", {
		d: `M ${s} ${c} ${d}`,
		class: "diagram-edge",
		"marker-end": `url(#${a})`
	})), r.label) {
		let t = e.svg("text", {
			x: (s + l) / 2,
			y: (c + u) / 2 - 6,
			class: "diagram-label",
			"text-anchor": "middle"
		});
		t.appendChild(e.text(r.label)), o.appendChild(t);
	}
	return o;
}
// packages/components/diagram/renderers/svg-gantt.ts
var G = 20, K = 620, q = 30, J = 24;
function de(e, t) {
	let n = G + (e.title ? 22 : 0) + J, r = n + e.tasks.length * q + G, i = t.svg("svg", {
		viewBox: `0 0 850 ${r}`,
		class: "diagram-svg",
		role: "img",
		"aria-label": e.title ? `Gantt chart: ${e.title}` : "Gantt chart"
	});
	if (e.title) {
		let n = t.svg("text", {
			x: G,
			y: 24,
			class: "diagram-text",
			"text-anchor": "start",
			"font-weight": "600"
		});
		n.appendChild(t.text(e.title)), i.appendChild(n);
	}
	for (let a = 0; a <= 4; a++) {
		let o = a / 4, s = 210 + o * K;
		if (i.appendChild(t.svg("line", {
			x1: s,
			y1: n - J + 6,
			x2: s,
			y2: r - G,
			class: "diagram-grid"
		})), a % 2 == 0) {
			let r = t.svg("text", {
				x: s,
				y: n - J + 2,
				class: "diagram-label",
				"text-anchor": "middle"
			});
			r.appendChild(t.text(`${Math.round(o * e.max)}`)), i.appendChild(r);
		}
	}
	return e.tasks.forEach((r, a) => {
		let o = n + a * q, s = t.svg("text", {
			x: 200,
			y: o + q / 2 + 4,
			class: "diagram-text",
			"text-anchor": "end"
		});
		s.appendChild(t.text(r.name)), i.appendChild(s);
		let c = 210 + r.start / e.max * K, l = Math.max(2, (r.end - r.start) / e.max * K);
		i.appendChild(t.svg("rect", {
			x: c,
			y: o + 6,
			width: l,
			height: 18,
			rx: 3,
			class: "diagram-bar"
		}));
	}), i;
}
// packages/components/diagram/Diagram.ts
var fe = 1200, pe = {
	"@diagram": {
		tagName: "figure",
		className: "diagram"
	},
	"@diagram>body": {
		tagName: "div",
		className: "diagram-drawing"
	},
	"@diagram>source": {
		tagName: "div",
		className: "code-block diagram-source"
	},
	"@diagram>source>panel": {
		tagName: "pre",
		className: "paper"
	},
	"@diagram>source>code": {
		tagName: "code",
		className: "body"
	},
	"@diagram>source>actions": {
		tagName: "div",
		className: "actions"
	},
	"@diagram>source>actions>copy": {
		tagName: "button",
		className: "copy",
		icon: "copy file"
	},
	"@diagram>source>actions>save": {
		tagName: "button",
		className: "save",
		icon: "checkmark circle"
	},
	"@diagram>caption": {
		tagName: "figcaption",
		className: "diagram-caption"
	}
};
function me(e) {
	let t = { ...pe };
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = t[n];
		if (!e || !r) continue;
		let i = { ...e };
		r.tag && (i.tagName = r.tag), r.className && (i.className = r.className), t[n] = i;
	}
	return t;
}
var Y = /* @__PURE__ */ new WeakMap(), X = /* @__PURE__ */ new WeakMap(), Z = /* @__PURE__ */ new WeakSet(), Q = class extends e {
	constructor(e = {}) {
		super(), t(this, Z), n(this, "builderId", "diagram"), n(this, "name", "diagram"), n(this, "stylesheet", "./Diagram.css"), r(this, Y, {
			html: (e, t) => {
				let n = document.createElement(e);
				return t && (n.className = t), n;
			},
			text: (e) => document.createTextNode(e),
			svg: (e, t) => {
				let n = document.createElementNS("http://www.w3.org/2000/svg", e);
				for (let [e, r] of Object.entries(t ?? {})) n.setAttribute(e, String(r));
				return n;
			}
		}), r(this, X, /* @__PURE__ */ new WeakSet());
		let i = {
			themeId: e.themeId ?? "default",
			namespace: e.namespace ?? null,
			emit: () => {},
			selectors: me(e.selectors),
			type: e.type,
			copy: !0,
			editable: !1,
			readonly: !0
		};
		this.config = this.resolveConfig(i, e);
	}
	prepare(e) {
		let t = g(e), n = t.type ?? this.config.type ?? v(t.source), r = this.render("@diagram", { type: n });
		if (!r) return this.load("@diagram");
		r.classList.add(`diagram--${n}`);
		let i = this.render("@diagram>body", {});
		if (i) {
			let e = this.renderAst(y(t.source, n));
			e && i.appendChild(e), r.appendChild(i);
		}
		if (this.config.editable && a(Z, this, he).call(this, r, t.source), t.caption) {
			let e = this.render("@diagram>caption", { text: t.caption });
			e && r.appendChild(e);
		}
		return this.load("@diagram");
	}
	template(e, t, n) {
		switch (e) {
			case "@diagram":
				t.dataset.diagramType = String(n?.type ?? "file-structure");
				break;
			case "@diagram>source>code":
				t.textContent = String(n?.text ?? "");
				break;
			case "@diagram>source>actions>copy":
			case "@diagram>source>actions>save": {
				let n = t, r = e.endsWith("copy") ? "copy" : "save";
				n.type = "button", n.dataset.action = r, n.textContent = "", n.title = r === "copy" ? "Copy source" : "Apply source";
				let i = document.createElement("i");
				i.className = r === "copy" ? "copy file icon" : "checkmark circle icon", i.setAttribute("aria-hidden", "true"), n.appendChild(i);
				break;
			}
			case "@diagram>caption": t.textContent = String(n?.text ?? "");
		}
	}
	initialize(e) {
		let t = e ?? this.load("@diagram");
		t && t.querySelectorAll("button[data-action]").forEach((e) => {
			e.addEventListener("click", () => {
				e.dataset.action === "copy" && a(Z, this, ge).call(this, e), e.dataset.action === "save" && a(Z, this, $).call(this, e);
			});
		});
	}
	renderAst(e) {
		switch (e.type) {
			case "file-structure": return e.entries.length ? b(e.entries, i(Y, this)) : null;
			case "sequence": return e.messages.length || e.participants.length ? D(e, i(Y, this)) : null;
			case "flowchart": return e.nodes.length ? R(e, i(Y, this)) : null;
			case "gantt": return e.tasks.length ? de(e, i(Y, this)) : null;
			default: return null;
		}
	}
};
function he(e, t) {
	let n = this.render("@diagram>source", {}), r = this.render("@diagram>source>panel", {}), i = this.render("@diagram>source>code", { text: t });
	if (!n || !r || !i) return;
	i.contentEditable = this.config.readonly ? "false" : "true", this.config.readonly || i.classList.add("editable"), r.appendChild(i);
	let a = this.render("@diagram>source>actions", {});
	if (a) {
		if (this.config.copy) {
			let e = this.render("@diagram>source>actions>copy", {});
			e && a.appendChild(e);
		}
		if (!this.config.readonly) {
			let e = this.render("@diagram>source>actions>save", {});
			e && a.appendChild(e);
		}
		a.childElementCount && r.appendChild(a);
	}
	n.appendChild(r), e.appendChild(n);
}
function ge(e) {
	let t = e.closest("figure.diagram")?.querySelector(".diagram-source code")?.textContent ?? "";
	navigator.clipboard?.writeText(t).then(() => a(Z, this, _e).call(this, e)).catch(() => void 0);
}
function $(e) {
	let t = e.closest("figure.diagram");
	if (!t) return;
	let n = t.querySelector(".diagram-source code")?.textContent ?? "", r = t.querySelector(".diagram-drawing"), i = this.config.type ?? v(n), a = this.renderAst(y(n, i));
	r && (r.replaceChildren(), a && r.appendChild(a));
	for (let e of m) t.classList.remove(`diagram--${e}`);
	t.classList.add(`diagram--${i}`), t.dataset.diagramType = i;
}
function _e(e) {
	if (i(X, this).has(e)) return;
	let t = e.querySelector("i");
	if (!t) return;
	let n = t.className;
	i(X, this).add(e), t.className = "checkmark icon", window.setTimeout(() => {
		t.className = n, i(X, this).delete(e);
	}, fe);
}
n(Q, "contract", {
	schema: {
		t: "union",
		of: [{
			t: "record",
			open: !0,
			of: { source: {
				t: "string",
				req: !0
			} }
		}, { t: "string" }]
	},
	example: { source: "src/\n  Diagram.ts\n  Diagram.css" }
});
export { Q as DiagramBuilder };
