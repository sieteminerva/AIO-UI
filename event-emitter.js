import { t as e } from "./chunks/defineProperty-s2S8BXUc.js";
// packages/modules/event-emitter/EventEmitter.ts
var t = class {
	constructor() {
		e(this, "listeners", {}), e(this, "emit", (e, t) => {
			let n = this.listeners[e];
			if (n) for (let r of n) try {
				r(t);
			} catch (t) {
				console.error(`[EventEmitter] Error executing callback for event "${e}":`, t);
			}
		});
	}
	on(e, t) {
		this.listeners[e] || (this.listeners[e] = []), this.listeners[e].push(t);
	}
	off(e, t) {
		this.listeners[e] && (this.listeners[e] = this.listeners[e].filter((e) => e !== t));
	}
	clear() {
		this.listeners = {};
	}
	destroy() {
		this.clear();
	}
};
e(t, "slot", "events");
export { t as EventEmitter };
