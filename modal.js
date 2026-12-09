import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as o } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/modal/Modal.ts
var s = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakSet(), l = class extends e {
	constructor(e = {}) {
		super(), t(this, c), n(this, "builderId", "modal"), n(this, "name", "modal"), n(this, "stylesheet", "./Modal.css"), n(this, "currentModal", null), r(this, s, !1), n(this, "closeBtn", null), n(this, "handleCloseClick", () => this.close()), n(this, "handleBackdropClick", (e) => {
			e.target === this.currentModal && this.close();
		});
		let i = {
			themeId: "default",
			id: "modal-default",
			className: "",
			title: "Notification",
			modalClass: "",
			destroyOnClose: !0,
			selectors: {
				"@container": {
					tagName: "div",
					className: "dialog hidden"
				},
				"@modal": {
					tagName: "div",
					className: "modal"
				},
				"@modal>header": {
					tagName: "div",
					className: "header"
				},
				"@modal>closeBtn": {
					tagName: "i",
					className: "cross icon",
					wrapper: "button.close",
					title: "close"
				}
			},
			namespace: null,
			emit: () => {},
			onClose: () => {},
			onOpen: () => {},
			onReady: () => {}
		};
		this.config = this.resolveConfig(i, e);
	}
	prepare(e) {
		document.getElementById(this.config.id)?.remove(), a(s, this, !1);
		let t = this.render("@container", e), n = this.render("@modal", e), r = this.render("@modal>header", e), i = this.render("@modal>closeBtn", e), o = this._compileContent(e);
		o.classList.add("body");
		let c = i?.__outer ?? i;
		return r && c && r.appendChild(c), n && r && n.appendChild(r), n && o && n.appendChild(o), t && n && t.appendChild(n), this.currentModal = t, this.closeBtn = c ?? null, this.bind(), this.config.onReady?.(this._getControlInterfaces()), t;
	}
	bind() {
		this.closeBtn?.addEventListener("click", this.handleCloseClick), this.currentModal?.addEventListener("click", this.handleBackdropClick);
	}
	unbind() {
		this.closeBtn?.removeEventListener("click", this.handleCloseClick), this.currentModal?.removeEventListener("click", this.handleBackdropClick);
	}
	template(e, t, n) {
		switch (e) {
			case "@container":
				t.id = this.config.id, this.config.className && t.classList.add(`${this.config.className}`.trim(), "hidden");
				break;
			case "@modal":
				this.config.modalClass && t.classList.add("modal", ` ${this.config.modalClass}.trim()`);
				break;
			case "@modal>header": {
				let e = document.createElement("h2");
				e.className = "title", e.textContent = this.config.title || "Formulir Pesanan", t.appendChild(e);
				break;
			}
			case "@modal>closeBtn": {
				t.setAttribute("aria-hidden", "true");
				let e = t.__outer;
				e && (e.type = "button", e.setAttribute("aria-label", "Close"), e.title = "close modal");
				break;
			}
		}
	}
	initialize(e, t, n) {}
	get isDestroyed() {
		return i(s, this);
	}
	open() {
		let e = this.currentModal;
		i(s, this) || !e ? console.warn(`[Modal] open() ignored: ${o(c, this, u).call(this)} was destroyed. Rebuild it, or use destroyOnClose: false.`) : (e.classList.remove("hidden"), document.body.style.overflow = "hidden", this.config.onOpen?.(e));
	}
	close() {
		let e = this.currentModal;
		!i(s, this) && e && (e.classList.add("hidden"), document.body.style.overflow = "", this.config.onClose?.(e), this.config.destroyOnClose && this.destroy());
	}
	_compileContent(e) {
		if (e instanceof HTMLElement) return e;
		if (typeof e == "string") {
			let t = document.createElement("div");
			return t.innerHTML = e, t.firstElementChild instanceof HTMLElement ? t.firstElementChild : t;
		}
		if (typeof e == "function") {
			let t = e();
			if (t instanceof HTMLElement) return t;
		}
		let t = document.createElement("div");
		return t.textContent = typeof e == "object" ? JSON.stringify(e) : String(e), t;
	}
	_getControlInterfaces() {
		return {
			element: this.currentModal,
			open: () => this.open(),
			close: () => this.close(),
			unmount: () => this.destroy()
		};
	}
	destroy() {
		this.unbind(), document.body.style.overflow = "", this.currentModal?.remove(), this.currentModal = null, this.closeBtn = null, a(s, this, !0), super.destroy();
	}
	unmount() {
		this.destroy();
	}
};
function u() {
	return `#${this.config?.id ?? "modal"}`;
}
n(l, "contract", {
	schema: {
		t: "union",
		of: [
			{ t: "element" },
			{ t: "string" },
			{
				t: "record",
				open: !0
			}
		]
	},
	example: "<p>Hello from the modal body.</p>"
});
export { l as ModalBuilder };
