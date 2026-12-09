// packages/utilities/dist/AttributeUtils.js
function e(e, t) {
	if (t && typeof t == "object") for (let [n, r] of Object.entries(t)) r != null && e.setAttribute(n, String(r));
}
function t(e, t) {
	if (Array.isArray(t)) for (let n of t) n && typeof n == "object" && n.name && (typeof n.value == "function" && n.name.startsWith("on") ? e[n.name] = n.value : e.setAttribute(n.name, n.value));
}
// packages/utilities/dist/Metadata.js
function n(e, t = "", n = "", r) {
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
function r(e, t, r) {
	if (!e || !t) return;
	let i = t.map((e) => ({
		...e,
		relations: e?.relations ? {
			...e.relations,
			children: e.relations.children ? [...e.relations.children] : []
		} : null
	}));
	e.getMetadata = (e) => {
		if (!e) return i;
		let t = e.scopeId ?? "", r = e.parentKey ?? null, a = /* @__PURE__ */ new Map();
		return i.forEach((e) => {
			let r = e.relations || {}, i = n(r.key, r.scope).key, o = n(r.key, t).key;
			a.set(i, o);
		}), i.forEach((e) => {
			let i = e.relations || {}, o = n(i.key, i.scope).key, s = a.get(o) || n(i.key, t).key;
			e.relations || (e.relations = {}), e.relations.scope = t, e.relations.template = i.template || i.key, i.parent === null || i.parent === void 0 || i.parent === "" ? e.relations.parent = r : i.parent && (e.relations.parent = a.get(i.parent) || i.parent);
			let c = Array.isArray(i.children) ? i.children : [];
			e.relations.children = c.map((e) => a.get(e) || e), e.relations.key = s;
		}), i;
	};
}
function i(e, t) {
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
export { t as a, e as i, n, r, i as t };
