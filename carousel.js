import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/carousel/Carousel.kit.ts
var r = {
	"data-carousel": "carousel",
	"data-show-control": "showControl",
	"data-show-navigation": "showNavigation",
	"data-autoplay": "autoPlay",
	"data-vertical": "vertical",
	"data-slides-per-view": "slidesPerView",
	"data-animation": "animation",
	"data-loop": "loop",
	"data-slide-height": "slideHeight",
	"data-slide-width": "slideWidth",
	"data-pause-on-hover": "pauseOnHover"
}, i = class extends e {
	loading() {
		return t.create({
			shape: "stack",
			children: [{
				shape: "bone",
				aspect: "16 / 9"
			}, {
				shape: "row",
				gap: "0.4rem",
				children: [{
					shape: "circle",
					width: "0.5rem",
					count: 5
				}]
			}]
		});
	}
	constructor(e = {}) {
		super(), n(this, "builderId", "carousel"), n(this, "name", "carousel"), n(this, "stylesheet", "./Carousel.css"), n(this, "currentIndex", 0), n(this, "autoPlayTimer", void 0), n(this, "rConfig", void 0), n(this, "container", void 0), n(this, "track", void 0), n(this, "slides", []), n(this, "dots", []), n(this, "buttons", []), n(this, "handleEnter", (e) => {
			let t = e.currentTarget;
			this.config.pauseOnHover && this.autoPlayTimer && (window.clearInterval(this.autoPlayTimer), this.autoPlayTimer = void 0), t.classList.add("hovering");
		}), n(this, "handleLeave", (e) => {
			let t = e.currentTarget;
			this.config.pauseOnHover && this.rConfig.autoPlay && this.startAutoPlay(), t.classList.remove("hovering");
		}), n(this, "next", () => this._navigateTo(this.currentIndex + 1)), n(this, "previous", () => this._navigateTo(this.currentIndex - 1)), n(this, "resetAutoPlay", () => {
			this.autoPlayTimer && (window.clearInterval(this.autoPlayTimer), this.startAutoPlay());
		});
		let t = {
			themeId: "default",
			container: "",
			showNavigation: !0,
			showControl: "auto",
			autoPlay: 4e3,
			animation: "fade",
			slidesPerView: 1,
			vertical: !1,
			loop: !0,
			pauseOnHover: !0,
			slideHeight: "",
			slideWidth: "",
			selectors: {
				"@container": {
					tagName: "div",
					className: "carousel-widget-wrapper"
				},
				"@carousel": {
					tagName: "div",
					className: "carousel"
				},
				"@carousel>control": {
					tagName: "div",
					className: "control-group"
				},
				"@carousel>control>prev": {
					tagName: "button",
					className: "control prev"
				},
				"@carousel>control>next": {
					tagName: "button",
					className: "control next"
				},
				"@carousel>navigations": {
					tagName: "div",
					className: "navigations"
				},
				"@carousel>navigations>dot": {
					tagName: "button",
					className: "dot"
				},
				"@carousel>track": {
					tagName: "div",
					className: "track"
				},
				"@carousel>track>slide": {
					tagName: "div",
					className: "slide"
				},
				"@carousel>track>slide>inner": {
					tagName: "div",
					className: "slide-inner"
				},
				"@carousel>track>slide>caption": {
					tagName: "div",
					className: "caption"
				},
				"@carousel>track>slide>title": {
					tagName: "h3",
					className: "title"
				},
				"@carousel>track>slide>desc": {
					tagName: "p",
					className: "desc"
				},
				"@carousel>track>slide>image": {
					tagName: "img",
					className: "img-fluid"
				}
			},
			namespace: null,
			emit: null
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e, t) {
		this.unmount(), this.currentIndex = 0, this.slides = [], this.dots = [], this.buttons = [], e?.config && (this.config = this.resolveConfig(this.config, e.config));
		let n = this.resolveContainer(this.config.container), r = this.render("@carousel", e);
		return n ? (n.appendChild(r), this.container = n) : this.container = r, this.container;
	}
	resolveContainer(e) {
		return e ? e instanceof HTMLElement ? e : typeof e == "string" ? document.querySelector(e) : null : null;
	}
	initialize(e) {
		if (this.rConfig || (this.rConfig = this.resolveRuntimeConfig(e, {}, this.slides.length)), this.track && this.slides.length !== 0) {
			if (this.rConfig.showControl && this.slides.length > 1 && this.attachControls(e), this.rConfig.showNavigation && this.slides.length > 1) {
				let t = this.rConfig.maxDots || this.slides.length;
				this.attachNavigation(e, this.slides.slice(0, t));
			}
			this.rConfig.vertical ? this.renderVerticalMode(e) : this.renderHorizontalMode(e), this.rConfig.autoPlay && this.startAutoPlay(), e.removeEventListener("mouseenter", this.handleEnter), e.removeEventListener("mouseleave", this.handleLeave), (this.config.pauseOnHover || this.config.showControl === "auto" || this.config.showNavigation === "auto") && (e.addEventListener("mouseenter", this.handleEnter), e.addEventListener("mouseleave", this.handleLeave));
		}
	}
	template(e, t, n) {
		let r = this.config?.vertical;
		switch (e) {
			case "@carousel":
				t.className = `carousel anim-${this.config.animation} ${t.className || ""}`.trim(), t.setAttribute("role", "region"), t.setAttribute("aria-roledescription", "carousel"), (this.config.showControl === "auto" || this.config.showNavigation === "auto") && t.classList.add("auto-controls");
				let e = Array.isArray(n) ? n : void 0;
				if (this.slides.length === 0 && Array.isArray(e)) {
					this.rConfig = this.resolveRuntimeConfig(t, n, e.length);
					let r = this.render("@carousel>track", e);
					this.track = r, r && t.appendChild(r);
				}
				break;
			case "@carousel>track":
				let i = Array.isArray(n) ? n : [];
				this.slides = i.map((e, n) => {
					let r = this.render("@carousel>track>slide", {
						...e,
						index: n,
						total: i.length
					});
					return r && t.appendChild(r), r;
				});
				break;
			case "@carousel>track>slide": {
				if (t.setAttribute("role", "group"), t.setAttribute("aria-roledescription", "slide"), typeof n?.index == "number") {
					let e = n.total ?? this.slides.length ?? "?";
					t.setAttribute("aria-label", `${n.index + 1} / ${e}`);
				}
				let e = this.render("@carousel>track>slide>inner", n);
				e && t.appendChild(e);
				break;
			}
			case "@carousel>track>slide>inner":
				if (n?.image || n?.imageUrl) {
					let e = this.render("@carousel>track>slide>image", n);
					e && t.appendChild(e);
				}
				if (n?.title || n?.description) {
					let e = this.render("@carousel>track>slide>caption", n);
					e && t.appendChild(e);
				}
				break;
			case "@carousel>track>slide>caption":
				if (n?.title) {
					let e = this.render("@carousel>track>slide>title", n);
					e && t.appendChild(e);
				}
				if (n?.description) {
					let e = this.render("@carousel>track>slide>desc", n);
					e && t.appendChild(e);
				}
				break;
			case "@carousel>track>slide>image": {
				let e = t;
				e.src = encodeURI(n?.image || n?.imageUrl || ""), e.alt = n?.title || "carousel-slide-graphic";
				break;
			}
			case "@carousel>track>slide>title":
				t.textContent = n?.title || "";
				break;
			case "@carousel>track>slide>desc":
				t.textContent = n?.description || "";
				break;
			case "@carousel>control>prev":
				t.innerHTML = r ? "&#9650;" : "&#10094;", t.setAttribute("aria-label", "Previous slide"), t.setAttribute("type", "button"), typeof n?.onSelect == "function" && (t.onclick = n.onSelect);
				break;
			case "@carousel>control>next":
				t.innerHTML = r ? "&#9660;" : "&#10095;", t.setAttribute("aria-label", "Next slide"), t.setAttribute("type", "button"), typeof n?.onSelect == "function" && (t.onclick = n.onSelect);
				break;
			case "@carousel>navigations": {
				t.className = `navigations ${n?.vertical ? "vertical-dots" : "horizontal-dots"}`, t.setAttribute("role", "group"), t.setAttribute("aria-label", "Slide navigation");
				let e = n?.count ?? 0, r = n?.onSelect;
				for (let n = 0; n < e; n++) {
					let e = this.render("@carousel>navigations>dot", {
						active: n === 0,
						index: n,
						onSelect: typeof r == "function" ? () => r(n) : void 0
					});
					this.dots.push(e), t.appendChild(e);
				}
				break;
			}
			case "@carousel>navigations>dot": t.className = "dot", t.setAttribute("type", "button"), t.setAttribute("aria-label", `Go to slide ${(n?.index ?? 0) + 1}`), n?.active && (t.classList.add("active"), t.setAttribute("aria-current", "true")), typeof n?.onSelect == "function" && (t.onclick = n.onSelect);
		}
	}
	run(e) {
		let t = e;
		t || (t = document.querySelector(".carousel")), t ? (this.destroy(), this.autoPlayTimer && (window.clearInterval(this.autoPlayTimer), this.autoPlayTimer = void 0), console.log(`🚀 [Carousel Bootstrapper]: Bootstrapping live markup for #${t.id || "vanilla-carousel"}.`), this.slides = Array.from(t.querySelectorAll(".slide")), this.track = t.querySelector(".track") || t, this.resolveRuntimeConfig(t, {}, this.slides.length), this.render("@carousel", {}), this.initialize(t), console.log("✨ [Carousel Bootstrapper]: Manual HTML markup successfully activated via Legal #nodes Registration!")) : console.warn("🚨 [Carousel Bootstrapper Warning]: Failed to manually activate Carousel.\nReason: No active live element matching selector \".carousel\" was found in the DOM Tree.");
	}
	renderHorizontalMode(e) {
		e.classList.add("orient-horizontal");
		let t = this.slides.length, n = this.rConfig.slidesPerView || 1;
		if (this.rConfig.animation === "fade") this.track.style.display = "", this.track.style.position = "", this.track.style.width = "", this.track.style.height = "";
		else {
			this.track.style.display = "flex", this.track.style.flexDirection = this.rConfig.animation === "slide-right" ? "row-reverse" : "row", this.track.style.height = "100%";
			let e = t / n * 100;
			this.track.style.width = `${e}%`;
			let r = 100 / t;
			this.slides.forEach((e) => {
				e.style.position = "relative", e.style.flex = this.rConfig.slideWidth && this.rConfig.slideWidth !== "auto" ? "none" : `0 0 ${r}%`, e.style.width = this.rConfig.slideWidth || `${r}%`, e.style.height = this.rConfig.slideHeight || "100%";
			});
		}
		this.animate(!0);
	}
	renderVerticalMode(e) {
		e.classList.add("orient-vertical"), this.track.style.display = "flex", this.track.style.flexDirection = this.rConfig.animation === "slide-down" ? "column-reverse" : "column", this.track.style.width = "100%";
		let t = this.slides.length, n = t / (this.rConfig.slidesPerView || 1) * 100;
		this.track.style.height = `${n}%`;
		let r = 100 / t;
		this.slides.forEach((e) => {
			e.style.position = "relative", e.style.flex = this.rConfig.slideHeight && this.rConfig.slideHeight !== "auto" ? "none" : `0 0 ${r}%`, e.style.height = this.rConfig.slideHeight || `${r}%`, this.rConfig.slideHeight && this.rConfig.slideHeight !== "auto" || (e.style.maxHeight = `${r}%`), e.style.width = this.rConfig.slideWidth || "100%";
		}), this.animate(!0);
	}
	animate(e = !1) {
		if (this.rConfig.animation === "fade" && !this.rConfig.vertical) {
			e && this.slides.forEach((e) => {
				e.style.transition = "none";
			}), this.slides.forEach((e, t) => {
				t === this.currentIndex ? e.classList.add("active") : e.classList.remove("active");
			}), this.track.style.transform = "none", e && requestAnimationFrame(() => {
				this.slides.forEach((e) => {
					e.style.transition = "";
				});
			});
			return;
		}
		e ? this.track.style.transition = "none" : this.track.style.transition = this.rConfig.vertical ? "transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)" : "transform 0.5s ease-in-out";
		let t = this.slides.length;
		if (t !== 0) {
			if (this.rConfig.vertical) {
				let e = 100 / t, n = this.rConfig.animation === "slide-down" ? 1 : -1, r = this.currentIndex * e * n;
				this.track.style.transform = `translateY(${r}%)`;
			} else {
				let e = 100 / t, n = this.rConfig.animation === "slide-right" ? 1 : -1, r = this.currentIndex * e * n;
				this.track.style.transform = `translateX(${r}%)`;
			}
			this.slides.forEach((e, t) => {
				t === this.currentIndex ? e.classList.add("active") : e.classList.remove("active");
			});
		}
	}
	_navigateTo(e, t = !1) {
		if (this.slides.length === 0) return;
		let n = this.rConfig.maxIndex, r = !!this.rConfig.loop, i;
		r ? i = e > n ? 0 : e < 0 ? n : e : (i = Math.min(Math.max(e, 0), n), (e > n || e < 0) && this.stopAutoPlay()), this.currentIndex = i, this.animate(t), this.renderDots();
	}
	startAutoPlay() {
		if (this.rConfig.autoPlay && this.slides.length > 1 && !this.autoPlayTimer) {
			let e = typeof this.rConfig.autoPlay == "number" ? this.rConfig.autoPlay : 3e3;
			this.autoPlayTimer = window.setInterval(this.next, e);
		}
	}
	stopAutoPlay() {
		this.autoPlayTimer && (window.clearInterval(this.autoPlayTimer), this.autoPlayTimer = void 0);
	}
	renderDots() {
		this.rConfig.showNavigation && this.dots.length !== 0 && this.dots.forEach((e, t) => {
			let n = t === this.currentIndex;
			e.classList.toggle("active", n), n ? e.setAttribute("aria-current", "true") : e.removeAttribute("aria-current");
		});
	}
	attachControls(e) {
		let t = this.render("@carousel>control", {}), n = this.render("@carousel>control>prev", { onSelect: () => {
			this.previous(), this.resetAutoPlay();
		} }), r = this.render("@carousel>control>next", { onSelect: () => {
			this.next(), this.resetAutoPlay();
		} });
		this.buttons.push(n, r), t.append(n, r), e.appendChild(t);
	}
	attachNavigation(e, t) {
		let n = this.render("@carousel>navigations", {
			count: t.length,
			vertical: this.rConfig.vertical,
			onSelect: (e) => {
				this._navigateTo(e), this.resetAutoPlay();
			}
		});
		e.appendChild(n);
	}
	unmount() {
		this.stopAutoPlay(), this.buttons.forEach((e) => e.onclick = null), this.dots.forEach((e) => e.onclick = null), this.slides = [], this.dots = [], this.buttons = [], this.container && this.config.container && (this.container.innerHTML = "");
	}
	destroy(e) {
		this.unmount(), this.container?.removeEventListener("mouseenter", this.handleEnter), this.container?.removeEventListener("mouseleave", this.handleLeave), super.destroy(e);
	}
	resolveRuntimeConfig(e, t, n) {
		let i = (e) => {
			for (let [t, n] of Object.entries(e)) {
				let e = r[t];
				if (e && e in this.config) {
					let t = n, r = typeof this.config[e];
					r === "boolean" && typeof n == "string" ? t = n === "true" : r === "number" && typeof n == "string" && (t = Number(n)), this.config[e] = t;
				}
			}
		}, a = {}, o = t?.attrs || t?.config || {};
		if (e instanceof HTMLElement) for (let t of Array.from(e.attributes)) (t.name.startsWith("data-") || t.name === "container") && (a[t.name] = t.value);
		n = n ?? (Array.isArray(t) ? t.length : 0), i({
			...o,
			...a
		});
		let s = this.config.slidesPerView || 1, c = this.config.animation || "fade", l = this.config.vertical === !0;
		l && c === "fade" && (c = "slide-up"), !l && s > 1 && c === "fade" && (c = "slide-left");
		let u = c.startsWith("slide"), d = u ? n - s : n - 1, f = u ? n - s + 1 : n;
		return {
			showControl: this.config.showControl ?? !0,
			showNavigation: this.config.showNavigation ?? !0,
			autoPlay: this.config.autoPlay ?? 4e3,
			animation: c,
			slidesPerView: s,
			vertical: l,
			loop: this.config.loop ?? !0,
			slideHeight: this.config.slideHeight,
			slideWidth: this.config.slideWidth,
			pauseOnHover: this.config.pauseOnHover ?? !0,
			isSliding: u,
			maxIndex: d > 0 ? d : 0,
			maxDots: f > 0 ? f : 1
		};
	}
};
n(i, "contract", {
	schema: {
		t: "list",
		min: 1,
		of: {
			t: "record",
			open: !0,
			of: {
				image: { t: "string" },
				imageUrl: { t: "string" },
				title: { t: "string" },
				desc: { t: "string" }
			}
		}
	},
	example: [{
		image: "first.png",
		title: "First",
		desc: "…"
	}, {
		image: "second.png",
		title: "Second"
	}]
});
export { i as CarouselBuilder };
