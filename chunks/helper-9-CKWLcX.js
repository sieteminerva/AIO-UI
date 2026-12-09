// packages/utilities/dist/helper.js
function e(e, t = 20, n = "..") {
	if (typeof e != "string") return e;
	if (!Number.isInteger(t) || t <= 0) return "";
	if (e.length <= t) return e;
	let r = e.lastIndexOf("."), i = r > 0, a = i ? e.slice(0, r) : e, o = i ? e.slice(r) : "", s = o.length;
	if (s >= t) return e.slice(-t);
	let c = t - n.length - s;
	if (c > 0) {
		let e = a.slice(-3);
		return a.slice(0, c - e.length) + n + e + o;
	}
	let l = Math.max(0, t - s);
	return n.slice(0, l) + o;
}
export { e as t };
