// packages/utilities/dist/SelectorToTree.js
function e(e, t) {
	let n = Object.keys(t), r = n.includes("@container"), i = {};
	for (let t of n) {
		let n = `${e}:${t}`;
		if (i[t] || (i[t] = {
			scope: e,
			key: t,
			parent: null,
			children: []
		}), t.includes(">")) {
			let r = t.split(">");
			r.pop();
			let a = r.join(">"), o = `${e}:${a}`;
			i[a] || (i[a] = {
				scope: e,
				key: a,
				parent: null,
				children: []
			}), i[t].parent = o, i[a].children?.includes(n) || i[a].children?.push(n);
		} else if (t !== "@container" && r) {
			let r = `${e}:@container`;
			i[r] || (i[r] = {
				scope: e,
				key: "@container",
				parent: null,
				children: []
			}), i[t].parent = r, i[r].children?.includes(n) || i[r].children?.push(n);
		}
	}
	return i;
}
export { e as t };
