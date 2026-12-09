import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/components/skeleton/Skeleton.ts
var n = "data-skeleton-duration", r = {
	stack: "stack",
	row: "row",
	line: "line",
	bone: "bone",
	circle: "circle"
}, i = class e {
	static create(t = {}) {
		let i = t.shape ?? "bone", a = document.createElement("div");
		a.className = [
			"skeleton",
			r[i],
			t.className?.trim()
		].filter(Boolean).join(" "), a.setAttribute("data-skeleton", i), t.width && (a.style.width = t.width), t.height && (a.style.height = t.height), t.aspect && (a.style.aspectRatio = t.aspect), t.gap && (a.style.gap = t.gap), typeof t.duration == "number" && Number.isFinite(t.duration) && t.duration > 0 && a.setAttribute(n, String(Math.round(t.duration)));
		for (let n of t.children ?? []) {
			let t = Math.max(1, n.count ?? 1);
			for (let r = 0; r < t; r += 1) a.appendChild(e.create({
				...n,
				count: 1
			}));
		}
		return a;
	}
}, a = class extends e {
	constructor(e = {}) {
		super(), t(this, "builderId", "skeleton"), t(this, "name", "skeleton"), t(this, "stylesheet", "./Skeleton.css"), t(this, "config", void 0), this.config = this.resolveConfig({
			themeId: "default",
			namespace: null,
			emit: () => {},
			selectors: {},
			spec: {},
			duration: 2e3,
			className: ""
		}, e);
	}
	prepare(e) {
		let t = e && typeof e == "object" ? e : {};
		return i.create({
			duration: this.config.duration,
			className: this.config.className,
			...this.config.spec,
			...t
		});
	}
	template() {}
	initialize() {}
};
t(a, "contract", {
	schema: {
		t: "record",
		open: !0
	},
	example: {
		shape: "line",
		width: "60%"
	}
});
export { i as Skeleton, a as SkeletonBuilder };
