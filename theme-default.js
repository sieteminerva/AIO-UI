import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/themes/default/src/DefaultTheme.ts
var t = class {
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
};
export { t as DefaultTheme };
