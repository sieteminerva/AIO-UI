import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as r } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as i, t as a } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as o } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/diagram/dist/engines/sequence.js
var s = "[A-Za-z0-9_.]+";
function c(e) {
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
	}, a = RegExp(`^participant\\s+(${s})(?:\\s+as\\s+(.+))?$`, "i"), o = RegExp(`^(${s})\\s*(-->>|->>|-->|->)\\s*(${s})\\s*:\\s*(.*)$`);
	for (let t of e) {
		let e = t.trim();
		if (!e || e.startsWith("%%") || /^sequenceDiagram\b/i.test(e)) continue;
		let n = e.match(a);
		if (n) {
			i(n[1], n[2]);
			continue;
		}
		let s = e.match(o);
		if (!s) continue;
		let [, c, l, u, d] = s;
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
// packages/components/diagram/dist/engines/flowchart.js
var l = /^(?:graph|flowchart)\s+(TD|TB|LR|RL)\b/i, u = /^([A-Za-z0-9_.]+)\s*(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?$/;
function d(e) {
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
		let o = r.match(l);
		if (o && (t = o[1].toUpperCase().startsWith("L") ? "LR" : "TD", r = r.slice(o[0].length).trim(), !r)) continue;
		let s = r.split("-->"), c = null;
		for (let e = 0; e < s.length; e++) {
			let t = s[e].trim(), r;
			if (e > 0) {
				let e = t.match(/^\|([^|]*)\|\s*(.*)$/);
				e && (r = e[1].trim() || void 0, t = e[2].trim());
			}
			let o = f(t);
			if (o && (a(o.id, o.label, o.shape), c && i.push({
				from: c,
				to: o.id,
				label: r
			}), c = o.id, n.size >= 400)) break;
		}
	}
	return {
		direction: t,
		nodes: r.map((e) => n.get(e)),
		edges: i
	};
}
function f(e) {
	let t = e.match(u);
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
// packages/components/diagram/dist/engines/gantt.js
var p = /^(.+?)\s*:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
function m(e) {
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
		let a = e.match(p);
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
// packages/components/diagram/dist/Diagram.engine.js
var h = [
	"file-structure",
	"sequence",
	"flowchart",
	"gantt"
], g = 2e3;
function _(e) {
	return typeof e == "string" ? { source: e } : !e || typeof e != "object" ? { source: "" } : {
		source: typeof e.source == "string" ? e.source : "",
		type: v(e.type) ? e.type : void 0,
		caption: typeof e.caption == "string" && e.caption.trim() ? e.caption.trim() : void 0
	};
}
function v(e) {
	return typeof e == "string" && h.includes(e);
}
function y(e) {
	let t = (e.replace(/^\uFEFF/, "").split(/\r?\n/).map((e) => e.trim()).find((e) => e && !e.startsWith("%%")) ?? "").toLowerCase();
	return t.startsWith("sequencediagram") ? "sequence" : /^(graph|flowchart)\b/.test(t) ? "flowchart" : t === "gantt" || t.startsWith("gantt ") ? "gantt" : "file-structure";
}
function b(e, t) {
	let n = e.split(/\r?\n/).slice(0, g);
	try {
		switch (t) {
			case "file-structure": return {
				type: t,
				entries: ee(n)
			};
			case "sequence": return {
				type: t,
				...c(n)
			};
			case "flowchart": return {
				type: t,
				...d(n)
			};
			case "gantt": return {
				type: t,
				...m(n)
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
// packages/components/diagram/dist/renderers/dom-tree.js
function x(e, t) {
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
	return e.folder && e.children.length && n.appendChild(x(e.children, t)), n;
}
// packages/components/diagram/dist/renderers/svg-sequence.js
var S = 40, C = 220, re = 30, w = 38, T = 16, E = 132, ie = 0;
function ae(e, t) {
	let n = e.participants.length ? e.participants : [{
		id: "?",
		label: "?"
	}], r = new Map(n.map((e, t) => [e.id, t])), i = 80 + (n.length - 1) * C, a = 108 + Math.max(e.messages.length - 1, 0) * w + w / 2 + T, o = t.svg("svg", {
		viewBox: `0 0 ${i} ${a}`,
		class: "diagram-svg",
		role: "img",
		"aria-label": "Sequence diagram"
	}), s = `diagram-sequence-arrow-${++ie}`;
	o.appendChild(se(t, s));
	let c = (e) => S + (r.get(e) ?? 0) * C;
	for (let e of n) {
		let n = c(e.id), r = t.svg("rect", {
			x: n - E / 2,
			y: S,
			width: E,
			height: re,
			rx: 6,
			class: "diagram-node"
		});
		o.appendChild(r), o.appendChild(D(t, n, 59, e.label, "diagram-text", "middle")), o.appendChild(t.svg("line", {
			x1: n,
			y1: 70,
			x2: n,
			y2: a - T,
			class: "diagram-lifeline"
		}));
	}
	return e.messages.forEach((e, n) => {
		let r = 108 + n * w;
		o.appendChild(oe(t, e, r, c(e.from), c(e.to), s));
	}), o;
}
function oe(e, t, n, r, i, a) {
	let o = e.svg("g");
	if (r === i) {
		let i = `M ${r} ${n - 8} h 36 v 18 h -36`;
		return o.appendChild(e.svg("path", {
			d: i,
			class: "diagram-edge",
			"marker-end": `url(#${a})`
		})), o.appendChild(D(e, r + 44, n - 4, t.text, "diagram-label", "start")), o;
	}
	return o.appendChild(e.svg("line", {
		x1: r,
		y1: n,
		x2: i,
		y2: n,
		class: "diagram-edge",
		"marker-end": `url(#${a})`,
		...t.dashed ? { "stroke-dasharray": "5 4" } : {}
	})), o.appendChild(D(e, (r + i) / 2, n - 7, t.text, "diagram-label", "middle")), o;
}
function D(e, t, n, r, i, a) {
	let o = e.svg("text", {
		x: t,
		y: n,
		class: i,
		"text-anchor": a
	});
	return o.appendChild(e.text(r)), o;
}
function se(e, t) {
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
// packages/components/diagram/dist/renderers/svg-flowchart.js
var ce = 24, O = 40, k = 62, le = 138, ue = 48, de = 280, fe = 116, pe = 76, me = 56, he = 6.6, A = 16, ge = 30, _e = 0;
function ve(e, t) {
	let n = e.nodes, r = new Map(n.map((e) => [e.id, j(e)])), i = (e) => r.get(e.id), a = ye(n, e.edges), o = /* @__PURE__ */ new Map(), s = e.direction === "LR", c = a.map((e) => Math.max(...e.map((e) => s ? i(e).w : i(e).h), 1)), l = s ? O : k, u = c.reduce((e, t) => e + t, 0) + Math.max(c.length - 1, 0) * l, d = (e) => {
		let t = s ? k : O;
		return e.reduce((e, t) => e + (s ? i(t).h : i(t).w), 0) + Math.max(e.length - 1, 0) * t;
	}, f = Math.max(...a.map(d), 1), p = s ? 48 + u : Math.max(f + 48, 420), m = s ? Math.max(f + 48, 420) : 48 + u, h = (e) => {
		let t = ce;
		for (let n = 0; n < e; n++) t += c[n] + l;
		return t;
	};
	a.forEach((e, t) => {
		let n = s ? k : O, r = h(t), a = s ? ce : (p - d(e)) / 2;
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
	}), _ = `diagram-flow-arrow-${++_e}`, v = t.svg("defs"), y = t.svg("marker", {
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
		e && r && g.appendChild(Ce(t, e, r, n, s, _));
	}
	for (let e of o.values()) g.appendChild(Se(t, e));
	return g;
}
function ye(e, t) {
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
	let l = Math.max(...be(o)) + 1;
	for (let e of n) c.has(e) || (o.set(e, l), c.add(e), l++);
	let u = [];
	for (let t of e) {
		let e = o.get(t.id) ?? 0;
		(u[e] ?? (u[e] = [])).push(t);
	}
	return u.filter(Boolean);
}
function be(e) {
	return e.size ? [...e.values()] : [0];
}
function j(e) {
	let t = xe(e.label), n = Math.max(...t.map((e) => e.length), 1) * he, r = t.length * A;
	return e.shape === "decision" ? {
		w: Math.max(fe, Math.min(336, n * 1.5 + me)),
		h: Math.max(pe, r * 1.8 + 28),
		lines: t
	} : {
		w: Math.max(le, Math.min(de, n + 28)),
		h: Math.max(ue, r + 20),
		lines: t
	};
}
function xe(e, t = ge) {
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
function Se(e, t) {
	let { node: n, cx: r, cy: i, w: a, h: o } = t, { lines: s } = j(n);
	if (n.shape === "decision") {
		let t = [
			`${r},${i - o / 2}`,
			`${r + a / 2},${i}`,
			`${r},${i + o / 2}`,
			`${r - a / 2},${i}`
		].join(" ");
		return M(e, e.svg("polygon", {
			points: t,
			class: "diagram-node"
		}), s, r, i);
	}
	return M(e, e.svg("rect", {
		x: r - a / 2,
		y: i - o / 2,
		width: a,
		height: o,
		rx: n.shape === "rounded" ? o / 2 : 6,
		class: "diagram-node"
	}), s, r, i);
}
function M(e, t, n, r, i) {
	let a = e.svg("g");
	a.appendChild(t);
	let o = e.svg("text", {
		x: r,
		y: i - (n.length - 1) * A / 2 + 4,
		class: "diagram-text",
		"text-anchor": "middle"
	});
	return n.forEach((t, n) => {
		let i = e.svg("tspan", {
			x: r,
			dy: n === 0 ? 0 : A
		});
		i.appendChild(e.text(t)), o.appendChild(i);
	}), a.appendChild(o), a;
}
function Ce(e, t, n, r, i, a) {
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
// packages/components/diagram/dist/renderers/svg-gantt.js
var N = 20, P = 620, F = 30, I = 24;
function we(e, t) {
	let n = N + (e.title ? 22 : 0) + I, r = n + e.tasks.length * F + N, i = t.svg("svg", {
		viewBox: `0 0 850 ${r}`,
		class: "diagram-svg",
		role: "img",
		"aria-label": e.title ? `Gantt chart: ${e.title}` : "Gantt chart"
	});
	if (e.title) {
		let n = t.svg("text", {
			x: N,
			y: 24,
			class: "diagram-text",
			"text-anchor": "start",
			"font-weight": "600"
		});
		n.appendChild(t.text(e.title)), i.appendChild(n);
	}
	for (let a = 0; a <= 4; a++) {
		let o = a / 4, s = 210 + o * P;
		if (i.appendChild(t.svg("line", {
			x1: s,
			y1: n - I + 6,
			x2: s,
			y2: r - N,
			class: "diagram-grid"
		})), a % 2 == 0) {
			let r = t.svg("text", {
				x: s,
				y: n - I + 2,
				class: "diagram-label",
				"text-anchor": "middle"
			});
			r.appendChild(t.text(`${Math.round(o * e.max)}`)), i.appendChild(r);
		}
	}
	return e.tasks.forEach((r, a) => {
		let o = n + a * F, s = t.svg("text", {
			x: 200,
			y: o + F / 2 + 4,
			class: "diagram-text",
			"text-anchor": "end"
		});
		s.appendChild(t.text(r.name)), i.appendChild(s);
		let c = 210 + r.start / e.max * P, l = Math.max(2, (r.end - r.start) / e.max * P);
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
// packages/components/diagram/dist/Diagram.js
var Te = 1200, Ee = {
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
function De(e) {
	let t = { ...Ee };
	for (let [n, r] of Object.entries(e ?? {})) {
		let e = t[n];
		if (!e || !r) continue;
		let i = { ...e };
		r.tag && (i.tagName = r.tag), r.className && (i.className = r.className), t[n] = i;
	}
	return t;
}
var L = /* @__PURE__ */ new WeakMap(), R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakSet(), B = class extends e {
	constructor(e = {}) {
		super(), n(this, z), r(this, "builderId", "diagram"), r(this, "name", "diagram"), r(this, "stylesheet", "./Diagram.css"), i(this, L, {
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
		}), i(this, R, /* @__PURE__ */ new WeakSet());
		let t = {
			themeId: e.themeId ?? "default",
			namespace: e.namespace ?? null,
			emit: () => {},
			selectors: De(e.selectors),
			type: e.type,
			copy: !0,
			editable: !1,
			readonly: !0
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = _(e), n = t.type ?? this.config.type ?? y(t.source), r = this.render("@diagram", { type: n });
		if (!r) return this.load("@diagram");
		r.classList.add(`diagram--${n}`);
		let i = this.render("@diagram>body", {});
		if (i) {
			let e = this.renderAst(b(t.source, n));
			e && i.appendChild(e), r.appendChild(i);
		}
		if (this.config.editable && o(z, this, Oe).call(this, r, t.source), t.caption) {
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
				e.dataset.action === "copy" && o(z, this, ke).call(this, e), e.dataset.action === "save" && o(z, this, Ae).call(this, e);
			});
		});
	}
	renderAst(e) {
		switch (e.type) {
			case "file-structure": return e.entries.length ? x(e.entries, a(L, this)) : null;
			case "sequence": return e.messages.length || e.participants.length ? ae(e, a(L, this)) : null;
			case "flowchart": return e.nodes.length ? ve(e, a(L, this)) : null;
			case "gantt": return e.tasks.length ? we(e, a(L, this)) : null;
			default: return null;
		}
	}
};
function Oe(e, t) {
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
function ke(e) {
	let t = e.closest("figure.diagram")?.querySelector(".diagram-source code")?.textContent ?? "";
	navigator.clipboard?.writeText(t).then(() => o(z, this, je).call(this, e)).catch(() => void 0);
}
function Ae(e) {
	let t = e.closest("figure.diagram");
	if (!t) return;
	let n = t.querySelector(".diagram-source code")?.textContent ?? "", r = t.querySelector(".diagram-drawing"), i = this.config.type ?? y(n), a = this.renderAst(b(n, i));
	r && (r.replaceChildren(), a && r.appendChild(a));
	for (let e of h) t.classList.remove(`diagram--${e}`);
	t.classList.add(`diagram--${i}`), t.dataset.diagramType = i;
}
function je(e) {
	if (a(R, this).has(e)) return;
	let t = e.querySelector("i");
	if (!t) return;
	let n = t.className;
	a(R, this).add(e), t.className = "checkmark icon", window.setTimeout(() => {
		t.className = n, a(R, this).delete(e);
	}, Te);
}
r(B, "contract", {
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
// packages/components/markdown/Markdown.engine.ts
var V = /^```(.*)$/, H = /^(#{1,6})\s+(.*)$/, U = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/, W = /^\s*>\s?(.*)$/, G = /^(\s*)([-*+])\s+(.*)$/, K = /^(\s*)(\d+)[.)]\s+(.*)$/, Me = /^\s*\|?[\s:|-]*-[\s:|-]*\|[\s:|-]*$/, Ne = /^\s*<!--\s*([A-Za-z0-9_-]+)\s*:\s*(.*?)\s*-->\s*$/, Pe = /^\s*<!--.*-->\s*$/, q = /^\s*<!--/, Fe = /^\s*\[([A-Za-z0-9_-]+):([^\]]*)\]\s*:\s*#\s*$/;
function Ie(e) {
	return {
		keyword: e?.keyword?.trim() || "part",
		forms: e?.forms?.length ? e.forms : ["comment"]
	};
}
function Le(e) {
	let t = {};
	for (let n of e.split(/\s+/)) {
		let e = /^([A-Za-z0-9_-]+)=(.*)$/.exec(n), r = e?.[2].trim();
		e && r && (t[e[1]] = r);
	}
	return t;
}
function J(e, t) {
	for (let n of t.forms) {
		let r = n === "comment" ? Ne.exec(e) : Fe.exec(e);
		if (r && r[1] === t.keyword) return {
			kind: "marker",
			values: Le(r[2])
		};
	}
	return Pe.test(e) ? { kind: "comment" } : null;
}
function Re(e) {
	return V.test(e) || H.test(e) || U.test(e) || W.test(e) || G.test(e) || K.test(e);
}
function Y(e, t) {
	let n = e[t], r = e[t + 1];
	return n === void 0 || r === void 0 ? !1 : n.includes("|") && Me.test(r);
}
function ze(e) {
	let t = e.trim().replace(/^\|/, "").replace(/\|$/, ""), n = [], r = "", i = !1;
	for (let e of t) e === "`" ? (i = !i, r += e) : e === "|" && !i ? (n.push(r.trim()), r = "") : r += e;
	return n.push(r.trim()), n;
}
function X(e) {
	let t = [], n = "", r = () => {
		n && t.push({
			type: "text",
			value: n
		}), n = "";
	}, i = 0;
	for (; i < e.length;) {
		let a = e.slice(i), o = /^`([^`]+)`/.exec(a);
		if (o) {
			r(), t.push({
				type: "code",
				value: o[1]
			}), i += o[0].length;
			continue;
		}
		let s = /^\[([^\]]*)\]\(([^)\s]+)\)/.exec(a);
		if (s) {
			r(), t.push({
				type: "link",
				href: s[2],
				content: X(s[1])
			}), i += s[0].length;
			continue;
		}
		let c = /^\*\*([^*]+)\*\*/.exec(a);
		if (c) {
			r(), t.push({
				type: "strong",
				content: X(c[1])
			}), i += c[0].length;
			continue;
		}
		let l = /^\*([^*]+)\*/.exec(a) ?? /^_([^_]+)_/.exec(a);
		l ? (r(), t.push({
			type: "emphasis",
			content: X(l[1])
		}), i += l[0].length) : (n += e[i], i += 1);
	}
	return r(), t;
}
function Be(e, t = {}) {
	let n = e.replace(/\r\n?/g, "\n").split("\n"), r = [], i = Ie(t.marker), a = null, o = !1, s = 0;
	for (; s < n.length;) {
		let e = n[s];
		if (!e.trim()) {
			s += 1;
			continue;
		}
		let c = V.exec(e);
		if (c) {
			let e = [];
			for (s += 1; s < n.length && !V.test(n[s]);) e.push(n[s]), s += 1;
			s += 1, r.push({
				type: "fence",
				language: c[1].trim(),
				code: e.join("\n")
			});
			continue;
		}
		if (o) {
			e.includes("-->") && (o = !1), s += 1;
			continue;
		}
		let l = J(e, i);
		if (l) {
			l.kind === "marker" && (a = l.values), s += 1;
			continue;
		}
		if (q.test(e)) {
			o = !e.includes("-->"), s += 1;
			continue;
		}
		let u = H.exec(e);
		if (u) {
			let e = {
				type: "heading",
				level: u[1].length,
				content: X(u[2].trim())
			};
			a && (e.marker = a, a = null), r.push(e), s += 1;
			continue;
		}
		if (U.test(e)) {
			r.push({ type: "rule" }), s += 1;
			continue;
		}
		if (W.test(e)) {
			let i = [], a = W.exec(e);
			for (; a;) i.push(a[1]), s += 1, a = s < n.length ? W.exec(n[s]) : null;
			r.push({
				type: "quote",
				blocks: Be(i.join("\n"), t)
			});
			continue;
		}
		if (Y(n, s)) {
			let e = ze(n[s]).map(X), t = [];
			for (s += 2; s < n.length && n[s].includes("|") && n[s].trim();) t.push(ze(n[s]).map(X)), s += 1;
			r.push({
				type: "table",
				head: e,
				rows: t
			});
			continue;
		}
		let d = G.exec(e), f = K.exec(e);
		if (d || f) {
			let e = !!f, t = [];
			for (; s < n.length;) {
				let r = n[s], i = G.exec(r), a = K.exec(r), o = e ? a : i;
				if (!o) {
					if (r.trim() && t.length && !Re(r) && !Y(n, s)) {
						let e = t[t.length - 1], n = e[e.length - 1];
						n && n.type === "text" ? n.value += ` ${r.trim()}` : e.push({
							type: "text",
							value: ` ${r.trim()}`
						}), s += 1;
						continue;
					}
					break;
				}
				t.push(X(o[3].trim())), s += 1;
			}
			r.push({
				type: "list",
				ordered: e,
				items: t
			});
			continue;
		}
		let p = [];
		for (; s < n.length && n[s].trim() && !Re(n[s]) && !Y(n, s) && !J(n[s], i) && !q.test(n[s]);) p.push(n[s].trim()), s += 1;
		p.length ? r.push({
			type: "paragraph",
			content: X(p.join(" "))
		}) : s += 1;
	}
	return r;
}
function Ve(e) {
	let t = "";
	for (let n of e) n.type === "text" || n.type === "code" ? t += n.value : t += Ve(n.content);
	return t;
}
function He(e) {
	return e.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function Ue(e, t) {
	let n = e, r = 1;
	for (; t.has(n);) r += 1, n = `${e}-${r}`;
	return t.add(n), n;
}
function We(e) {
	let t = [], n = [], r = /* @__PURE__ */ new Set(), i = [], a = null;
	for (let o of e) {
		if (o.type !== "heading") {
			(n.length ? n[n.length - 1].blocks : i).push(o);
			continue;
		}
		let e = Ve(o.content).trim();
		if (!a && o.level === 1) {
			a = o;
			continue;
		}
		for (; n.length && n[n.length - 1].level >= o.level;) n.pop();
		let s = Ue(o.marker?.id?.trim().toLowerCase() || He(e) || "section", r), c = {
			level: o.level,
			heading: e,
			id: s,
			role: o.marker?.role ?? null,
			marker: o.marker ?? null,
			trail: [...n.map((e) => e.heading), e],
			headingBlock: o,
			blocks: []
		};
		t.push(c), n.push(c);
	}
	return {
		title: a,
		lead: i,
		sections: t
	};
}
function Ge(e, t) {
	let n = t.trim();
	if (!n) return [];
	if (n === "@title") return e.title ? [{
		heading: null,
		blocks: [e.title]
	}] : [];
	if (n === "@lead") return e.lead.length ? [{
		heading: null,
		blocks: e.lead
	}] : [];
	if (n.startsWith("#")) {
		let t = n.slice(1).trim().toLowerCase();
		return Z(e.sections, e.sections.filter((e) => e.id === t));
	}
	if (n.startsWith("role:")) {
		let t = n.slice(5).trim().toLowerCase();
		return t ? Z(e.sections, e.sections.filter((e) => e.role?.toLowerCase() === t)) : [];
	}
	let r = n.split(">").map((e) => e.trim()).filter(Boolean);
	return r.length ? Z(e.sections, e.sections.filter((e) => qe(e.trail, r))) : [];
}
function Z(e, t) {
	if (!t.length) return [];
	let n = /* @__PURE__ */ new Set();
	for (let r of t) {
		n.add(r);
		let t = e.indexOf(r);
		for (let i = t + 1; i < e.length && e[i].level > r.level; i++) n.add(e[i]);
	}
	return e.filter((e) => n.has(e)).map(Ke);
}
function Ke(e) {
	return {
		heading: e.headingBlock,
		blocks: e.blocks
	};
}
function qe(e, t) {
	return e.length === t.length && e.every((e, n) => e.trim().toLowerCase() === t[n].toLowerCase());
}
// packages/components/markdown/Markdown.ts
var Je = {
	"@markdown": {
		tagName: "article",
		className: "markdown"
	},
	"@markdown>section": {
		tagName: "section",
		className: "markdown-section"
	},
	"@markdown>heading-1": {
		tagName: "h1",
		className: "markdown-h1"
	},
	"@markdown>heading-2": {
		tagName: "h2",
		className: "markdown-h2"
	},
	"@markdown>heading-3": {
		tagName: "h3",
		className: "markdown-h3"
	},
	"@markdown>heading-4": {
		tagName: "h4",
		className: "markdown-h4"
	},
	"@markdown>paragraph": {
		tagName: "p",
		className: "markdown-p"
	},
	"@markdown>fence": {
		tagName: "figure",
		className: "code-block frame"
	},
	"@markdown>fence>label": {
		tagName: "figcaption",
		className: "label"
	},
	"@markdown>fence>diagram": {
		tagName: "div",
		className: "diagram-body"
	},
	"@markdown>fence>code": {
		tagName: "pre",
		className: "paper"
	},
	"@markdown>fence>code>source": {
		tagName: "code",
		className: "body"
	},
	"@markdown>fence>code>actions": {
		tagName: "div",
		className: "actions"
	},
	"@markdown>fence>code>actions>copy": {
		tagName: "button",
		className: "copy",
		icon: "copy file",
		textContent: "copy"
	},
	"@markdown>unordered": {
		tagName: "ul",
		className: "markdown-list"
	},
	"@markdown>unordered>item": {
		tagName: "li",
		className: "markdown-item"
	},
	"@markdown>ordered": {
		tagName: "ol",
		className: "markdown-list"
	},
	"@markdown>ordered>item": {
		tagName: "li",
		className: "markdown-item"
	},
	"@markdown>table": {
		tagName: "table",
		className: "markdown-table"
	},
	"@markdown>table>row": {
		tagName: "tr",
		className: "markdown-row"
	},
	"@markdown>table>row>head": {
		tagName: "th",
		className: "markdown-head"
	},
	"@markdown>table>row>cell": {
		tagName: "td",
		className: "markdown-cell"
	},
	"@markdown>quote": {
		tagName: "blockquote",
		className: "markdown-quote"
	},
	"@markdown>quote>paragraph": {
		tagName: "p",
		className: "markdown-p"
	},
	"@markdown>rule": {
		tagName: "hr",
		className: "markdown-rule"
	},
	"@markdown>strong": {
		tagName: "strong",
		className: "markdown-strong"
	},
	"@markdown>emphasis": {
		tagName: "em",
		className: "markdown-em"
	},
	"@markdown>inline-code": {
		tagName: "code",
		className: "markdown-code"
	},
	"@markdown>link": {
		tagName: "a",
		className: "markdown-link"
	}
};
function Ye(e) {
	return typeof e == "string" ? {
		source: e,
		outline: null,
		marker: null
	} : !e || typeof e != "object" ? {
		source: "",
		outline: null,
		marker: null
	} : {
		source: typeof e.source == "string" ? e.source : "",
		outline: e.outline ?? null,
		marker: e.marker ?? null
	};
}
var Xe = {
	mermaid: "auto",
	diagram: "auto",
	"file-structure": "file-structure",
	sequence: "sequence",
	flowchart: "flowchart",
	gantt: "gantt"
}, Ze = 1200, Q = /* @__PURE__ */ new WeakMap(), Qe = /* @__PURE__ */ new WeakSet(), $ = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "bone",
					width: "55%",
					height: "2rem"
				},
				{
					shape: "line",
					count: 3
				},
				{
					shape: "bone",
					width: "40%",
					height: "1.5rem"
				},
				{
					shape: "line",
					count: 2
				},
				{
					shape: "bone",
					height: "8rem"
				},
				{
					shape: "line",
					width: "80%"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, Qe), r(this, "builderId", "markdown"), r(this, "name", "markdown"), r(this, "stylesheet", "./Markdown.css"), i(this, Q, /* @__PURE__ */ new WeakSet()), r(this, "config", void 0);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: Je,
			marker: null,
			outline: null,
			copy: !1,
			editable: !1,
			readonly: !0
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = Ye(e), n = t.marker ?? this.config.marker, r = t.outline ?? this.config.outline, i = t.source ? Be(t.source, { marker: n }) : [], a = this.render("@markdown", { count: i.length });
		if (!a) return this.load("@markdown");
		if (r?.parts?.length && r) this.appendParts(a, i, r);
		else for (let e of i) this.appendBlock(a, e);
		return this.load("@markdown");
	}
	appendParts(e, t, n) {
		let r = We(t);
		for (let t of n.parts) for (let i of Ge(r, t)) {
			let r = n.section ? this.render("@markdown>section", { path: t }) : e;
			if (r) {
				n.heading !== "drop" && i.heading && this.appendBlock(r, i.heading);
				for (let e of i.blocks) this.appendBlock(r, e);
				r !== e && e.appendChild(r);
			}
		}
	}
	template(e, t, n) {
		switch (e) {
			case "@markdown>fence>code": {
				let e = String(n?.language ?? "").trim();
				e && (t.dataset.language = e);
				break;
			}
			case "@markdown>fence>label":
				t.textContent = String(n?.language ?? "").trim();
				break;
			case "@markdown>fence>code>source":
				t.textContent = n?.code ?? "";
				break;
			case "@markdown>fence>code>actions>copy": {
				let e = t;
				e.type = "button", e.dataset.action = "copy", e.textContent = "", e.title = "Copy";
				let n = document.createElement("i");
				n.className = "copy file icon", n.setAttribute("aria-hidden", "true"), e.appendChild(n);
				break;
			}
			case "@markdown>inline-code":
				t.textContent = n?.value ?? "";
				break;
			case "@markdown>link": {
				let e = String(n?.href ?? "");
				t.setAttribute("href", /^(https?:|mailto:|#|\/|\.)/i.test(e) ? e : "#");
				break;
			}
		}
	}
	initialize(e) {
		let t = e ?? this.load("@markdown");
		t && t.querySelectorAll("[data-action=\"copy\"]").forEach((e) => {
			e.addEventListener("click", () => {
				let t = e.closest("figure"), n = t?.dataset.source ?? t?.querySelector("code")?.textContent ?? "";
				navigator.clipboard?.writeText(n).then(() => o(Qe, this, $e).call(this, e)).catch(() => void 0);
			});
		});
	}
	appendBlock(e, t) {
		if (e) switch (t.type) {
			case "heading": {
				let n = Math.min(Math.max(t.level, 1), 4), r = this.render(`@markdown>heading-${n}`, t);
				if (!r) return;
				this.appendInline(r, t.content), e.appendChild(r);
				return;
			}
			case "paragraph": {
				let n = this.render("@markdown>paragraph", t);
				if (!n) return;
				this.appendInline(n, t.content), e.appendChild(n);
				return;
			}
			case "fence": {
				let n = this.render("@markdown>fence", t);
				if (!n) return;
				if (t.language) {
					let e = this.render("@markdown>fence>label", t);
					e && n.appendChild(e);
				}
				let r = Xe[String(t.language ?? "").trim().toLowerCase()];
				if (r) {
					n.dataset.source = t.code, n.classList.add("diagram-frame");
					let i = this.render("@markdown>fence>diagram", {});
					if (i) {
						let e = new B({
							type: r === "auto" ? void 0 : r,
							editable: this.config.editable,
							readonly: this.config.readonly,
							copy: this.config.copy
						});
						if (i.appendChild(e.create({ content: {
							source: t.code,
							type: r === "auto" ? void 0 : r
						} })), this.config.copy) {
							let e = this.render("@markdown>fence>code>actions", { count: 1 }), n = this.render("@markdown>fence>code>actions>copy", t);
							e && n && e.appendChild(n), e && i.appendChild(e);
						}
						n.appendChild(i);
					}
					e.appendChild(n);
					return;
				}
				let i = this.render("@markdown>fence>code", t);
				if (i) {
					let e = this.render("@markdown>fence>code>source", t);
					if (e && i.appendChild(e), this.config.copy) {
						let e = this.render("@markdown>fence>code>actions", { count: 1 }), n = this.render("@markdown>fence>code>actions>copy", t);
						e && n && e.appendChild(n), e && i.appendChild(e);
					}
					n.appendChild(i);
				}
				e.appendChild(n);
				return;
			}
			case "list": {
				let n = this.render(t.ordered ? "@markdown>ordered" : "@markdown>unordered", t);
				if (!n) return;
				let r = t.ordered ? "@markdown>ordered>item" : "@markdown>unordered>item";
				for (let e of t.items) {
					let t = this.render(r, {});
					t && (this.appendInline(t, e), n.appendChild(t));
				}
				e.appendChild(n);
				return;
			}
			case "table": {
				let n = this.render("@markdown>table", t);
				if (!n) return;
				let r = this.render("@markdown>table>row", {});
				if (r) {
					for (let e of t.head) {
						let t = this.render("@markdown>table>row>head", {});
						t && (this.appendInline(t, e), r.appendChild(t));
					}
					n.appendChild(r);
				}
				for (let e of t.rows) {
					let t = this.render("@markdown>table>row", {});
					if (t) {
						for (let n of e) {
							let e = this.render("@markdown>table>row>cell", {});
							e && (this.appendInline(e, n), t.appendChild(e));
						}
						n.appendChild(t);
					}
				}
				e.appendChild(n);
				return;
			}
			case "quote": {
				let n = this.render("@markdown>quote", t);
				if (!n) return;
				for (let e of t.blocks) {
					if (e.type !== "paragraph") {
						this.appendBlock(n, e);
						continue;
					}
					let t = this.render("@markdown>quote>paragraph", e);
					t && (this.appendInline(t, e.content), n.appendChild(t));
				}
				e.appendChild(n);
				return;
			}
			case "rule": {
				let t = this.render("@markdown>rule", {});
				t && e.appendChild(t);
				return;
			}
			default: return;
		}
	}
	appendInline(e, t) {
		for (let n of t) switch (n.type) {
			case "text":
				e.appendChild(document.createTextNode(n.value));
				break;
			case "code": {
				let t = this.render("@markdown>inline-code", n);
				t && e.appendChild(t);
				break;
			}
			case "strong": {
				let t = this.render("@markdown>strong", n);
				if (!t) break;
				this.appendInline(t, n.content), e.appendChild(t);
				break;
			}
			case "emphasis": {
				let t = this.render("@markdown>emphasis", n);
				if (!t) break;
				this.appendInline(t, n.content), e.appendChild(t);
				break;
			}
			case "link": {
				let t = this.render("@markdown>link", n);
				if (!t) break;
				this.appendInline(t, n.content), e.appendChild(t);
				break;
			}
		}
	}
};
function $e(e) {
	if (a(Q, this).has(e)) return;
	let t = e.querySelector("i"), n = Array.from(e.childNodes).find((e) => e.nodeType === Node.TEXT_NODE && e.textContent?.trim());
	if (!t && !n) return;
	let r = t?.className ?? null, i = n?.textContent ?? null;
	a(Q, this).add(e), t && (t.className = "checkmark icon"), n && (n.textContent = "Copied"), window.setTimeout(() => {
		t && r !== null && (t.className = r), n && i !== null && (n.textContent = i), a(Q, this).delete(e);
	}, Ze);
}
r($, "contract", {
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
	example: { source: "# Title\n\nSome **text**." }
});
export { $ as MarkdownBuilder };
