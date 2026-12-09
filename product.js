import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as r, t as i } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as a } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as o } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { t as s } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/components/product/Product.kit.ts
var c = { "@product": {
	tagName: "div",
	className: "product"
} }, l = {
	"@detail": {
		tagName: "article",
		className: "product-detail"
	},
	"@detail>media": {
		tagName: "div",
		className: "product-detail-media"
	},
	"@detail>media>image": {
		tagName: "img",
		className: "product-detail-image"
	},
	"@detail>body": {
		tagName: "div",
		className: "product-detail-body"
	},
	"@detail>body>eyebrow": {
		tagName: "div",
		className: "product-detail-eyebrow"
	},
	"@detail>body>title": {
		tagName: "h2",
		className: "product-detail-title"
	},
	"@detail>body>desc": {
		tagName: "p",
		className: "product-detail-desc"
	},
	"@detail>body>price": {
		tagName: "div",
		className: "product-detail-price"
	},
	"@detail>body>colors": {
		tagName: "div",
		className: "product-detail-colors"
	},
	"@detail>body>colors>item": {
		tagName: "button",
		className: "product-detail-color"
	},
	"@detail>body>actions": {
		tagName: "div",
		className: "product-detail-actions"
	},
	"@detail>body>actions>back": {
		tagName: "button",
		className: "product-detail-back"
	},
	"@detail>body>actions>checkout": {
		tagName: "button",
		className: "button primary product-detail-checkout"
	}
};
// packages/components/product/ProductDetail.engine.ts
function u(e) {
	return e && typeof e == "object" ? e : {};
}
function d(e, t) {
	return t?.imageUrl ?? t?.src ?? e.artwork?.src ?? e.imageUrl ?? e.image ?? e.src ?? "";
}
function f(e, t = "Rp") {
	return e == null || e === "" ? "" : typeof e == "string" ? e : `${t} ${e.toLocaleString("id-ID")}`;
}
// packages/components/product/ProductDetail.ts
var p = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "bone",
					aspect: "1 / 1"
				},
				{
					shape: "line",
					width: "25%"
				},
				{
					shape: "bone",
					width: "70%",
					height: "1.75rem"
				},
				{
					shape: "line",
					count: 2
				},
				{
					shape: "bone",
					width: "30%",
					height: "1.4rem"
				},
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "circle",
						width: "1.5rem",
						count: 4
					}]
				},
				{
					shape: "bone",
					height: "2.75rem"
				}
			]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "product-detail"), n(this, "name", "product-detail"), n(this, "stylesheet", "./ProductDetail.css"), n(this, "config", void 0), n(this, "record", {}), n(this, "selectedColor", void 0), n(this, "handleClick", (e) => {
			let t = e.target, n = t.closest(".product-detail-color");
			n ? this.selectColor(Number(n.dataset.index ?? 0)) : t.closest(".product-detail-back") ? this.config.onBack() : t.closest(".product-detail-checkout") && this.config.onAddToCart({
				product: this.record,
				color: this.selectedColor
			});
		});
		let t = {
			themeId: "default",
			selectors: l,
			namespace: null,
			emit: () => {},
			buttonText: "Add to cart",
			backText: "Back to products",
			onAddToCart: () => {},
			onBack: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = u(e);
		this.record = t;
		let n = Array.isArray(t.colors) ? t.colors : [];
		this.selectedColor = n[0];
		let r = this.render("@detail", t), i = this.render("@detail>media", t);
		if (i) {
			let e = this.render("@detail>media>image", {
				...t,
				src: d(t, this.selectedColor)
			});
			e && i.appendChild(e), r?.appendChild(i);
		}
		let a = this.render("@detail>body", t);
		if (a) {
			if (t.category || t.name) {
				let e = this.render("@detail>body>eyebrow", t);
				e && a.appendChild(e);
			}
			let e = this.render("@detail>body>title", t);
			if (e && a.appendChild(e), t.description) {
				let e = this.render("@detail>body>desc", t);
				e && a.appendChild(e);
			}
			let i = this.render("@detail>body>price", t);
			if (i && a.appendChild(i), n.length) {
				let e = this.render("@detail>body>colors", t);
				e && (n.forEach((t, n) => {
					let r = this.render("@detail>body>colors>item", {
						...t,
						index: n,
						active: n === 0
					});
					r && e.appendChild(r);
				}), a.appendChild(e));
			}
			let o = this.render("@detail>body>actions", t);
			if (o) {
				let e = this.render("@detail>body>actions>back", t);
				e && o.appendChild(e);
				let n = this.render("@detail>body>actions>checkout", t);
				n && o.appendChild(n), a.appendChild(o);
			}
			r?.appendChild(a);
		}
		return this.load("@detail");
	}
	template(e, t, n) {
		switch (e) {
			case "@detail":
				n?.uid && (t.dataset.uid = String(n.uid));
				break;
			case "@detail>media>image": {
				let e = t;
				e.src = encodeURI(n?.src ?? ""), e.alt = n?.title ?? n?.name ?? "", e.loading = "lazy", e.decoding = "async";
				break;
			}
			case "@detail>body>eyebrow":
				t.textContent = n?.category ?? n?.name ?? "";
				break;
			case "@detail>body>title":
				t.textContent = n?.title ?? n?.name ?? "";
				break;
			case "@detail>body>desc":
				t.textContent = n?.description ?? "";
				break;
			case "@detail>body>price":
				t.textContent = f(n?.price, n?.currency);
				break;
			case "@detail>body>colors>item": {
				let e = n;
				t.setAttribute("type", "button"), t.setAttribute("role", "radio"), t.setAttribute("aria-checked", String(!!e.active)), t.setAttribute("aria-label", e.name || e.value || "colour"), t.title = e.name || e.value || "", t.dataset.index = String(e.index), t.classList.toggle("active", !!e.active), e.value && (t.style.backgroundColor = e.value);
				break;
			}
			case "@detail>body>actions>back":
				t.setAttribute("type", "button"), t.textContent = this.config.backText;
				break;
			case "@detail>body>actions>checkout": t.setAttribute("type", "button"), t.textContent = this.config.buttonText;
		}
	}
	initialize(e) {
		let t = e ?? this.load("@detail");
		t && t.addEventListener("click", this.handleClick);
	}
	selectColor(e) {
		let t = (Array.isArray(this.record.colors) ? this.record.colors : [])[e];
		if (!t) return;
		this.selectedColor = t;
		let n = this.load("@detail");
		n?.querySelectorAll(".product-detail-color").forEach((t, n) => {
			let r = n === e;
			t.classList.toggle("active", r), t.setAttribute("aria-checked", String(r));
		});
		let r = n?.querySelector(".product-detail-image");
		r && (r.src = encodeURI(d(this.record, t)));
	}
}, m = /* @__PURE__ */ new WeakMap(), h = class extends e {
	constructor(e = {}) {
		super(), n(this, "builderId", "product-card"), n(this, "name", "product-card"), n(this, "stylesheet", "./ProductCard.css"), n(this, "currentDisplayIndex", 0), n(this, "autoplayTimer", void 0), n(this, "_boundKeyDownHandler", void 0), r(this, m, {});
		let t = {
			id: "",
			optionShape: "round",
			showCaption: !0,
			animation: "fade",
			autoplay: !0,
			duration: 3e3,
			pauseOnHover: !0,
			mode: "auto",
			buttonText: "Add To Card",
			themeId: "default",
			selectors: {
				"@product": {
					tagName: "div",
					className: "product"
				},
				"@product>display": {
					tagName: "div",
					className: "display"
				},
				"@product>display>image": {
					tagName: "img",
					className: "img-fluid product-shadow-blend"
				},
				"@product>options": {
					tagName: "div",
					className: "option"
				},
				"@product>options>item": {
					tagName: "div",
					className: "item"
				},
				"@product>price": {
					tagName: "div",
					className: "price"
				},
				"@product>caption": {
					tagName: "div",
					className: "caption"
				},
				"@product>caption>title": {
					tagName: "div",
					className: "title"
				},
				"@product>caption>desc": {
					tagName: "div",
					className: "desc"
				},
				"@product>checkout": {
					tagName: "button",
					className: "button primary btn-checkout"
				}
			},
			onSelected: () => {},
			onCheckout: () => {},
			namespace: null,
			emit: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e, t) {
		let n = e ?? {};
		return this.currentDisplayIndex = 0, a(m, this, n), this.render("@product", n);
	}
	template(e, t, n) {
		switch (e) {
			case "@product": {
				t.classList.add(`mode-${this.config.mode}`.trim());
				let e = n || {}, r = this.render("@product>display", e), i = this.render("@product>display>image", e);
				i && r && r.appendChild(i), r && t.appendChild(r);
				let a = Array.isArray(e.variants) ? e.variants : [];
				if (a.length > 0) {
					let e = this.render("@product>options", {
						variants: a,
						onSelect: (e) => {
							this.navigate(e, t);
						}
					});
					e && t.appendChild(e);
				}
				if (this.config.showCaption) {
					let n = this.render("@product>caption", e);
					n && t.appendChild(n);
				}
				let o = this.render("@product>price", e);
				o && t.appendChild(o);
				let s = this.render("@product>checkout", e);
				s && (s.onclick = (e) => {
					e.stopPropagation(), this.checkout();
				}, t.appendChild(s));
				break;
			}
			case "@product>display":
				t.style.transition = `background-color ${this.config.duration * .15}ms ease`;
				break;
			case "@product>display>image": {
				let e = t;
				e.src = `/${n?.variants?.[0]?.imageUrl || n?.imageUrl || ""}`, e.alt = n?.title || "product-thumbnail";
				break;
			}
			case "@product>options":
				(Array.isArray(n?.variants) ? n.variants : []).forEach((e, r) => {
					let i = this.render("@product>options>item", {
						...e,
						index: r,
						onSelect: n?.onSelect
					});
					i && t.appendChild(i);
				});
				break;
			case "@product>options>item":
				t.setAttribute("role", "radio"), t.setAttribute("aria-checked", n?.index === 0 ? "true" : "false"), t.setAttribute("tabindex", n?.index === 0 ? "0" : "-1"), typeof n?.onSelect == "function" && (t.onclick = (e) => {
					e.stopPropagation(), n.onSelect(n.index);
				}), n?.color && (t.style.backgroundColor = n.color, t.setAttribute("title", n.name || n.color)), t.className = `option-bubble shape-${this.config.optionShape} ${t.className || ""}`.trim();
				break;
			case "@product>caption": {
				let e = this.render("@product>caption>title", n), r = this.render("@product>caption>desc", n);
				e && t.appendChild(e), r && t.appendChild(r);
				break;
			}
			case "@product>caption>title":
				t.textContent = n?.title || "";
				break;
			case "@product>caption>desc":
				t.textContent = n?.description || n?.desc || "";
				break;
			case "@product>price":
				t.textContent = typeof n == "object" ? n.price || "Rp 0" : String(n);
				break;
			case "@product>checkout": t.textContent = this.config.buttonText || "Add to Cart";
		}
	}
	loading() {
		return t.create({
			shape: "stack",
			children: [
				{
					shape: "bone",
					aspect: "1 / 1"
				},
				{
					shape: "row",
					gap: "0.5rem",
					children: [
						{
							shape: "circle",
							width: "1.25rem"
						},
						{
							shape: "circle",
							width: "1.25rem"
						},
						{
							shape: "circle",
							width: "1.25rem"
						}
					]
				},
				{
					shape: "line",
					width: "62%"
				},
				{
					shape: "line",
					width: "88%"
				},
				{
					shape: "bone",
					width: "35%",
					height: "1.1rem"
				},
				{
					shape: "bone",
					height: "2.5rem"
				}
			]
		});
	}
	initialize(e, t, n) {
		let r = e || this.load("@product"), i = this.load("@product>options");
		r && (i && (this._boundKeyDownHandler = (t) => this._handleKeyDown(t, e), i.addEventListener("keydown", this._boundKeyDownHandler)), this.navigate(0, e), this.config.autoplay && (this.play(e), this.config.pauseOnHover && (r.addEventListener("mouseenter", () => {
			this.autoplayTimer && (window.clearInterval(this.autoplayTimer), this.autoplayTimer = void 0);
		}), r.addEventListener("mouseleave", () => {
			this.play();
		}))));
	}
	unmount() {
		this.autoplayTimer && (window.clearInterval(this.autoplayTimer), this.autoplayTimer = void 0);
		let e = this.load("@product>options");
		e && this._boundKeyDownHandler && e.removeEventListener("keydown", this._boundKeyDownHandler), this.destroy();
	}
	navigate(e, t) {
		let n = i(m, this).variants || [];
		if (!n.length) return;
		let r = (e + n.length) % n.length;
		t._currentDisplayIndex = r, this.currentDisplayIndex = r;
		let a = t.querySelector(".display"), o = t.querySelector(".img-fluid"), s = t.querySelectorAll(".option-bubble"), c = n[r];
		c && (s.forEach((e, t) => {
			e.classList.toggle("active", t === r);
		}), a && o && (o.style.opacity = "0.3", setTimeout(() => {
			c.color && (a.style.backgroundColor = c.color), c.src && (o.src = encodeURI(c.src)), o.style.opacity = "1";
		}, 80)), typeof this.config.onSelected == "function" && this.config.onSelected(c));
	}
	_handleKeyDown(e, t) {
		let n = t.querySelectorAll(".option-bubble");
		if (!n || !n.length) return;
		let r = this.currentDisplayIndex;
		if (e.key === "ArrowRight") r = (this.currentDisplayIndex + 1) % n.length;
		else if (e.key === "ArrowLeft") r = (this.currentDisplayIndex - 1 + n.length) % n.length;
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = n.length - 1;
		else if (e.key === "ArrowDown") r = (this.currentDisplayIndex + 1) % n.length;
		else if (e.key === "ArrowUp") r = (this.currentDisplayIndex - 1 + n.length) % n.length;
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = n.length - 1;
		else return;
		e.preventDefault(), n[r].focus(), this.navigate(r, t);
	}
	play(e) {
		let t = i(m, this).variants || [];
		!t || t.length <= 1 || (this.autoplayTimer && window.clearInterval(this.autoplayTimer), this.autoplayTimer = window.setInterval(() => {
			this.navigate(this.currentDisplayIndex + 1, e);
		}, this.config.duration));
	}
	checkout() {
		let e = (i(m, this).variants || [])[this.currentDisplayIndex] || {}, t = {
			productId: i(m, this).id,
			productTitle: i(m, this).title,
			selectedVariant: e,
			price: i(m, this).price
		};
		typeof this.config.onCheckout == "function" && this.config.onCheckout(t), this.config.emit && typeof this.config.emit == "function" && this.config.emit("elementChanged", {
			builder: this.builderId,
			type: "@product:checkout",
			element: this.load("@product>checkout"),
			data: t
		});
	}
};
// packages/components/product/ProductGrid.engine.ts
function g(e) {
	return Array.isArray(e) ? e.filter(Boolean) : Array.isArray(e?.data) ? e.data.filter(Boolean) : [];
}
// packages/components/product/ProductGrid.ts
var _ = class extends e {
	loading() {
		return t.create({
			shape: "row",
			gap: "1rem",
			children: [{
				shape: "bone",
				width: "30%",
				aspect: "3 / 4",
				count: 3
			}]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "product-card-grid"), n(this, "name", "product-card-grid"), n(this, "stylesheet", "./ProductGrid.css"), n(this, "config", void 0);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: {
				"@grid": {
					tagName: "section",
					className: "grid"
				},
				"@grid>container": {
					tagName: "div",
					className: "row full-width"
				}
			},
			card: {},
			onOpen: () => {},
			onCheckout: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = g(e), n = this.render("@grid", t), r = this.render("@grid>container", t);
		return t.forEach((e) => {
			let t = new h({
				optionShape: "round",
				autoplay: !1,
				duration: 3500,
				mode: "auto",
				...this.config.card
			}), n = Array.isArray(e.colors) ? e.colors : [], i = e.imageUrl || e.src || e.artwork?.src || "", a = n.map((e) => ({
				name: e.name,
				color: e.value,
				imageUrl: e.imageUrl || i,
				src: e.imageUrl || i
			})), o = {
				id: e.uid || `prod-${Math.random().toString(36).substring(7)}`,
				title: e.title || e.name || "T-Shirt",
				description: e.description || "",
				imageUrl: i,
				price: typeof e.price == "number" ? `Rp ${e.price.toLocaleString("id-ID")}` : String(e.price ?? ""),
				variants: a
			}, s = t.create({ content: o });
			s instanceof HTMLElement && r && (s.dataset.uid = o.id, s.addEventListener("click", () => this.config.onOpen(e)), r.appendChild(s));
		}), r && n && n.appendChild(r), this.load("@grid");
	}
	template(e, t, n) {}
	initialize() {}
};
// packages/components/product/ProductBuilder.ts
function v() {
	return [{
		id: "grid",
		scope: "grid",
		path: "@aio-ui/product",
		export: "ProductGridBuilder",
		stylesheet: "@aio-ui/product/index.css"
	}, {
		id: "detail",
		scope: "detail",
		path: "@aio-ui/product",
		export: "ProductDetailBuilder",
		stylesheet: "@aio-ui/product/index.css"
	}];
}
var y = /* @__PURE__ */ new WeakMap(), b = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakSet(), S = class extends e {
	constructor(e = {}) {
		super(), o(this, x), n(this, "builderId", "product"), n(this, "name", "product"), n(this, "stylesheet", ""), r(this, y, null), r(this, b, []);
		let t = {
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: c,
			view: "grid",
			grid: {},
			detail: {},
			onOpen: () => {},
			onBack: () => {},
			onAddToCart: () => {}
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e) {
		let t = e ?? {}, n = s(x, this, C).call(this, t), r = t?.record ?? t?.product ?? null, i = this.render("@product", t);
		if (!i) throw Error("[ProductBuilder] @product did not render; check the selector map.");
		return a(y, this, i), a(b, this, n), this.config.view === "detail" || !n.length && r ? s(x, this, T).call(this, i, r ?? n[0]) : s(x, this, w).call(this, i, n), i;
	}
	template() {}
	initialize() {}
	showList(e) {
		i(y, this) && s(x, this, w).call(this, i(y, this), e);
	}
};
function C(e) {
	if (Array.isArray(e)) return e.filter(Boolean);
	for (let t of [
		"items",
		"products",
		"data"
	]) if (Array.isArray(e?.[t])) return e[t].filter(Boolean);
	return [];
}
function w(e, t) {
	let n = new ((this.module("grid")) ?? _)({
		...this.config.grid,
		themeId: this.config.themeId,
		namespace: this.config.namespace,
		emit: this.config.emit,
		onOpen: (t) => {
			this.config.onOpen(t), s(x, this, T).call(this, e, t);
		}
	});
	a(b, this, t);
	let r = n.create({ content: t });
	this.host("grid") ? this.project("grid", r) : e.replaceChildren(r), this.config.emit?.("elementChanged", {
		builder: this.builderId,
		type: "@product>grid",
		element: r,
		data: { count: t.length }
	});
}
function T(e, t) {
	let n = new ((this.module("detail")) ?? p)({
		...this.config.detail,
		themeId: this.config.themeId,
		namespace: this.config.namespace,
		emit: this.config.emit,
		onBack: () => {
			this.config.onBack?.(), this.showList(i(b, this));
		},
		onAddToCart: (t) => {
			this.config.onAddToCart?.(t), this.config.emit?.("elementChanged", {
				builder: this.builderId,
				type: "@product>cart",
				element: e,
				data: t
			});
		}
	}).create({ content: t });
	this.host("detail") ? this.project("detail", n) : e.replaceChildren(n), this.config.emit?.("elementChanged", {
		builder: this.builderId,
		type: "@product>detail",
		element: n,
		data: { record: t }
	});
}
n(S, "contract", {
	schema: {
		t: "union",
		of: [
			{
				t: "list",
				of: {
					t: "record",
					open: !0
				}
			},
			{
				t: "record",
				open: !0,
				of: { record: {
					t: "record",
					open: !0
				} }
			},
			{
				t: "record",
				open: !0,
				of: { items: {
					t: "list",
					of: {
						t: "record",
						open: !0
					}
				} }
			}
		]
	},
	example: { items: [{
		id: "p1",
		title: "T-shirt",
		price: 12e4,
		image: "p1.png"
	}] }
});
export { S as ProductBuilder, h as ProductCardBuilder, p as ProductDetailBuilder, _ as ProductGridBuilder, v as productModules };
