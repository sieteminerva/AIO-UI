import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/defineProperty-s2S8BXUc.js";
import { i as n, n as r, r as i, t as a } from "./chunks/dist-DzUjrA9Z.js";
import { n as o, t as s } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as c } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/message/Message.ts
var l = class extends e {
	constructor(e = {}) {
		super(), t(this, "builderId", "message"), t(this, "name", "message"), t(this, "stylesheet", "./Message.css"), t(this, "config", void 0), t(this, "_activeTimers", /* @__PURE__ */ new Map());
		let n = {
			themeId: "default",
			id: "global-status-message",
			element: document.body,
			duration: 3e3,
			selectors: {
				"@message": {
					tagName: "div",
					className: "toast"
				},
				"@message>close": {
					tagName: "i",
					className: "cross circle icon",
					wrapper: "button.close"
				},
				"@message>content": {
					tagName: "div",
					className: "content"
				},
				"@message>content>header": {
					tagName: "h2",
					className: "header"
				},
				"@message>content>desc": {
					tagName: "p",
					className: "message"
				},
				"@message>content>icon": { tagName: "i" }
			},
			persist: !1,
			namespace: null,
			emit: () => {},
			onOpen: () => {},
			onClose: () => {}
		};
		this.config = this.resolveConfig(n, e);
	}
	prepare(e, t = {}) {
		t && (this.config = this.resolveConfig(this.config, t));
		let n = {
			header: "Congrats!",
			icon: "bell icon",
			type: "info",
			message: "",
			...e
		};
		document.getElementById(this.config.id) && this.unmount(this.config.id, this.config.onClose);
		let r = this.render("@message", n), i = null;
		return i = typeof this.config.element == "string" ? document.getElementById(this.config.element) : this.config.element, i || (i = document.body), i.prepend(r), this.config.onOpen(r), this._startTimeoutCounter(this.config.id, this.config.duration, r, this.config.onClose), this.load("@message");
	}
	template(e, t, n) {
		if (n) switch (e) {
			case "@message":
				t.id = this.config.id, t.className = `visible ${n.type || "info"} ${n.icon ? "icon" : ""} ${t.className || ""}`.trim(), t.style.boxShadow = "0 1px 2px 0 rgba(34, 36, 38, .15)";
				let e = this.render("@message>close").__outer, r = this.render("@message>content"), i = this.render("@message>content>icon", n.icon), a = this.render("@message>content>header", n.header), o = this.render("@message>content>desc", n.message);
				a && n.header && r?.appendChild(a), o && r?.appendChild(o), i && n.icon && t.appendChild(i), r && t.appendChild(r), e && this.config.persist && t.appendChild(e);
				break;
			case "@message>close":
				t.style.cursor = "pointer";
				break;
			case "@message>content>icon":
				n && (t.className = n || "notification icon");
				break;
			case "@message>content>header":
				t.textContent = n || "";
				break;
			case "@message>content>desc": t.textContent = n || "";
		}
	}
	initialize() {
		let e = this.load("@message>close");
		e && e.addEventListener("click", () => {
			this.unmount(this.config.id, this.config.onClose);
		});
	}
	unmount(e, t) {
		let n = this._activeTimers.get(e);
		n && (window.clearTimeout(n), this._activeTimers.delete(e));
		let r = this.load("@message") ?? document.getElementById(e);
		r && (typeof t == "function" && t(r), r.remove(), console.log(`[Message Engine] Instance #${e} wiped out from DOM and memory stacks successfully.`));
	}
	_startTimeoutCounter(e, t, n, r) {
		if (n) {
			let n = this._activeTimers.get(e);
			if (n && (window.clearTimeout(n), this._activeTimers.delete(e)), t && t > 0 && !this.config.persist) {
				let n = window.setTimeout(() => {
					this.unmount(e, r);
				}, t);
				this._activeTimers.set(e, n);
			}
		}
	}
};
t(l, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			message: {
				t: "string",
				req: !0
			},
			header: { t: "string" },
			type: {
				t: "enum",
				of: [
					"success",
					"error",
					"info",
					"warning"
				]
			},
			icon: { t: "string" }
		}
	},
	example: {
		header: "Saved",
		message: "Your changes are stored.",
		type: "success"
	}
});
// packages/components/message/adapters/FormAdapter.ts
var u = /* @__PURE__ */ new WeakMap(), d = class {
	constructor(e) {
		o(this, u, void 0), c(u, this, e);
	}
	notify(e, t) {
		if (!e) return;
		let n = r({
			category: "submit",
			slot: t.success ? "success" : "error",
			code: t.success ? "SUBMIT_SUCCESS" : "SUBMIT_FAILED",
			formId: t.form.id,
			fallback: e.message || ""
		}), o = i(s(u, this), n);
		new l({
			id: `msg-${t.form.id}`,
			element: t.form,
			duration: o.duration ?? (t.success ? 4e3 : 6e3)
		}).create({ content: {
			header: e.header ?? o.title,
			message: e.message || a(s(u, this), n),
			type: e.type ?? o.type,
			icon: e.icon ?? o.icon
		} });
	}
}, f = {
	id: n.message,
	load: (e) => new d(e.config?.messages)
};
export { l as MessageBuilder, f as messageFormAdapter };
