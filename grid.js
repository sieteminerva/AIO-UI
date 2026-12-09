import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/DomUtils-BmLy3_4j.js";
import { t as r } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as i, t as a } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as o } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
// packages/components/grid/Grid.ts
var s = /* @__PURE__ */ new WeakMap(), c = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [{
				shape: "row",
				gap: "0.5rem",
				children: [{
					shape: "bone",
					width: "4.5rem",
					height: "1.4rem",
					count: 3
				}]
			}, {
				shape: "row",
				gap: "0.9rem",
				children: [
					{
						shape: "bone",
						width: "28%",
						aspect: "3 / 4"
					},
					{
						shape: "bone",
						width: "28%",
						aspect: "1 / 1.6"
					},
					{
						shape: "bone",
						width: "28%",
						aspect: "3 / 5"
					}
				]
			}]
		});
	}
	constructor(e = {}) {
		super(), r(this, "builderId", "grid"), r(this, "name", "grid"), r(this, "stylesheet", "./Grid.css"), i(this, s, []), r(this, "displayedCount", 0), r(this, "selectedCategory", null), r(this, "currentPage", 1), r(this, "isServerFetching", !1), r(this, "modal", void 0), r(this, "observer", void 0), r(this, "_updateSlider", (e, t = !1) => {
			let n = this.load("@grid>filter>slider");
			if (!n || !e) return;
			t ? n.style.transition = "none" : n.style.transition = "";
			let r = e.offsetLeft, i = e.offsetTop, a = e.offsetWidth, o = e.offsetHeight;
			if (n.style.width = `${a}px`, n.style.height = `${o}px`, n.style.transform = `translate3d(${r}px, ${i}px, 0)`, e.offsetWidth === 0 && t) requestAnimationFrame(() => {
				this._updateSlider(e, !0);
			});
			else {
				if (t) {
					let t = () => this._measureSlider(e);
					requestAnimationFrame(() => requestAnimationFrame(t)), window.setTimeout(t, 350);
				}
				t && requestAnimationFrame(() => {
					setTimeout(() => {
						n.style.transition = "";
					}, 50);
				});
			}
		}), r(this, "_measureSlider", (e) => {
			let t = this.load("@grid>filter>slider");
			t && e && (t.style.transition = "none", t.style.width = `${e.offsetWidth}px`, t.style.height = `${e.offsetHeight}px`, t.style.transform = `translate3d(${e.offsetLeft}px, ${e.offsetTop}px, 0)`, requestAnimationFrame(() => {
				t.style.transition = "";
			}));
		});
		let t = {
			themeId: "default",
			container: null,
			column: 3,
			appearance: "default",
			lazyload: !0,
			maxDisplayed: 5,
			useLoadButton: !0,
			category: null,
			defaultCategory: null,
			selectors: {
				"@container": {
					tagName: "section",
					className: "grid gallery"
				},
				"@grid": {
					tagName: "div",
					className: "cells"
				},
				"@grid>filter": {
					tagName: "nav",
					className: "filter menu"
				},
				"@grid>filter>item": {
					tagName: "button",
					className: "item"
				},
				"@grid>filter>slider": {
					tagName: "span",
					className: "slider"
				},
				"@grid>item": {
					tagName: "figure",
					className: "item is-fade-in"
				},
				"@grid>item>image": { tagName: "img" },
				"@grid>item>title": {
					tagName: "h3",
					className: "title"
				},
				"@grid>item>desc": {
					tagName: "p",
					className: "desc"
				},
				"@grid>item>actions": {
					tagName: "div",
					className: "actions"
				},
				"@grid>modal": {
					tagName: "div",
					className: "modal hidden"
				},
				"@grid>modal>stage": {
					tagName: "figure",
					className: "stage"
				},
				"@grid>modal>image": {
					tagName: "img",
					className: "img"
				},
				"@grid>modal>caption": {
					tagName: "figcaption",
					className: "caption"
				},
				"@grid>modal>title": {
					tagName: "h3",
					className: "title"
				},
				"@grid>modal>desc": {
					tagName: "p",
					className: "desc"
				},
				"@grid>modal>close": {
					tagName: "i",
					className: "icon cross",
					wrapper: ".close"
				},
				"@grid>modal>next": {
					tagName: "i",
					className: "icon arrow right",
					wrapper: ".next"
				},
				"@grid>modal>previous": {
					tagName: "i",
					className: "icon arrow left",
					wrapper: ".previous"
				},
				"@grid>spinner": {
					tagName: "div",
					className: "spinner hidden"
				},
				"@grid>sentinel": {
					tagName: "div",
					className: "sentinel"
				},
				"@grid>trigger": {
					tagName: "button",
					className: "more"
				}
			},
			loadFn: null,
			onScrollEnd: null,
			onLoadTriggered: null,
			namespace: null,
			emit: null
		};
		this.config = this.resolveConfig(t, e);
	}
	set items(e) {
		Array.isArray(e) ? o(s, this, e.map((e) => e instanceof HTMLElement ? e : Object.freeze({
			...e,
			title: e.title ? String(e.title).trim() : void 0,
			description: e.description ? String(e.description).trim() : void 0,
			category: e.category ? String(e.category).trim() : void 0,
			image: e.image || e.imageUrl ? String(e.image || e.imageUrl).trim() : void 0
		}))) : console.error("Validasi Gagal: Data grid harus berupa array.");
	}
	get currentVisibleRecords() {
		return a(s, this).filter((e) => e instanceof HTMLElement ? !1 : this.selectedCategory === null || e.category === this.selectedCategory).slice(0, this.displayedCount).filter((e) => !!(e.image || e.imageUrl));
	}
	prepare(e, t) {
		let n = e;
		Array.isArray(e) && (n = {
			id: this.config.container instanceof HTMLElement ? this.config.container.id : "grid-legacy-root",
			className: "section grid gallery",
			items: e
		}), this.items = n.items || [], this.displayedCount = 0, this.currentPage = 1;
		let r = this.render("@container", n), i = /* @__PURE__ */ new Set();
		a(s, this).forEach((e) => {
			!(e instanceof HTMLElement) && e.category && i.add(e.category.trim());
		});
		let o = Array.from(i), c = this.config.defaultCategory;
		if (this.selectedCategory = c && o.includes(c) ? c : null, o.length > 0) {
			let e = this._renderFilterMenu(o, this.selectedCategory);
			r?.appendChild(e);
		}
		let l = this.render("@grid", e);
		return r?.appendChild(l), this.modal = this._initModal(), this._applyFilter(this.selectedCategory), this.load("@container");
	}
	template(e, t, r) {
		switch (e) {
			case "@container":
				if (this.config.container instanceof HTMLElement) t.id = this.config.container.id || t.id, t.className = `${this.config.container.className} ${t.className}`.trim();
				else if (typeof this.config.container == "string") {
					let e = document.querySelector(this.config.container);
					e && (t.id = e.id);
				}
				break;
			case "@grid":
				t.dataset.appearance = this.config.appearance === "squared" ? "squared" : "masonry", t.style.setProperty("--grid-columns", this.config.column.toString());
				break;
			case "@grid>filter": {
				let e = r?.categories || [], n = r?.selected ?? null, i = r?.onSelect, a = this.render("@grid>filter>item", {
					label: "All",
					active: n === null,
					onSelect: i
				});
				a && t.appendChild(a), e.forEach((e) => {
					let r = this.render("@grid>filter>item", {
						label: e,
						active: n === e,
						onSelect: i
					});
					r && t.appendChild(r);
				});
				let o = this.render("@grid>filter>slider");
				o && t.appendChild(o);
				break;
			}
			case "@grid>filter>item":
				t.textContent = r?.label || "", t.classList.toggle("active", !!r?.active), t._categoryToken = r?.label, typeof r?.onSelect == "function" && (t.onclick = () => r.onSelect(r.label, t));
				break;
			case "@grid>item": {
				let e = r?.item ?? r, n = r?.modalIndex ?? -1;
				if (e instanceof HTMLElement) {
					t.appendChild(e);
					break;
				}
				let i = e;
				if (i.className && t.classList.add(...String(i.className).split(" ")), i.id && (t.id = i.id), i.image || i.imageUrl) {
					let e = this.render("@grid>item>image", {
						...i,
						modalIndex: n
					});
					e && t.appendChild(e);
				}
				if (i.title || i.description) {
					let e = document.createElement("header");
					if (e.className = "caption", i.title) {
						let t = this.render("@grid>item>title", i);
						t && e.appendChild(t);
					}
					if (i.description) {
						let t = this.render("@grid>item>desc", i);
						t && e.appendChild(t);
					}
					t.appendChild(e);
				}
				if (i.actions && Array.isArray(i.actions)) {
					let e = this.render("@grid>item>actions", i.actions);
					e && t.appendChild(e);
				}
				r?.modalIndex !== void 0 && r?.modalIndex !== -1 && (t.onclick = (e) => {
					e.stopPropagation(), this.modal.show(r.modalIndex);
				});
				break;
			}
			case "@grid>item>image": {
				let e = t;
				e.src = encodeURI(r?.image || r?.imageUrl || ""), e.alt = r?.title || "Gallery image", this.config.lazyload && (e.loading = "lazy"), e.onerror = () => {
					e.src = n();
				};
				break;
			}
			case "@grid>item>title":
				t.textContent = r?.title || "";
				break;
			case "@grid>item>desc":
				t.textContent = r?.description || "";
				break;
			case "@grid>item>actions": {
				let e = Array.isArray(r) ? r : [];
				for (let n of e) {
					let e = n.href ? document.createElement("a") : document.createElement("button");
					n.id && (e.id = n.id), e instanceof HTMLAnchorElement && n.href && (e.href = n.href), e.textContent = n.label || "Click", n.onClick && e.addEventListener("click", (e) => n.onClick(e)), t.appendChild(e);
				}
				break;
			}
			case "@grid>modal": {
				let e = this.render("@grid>modal>previous", r), n = this.render("@grid>modal>stage", r), i = this.render("@grid>modal>next", r), a = this.render("@grid>modal>close", r);
				e && t.appendChild(e.__outer ?? e), n && t.appendChild(n), i && t.appendChild(i.__outer ?? i), a && t.appendChild(a.__outer ?? a);
				break;
			}
			case "@grid>modal>stage": {
				let e = this.render("@grid>modal>image", r), n = this.render("@grid>modal>caption", r);
				e && t.appendChild(e), n && t.appendChild(n);
				break;
			}
			case "@grid>modal>caption": {
				let e = this.render("@grid>item>title", r), n = this.render("@grid>item>desc", r);
				e && t.appendChild(e), n && t.appendChild(n);
				break;
			}
			case "@grid>modal>image": {
				let e = t;
				e.decoding = "async", e.src = encodeURI(String(r?.image || "")), e.alt = r?.title || "Gallery image";
				break;
			}
			case "@grid>modal>close":
				(t.closest("button") ?? t.parentElement ?? t).setAttribute("aria-label", "Close image");
				break;
			case "@grid>modal>next":
				(t.closest("button") ?? t.parentElement ?? t).setAttribute("aria-label", "Next image");
				break;
			case "@grid>modal>previous":
				(t.closest("button") ?? t.parentElement ?? t).setAttribute("aria-label", "Previous image");
				break;
			case "@grid>trigger": t.textContent = "Load More";
		}
	}
	initialize() {
		let e = this.load("@grid>filter")?.querySelector(".item.active");
		e && requestAnimationFrame(() => this._updateSlider(e, !0));
	}
	unmount() {
		this.observer && (this.observer.disconnect(), this.observer = void 0), this.modal && typeof this.modal.destroy == "function" && this.modal.destroy(), this.remove("@grid>trigger", "@grid>spinner"), this.destroy();
	}
	_initPaginationTrigger(e) {
		if (this.config.useLoadButton) {
			let t = this.load("@grid>trigger") || this.render("@grid>trigger");
			t.onclick = () => this._handleNextBatchTrigger(), e.append(t);
		} else {
			let t = this.load("@grid>sentinel") || this.render("@grid>sentinel");
			e.insertBefore(t, this.load("@grid>spinner") || null), this.observer = new IntersectionObserver((e) => {
				e.forEach((e) => {
					let t = a(s, this).filter((e) => e instanceof HTMLElement ? !1 : this.selectedCategory === null || e.category === this.selectedCategory).length;
					e.isIntersecting && this.displayedCount < t && this._handleNextBatchTrigger();
				});
			}, { rootMargin: "200px" }), this.observer.observe(t);
		}
		this._handleNextBatchTrigger();
	}
	async _handleNextBatchTrigger() {
		let e = a(s, this).filter((e) => this.selectedCategory === null || e.category === this.selectedCategory);
		if (this.displayedCount < e.length) this._loadNextBatch();
		else if (typeof this.config.loadFn == "function" && !this.isServerFetching) {
			this.isServerFetching = !0, this.currentPage++, this.config.onLoadTriggered && typeof this.config.onLoadTriggered == "function" && this.config.onLoadTriggered(this.currentPage), this.load("@grid>spinner")?.classList.remove("hidden");
			try {
				console.log(`🚀 [GAS Data Stream] Querying page ${this.currentPage} for category: ${this.selectedCategory}`);
				let e = await this.config.loadFn(this.currentPage, this.selectedCategory);
				if (e && e.length > 0) {
					let t = Array.from(this.load("@grid").querySelectorAll(".item"));
					if (t.length > 24) {
						console.log("🧹 [RAM Shield]: Flushing past batch elements to optimize physical RAM memory.");
						for (let e = 0; e < 8; e++) t.shift()?.remove();
					}
					o(s, this, [...a(s, this), ...e]), this._loadNextBatch();
				} else console.log("🏁 [GAS Data Stream] Reach end of server rows database table."), this.config.onScrollEnd && typeof this.config.onScrollEnd == "function" && this.config.onScrollEnd(), this._killPaginationControls();
			} catch (e) {
				console.error("[GAS Data Stream Error]:", e);
			} finally {
				this.isServerFetching = !1, this.load("@grid>spinner")?.classList.add("hidden");
			}
		}
	}
	_loadNextBatch() {
		let e = a(s, this).filter((e) => e instanceof HTMLElement ? !1 : this.selectedCategory === null || e.category === this.selectedCategory), t = this.displayedCount, n = Math.min(t + this.config.maxDisplayed, e.length);
		if (this._syncColumnCount(), t >= n) return;
		let r = this.load("@grid>spinner");
		r?.classList.remove("hidden");
		let i = document.createDocumentFragment(), o = this.load("@grid").querySelectorAll(".item").length, c = 0;
		for (let r = t; r < n; r++) {
			let t = e[r], n = -1;
			!(t instanceof HTMLElement) && (t.image || t.imageUrl) && (n = o, o++);
			let a = this._createItem(t, n);
			a.style.setProperty("--batch-index", c.toString()), c++, i.appendChild(a);
		}
		this.load("@grid").appendChild(i), this.displayedCount = n, this.displayedCount >= e.length && !this.config.loadFn && this._killPaginationControls(), setTimeout(() => {
			r?.classList.add("hidden");
		}, 200), this.displayedCount >= e.length && (this.observer && this.observer.disconnect(), this.remove("@grid>spinner"));
	}
	_syncColumnCount() {
		let e = this.load("@grid");
		if (!e) return;
		let t = Math.max(1, Number(this.config.column) || 1);
		e.style.setProperty("--grid-columns", String(t));
	}
	_killPaginationControls() {
		this.observer && this.observer.disconnect(), this.remove("@grid>trigger", "@grid>spinner");
	}
	_renderFilterMenu(e, t) {
		return this.render("@grid>filter", {
			categories: e,
			selected: t,
			onSelect: (e, t) => {
				this._handleCategoryChange(e === "All" ? null : e, t);
			}
		});
	}
	_handleCategoryChange(e, t) {
		let n = "active";
		this.load("@grid>filter")?.querySelectorAll(".item").forEach((e) => {
			e.classList.remove(n);
		}), t.classList.add(n), this._updateSlider(t), this.selectedCategory = e, this._applyFilter(e);
	}
	_applyFilter(e) {
		this.observer && (this.observer.disconnect(), this.observer = void 0), this.remove("@grid>item", "@grid>item>actions", "@grid>item>image", "@grid>item>title", "@grid>item>desc", "@grid>spinner", "@grid>trigger"), this.load("@grid").replaceChildren(), this.displayedCount = 0, this.currentPage = 1, this.selectedCategory = e, this._syncColumnCount();
		let t = this.load("@container");
		this._createSpinner(t), this._initPaginationTrigger(t);
	}
	_createSpinner(e) {
		let t = this.load("@grid>spinner") || this.render("@grid>spinner");
		e.appendChild(t);
	}
	_createItem(e, t) {
		let n = this.render("@grid>item", {
			item: e,
			modalIndex: t
		});
		return n?.addEventListener("animationend", () => {
			n.classList.remove("is-fade-in");
		}, { once: !0 }), n;
	}
	_initModal() {
		let e = 0, t = !1, n = null, r = this.load("@container"), i = (e) => ({
			image: e.image || e.imageUrl || "",
			title: e.title,
			description: e.description
		}), a = () => {
			n && (n.classList.add("hidden"), t = !1);
		}, o = (n) => {
			t && (n.key === "ArrowRight" && (n.preventDefault(), l(e + 1)), n.key === "ArrowLeft" && (n.preventDefault(), l(e - 1)), n.key === "Escape" && (n.preventDefault(), a()));
		}, s = (e) => {
			e.target === n && a();
		}, c = (t) => {
			t.setAttribute("tabindex", "-1"), t.addEventListener("keydown", o), t.addEventListener("click", s);
			let n = t.querySelector(".close"), r = t.querySelector(".next"), i = t.querySelector(".previous");
			n && (n.onclick = a), r && (r.onclick = () => l(e + 1)), i && (i.onclick = () => l(e - 1));
		}, l = (a) => {
			let o = this.currentVisibleRecords;
			o.length && (e = (a + o.length) % o.length, n && this.remove("@grid>modal"), n = this.render("@grid>modal", i(o[e])), c(n), r.appendChild(n), n.classList.remove("hidden"), t = !0, setTimeout(() => n?.focus(), 50));
		};
		return {
			show: l,
			destroy: () => {
				n?.removeEventListener("keydown", o), n?.removeEventListener("click", s), n?.remove(), n = null, t = !1;
			}
		};
	}
};
r(c, "contract", {
	schema: {
		t: "union",
		of: [{
			t: "record",
			open: !0,
			of: { items: {
				t: "list",
				req: !0,
				of: {
					t: "union",
					of: [{ t: "element" }, {
						t: "record",
						open: !0
					}]
				}
			} }
		}, {
			t: "list",
			of: {
				t: "union",
				of: [{ t: "element" }, {
					t: "record",
					open: !0
				}]
			}
		}]
	},
	example: { items: [{
		image: "a.png",
		category: "Branding",
		title: "Project A"
	}] }
});
export { c as GridBuilder };
