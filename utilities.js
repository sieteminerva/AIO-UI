import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/utilities/src/AttributeUtils.ts
function t(e, t) {
	if (t && typeof t == "object") for (let [n, r] of Object.entries(t)) r != null && e.setAttribute(n, String(r));
}
function n(e, t) {
	if (Array.isArray(t)) for (let n of t) n && typeof n == "object" && n.name && (typeof n.value == "function" && n.name.startsWith("on") ? e[n.name] = n.value : e.setAttribute(n.name, n.value));
}
// packages/utilities/src/color.utils.ts
function r(e) {
	return e.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, (e, t, n, r) => "#" + t + t + n + n + r + r).substring(1).match(/.{2}/g).map((e) => parseInt(e, 16));
}
function i(e, t, n) {
	let i = n || [
		"#ff3700",
		"#ef9b26",
		"#fcf014",
		"#6cfc14",
		"#14f4fc",
		"#ac68ff",
		"#ff68d6",
		"#c9b7ff",
		"#2d8afc",
		"#f6b2ff"
	], a = i[Math.floor(Math.random() * i.length)];
	if (!e || e === "hex") return a;
	if (e === "rgb") {
		let e = r(a);
		return `rgb(${e[0]}, ${e[1]}, ${e[2]})`;
	}
	if (e === "rgba") {
		let e = r(a);
		return `rgba(${e[0]}, ${e[1]}, ${e[2]}, ${t || 0})`;
	}
}
function a(e, t) {
	let n = e.replace(/^#?([a-f\d])([a-f\d])([a-f\d])$/i, (e, t, n, r) => "#" + t + t + n + n + r + r).substring(1).match(/.{2}/g).map((e) => parseInt(e, 16));
	return `rgba(${n[0]}, ${n[1]}, ${n[2]}, ${t || 0})`;
}
// packages/utilities/src/DomUtils.ts
function o() {
	return `data:image/svg+xml;base64,${btoa("\n    <svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\" width=\"512\" height=\"512\">\n      <rect width=\"512\" height=\"512\" fill=\"lightgray\" />\n      <text\n        x=\"50%\"\n        y=\"50%\"\n        font-family=\"sans-serif\"\n        font-size=\"3rem\"\n        fill=\"white\"\n        text-anchor=\"middle\"\n        dominant-baseline=\"middle\"\n      >\n        Image Error\n      </text>\n    </svg>\n  ")}`;
}
// packages/utilities/src/helper.ts
function s(e, t, n = [
	"required",
	"multiple",
	"disabled",
	"checked"
]) {
	let r = {};
	for (let t in e) {
		let n = t.split("-"), i = "", a = e[t];
		a === "on" && (a = !0), n[1] === "data" ? (i = n.slice(1).join("-"), r[i] = a) : (i = n[n.length - 1], r[i] = a);
	}
	let i = { ...t };
	for (let e in r) i[e] = r[e];
	for (let e of n) !(e in r) && e in i && delete i[e];
	return i;
}
function c(e) {
	let t = {
		1: "one",
		2: "two",
		3: "three",
		4: "four",
		5: "five",
		6: "six",
		7: "seven",
		8: "eight",
		9: "nine",
		10: "ten",
		11: "eleven",
		12: "twelve",
		13: "thirteen",
		14: "fourteen",
		15: "fifteen",
		16: "sixteen"
	};
	if (e && typeof e != "number") throw Error("parameter must be a number");
	if (e && (e < 1 || e > 16)) throw Error("number must be between 1 and 16 inclusive");
	if (e) return t[e];
}
var l = class {
	constructor(t = "") {
		e(this, "parts", void 0), e(this, "settings", void 0), this.parts = [], this.settings = {
			ignoreDuplicate: !1,
			separator: " ",
			prefix: "",
			suffix: ""
		}, t && this.parts.push(t);
	}
	config(e = {}) {
		return Object.assign(this.settings, e), this;
	}
	add(e, t) {
		if (typeof e == "boolean" && e && t) Array.isArray(t) ? t.forEach((e) => this._push(e)) : this._push(t);
		else if (typeof e == "object" && e) for (let [t, n] of Object.entries(e)) n && this._push(t);
		else typeof e == "string" && !t && this._push(e);
		return this;
	}
	insertBefore(e, t) {
		if (typeof e == "boolean" && e && t) Array.isArray(t) ? t.forEach((e) => this._unshift(e)) : this._unshift(t);
		else if (typeof e == "object" && e) for (let [t, n] of Object.entries(e)) n && this._unshift(t);
		else typeof e == "string" && !t && this._unshift(e);
		return this;
	}
	merge(...e) {
		return e.forEach((e) => e.split(/\s+/).filter(Boolean).forEach((e) => this._push(e))), this;
	}
	end(e = "") {
		return e && this._push(e), this._build();
	}
	toLowerCase() {
		return this._build().toLowerCase();
	}
	toUpperCase() {
		return this._build().toUpperCase();
	}
	toCamelCase() {
		return this._build().split(this.settings.separator).map((e, t) => t === 0 ? e.toLowerCase() : e.charAt(0).toUpperCase() + e.slice(1).toLowerCase()).join("");
	}
	toSentenceCase() {
		let e = this._build().toLowerCase();
		return e.charAt(0).toUpperCase() + e.slice(1);
	}
	_push(e) {
		e && (this.settings.ignoreDuplicate && this.parts.includes(e) || this.parts.push(e));
	}
	_unshift(e) {
		e && (this.settings.ignoreDuplicate && this.parts.includes(e) || this.parts.unshift(e));
	}
	_build() {
		return this.settings.prefix + this.parts.join(this.settings.separator).replace(/\s+/g, " ").trim() + this.settings.suffix;
	}
};
function u(e = "") {
	return new l(e);
}
function d(e, t = 20, n = "..") {
	if (typeof e != "string") return e;
	if (!Number.isInteger(t) || t <= 0) return "";
	if (e.length <= t) return e;
	let r = e.lastIndexOf("."), i = r > 0, a = i ? e.slice(0, r) : e, o = i ? e.slice(r) : "", s = o.length;
	if (s >= t) return e.slice(-t);
	let c = t - n.length - s;
	if (c > 0) {
		let e = a.slice(-3);
		return a.slice(0, c - e.length) + n + e + o;
	}
	let l = Math.max(0, t - s);
	return n.slice(0, l) + o;
}
// packages/utilities/src/Metadata.ts
function f(e, t = "", n = "", r) {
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
function p(e, t, n) {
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
			let n = e.relations || {}, r = f(n.key, n.scope).key, a = f(n.key, t).key;
			i.set(r, a);
		}), r.forEach((e) => {
			let r = e.relations || {}, a = f(r.key, r.scope).key, o = i.get(a) || f(r.key, t).key;
			e.relations || (e.relations = {}), e.relations.scope = t, e.relations.template = r.template || r.key, r.parent === null || r.parent === void 0 || r.parent === "" ? e.relations.parent = n : r.parent && (e.relations.parent = i.get(r.parent) || r.parent);
			let s = Array.isArray(r.children) ? r.children : [];
			e.relations.children = s.map((e) => i.get(e) || e), e.relations.key = o;
		}), r;
	};
}
function m(e, t) {
	let n = (e) => {
		let t = 5381;
		for (let n = 0; n < e.length; n++) t = (t << 5) + t ^ e.charCodeAt(n);
		return (t >>> 0).toString(36);
	}, r = (e, t = 0) => {
		if (e == null) return "";
		if (typeof e == "string") return e.trim();
		if (typeof e == "number" || typeof e == "boolean") return String(e);
		if (e instanceof HTMLElement) return `${e.tagName ? e.tagName.toLowerCase() : "element"}${e.id ? `#${e.id}` : ""}${e.className && typeof e.className == "string" ? `.${e.className.trim().split(/\s+/).filter(Boolean).join(".")}` : ""}`;
		if (Array.isArray(e)) {
			let n = e.slice(0, 3).map((e) => r(e, t + 1)).filter(Boolean);
			return `len${e.length}[${n.join("|")}]`;
		}
		if (typeof e == "object") {
			let n = Object.keys(e).filter((t) => {
				let n = e[t];
				return typeof n != "function" && n !== void 0;
			}).sort(), i = [
				"namespace",
				"id",
				"name",
				"title",
				"slug",
				"formId",
				"builder",
				"key",
				"category"
			], a = [];
			for (let n of i) if (n in e) {
				let i = e[n];
				i instanceof HTMLElement || Array.isArray(i) || i && typeof i == "object" ? a.push(`${n}=${r(i, t + 1)}`) : typeof i != "function" && i !== void 0 && a.push(`${n}=${String(i)}`);
			}
			if (a.length > 0) return a.join(";");
			let o = n.slice(0, 5).map((n) => {
				let i = e[n];
				return i instanceof HTMLElement ? `${n}:${r(i, t + 1)}` : Array.isArray(i) ? `${n}:len${i.length}` : i && typeof i == "object" ? `${n}:{${Object.keys(i).slice(0, 3).join(",")}}` : `${n}:${String(i)}`;
			});
			return `keys${n.length}[${o.join("|")}]`;
		}
		return "";
	}, i = t?.namespace || t?.id || t?.formId || t?.name || t?.title || t?.slug || t?.key || "", a = (e && typeof e == "object" ? e.id : "") || (e && typeof e == "object" ? e.name : "") || (e && typeof e == "object" ? e.title : "") || (e && typeof e == "object" ? e.formId : "") || (e && typeof e == "object" ? e.uid : "") || (e && typeof e == "object" ? e.slug : "") || r(e), o = [String(i || "").trim(), String(a || "").trim()].filter(Boolean).join("::");
	return o ? n(o) : "anonymous";
}
// packages/utilities/src/parseTableFile.ts
var h = {
	header: [],
	body: [],
	footer: null
};
function g(e) {
	let t = (e, t) => {
		let n = !1, r = 0;
		for (let i of e) i === "\"" ? n = !n : !n && i === t && r++;
		return r;
	};
	return t(e, ";") > t(e, ",") ? ";" : ",";
}
function _(e, t) {
	let n = [], r = [], i = "", a = !1, o = 0, s = () => {
		r.push(i), i = "";
	}, c = () => {
		s(), r.some((e) => e.trim() !== "") && n.push(r), r = [];
	};
	for (; o < e.length;) {
		let n = e[o];
		if (a) {
			if (n === "\"") {
				if (e[o + 1] === "\"") {
					i += "\"", o += 2;
					continue;
				}
				a = !1, o++;
				continue;
			}
			i += n, o++;
		} else n === "\"" ? (a = !0, o++) : n === t ? (s(), o++) : n === "\n" || n === "\r" ? (n === "\r" && e[o + 1] === "\n" && o++, c(), o++) : (i += n, o++);
	}
	return (i !== "" || r.length > 0) && (s(), r.some((e) => e.trim() !== "") && n.push(r)), n;
}
function v(e) {
	let t = e.trim();
	return t !== "" && !Number.isNaN(Number(t)) ? Number(t) : t;
}
function y(e) {
	if (!e || e.trim() === "") return { ...h };
	let [t = [], ...n] = _(e, g((() => {
		let t = !1;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (r === "\"" && (t = !t), !t && (r === "\n" || r === "\r")) return e.slice(0, n);
		}
		return e;
	})()));
	return {
		header: t.map(v),
		body: n.map((e) => e.map(v)),
		footer: null
	};
}
function b(e) {
	if (!Array.isArray(e) || e.length === 0) return { ...h };
	let t = e[0];
	return typeof t != "object" || !t ? { ...h } : {
		header: Object.keys(t),
		body: e.map((e) => Object.values(e)),
		footer: null
	};
}
async function x(e) {
	let t = e.name.split(".").pop()?.toLowerCase();
	if (t !== "csv" && t !== "json") return { ...h };
	let n = await e.text();
	if (t === "json") try {
		return b(JSON.parse(n));
	} catch {
		return { ...h };
	}
	return y(n);
}
// packages/utilities/src/SelectorToTree.ts
function S(e, t) {
	let n = Object.keys(t), r = n.includes("@container"), i = {};
	for (let t of n) {
		let n = `${e}:${t}`;
		if (i[t] || (i[t] = {
			scope: e,
			key: t,
			parent: null,
			children: []
		}), t.includes(">")) {
			let r = t.split(">");
			r.pop();
			let a = r.join(">"), o = `${e}:${a}`;
			i[a] || (i[a] = {
				scope: e,
				key: a,
				parent: null,
				children: []
			}), i[t].parent = o, i[a].children?.includes(n) || i[a].children?.push(n);
		} else if (t !== "@container" && r) {
			let r = `${e}:@container`;
			i[r] || (i[r] = {
				scope: e,
				key: "@container",
				parent: null,
				children: []
			}), i[t].parent = r, i[r].children?.includes(n) || i[r].children?.push(n);
		}
	}
	return i;
}
export { h as EMPTY_TABLE, t as applyAttrDictionary, n as applyAttributeList, m as buildNamespace, o as createImageError, g as detectDelimiter, f as ensureMetadataIdentity, i as generateRandomColor, r as hexToRgb, a as hexToRgba, s as mergeInputConfig, c as numberToText, x as parseTableFile, b as parseTableRecords, y as parseTableText, S as selectorToTree, p as setMetadata, _ as splitCsvRows, u as toBeString, d as truncateText };
