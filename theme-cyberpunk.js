import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/themes/cyberpunk/src/CyberpunkTheme.ts
var t = "cyberpunk", n = class {
	constructor() {
		e(this, "themeId", t), e(this, "name", "Cyberpunk");
	}
	beforePageRender(e, t, n) {
		return {
			pages: e,
			menu: t,
			footer: n
		};
	}
	activate(e, n, r) {
		e.dataset.theme = t, e.dataset.mode = "dark", e.style.colorScheme = "dark";
	}
	deactivate(e) {
		e.dataset.theme === t && delete e.dataset.theme, e.dataset.mode === "dark" && delete e.dataset.mode, e.style.colorScheme === "dark" && e.style.removeProperty("color-scheme");
	}
};
export { n as CyberpunkTheme };
