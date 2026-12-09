import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
import { n as t, t as n } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as r } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
// packages/themes/default/dist/DefaultTheme.js
var i = class {
	constructor() {
		e(this, "themeId", "default"), e(this, "name", "Default");
	}
	beforePageRender(e, t, n) {
		return {
			pages: e,
			menu: t,
			footer: n
		};
	}
	activate(e, t, n) {
		e.style.display = "block", e.style.overflow = "initial";
	}
	deactivate(e) {
		e.removeAttribute("style");
	}
}, a = "cyberpunk", o = class {
	constructor() {
		e(this, "themeId", a), e(this, "name", "Cyberpunk");
	}
	beforePageRender(e, t, n) {
		return {
			pages: e,
			menu: t,
			footer: n
		};
	}
	activate(e, t, n) {
		e.dataset.theme = a, e.dataset.mode = "dark", e.style.colorScheme = "dark";
	}
	deactivate(e) {
		e.dataset.theme === a && delete e.dataset.theme, e.dataset.mode === "dark" && delete e.dataset.mode, e.style.colorScheme === "dark" && e.style.removeProperty("color-scheme");
	}
}, s = class {
	constructor(t = {}) {
		e(this, "config", void 0), e(this, "currentShell", null), e(this, "menuRef", null), e(this, "toggleButton", null), e(this, "timelineLabelElement", null), e(this, "panelElementsCache", []), e(this, "styleElement", null), e(this, "scrollTimeout", null), e(this, "panelListeners", /* @__PURE__ */ new Map()), e(this, "resizeListener", () => {
			this.pageScrollListener();
		}), e(this, "touchStartX", 0), e(this, "touchStartY", 0), e(this, "scrollLeftStart", 0), e(this, "wheelHijackListener", (e) => {
			if (!this.currentShell) return;
			let t = e.clientY, n = window.innerHeight - this.config.bottomZoneHeight, r = e.target, i = this.resolveSelector("@panel"), a = i.includes(".") ? i.split(".")[1] : i, o = r.closest(`.${a}`);
			if (t >= n) e.preventDefault(), this.currentShell.scrollLeft += e.deltaY * this.config.horizontalMultiplier;
			else if (o) {
				let t = o.scrollHeight, n = o.clientHeight;
				if (t > n) {
					let r = o.scrollTop === 0, i = Math.abs(t - n - o.scrollTop) < 1;
					if (!(r && e.deltaY < 0) && !(i && e.deltaY > 0)) {
						o.scrollTop += e.deltaY, e.preventDefault();
						return;
					}
				}
			}
		}), e(this, "mouseMoveListener", (e) => {
			this.currentShell && this.timelineLabelElement && (e.clientY >= window.innerHeight - this.config.bottomZoneHeight ? (this.currentShell.classList.add("show-scrollbar"), this.timelineLabelElement.classList.add("visible")) : (this.currentShell.classList.remove("show-scrollbar"), this.timelineLabelElement.classList.remove("visible")));
		}), e(this, "mouseLeaveListener", () => {
			this.currentShell && this.timelineLabelElement && (this.currentShell.classList.remove("show-scrollbar"), this.timelineLabelElement.classList.remove("visible"));
		}), e(this, "touchStartListener", (e) => {
			this.currentShell && (this.touchStartX = e.touches[0].clientX, this.touchStartY = e.touches[0].clientY, this.scrollLeftStart = this.currentShell.scrollLeft);
		}), e(this, "touchMoveListener", (e) => {
			if (!this.currentShell) return;
			let t = e.touches[0].clientX, n = e.touches[0].clientY, r = this.touchStartX - t, i = this.touchStartY - n, a = e.target, o = this.resolveSelector("@panel"), s = o.includes(".") ? o.split(".")[1] : o, c = a.closest(`.${s}`);
			c && c.scrollHeight > c.clientHeight && Math.abs(i) > Math.abs(r) || (this.currentShell.scrollLeft = this.scrollLeftStart + r, e.preventDefault());
		}), e(this, "pageScrollListener", () => {
			this.timelineLabelElement && this.panelElementsCache.length !== 0 && (this.scrollTimeout || (this.scrollTimeout = window.requestAnimationFrame(() => {
				this.scrollTimeout = null;
				let e = this.config.defaultSectionName, t = window.innerWidth / 2;
				for (let n of this.panelElementsCache) {
					let r = n.getBoundingClientRect();
					if (r.left <= t && r.right >= t) {
						e = n.getAttribute("data-name") || n.id || "SECTION";
						break;
					}
				}
				this.timelineLabelElement && this.timelineLabelElement.textContent !== e && (this.timelineLabelElement.textContent = e);
			})));
		}), this.config = {
			bottomZoneHeight: t.bottomZoneHeight ?? 150,
			horizontalMultiplier: t.horizontalMultiplier ?? 15,
			fallbackMultiplier: t.fallbackMultiplier ?? 1.2,
			defaultSectionName: t.defaultSectionName ?? "EXPLORE",
			autoInjectNavLayout: t.autoInjectNavLayout ?? !0,
			selectors: {
				"@shell": {
					tagName: "div",
					className: "theme-horizontal"
				},
				"@panel": {
					tagName: "section",
					className: "horizontal"
				},
				"@nav": {
					tagName: "nav",
					className: "nav"
				},
				"@trigger": {
					tagName: "button",
					className: "sidebar trigger"
				},
				...t.selectors || {}
			},
			onNavFound: t.onNavFound ?? ((e, t) => {
				e.insertBefore(t, e.firstElementChild), t.addEventListener("click", () => {
					e.classList.toggle("expanded");
				});
			})
		};
	}
	resolveSelector(e) {
		let t = this.config.selectors[e];
		if (!t) return "";
		let n = t.tagName ? t.tagName.trim() : "", r = t.className ? t.className.trim().split(/\s+/).join(".") : "";
		return n && r ? `${n}.${r}` : n || (r ? `.${r}` : "");
	}
	injectDynamicStyles() {
		let e = this.config.selectors["@shell"], t = this.config.selectors["@panel"], n = e?.className ? e.className.split(" ")[0] : "theme-horizontal", r = this.resolveSelector("@nav"), i = t?.className ? t.className.split(" ")[0] : "horizontal";
		this.styleElement = document.createElement("style"), this.styleElement.id = "horizontal-scrolling-page-styles", this.styleElement.textContent = `
      .timeline.label {
        position: fixed;
        bottom: 35px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 1001;
        background: var(--app-primary-color, #333);
        color: #ffffff;
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 1.2px;
        text-transform: uppercase;
        pointer-events: none;
        backdrop-filter: blur(4px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.1);
        opacity: 0;
        transition: opacity 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.2s;
      }
      .timeline.label.visible {
        opacity: 1;
      }

      .${n} {
        scrollbar-width: none;
        -ms-overflow-style: none;
        --sidebar-width: var(--sidebar-collapsed-width, 70px);
        margin-left: var(--sidebar-width);
        transition: margin-left 0.3s ease;
      }
      .${n}::-webkit-scrollbar {
        height: 6px;
        display: none;
      }
      .${n}.show-scrollbar::-webkit-scrollbar {
        display: block;
      }
      .${n}.show-scrollbar {
        scrollbar-width: thin;
      }

      body:has(${r}.expanded) .${n} {
        --sidebar-width: var(--sidebar-expanded-width, 260px);
      }

      .${n} .${i} {
        overflow-y: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
        scrollbar-gutter: stable;
      }
      .${n} .${i}::-webkit-scrollbar {
        width: 6px;
        display: none;
      }
      .${n} .${i}.show-scrollbar {
        scrollbar-width: thin !important;
      }
      .${n} .${i}.show-scrollbar::-webkit-scrollbar {
        display: block !important;
      }

      ${this.config.autoInjectNavLayout ? `
        .${n} ${r} {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          display: flex !important;
          flex-direction: column !important;
          box-sizing: border-box;
          z-index: 1000;
          transition: width 0.3s ease;
          width: var(--sidebar-collapsed-width, 70px);
        }
        .${n} ${r}.expanded {
          width: var(--sidebar-expanded-width, 260px);
        }
        .${n} ${r} > .navigations {
          display: flex !important;
          flex-direction: column !important;
          flex: 1;
          overflow-y: auto;
        }
        .${n} ${r} > .actions {
          margin-top: auto;
        }
      ` : ""}
    `, document.head.appendChild(this.styleElement);
	}
	createTimelineLabel() {
		this.injectDynamicStyles();
		let e = document.createElement("div");
		return e.className = "timeline label", document.body.append(e), e;
	}
	activate(e, t) {
		this.currentShell = e;
		let n = this.config.selectors["@shell"], r = n?.className ? n.className.split(" ")[0] : "theme-horizontal";
		e.classList.add(r), document.body.dataset.theme = r;
		let i = Array.from(t), a = this.resolveSelector("@panel"), o = a.includes(".") ? a.split(".")[1] : a;
		this.panelElementsCache = i.filter((e) => e.classList.contains(o)), this.panelElementsCache.length === 0 && (this.panelElementsCache = i), this.panelElementsCache.forEach((e) => {
			let t = () => {
				e.scrollHeight > e.clientHeight && e.classList.add("show-scrollbar");
			}, n = () => e.classList.remove("show-scrollbar");
			e.addEventListener("mouseenter", t), e.addEventListener("mouseleave", n), this.panelListeners.set(e, {
				enter: t,
				leave: n
			});
		}), this.timelineLabelElement = this.createTimelineLabel(), this.timelineLabelElement.textContent || (this.timelineLabelElement.textContent = this.config.defaultSectionName);
		let s = this.resolveSelector("@nav");
		this.menuRef = e.querySelector(s) || document.querySelector(s), this.menuRef && this.config.onNavFound && (this.toggleButton = document.createElement("button"), this.toggleButton.className = this.config.selectors["@trigger"]?.className || "sidebar trigger", this.config.onNavFound(this.menuRef, this.toggleButton)), e.addEventListener("wheel", this.wheelHijackListener, { passive: !1 }), e.addEventListener("mousemove", this.mouseMoveListener), e.addEventListener("mouseleave", this.mouseLeaveListener), e.addEventListener("scroll", this.pageScrollListener, { passive: !0 }), e.addEventListener("touchstart", this.touchStartListener, { passive: !0 }), e.addEventListener("touchmove", this.touchMoveListener, { passive: !1 }), window.addEventListener("resize", this.resizeListener), this.pageScrollListener();
	}
	deactivate(e) {
		if (this.currentShell && (this.currentShell.removeEventListener("wheel", this.wheelHijackListener), this.currentShell.removeEventListener("mousemove", this.mouseMoveListener), this.currentShell.removeEventListener("mouseleave", this.mouseLeaveListener), this.currentShell.removeEventListener("scroll", this.pageScrollListener), this.currentShell.removeEventListener("touchstart", this.touchStartListener), this.currentShell.removeEventListener("touchmove", this.touchMoveListener)), window.removeEventListener("resize", this.resizeListener), this.panelListeners.forEach((e, t) => {
			t.removeEventListener("mouseenter", e.enter), t.removeEventListener("mouseleave", e.leave), t.classList.remove("show-scrollbar");
		}), this.panelListeners.clear(), this.scrollTimeout && (window.cancelAnimationFrame(this.scrollTimeout), this.scrollTimeout = null), this.timelineLabelElement && this.timelineLabelElement.parentNode && this.timelineLabelElement.parentNode.removeChild(this.timelineLabelElement), this.styleElement && this.styleElement.parentNode && this.styleElement.parentNode.removeChild(this.styleElement), this.toggleButton && this.toggleButton.parentNode && this.toggleButton.parentNode.removeChild(this.toggleButton), this.menuRef && this.menuRef.classList.remove("expanded"), e) {
			let t = this.config.selectors["@shell"], n = t?.className ? t.className.split(" ")[0] : "theme-horizontal";
			e.classList.remove(n), e.removeAttribute("style");
		}
		delete document.body.dataset.theme, this.currentShell = null, this.menuRef = null, this.toggleButton = null, this.timelineLabelElement = null, this.styleElement = null, this.panelElementsCache = [], console.log("[HorizontalTheme] Clean unmount executed. Framework is ready for the next transformation.");
	}
}, c = /* @__PURE__ */ new WeakMap(), l = class {
	constructor(n = {}) {
		e(this, "themeId", "horizontal"), e(this, "name", "Horizontal"), t(this, c, void 0), r(c, this, new s(n));
	}
	beforePageRender(e, t, n) {
		return {
			pages: e,
			menu: t,
			footer: n
		};
	}
	activate(e, t, r) {
		n(c, this).activate(e, t);
	}
	deactivate(e) {
		n(c, this).deactivate(e);
	}
};
export { o as CyberpunkTheme, i as DefaultTheme, s as HorizontalScrollingPage, l as HorizontalTheme };
