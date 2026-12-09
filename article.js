import { t as e } from "./chunks/DomUtils-BmLy3_4j.js";
import { t } from "./chunks/dist-DXB8X9zX.js";
import { t as n } from "./chunks/dist-TpyrOWIZ.js";
import { t as r } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/article/Article.ts
function i(e, t) {
	let n = t?.slug ?? t?.uid;
	n != null && (e.dataset.articleId = String(n));
}
var a = class extends t {
	loading() {
		return n.create({
			shape: "stack",
			children: [
				{
					shape: "bone",
					aspect: "16 / 9"
				},
				{
					shape: "line",
					width: "55%"
				},
				{
					shape: "row",
					gap: "0.5rem",
					children: [{
						shape: "circle",
						width: "1.5rem"
					}, {
						shape: "line",
						width: "30%"
					}]
				},
				{
					shape: "line",
					count: 3
				}
			]
		});
	}
	constructor(e = {}) {
		super(), r(this, "builderId", "article"), r(this, "name", "article"), r(this, "stylesheet", "./Article.css"), r(this, "currentRawServerResponse", null), r(this, "viewSpecs", []), r(this, "listElement", null), r(this, "records", /* @__PURE__ */ new Map()), r(this, "handleClick", (e) => {
			let t = e.currentTarget, n = e.target, r = n.closest("[data-article-id]");
			if (r) {
				let e = this.records.get(String(r.dataset.articleId));
				if (e) {
					this.showDetail(t, e);
					return;
				}
			}
			if (n.closest("[data-view=\"back\"], button.back")) {
				this.showList(t);
				return;
			}
			let i = n.closest(".pagination .item");
			i && i.dataset.url && this.config.emit?.("elementChanged", {
				builder: this.builderId,
				type: "@article>pagination",
				element: i,
				data: {
					endpoint: i.dataset.url,
					module: this
				}
			});
		});
		let t = {
			themeId: "default",
			selectors: {
				"@container": {
					tagName: "section",
					className: "article"
				},
				"@article>list": {
					tagName: "div",
					className: "row"
				},
				"@article>pagination": {
					tagName: "div",
					className: "pagination"
				},
				"@article>figure": {
					tagName: "figure",
					className: "media"
				},
				"@article>header": {
					tagName: "header",
					className: "item"
				},
				"@article>header>title": {
					tagName: "h3",
					className: "title"
				},
				"@article>header>meta": {
					tagName: "div",
					className: "meta"
				},
				"@article>item": {
					tagName: "article",
					className: "item"
				},
				"@article>item>caption": {
					tagName: "p",
					className: "caption"
				},
				"@article>aside": {
					tagName: "aside",
					className: "aside"
				},
				"@article>aside>block": {
					tagName: "div",
					className: "block recommendations"
				},
				"@article>aside>title": {
					tagName: "button",
					className: "title"
				},
				"@article>aside>item": {
					tagName: "a",
					className: "item"
				},
				"@article>controls": {
					tagName: "div",
					className: "controls"
				},
				"@article>controls>back": {
					tagName: "button",
					className: "back"
				},
				"@article>controls>next": {
					tagName: "button",
					className: "next"
				},
				"@article>controls>pagination": {
					tagName: "div",
					className: "pagination"
				},
				"@article>controls>pagination>item": {
					tagName: "button",
					className: "item"
				},
				"@article>controls>filter": {
					tagName: "h2",
					className: "filter"
				},
				"@article>controls>view": {
					tagName: "button",
					className: "view"
				},
				"@article>detail": {
					tagName: "article",
					className: "detail"
				},
				"@article>detail>header": {
					tagName: "header",
					className: "header"
				},
				"@article>detail>body": {
					tagName: "div",
					className: "body"
				}
			},
			namespace: null,
			views: [],
			initialSlug: "",
			initialView: "list",
			view: "card",
			position: "right",
			recommendation: 5,
			items: 5,
			navigate: () => {},
			emit: () => {}
		};
		this.config = this.resolveConfig(t, e);
		let n = this.config.views ?? [];
		this.viewSpecs = n.length ? n : [
			{ view: "controls" },
			{
				view: "list",
				display: "card"
			},
			{
				view: "aside",
				count: this.config.items ?? 5
			}
		];
	}
	prepare(e, t) {
		this.currentRawServerResponse = e ?? {}, this.listElement = null, this.records.clear();
		let n = this.render("@container", this.currentRawServerResponse), r = Array.isArray(this.currentRawServerResponse?.data) ? this.currentRawServerResponse.data : [];
		r.forEach((e, t) => {
			let n = String(e?.slug ?? e?.uid ?? t);
			this.records.set(n, e);
		});
		let i = (e) => this.viewSpecs.length === 0 || this.viewSpecs.some((t) => t.view === e);
		if (i("controls")) {
			let e = this.render("@article>controls", this.currentRawServerResponse);
			if (e) {
				e.dataset.view = "controls";
				let t = this.render("@article>controls>back", { label: "Kembali" });
				t && (t.dataset.view = "back", e.appendChild(t));
				let r = this.render("@article>controls>pagination", this.currentRawServerResponse);
				r && (r.dataset.view = "pagination", e.appendChild(r)), n.appendChild(e);
			}
		}
		if (i("list")) {
			let e = this.render("@article>list", this.currentRawServerResponse);
			e && (e.dataset.view = "list", e.dataset.display = this.config.view || "card", r.forEach((t) => {
				let n = this.render("@article>item", t);
				n && e.appendChild(n);
			}), n.appendChild(e));
		}
		if (this.config.recommendation && Array.isArray(this.currentRawServerResponse?.data)) {
			let e = this.render("@article>aside", this.currentRawServerResponse);
			e && (e.dataset.view = "aside", n.appendChild(e));
		}
		if (this.config.initialView === "detail" && this.config.initialSlug) {
			let e = this.records.get(String(this.config.initialSlug));
			e && this.showDetail(n, e, { navigate: !1 });
		}
		return n;
	}
	showDetail(e, t = null, n = {}) {
		if (!t) return;
		let r = n.navigate !== !1, i = e.querySelector("article.detail");
		if (!i) {
			let t = e.querySelector("[data-view=\"list\"]");
			if (!t) return;
			this.listElement = t;
		}
		let a = this.render("@article>detail", t);
		a && (a.dataset.view = "detail", t.slug && r && (typeof this.config.navigate == "function" && this.config.navigate(t.slug), this.config.emit?.("elementChanged", {
			builder: this.builderId,
			type: "@article>detail",
			element: a,
			data: {
				slug: t.slug,
				article: t
			}
		})), i ? i.replaceWith(a) : this.listElement.replaceWith(a));
	}
	showList(e) {
		if (!this.listElement) return;
		let t = e.querySelector("article.detail");
		t && t.replaceWith(this.listElement), typeof this.config.navigate == "function" && this.config.navigate(""), this.config.emit?.("elementChanged", {
			builder: this.builderId,
			type: "@article>list",
			element: this.listElement,
			data: { back: !0 }
		}), this.listElement = null;
	}
	template(t, n, r, a) {
		switch (t) {
			case "@container": break;
			case "@article>figure":
				let t = document.createElement("img");
				t.src = encodeURI(r), t.onerror = (n) => {
					t.src = e();
				}, n.appendChild(t);
				break;
			case "@article>header":
				let a = this.render("@article>header>title", r.title);
				a && n.appendChild(a);
				let o = this.render("@article>header>meta", {
					author: r.author,
					date: r.date
				});
				o && n.appendChild(o);
				break;
			case "@article>header>title":
				n.textContent = r || "Untitled Article";
				break;
			case "@article>header>meta": {
				let e = r.author, t = r.date || "Baru saja";
				if (e) {
					let t = document.createElement("span");
					t.className = "author", t.append("Oleh: ");
					let r = document.createElement("strong");
					r.textContent = String(e), t.appendChild(r), n.appendChild(t);
					let i = document.createElement("span");
					i.className = "divider", i.textContent = "•", n.appendChild(i);
				}
				let i = document.createElement("span");
				i.className = "date", i.textContent = String(t), n.appendChild(i);
				break;
			}
			case "@article>controls": break;
			case "@article>controls>back":
				let s = document.createElement("i");
				s.className = "icon arrow left", n.textContent = r?.backLabel || r?.label || "back", n.prepend(s);
				break;
			case "@article>controls>next":
				let c = document.createElement("i");
				c.className = "icon arrow right", n.textContent = r?.label || "next", n.append(c);
				break;
			case "@article>controls>view":
				let l = document.createElement("i");
				l.className = "icon display list", n.title = r?.label || "display list", n.append(l);
				break;
			case "@article>controls>pagination":
				let u = r?.meta?.links || r?.links;
				if (!u) break;
				for (let [e, t] of Object.entries(u)) {
					if (!t) continue;
					let r = this.render("@article>controls>pagination>item", {
						role: e,
						href: t
					});
					r && n.appendChild(r);
				}
				break;
			case "@article>controls>pagination>item":
				n.textContent = String((r?.role || "").toUpperCase()), r?.href && (n.dataset.role = r.role, n.dataset.url = r.href, n._hateoasServerUrl = r.href), r?.active && n.classList.add("active-page");
				break;
			case "@article>controls>filter":
				n.textContent = r?.filter || "";
				break;
			case "@article>item": {
				if (i(n, r), r.thumbnail) {
					let e = this.render("@article>figure", r.thumbnail);
					e.className = "thumbnail", e && n.appendChild(e);
				}
				let e = this.render("@article>header", {
					title: r.title,
					author: r.author,
					date: r.date
				});
				e && n.appendChild(e);
				let t = this.render("@article>item>caption", r.summary);
				t && n.appendChild(t);
				break;
			}
			case "@article>item>caption":
				n.textContent = r || "";
				break;
			case "@article>aside":
				if (this.config.recommendation && Array.isArray(r?.data)) {
					n.setAttribute("position", this.config.position || "right");
					let e = this.render("@article>aside>title", { title: "Rekomendasi" });
					e && n.appendChild(e);
					let t = this.render("@article>aside>block", r);
					t && n.appendChild(t);
				}
				break;
			case "@article>aside>title":
				n.textContent = r?.title || "Rekomendasi";
				break;
			case "@article>aside>block":
				r.data.slice(0, this.config.items ?? 5).forEach((e) => {
					let t = this.render("@article>aside>item", e);
					t && n.appendChild(t);
				});
				break;
			case "@article>aside>item":
				i(n, r);
				let d = this.render("@article>figure", r.thumbnail), f = this.render("@article>header", {
					title: r.title,
					date: r.date
				});
				n.append(d, f);
				break;
			case "@article>detail":
				let p = r.largeCover || r.imageUrl || r.thumbnail;
				if (p) {
					let e = this.render("@article>figure", p);
					e.className = "cover", e && n.appendChild(e);
				}
				let m = this.render("@article>header", r);
				m && n.appendChild(m);
				let h = this.render("@article>detail>body", r.body);
				h && n.appendChild(h);
				break;
			case "@article>detail>body": r instanceof HTMLElement ? n.appendChild(r) : typeof r == "string" && (n.textContent = r);
		}
	}
	initialize(e, t, n) {
		let r = e ?? this.load("@container");
		r && (r.removeEventListener("click", this.handleClick), r.addEventListener("click", this.handleClick));
	}
};
r(a, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: { data: {
			t: "list",
			of: {
				t: "record",
				open: !0,
				of: {
					slug: {
						t: "string",
						req: !0
					},
					title: { t: "string" },
					thumbnail: { t: "string" },
					date: { t: "string" },
					body: { t: "string" }
				}
			}
		} }
	},
	example: { data: [{
		slug: "article-1",
		title: "First article",
		body: "…"
	}] }
});
export { a as ArticleBuilder };
