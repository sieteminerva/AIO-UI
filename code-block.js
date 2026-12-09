import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as r } from "./chunks/defineProperty-s2S8BXUc.js";
import { t as i } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/code-block/CodeBlock.ts
function a(e) {
	return /(^|\s)icon(\s|$)/.test(e) ? e : `${e} icon`;
}
function o(e) {
	let t = (e) => typeof e == "string" ? e ? { code: e } : null : !e || typeof e != "object" || typeof e.code != "string" ? null : {
		code: e.code,
		label: e.label,
		description: e.description,
		language: e.language
	}, n = (e) => {
		if (Array.isArray(e)) return e.map(t).filter(Boolean);
		let n = t(e);
		return n ? [n] : [];
	};
	return e == null ? [] : typeof e == "string" ? n(e) : typeof e == "object" ? Array.isArray(e) ? n(e) : Array.isArray(e.blocks) ? n(e.blocks) : typeof e.code == "string" ? n(e) : [] : [];
}
var s = {
	"@container": {
		tagName: "div",
		className: "code-block"
	},
	"@container>figure": {
		tagName: "figure",
		className: "frame"
	},
	"@container>figure>label": {
		tagName: "figcaption",
		className: "label"
	},
	"@container>figure>block": {
		tagName: "pre",
		className: "paper"
	},
	"@container>figure>block>source": {
		tagName: "code",
		className: "body"
	},
	"@container>figure>description": {
		tagName: "p",
		className: "description"
	},
	"@container>figure>block>actions": {
		tagName: "div",
		className: "actions"
	},
	"@container>figure>block>actions>copy": {
		tagName: "button",
		className: "copy",
		icon: "copy file",
		textContent: "copy"
	},
	"@container>figure>block>actions>edit": {
		tagName: "button",
		className: "edit",
		icon: "edit round",
		textContent: "edit"
	},
	"@container>figure>block>actions>save": {
		tagName: "button",
		className: "save",
		icon: "checkmark circle",
		textContent: "save"
	},
	"@container>figure>block>actions>custom": {
		tagName: "button",
		className: "custom"
	}
}, c = /* @__PURE__ */ new WeakSet(), l = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "bone",
						width: "30%",
						height: "0.9rem"
					}]
				},
				{
					shape: "bone",
					height: "12rem"
				},
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "bone",
						width: "4.5rem",
						height: "1.75rem",
						count: 3
					}]
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, c), r(this, "builderId", "code-block"), r(this, "name", "code-block"), r(this, "stylesheet", "./CodeBlock.css"), r(this, "config", void 0);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: s,
			actions: [],
			copy: !1,
			editable: !1,
			readonly: !1,
			appearance: "normal",
			color: {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = o(e), n = this.render("@container", { count: t.length });
		n && (this.config.appearance === "compact" && n.classList.add("compact"), i(c, this, u).call(this, n));
		for (let e of t) {
			let t = this.render("@container>figure", e);
			if (!t) continue;
			if (e.label) {
				let n = this.render("@container>figure>label", e);
				n && t.appendChild(n);
			}
			let r = this.render("@container>figure>block", e);
			if (r) {
				let n = this.render("@container>figure>block>source", e);
				n && (this.config.readonly && n.setAttribute("contenteditable", "false"), r.appendChild(n)), t.appendChild(r);
			}
			if (e.description) {
				let n = this.render("@container>figure>description", e);
				n && t.appendChild(n);
			}
			let a = i(c, this, d).call(this);
			if (a.length && r) {
				let e = this.render("@container>figure>block>actions", { count: a.length });
				for (let t of a) {
					let n = `@container>figure>block>actions>${t.type}`, r = this.render(n, t);
					r && e?.appendChild(r);
				}
				e && r.appendChild(e);
			}
			n?.appendChild(t);
		}
		return this.load("@container");
	}
	template(e, t, n, r) {
		switch (e) {
			case "@container>figure>label":
				t.textContent = n?.label ?? "";
				break;
			case "@container>figure>block":
				n?.language && (t.dataset.language = String(n.language));
				break;
			case "@container>figure>block>source":
				t.textContent = n?.code ?? "";
				break;
			case "@container>figure>description":
				t.textContent = n?.description ?? "";
				break;
			case "@container>figure>block>actions>copy":
			case "@container>figure>block>actions>edit":
			case "@container>figure>block>actions>save":
			case "@container>figure>block>actions>custom": {
				let i = t, o = e.split(">").pop(), s = n?.label, c = n?.icon === !1 ? void 0 : typeof n?.icon == "string" ? n.icon : r?.icon;
				if (i.textContent = "", i.type = "button", i.dataset.action = o, i.title = s ?? o.charAt(0).toUpperCase() + o.slice(1), c) {
					let e = document.createElement("i");
					e.className = a(String(c)), e.setAttribute("aria-hidden", "true"), i.appendChild(e);
				}
				s && i.append(document.createTextNode(String(s)));
				break;
			}
		}
	}
	initialize(e) {
		let t = e ?? this.load("@container");
		t && t.querySelectorAll("button[data-action]").forEach((e) => {
			e.addEventListener("click", (t) => i(c, this, f).call(this, t, e));
		});
	}
};
function u(e) {
	let t = this.config.color ?? {};
	for (let [n, r] of [
		["label", "--code-block-label-color"],
		["block", "--code-block-text-color"],
		["code", "--code-block-code-color"],
		["description", "--code-block-description-color"]
	]) {
		let i = t[n];
		i && e.style.setProperty(r, i);
	}
}
function d() {
	let e = [...this.config.actions ?? []], t = (t) => e.some((e) => e.type === t), n = () => void 0;
	return this.config.copy && !t("copy") && e.push({
		type: "copy",
		onClick: n
	}), this.config.readonly ? e.filter((e) => e.type !== "edit" && e.type !== "save") : (this.config.editable && (t("edit") || e.push({
		type: "edit",
		onClick: n
	}), t("save") || e.push({
		type: "save",
		onClick: n
	})), e);
}
function f(e, t) {
	e.preventDefault();
	let n = t.dataset.action, r = i(c, this, d).call(this).find((e) => e.type === n);
	if (!n || !r || !t.closest("figure")) return;
	let a = t.closest("figure"), o = a.querySelector("code") ?? null, s = a.querySelector("pre") ?? null;
	n === "edit" && o && (o.contentEditable = "true", a.classList.add("editing"), o.focus()), n === "save" && o && (o.textContent = (o.textContent ?? "").replace(/\s+$/, ""), o.contentEditable = "false", a.classList.remove("editing"));
	let l = o?.textContent ?? "";
	if (n === "copy") {
		let e = navigator.clipboard;
		e && e.writeText(l).catch(() => void 0);
	}
	let u = {
		action: n,
		element: o,
		parentElement: a,
		value: l,
		label: r.label,
		language: s?.dataset.language,
		index: Array.from(a.parentElement?.children ?? []).indexOf(a),
		button: t,
		event: e
	}, f = r.onClick(a, u);
	f && f.catch(() => void 0);
}
r(l, "contract", {
	schema: {
		t: "union",
		of: [
			{
				t: "record",
				open: !0,
				of: {
					code: { t: "string" },
					label: { t: "string" },
					description: { t: "string" },
					language: { t: "string" }
				}
			},
			{
				t: "record",
				open: !0,
				of: { blocks: {
					t: "list",
					of: {
						t: "record",
						open: !0
					}
				} }
			},
			{
				t: "list",
				of: {
					t: "record",
					open: !0
				}
			},
			{ t: "string" }
		]
	},
	example: {
		code: "const app = new AioApp({ container: \"#app\" });",
		label: "ts · mount",
		language: "ts"
	}
});
export { l as CodeBlockBuilder };
