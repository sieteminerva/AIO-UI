import { t as e } from "./chunks/dist-DXB8X9zX.js";
import { t } from "./chunks/dist-TpyrOWIZ.js";
import { t as n } from "./chunks/defineProperty-s2S8BXUc.js";
import { i as r } from "./chunks/dist-DzUjrA9Z.js";
import { t as i } from "./chunks/classPrivateMethodInitSpec-DqepMMd7.js";
import { n as a, t as o } from "./chunks/classPrivateFieldGet2-D2O1S0RH.js";
import { t as s } from "./chunks/classPrivateFieldSet2-D5E7N2qC.js";
import { t as c } from "./chunks/assertClassBrand-ScHe7f4E.js";
// packages/utilities/dist/parseTableFile.js
var l = {
	header: [],
	body: [],
	footer: null
};
function u(e) {
	let t = (e, t) => {
		let n = !1, r = 0;
		for (let i of e) i === "\"" ? n = !n : !n && i === t && r++;
		return r;
	};
	return t(e, ";") > t(e, ",") ? ";" : ",";
}
function d(e, t) {
	let n = [], r = [], i = "", a = !1, o = 0, s = () => {
		r.push(i), i = "";
	}, c = () => {
		s(), r.some((e) => e.trim() !== "") && n.push(r), r = [];
	};
	for (; o < e.length;) {
		let n = e[o];
		if (a) {
			if (n === "\"") {
				if (e[o + 1] === "\"") {
					i += "\"", o += 2;
					continue;
				}
				a = !1, o++;
				continue;
			}
			i += n, o++;
		} else n === "\"" ? (a = !0, o++) : n === t ? (s(), o++) : n === "\n" || n === "\r" ? (n === "\r" && e[o + 1] === "\n" && o++, c(), o++) : (i += n, o++);
	}
	return (i !== "" || r.length > 0) && (s(), r.some((e) => e.trim() !== "") && n.push(r)), n;
}
function f(e) {
	let t = e.trim();
	return t !== "" && !Number.isNaN(Number(t)) ? Number(t) : t;
}
function p(e) {
	if (!e || e.trim() === "") return { ...l };
	let [t = [], ...n] = d(e, u((() => {
		let t = !1;
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (r === "\"" && (t = !t), !t && (r === "\n" || r === "\r")) return e.slice(0, n);
		}
		return e;
	})()));
	return {
		header: t.map(f),
		body: n.map((e) => e.map(f)),
		footer: null
	};
}
function m(e) {
	if (!Array.isArray(e) || e.length === 0) return { ...l };
	let t = e[0];
	return typeof t != "object" || !t ? { ...l } : {
		header: Object.keys(t),
		body: e.map((e) => Object.values(e)),
		footer: null
	};
}
async function h(e) {
	let t = e.name.split(".").pop()?.toLowerCase();
	if (t !== "csv" && t !== "json") return { ...l };
	let n = await e.text();
	if (t === "json") try {
		return m(JSON.parse(n));
	} catch {
		return { ...l };
	}
	return p(n);
}
// packages/components/table/Table.helper.ts
function g(e) {
	let t = {
		1: "one",
		2: "two",
		3: "three",
		4: "four",
		5: "five",
		6: "six",
		7: "seven",
		8: "eight",
		9: "nine",
		10: "ten",
		11: "eleven",
		12: "twelve",
		13: "thirteen",
		14: "fourteen",
		15: "fifteen",
		16: "sixteen"
	};
	if (e && typeof e != "number") throw Error("parameter must be a number");
	if (e && (e < 1 || e > 16)) throw Error("number must be between 1 and 16 inclusive");
	if (e) return t[e];
}
function _(e, t) {
	let n = ["table"];
	t.className && n.push(t.className), t.size && n.push(`${t.size}`), t.type && n.push(`${t.type}`), t.color && n.push(`${t.color}`), t.sortable && n.push("sortable"), t.selectable && n.push("selectable"), t.scrolling && n.push("scrolling"), t.textAlign && n.push(`${t.textAlign}`), t.verticalAlign && n.push(`${t.verticalAlign}`), e.className = n.join(" ").trim();
}
function v(e) {
	return e == null ? {
		text: null,
		options: {}
	} : e instanceof HTMLElement ? {
		text: e,
		options: {}
	} : typeof e == "object" && "text" in e ? {
		text: e.text ?? null,
		options: e.options || {}
	} : {
		text: e,
		options: {}
	};
}
function y(e, t = {}, n) {
	if (!e || typeof e != "object") return e;
	t.rowSpan && (e.rowSpan = t.rowSpan), t.colSpan && (e.colSpan = t.colSpan);
	let r = [];
	if (t.class && (e.className = t.class), t.color && r.push(t.color), t.wide) {
		let e = typeof t.wide == "number" ? g(t.wide) : String(t.wide);
		e && r.push(`${e} wide`);
	}
	if (t.textAlign && r.push(`${t.textAlign} aligned`), t.verticalAlign && r.push(`${t.verticalAlign} aligned`), r.length ? e.className = (e.className ? e.className + " " : "") + r.join(" ") : e.className && e.className !== "" && e.className !== void 0 || e.removeAttribute("class"), n !== void 0) {
		n && typeof n == "object" && "subrowOfUid" in n && Array.isArray(n.data) && (n = n.data);
		let r = w(n, t);
		r instanceof HTMLElement ? (e.innerHTML = "", e.appendChild(r)) : e.textContent = r;
	}
	return e;
}
function b(e, t, n, r) {
	let i = /^[\d\s\+\-\*\/\%\.\(\)]+$/, a = r.replace(/=| /g, "").replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (n) => {
		let r = S(e, n);
		return t[r]?.text ? t[r].text : t[r];
	});
	if (!i.test(a)) return console.error("Formula validation failed: The formula contains unsafe characters after substitution.", a), t[n] = null, null;
	try {
		t[n] = Function(`return ${a}`)();
	} catch {
		t[n] = null;
	}
	return t[n];
}
function x(e, t, n) {
	if (typeof n == "string") {
		let r = /^[\d\s\+\-\*\/\%\.\(\)]+$/, i = n.replace(/=| /g, "").replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (t) => {
			let n = e.findIndex((e) => e.header === t), r = e[n] ? e[n].value : null;
			return (typeof r == "number" ? r : Number(r) || 0).toString();
		});
		if (!r.test(i)) return console.error("Formula validation failed: The formula contains unsafe characters after substitution.", i), e[t].value = null, null;
		try {
			let n = Function(`return ${i}`);
			e[t].value = n();
		} catch (r) {
			console.error(`Error calculating formula "${n}":`, r), e[t].value = null;
		}
		return e[t].value;
	}
	if (typeof n == "function") {
		try {
			e[t].value = n(e, t);
		} catch (n) {
			console.error("Error calculating formula function:", n), e[t].value = null;
		}
		return e[t].value;
	}
	return null;
}
function S(e, t) {
	return e.findIndex((e) => typeof e == "string" ? e.toLowerCase() === t.toLowerCase() : typeof e == "object" && e ? e.text?.toLowerCase() === t.toLowerCase() : !1);
}
function C(e, t = "text") {
	if (e == null) return "";
	let n = String(e).trim();
	switch (t) {
		case "number": {
			let e = n.replace(/,/g, ""), t = Number(e);
			return Number.isNaN(t) ? n : t;
		}
		case "boolean": return n.toLowerCase() === "true" || n === "1";
		case "object": try {
			return JSON.parse(n);
		} catch {
			return n;
		}
		case "currency": {
			let e = n.replace(/[^0-9.-]+/g, ""), t = Number(e);
			return Number.isNaN(t) ? n : t;
		}
		case "status": return n.toLowerCase() === "yes" || n === "1" || n.toLowerCase() === "true";
		case "date": {
			let e = new Date(n);
			return isNaN(e.getTime()) ? n : e.toISOString();
		}
		case "image": return n;
		default: return n;
	}
}
function w(e, t = {}) {
	if (e == null) return "";
	let n = e;
	switch (t.format) {
		case "number":
			n = Number(e).toLocaleString();
			break;
		case "currency":
			n = Number(e).toLocaleString(t.locale, {
				style: "currency",
				currency: t.currency || "USD",
				minimumFractionDigits: 2
			});
			break;
		case "status":
			n = e ? "YES" : "NO";
			break;
		case "image":
			if (typeof e == "string") {
				let n = document.createElement("img");
				return n.src = e, n.alt = t.alt || "", n.className = "cell-image", n;
			}
			break;
		case "date":
			try {
				n = new Date(e).toLocaleDateString();
			} catch {
				n = String(e);
			}
			break;
		default: n = String(e);
	}
	return t.prefix && (n = t.prefix + " " + n), t.suffix && (n = n + " " + t.suffix), n;
}
function T(e) {
	return Array.isArray(e) ? e : e?.data ?? [];
}
function E(e, t, { pageSize: n, currentPage: r, start: i = null, end: a = null }) {
	let o = i ?? (n ? (r - 1) * n : 0), s = a ?? (n ? Math.min(e.length, o + n) : e.length), c = 0;
	for (let n = o; n < s; n++) {
		let r = e[n];
		r && typeof r == "object" && r.subrowOfUid === t && c++;
	}
	return c;
}
function D(e, t, n) {
	if (n < 0) return null;
	let r = e[t];
	if (!r) return null;
	let i = r._uid;
	if (!i) return null;
	function a(t, r) {
		let o = T(t), s = Number(o?.[n] ?? 0);
		for (let n = r; n < e.length; n++) {
			let r = e[n];
			if (r && typeof r == "object") {
				if (r.subrowOfUid === t._uid) s += a(r, n + 1);
				else if (!r.subrowOfUid || r.subrowOfUid === i) break;
			}
		}
		return s;
	}
	let o = a(r, t + 1);
	return Number.isFinite(o) ? o : null;
}
function O(e) {
	let t = {
		key: e,
		value: null,
		options: {}
	};
	return {
		header(e) {
			return t.header = e, this;
		},
		value(e) {
			return t.value = e, this;
		},
		rowspan(e) {
			return t.options.rowSpan = Number(e), this;
		},
		colspan(e) {
			return t.options.colSpan = Number(e), this;
		},
		wide(e) {
			return t.options.wide = e, this;
		},
		align(e) {
			return t.options.textAlign = e, this;
		},
		valign(e) {
			return t.options.verticalAlign = e, this;
		},
		format(e) {
			return t.options.format = e, this;
		},
		prefix(e) {
			return t.options.prefix = e, this;
		},
		suffix(e) {
			return t.options.suffix = e, this;
		},
		locale(e) {
			return t.options.locale = e, this;
		},
		currency(e) {
			return t.options.currency = e, this;
		},
		editable(e = !0) {
			return t.options.contentEditable = !!e, this;
		},
		spellcheck(e = !0) {
			return t.options.spellcheck = !!e, this;
		},
		class(e) {
			return t.options.class = e, this;
		},
		color(e) {
			return t.options.color = e, this;
		},
		option(e, n) {
			return t.options[e] = n, this;
		},
		options(e) {
			return Object.assign(t.options, e), this;
		},
		create() {
			return { ...t };
		}
	};
}
// packages/components/table/Table.ts
var k = class extends e {
	constructor(e = {}) {
		super(), n(this, "builderId", "table"), n(this, "name", "table"), n(this, "stylesheet", "./Table.css"), n(this, "currentPage", 1), n(this, "pageRows", []), n(this, "_uidCounter", 0), n(this, "_generateRowUID", () => `row_${++this._uidCounter}`), n(this, "_isRowTotalRendered", !1), n(this, "_totalColumns", null), n(this, "table", void 0), n(this, "thead", void 0), n(this, "tbody", void 0), n(this, "tfoot", void 0), n(this, "data", void 0), n(this, "domModel", {
			header: [],
			body: [],
			footer: []
		});
		let t = {
			themeId: "default",
			container: null,
			size: null,
			type: null,
			color: null,
			textAlign: null,
			sortable: !1,
			selectable: !1,
			editable: !0,
			renderAsCard: !1,
			autoFreezeAt: null,
			autoNumbering: !0,
			pageSize: 8,
			disableSubRow: !1,
			headerOptions: {},
			bodyOptions: [],
			footerOptions: {},
			className: "",
			selectors: {
				"@container": {
					tagName: "div",
					className: "table-container"
				},
				"@table": {
					tagName: "table",
					className: "table"
				},
				"@table>thead": { tagName: "thead" },
				"@table>tbody": { tagName: "tbody" },
				"@table>tbody>actions": {
					tagName: "div",
					className: "actions-set",
					wrapper: "td.actions"
				},
				"@table>tbody>actions>edit": {
					tagName: "button",
					className: "edit-btn",
					icon: "edit"
				},
				"@table>tbody>actions>remove": {
					tagName: "button",
					className: "remove-btn",
					icon: "trash"
				},
				"@table>tbody>actions>add": {
					tagName: "button",
					className: "add-btn",
					icon: "plus square"
				},
				"@table>tfoot": { tagName: "tfoot" },
				"@table>tfoot>pagination": {
					tagName: "div",
					className: "pagination menu"
				},
				"@table>tfoot>pagination>item": {
					tagName: "a",
					className: "item"
				},
				"@table>tfoot>pagination>prev": {
					tagName: "a",
					className: "item prev",
					icon: "arrow left"
				},
				"@table>tfoot>pagination>next": {
					tagName: "a",
					className: "item next",
					icon: "arrow right"
				},
				"@table>tfoot>add-row": {
					tagName: "button",
					className: "add-row-btn",
					icon: "plus"
				},
				"@table>trow": { tagName: "tr" },
				"@table>trow>th": { tagName: "th" },
				"@table>trow>cell": { tagName: "td" },
				"@table>trow>total": {
					tagName: "div",
					className: "cell grand"
				},
				"@table>icon": {
					tagName: "i",
					className: "icon"
				}
			},
			namespace: null,
			emit: null
		};
		this.config = this.resolveConfig(t, e);
	}
	prepare(e, t) {
		let n = this.render("@container");
		return this.currentPage = 1, this.pageRows = [], this._uidCounter = 0, this._generateRowUID = () => `row_${++this._uidCounter}`, this._isRowTotalRendered = !1, this._totalColumns = null, this.domModel = {
			header: [],
			body: [],
			footer: []
		}, this.data = e, this.data.header || (this.data.header = []), this.data.body || (this.data.body = []), this.data.footer || (this.data.footer = null), this.table = this.render("@table", this.data), this.table && _(this.table, this.config), this.renderTable(), n?.appendChild(this.table), this.hierarchy.update(), n;
	}
	renderTable() {
		return this.domModel = this.resolvePayload(this.data), this.thead = this.render("@table>thead", this.domModel.header), this.tbody = this.render("@table>tbody", this.domModel.body), this.tfoot = this.render("@table>tfoot", this.domModel.footer), this.table.replaceChildren(this.thead, this.tbody, this.tfoot), this._applyFreezeColumns(this.table), this.table;
	}
	loading() {
		return t.create({
			shape: "stack",
			children: [{
				shape: "bone",
				height: "2.75rem"
			}, {
				shape: "line",
				count: 4
			}]
		});
	}
	initialize(e, t) {
		let n = e?.firstElementChild;
		n && (this._totalColumns > 5 && !this._isRowTotalRendered && this.config.renderAsCard && n.classList.add("stacked"), n?.addEventListener("click", (e) => {
			let t = e.target;
			if (!t) return;
			let n = t.closest("[data-action]");
			if (!n) return;
			let r = n.dataset.action, i = n.closest("tr[data-global-index]"), a = n.dataset.rowIndex ?? i?.dataset.globalIndex, o = a === void 0 ? NaN : Number(a);
			switch (r) {
				case "remove":
					isNaN(o) || this.removeRow(o);
					break;
				case "edit": {
					let e = i ?? this.tbody?.querySelector(`tr[data-global-index="${o}"]`);
					if (!e) return;
					let t = e.classList.toggle("editing");
					if (n.classList.toggle("active", t), this.toggleEdit(e, t), t) {
						let t = e.cells.item(0);
						t instanceof HTMLElement && t.focus();
					}
					break;
				}
				case "add":
					this.addRow();
					break;
				case "add-subrow":
					isNaN(o) || this.insertSubRow([], o);
					break;
				case "previous":
					this.currentPage > 1 && this.switchPage(this.currentPage - 1);
					break;
				case "next":
					this.switchPage(this.currentPage + 1);
					break;
				case "page": {
					let e = Number(n.textContent);
					!isNaN(e) && e !== this.currentPage && this.switchPage(e);
					break;
				}
			}
		}), this.config.renderAsCard && (e.style.overflowX = "hidden", e.style.width = "100%"));
	}
	toJson() {
		let e = this.getData();
		return e.body.map((t) => e.header.reduce((e, n, r) => (e[n] = t[r], e), {}));
	}
	getData({ includeMeta: e = !1 } = {}) {
		return {
			header: this.data.header.slice(),
			body: this.data.body.map((t) => e ? Array.isArray(t) ? t.slice() : e ? {
				subrowOfUid: t.subrowOfUid,
				data: t.data.slice()
			} : t.data.slice() : Array.isArray(t) ? t.map((e) => e && typeof e == "object" && e.text ? e.text : e).slice() : t.data && Array.isArray(t.data) ? t.data.map((e) => e && e.text ? e.text : e).slice() : []),
			footer: this.data.footer ? this.data.footer.slice() : []
		};
	}
	addRow(e = null) {
		let t = Math.max(0, this.data.header.length), n = Array.isArray(e) ? e.slice(0, t).concat(Array(Math.max(0, t - e.length)).fill("")) : Array(t).fill("");
		if (this.data.body.push(n), this.config.pageSize) {
			let e = Math.ceil(this.data.body.length / this.config.pageSize);
			this.currentPage = e;
		}
		let r = this.data.body.length - 1;
		this.renderTable(), this._openRowForEditByGlobalIndex(r);
	}
	toggleEdit(e, t) {
		let n = (this.config.bodyOptions || []).findIndex((e) => !!e?.formula), r = Number(e.dataset.globalIndex ?? e.sectionRowIndex);
		e.querySelectorAll("td").forEach((e) => {
			let i = e.cellIndex - 1;
			if (e.spellcheck = !1, !(e.classList.contains("actions") || e.classList.contains("row-total") || e.dataset.colIndex === void 0 || i === -1 || i === n)) {
				if (t) {
					let t = e.dataset.originalValue ?? T(this.data.body[r])[i] ?? "";
					e.innerHTML = `<div class="cell">${t == null ? "" : String(t)}</div>`, e.contentEditable = "true", e.focus();
				} else {
					let t = C(e.firstChild?.textContent == null ? "" : e.firstChild?.textContent.trim(), e.dataset.format || "text"), n = this.data.body[r];
					Array.isArray(n) ? n[i] = t : n && n.subrowOfUid != null && Array.isArray(n.data) && (n.data[i] = t), e.dataset.originalValue = t, e.innerHTML = `<div class="cell">${w(t, e.__cellOptions) || {}}</div>`, e.contentEditable = "false";
				}
			}
		}), t || this.renderTable();
	}
	removeRow(e) {
		if (e < 0 || e >= this.data.body.length) return;
		let t = this.data.body?.[e], n = t && t._uid;
		if (n) for (let t = this.data.body.length - 1; t > e; t--) {
			let e = this.data.body?.[t];
			e && typeof e == "object" && e.subrowOfUid === n && this.data.body.splice(t, 1);
		}
		if (this.data.body.splice(e, 1), this.config.pageSize) {
			let e = Math.max(1, Math.ceil(this.data.body.length / this.config.pageSize));
			this.currentPage > e && (this.currentPage = e);
		}
		this.renderTable();
	}
	insertSubRow(e = null, t) {
		let n = Math.max(0, this.data.header.length), r = Array.isArray(e) ? e.slice(0, n).concat(Array(Math.max(0, n - e.length)).fill("")) : Array(n).fill(""), i = this.data.body?.[t];
		if (!i) throw Error("insertSubRow: invalid parentIndex");
		i._uid || (i._uid = this._generateRowUID());
		let a = i._uid, o = {
			subrowOfUid: a,
			data: r,
			_uid: this._generateRowUID()
		}, s = t + 1;
		for (; s < this.data.body.length && (this.data.body?.[s]).subrowOfUid === a;) s++;
		this.data.body.splice(s, 0, o), this.renderTable(), this._openRowForEditByGlobalIndex(s);
	}
	switchPage(e) {
		let t = this.config.pageSize ? Math.max(1, Math.ceil(this.data.body.length / this.config.pageSize)) : 1;
		e < 1 || e > t || (this.currentPage = e, this.renderTable());
	}
	sort(e) {
		this.domModel.body.sort((t, n) => t[e] - n[e]);
	}
	template(e, t, n, r) {
		switch (e) {
			case "@table>tbody":
				for (let e = 0; e < n.length; e++) {
					let r = n[e], i = this.render("@table>trow", {
						useCell: !0,
						...r
					});
					i && t.appendChild(i);
				}
				break;
			case "@table>thead":
				for (let e of n) {
					let n = this.render("@table>trow", e);
					t.appendChild(n);
				}
				break;
			case "@table>tfoot":
				for (let e of n) {
					let n = this.render("@table>trow", e);
					t.appendChild(n);
				}
				break;
			case "@table>trow":
				t.dataset.globalIndex = String(n.rowIndex), n.uid && (t.dataset.uid = n.uid);
				let e = this.data.body[n.rowIndex];
				if (e && typeof e == "object" && e.subrowOfUid != null && t.classList.add("subrow"), n.cells) {
					if (n.useCell) {
						t.dataset.globalIndex = String(n.rowIndex), n.uid && (t.dataset.uid = n.uid);
						let e = this.data.body[n.rowIndex];
						e && typeof e == "object" && e.subrowOfUid != null && t.classList.add("subrow");
						for (let e = 0; e < n.cells.length; e++) {
							let r = n.cells[e];
							this._totalColumns > 5 && !this.config.renderAsCard && e === 2 && (r.options.class = (r.options.class ? r.options.class + " " : "") + "freeze");
							let i = this.render("@table>trow>cell", {
								index: e,
								...r
							});
							t.insertBefore(i, t.children[e] || null);
						}
					} else for (let e = 0; e < n.cells.length; e++) {
						let r = n.cells[e], i = this.render("@table>trow>th", {
							index: e,
							...r
						});
						t.appendChild(i);
					}
				}
				break;
			case "@table>trow>th":
				n.options && y(t, n.options);
				let i = n.index - +!!this.config.autoNumbering;
				t.dataset.colIndex = String(i), n.value && (typeof n.value == "string" || n.text ? t.innerHTML = n.value || n.text : n?.value instanceof HTMLElement ? t.append(n.value) : t.innerHTML = "");
				break;
			case "@table>trow>cell":
				let a = document.createElement("div");
				if (a.className = "cell", n.value) {
					let e = w(n.value, n.options || {});
					n.value instanceof HTMLElement ? t.appendChild(n.value) : e instanceof HTMLElement ? t.appendChild(e) : (a.textContent = n.value, t.appendChild(a));
				}
				n.options && y(t, n.options);
				let o = n.index - +!!this.config.autoNumbering;
				t.dataset.colIndex = String(o), t.dataset.header = (n.header ? n.header : n.key === "autoNumber" ? "#" : n.key).toLowerCase(), t.dataset.format = n.options && n.options.format || typeof n.value == "object" && n.value instanceof Element ? "Element" : typeof n.value, n.value instanceof Element || (t.dataset.originalValue = n.value == null ? "" : n.value.toString()), t.__cellOptions = n.options || {};
				break;
			case "@table>icon":
				t.className = t.className + " " + n;
				break;
			case "@table>tfoot>add-row":
				t.type = "button", ["small", "very compact"].includes(this.config.size) && t.classList.add("mini");
				let s = this.render("@table>icon", r.icon), c = document.createElement("span");
				c.textContent = "Add Row", c.style.marginLeft = "0.3em", t.append(s, c), t.setAttribute("aria-label", "Add Row"), t.setAttribute("data-action", "add");
				break;
			case "@table>tfoot>pagination":
				(this.config.size === "small" || this.config.size === "very compact") && t.classList.add("mini");
				let l = Math.max(1, Math.ceil(n.body.length / this.config.pageSize)), u = this.render("@table>tfoot>pagination>prev", null);
				t.appendChild(u);
				for (let e = 1; e <= l; e++) {
					let n = this.render("@table>tfoot>pagination>item", e);
					t.appendChild(n);
				}
				let d = this.render("@table>tfoot>pagination>next", l);
				t.appendChild(d);
				break;
			case "@table>tfoot>pagination>prev":
				let f = this.render("@table>icon", r.icon);
				t.appendChild(f), t.setAttribute("aria-label", "Previous page"), t.setAttribute("data-action", "previous"), t.addEventListener("click", () => this.switchPage(this.currentPage - 1)), t.style.pointerEvents = this.currentPage <= 1 ? "none" : "";
				break;
			case "@table>tfoot>pagination>next":
				let p = this.render("@table>icon", r.icon);
				t.appendChild(p), t.setAttribute("aria-label", "Next page"), t.setAttribute("data-action", "next"), t.addEventListener("click", () => this.switchPage(this.currentPage - 1)), t.style.pointerEvents = this.currentPage >= n ? "none" : "";
				break;
			case "@table>tfoot>pagination>item":
				t.textContent = String(n), this.currentPage === n && t.classList.add("active"), t.setAttribute("aria-label", "Selected page"), t.setAttribute("data-action", "page");
				break;
			case "@table>tbody>actions":
				if (!n.isSubRow) {
					let e = this.render("@table>tbody>actions>add", n);
					t.appendChild(e);
				}
				let m = this.render("@table>tbody>actions>edit", n);
				t.appendChild(m);
				let h = this.render("@table>tbody>actions>remove", n);
				t.appendChild(h), ["small", "very compact"].includes(this.config.size) && t.querySelectorAll("button").forEach((e) => e.classList.add("mini"));
				break;
			case "@table>tbody>actions>edit":
				let g = this.render("@table>icon", r.icon);
				t.type = "button", t.appendChild(g), t.setAttribute("aria-label", "Edit row"), t.setAttribute("data-action", "edit"), n?.rowUid && (t.dataset.rowUid = n.rowUid);
				break;
			case "@table>tbody>actions>remove":
				let _ = this.render("@table>icon", r.icon);
				t.type = "button", t.appendChild(_), t.setAttribute("aria-label", "Remove row"), t.setAttribute("data-action", "remove"), n?.rowUid && (t.dataset.rowUid = n.rowUid);
				break;
			case "@table>tbody>actions>add":
				let v = this.render("@table>icon", r.icon);
				t.type = "button", t.appendChild(v), t.setAttribute("aria-label", "Add Subrow"), t.setAttribute("data-action", "add-subrow"), n?.rowUid && (t.dataset.rowUid = n.rowUid);
				break;
			case "@table>trow>total": for (let e of n) {
				let n = document.createElement("div");
				n.className = "title", n.textContent = e.title;
				let r = document.createElement("div");
				r.className = "value", r.textContent = e.value, t.append(n, r);
			}
		}
	}
	resolvePayload(e) {
		this._totalColumns = this._countRenderedColumns();
		let t = this._hasSubRows(), n = this._createHeaderDomModel(e.header), r = this._createBodyDomModel(e.body), i = this._createFooterDomModel(e.footer);
		this._insertMetadataRowUids(e);
		let a = {
			header: n,
			body: r,
			footer: i
		};
		return this.config.autoNumbering && this._applyInsertionAutoNumbering(a), this.config.editable && this._applyInsertionActionButtons(a), this.config.footerOptions?.renderTotal && this._applyInsertionFooterRenderTotal(a, this.config), t && this._applyInsertionRowTotalColumns(a), this.config.pageSize && this._applyInsertionPagination(a), this._totalColumns = this._countRenderedColumns(a), a;
	}
	_createHeaderDomModel(e) {
		let t = this.config.headerOptions, n = (e || []).map((e, t) => e == null ? {
			text: "",
			options: {},
			group: null,
			sourceIndex: t
		} : e instanceof HTMLElement ? {
			text: e,
			options: {},
			group: null,
			sourceIndex: t
		} : typeof e == "object" ? {
			text: e.text ?? "",
			options: e.options ?? {},
			group: e.group ?? null,
			sourceIndex: t
		} : {
			text: String(e),
			options: {},
			group: null,
			sourceIndex: t
		});
		if (!n.some((e) => e.group != null)) return [{ cells: n.map((e) => O(`col${e.sourceIndex}`).value(e.text).options(t, e.options).create()) }];
		let r = [];
		for (let e of n) if (e.group) {
			let t = r[r.length - 1];
			t && !t.isStandalone && t.name === e.group ? (t.span += 1, t.items.push(e)) : r.push({
				name: e.group,
				span: 1,
				items: [e],
				isStandalone: !1
			});
		} else r.push({
			name: e.text,
			span: 1,
			items: [e],
			isStandalone: !0
		});
		let i = {
			rowIndex: 0,
			cells: []
		}, a = {
			rowIndex: 1,
			cells: []
		};
		for (let e of r) if (e.isStandalone) {
			let n = e.items[0];
			i.cells.push(O(`col${n.sourceIndex}`).value(n.text).rowspan("2").options(t, n.options).create());
		} else i.cells.push(O(`group-${e.name}-${i.cells.length}`).value(e.name).class("parent-title").colspan(e.span).options(t).create()), e.items.forEach((e) => {
			a.cells.push(O(`col${e.sourceIndex}`).value(e.text).class("child-title").options(t, e.options).create());
		});
		return [i, a];
	}
	_createBodyDomModel(e) {
		let t = this.config.pageSize, n = this.config.bodyOptions, r = t ? (this.currentPage - 1) * t : 0, i = t ? Math.min(e.length, r + t) : e.length, a = [];
		this.pageRows = [];
		let o = 0;
		for (let t = 0; t < r; t++) {
			let n = e[t];
			n && typeof n == "object" && n.subrowOfUid != null || (o += 1);
		}
		for (let t = r; t < i; t++) {
			let r = e[t], i = r && typeof r == "object" && r.subrowOfUid != null, s = i ? r.data : r;
			r._uid || (r._uid = this._generateRowUID());
			let c = r._uid;
			this.pageRows.push(Array.isArray(s) ? s : []);
			let l = [], u = Math.max(0, (this.data.header || []).length);
			for (let e = 0; e < u; e++) {
				let t = v(Array.isArray(s) ? s[e] : void 0), r = typeof this.data.header?.[e] == "string" ? this.data.header[e] : (this.data.header?.[e]).text, i = O(`col${e}`).header(r).value(t.text).options({
					...n?.[e] || {},
					...t.options
				}).create();
				if (i.proxy = s[e], i.columnIndex = e, l.push(i), n && n[e] && n[e].formula) {
					x(l, e, n[e].formula);
					let t = l[e].value;
					s[e] !== t && Reflect.set(s, e, t);
				}
			}
			let d = i ? 0 : ++o;
			a.push({
				autoNumber: d,
				rowIndex: t,
				uid: c,
				parentUid: r.subrowOfUid || null,
				cells: l,
				data: s,
				rowOptions: i && r.rowOptions || {}
			});
		}
		return a;
	}
	_createFooterDomModel(e) {
		let { editable: t, pageSize: n, autoNumbering: r, footerOptions: i } = this.config, a = [];
		if (!e && !i?.renderTotal && !t && !n) return null;
		let o = !1;
		if (Array.isArray(i?.renderTotal)) {
			let e = {
				rowIndex: a.length,
				cells: []
			}, n = this._totalColumns, s = this._getFormulaColumnIndex(), c = s !== -1 && this._hasSubRows();
			for (let t = 0; t < n; t++) e.cells.push(O("placeholder").value("").create());
			i.renderTotal.forEach((t) => {
				let n = S(this.data.header, t);
				if (n !== -1) {
					let i = +!!r + n, a = O(`render-total-${t}`).value(`${t.toUpperCase()}_PLACEHOLDER`).create();
					c && n === s && (a.options.colSpan = 2, e.cells.splice(i + 1, 1)), e.cells[i] = a;
				}
			}), t && (e.cells[e.cells.length - 1] = O("add-button").value("ADD_BTN_PLACEHOLDER").create(), o = !0), a.push(e);
		}
		if (e) {
			let t = {
				rowIndex: a.length,
				cells: []
			};
			if (Array.isArray(e) && e.length > 0) for (let n = 0; n < this._totalColumns; n++) t.cells.push(O(`data-footer-${n}`).value(e[n]).create());
			else (e instanceof HTMLElement || typeof e == "string") && (t.cells[0] = O("data-footer").value(e).valign("middle").colspan(this._totalColumns).create());
			a.push(t);
		}
		if (n) {
			let e = {
				rowIndex: a.length,
				cells: []
			};
			t ? (e.cells.push(O("pagination").value("PAGINATION_PLACEHOLDER").colspan(this._totalColumns - 1).create()), o ? e.cells.push(O("placeholder").value("").create()) : (e.cells.push(O("add-button").value("ADD_BTN_PLACEHOLDER").create()), o = !0)) : e.cells.push(O("pagination").value("PAGINATION_PLACEHOLDER").colspan(this._totalColumns).create()), a.push(e);
		}
		return a;
	}
	_createGrandTotalColumnPayload(e, t) {
		let n = [], r = e.colIndex - +!!t.autoNumbering, i = this.data.body.map((e) => {
			let n = t.bodyOptions?.[r]?.formula;
			return n ? b(this.data.header, T(e), r, n) : T(e)[r];
		}).filter((e) => typeof e == "number").reduce((e, t) => e + t, 0);
		if (n.push({
			title: "Grand Total",
			value: w(i, t.bodyOptions?.[r] || {})
		}), t.pageSize) {
			let e = this.pageRows.map((e) => e[r]?.hasOwnProperty("text") ? e[r].text : e[r]).filter((e) => typeof e == "number").reduce((e, t) => e + t, 0);
			n.push({
				title: `Page ${this.currentPage} Total`,
				value: w(e, t.bodyOptions?.[r] || {})
			});
		}
		return this._isRowTotalRendered = !0, n.reverse();
	}
	_hasSubRows() {
		return (this.data?.body || []).some((e) => e && typeof e == "object" && (e.subrowOfUid != null || e.subrowOf != null));
	}
	_hasRowTotalColumn() {
		return this._getFormulaColumnIndex() !== -1 && this._hasSubRows();
	}
	_getFormulaColumnIndex() {
		return (this.config.bodyOptions || []).findIndex((e) => !!e?.formula);
	}
	_countRenderedColumns(e = null) {
		if (e && e.header && e.header.length > 0) {
			let t = e.header[0], n = 0;
			for (let e of t.cells || []) {
				let t = Number(e.options?.colSpan ?? e.options?.colSpan ?? 1);
				n += Math.max(1, t);
			}
			return n;
		}
		let t = this.config, n = this.data?.header?.length || 0;
		return +!!t.autoNumbering + n + +!!this._hasRowTotalColumn() + +!!t.editable;
	}
	_openRowForEditByGlobalIndex(e) {
		if (!this.tbody?.querySelector(`tr[data-global-index="${e}"]`) && this.config.pageSize) {
			let t = Math.floor(e / this.config.pageSize) + 1;
			t > this.currentPage && this.switchPage(t);
		}
		let t = this.tbody?.querySelector(`tr[data-global-index="${e}"]`);
		if (t) {
			let e = t.querySelector("button.edit-btn");
			if (e && e instanceof HTMLButtonElement && e.click(), t && t instanceof HTMLTableRowElement) {
				let e = t.cells.item(0);
				e && e instanceof HTMLTableCellElement && e.focus();
			}
		}
	}
	_insertMetadataRowUids(e) {
		for (let t = 0; t < e.body.length; t++) {
			let n = e.body?.[t];
			if (!Array.isArray(n) && (n?._uid || (n._uid = this._generateRowUID()), n && typeof n == "object" && n.subrowOf != null && n.subrowOfUid == null)) {
				let t = Number(n.subrowOf), r = e.body?.[t];
				r ? (r._uid || (r._uid = this._generateRowUID()), n.subrowOfUid = r._uid) : n.subrowOfUid = String(n.subrowOf);
			}
		}
	}
	_applyInsertionAutoNumbering(e) {
		let t = "autoNumber", n = typeof this.config.autoNumbering == "string" ? this.config.autoNumbering : "#";
		e.header.forEach((r, i) => {
			i === 0 && r.cells.unshift(O(t).value(n).rowspan(e.header.length).align("center").options(this.config.headerOptions).create());
		}), e.body.forEach((e, n) => {
			e.parentUid ? e.cells.unshift(O(t).value("•").align("right").create()) : e.cells.unshift(O(t).value(e[t]).class(t).align("center").create());
		});
	}
	_applyInsertionActionButtons(e) {
		let t = this.config, n = typeof t.editable == "string" ? t.editable : "Actions", r = n.toLowerCase(), i = e.header || [];
		i.length === 0 ? e.header = [{
			rowIndex: 0,
			cells: [O(r).value(n).align("center").options(t.headerOptions).create()]
		}] : i.length === 1 ? i[0].cells.push(O(r).value(n).align("center").options(t.headerOptions).create()) : i[0].cells.push(O(r).value(n).rowspan(2).align("center").options(t.headerOptions).create()), (e.body || []).forEach((e) => {
			let t = this.data.body[e.rowIndex], n = t && typeof t == "object" && t.subrowOfUid != null;
			e.cells.push(O(r).value(this.render("@table>tbody>actions", {
				isSubRow: n || this.config.disableSubRow,
				...e
			})).class("actions cell").align(n ? "right" : "center").create());
		});
		for (let t of e.footer) {
			let e = t.cells.findIndex((e) => e.key === "add-button");
			e >= 0 && (t.cells[e] = O("add-button").value(this.render("@table>tfoot>add-row")).create());
		}
	}
	_applyInsertionFooterRenderTotal(e, t) {
		if (Array.isArray(t.footerOptions?.renderTotal) && t.footerOptions.renderTotal.length !== 0) for (let t of e.footer) t.cells.forEach((e, n) => {
			if (e.key && e.key.startsWith("render-total-")) {
				let r = e.key.replace("render-total-", "");
				t.cells[n] = O(r).value(this.render("@table>trow>total", this._createGrandTotalColumnPayload({
					title: r,
					colIndex: n
				}, this.config))).class(`sum ${r}`).options({ ...e.options || {} }).create();
			}
		});
	}
	_applyInsertionPagination(e) {
		for (let t of e.footer) {
			let e = t.cells.findIndex((e) => e.key === "pagination");
			e >= 0 && (t.cells[e] = O("pagination").value(this.render("@table>tfoot>pagination", this.data)).colspan(t.cells[e].options?.colSpan || t.cells[e].options?.colSpan || 1).create());
		}
	}
	_applyInsertionRowTotalColumns(e) {
		let t = this.config, n = this._getFormulaColumnIndex();
		if (n === -1) return;
		let r = +!!t.autoNumbering + n + 1, i = e.header || [];
		if (i.length) {
			let e = O("row-total").value("Row Total").class("row-total").align("center").rowspan(i.length).create();
			if (i.length === 1) i[0].cells.splice(r, 0, e);
			else {
				let a = i[0], o = i[i.length - 1], s = +!!t.autoNumbering + n, c = 0, l = -1, u = -1;
				for (let e = 0; e < a.cells.length; e++) {
					let t = a.cells[e].options?.colSpan || 1;
					l === -1 && c + t - 1 >= s && (l = e, u = c + t - 1), c += t;
				}
				if (l !== -1 && u >= r) {
					a.cells[l].options.colSpan = (a.cells[l].options.colSpan || 1) + 1, e.options.rowSpan = 1;
					let t = o.cells.findIndex((e) => e.key === `col${n}`);
					t === -1 && (t = o.cells.findIndex((e) => e.columnIndex === n)), t = t === -1 ? r : t + 1, o.cells.splice(t, 0, e);
				} else {
					let t = l === -1 ? a.cells.length : l + 1;
					a.cells.splice(t, 0, e);
				}
			}
		}
		let a = t.pageSize, o = this.currentPage, s = a ? (o - 1) * a : 0, c = a ? Math.min(this.data.body.length, s + a) : this.data.body.length;
		for (let i of e.body) {
			let l = Number(i.rowIndex), u = this.data.body[l], d = u && typeof u == "object" && u.subrowOfUid != null;
			if (!d) {
				let e = u._uid, d = 1 + (E(this.data.body, e, {
					pageSize: a,
					currentPage: o,
					start: s,
					end: c
				}) || 0), f = D(this.data.body, l, n), p = O("row-total").value(f).class("row-total").rowspan(d).align("center").options(t.bodyOptions?.[n]).create();
				i.cells.splice(r, 0, p);
			}
			if (d && !e.body.some((e) => e.uid === u.subrowOfUid)) {
				let e = O("spacer").class("row-total spacer").value("").create();
				i.cells.splice(r, 0, e);
			}
		}
		this._isRowTotalRendered = !0;
	}
	_applyFreezeColumns(e) {
		let t = this.config.autoFreezeAt;
		!this.config.renderAsCard && t !== null && requestAnimationFrame(() => {
			let n = 0;
			for (let r = 0; r <= t; r++) {
				let i = e.querySelectorAll(`[data-col-index="${r}"]`);
				if (i.length === 0) continue;
				let a = i[0].offsetWidth || 100;
				i.forEach((e) => {
					let i = e.tagName === "TH" ? "3" : "2", a = r === t ? "3px" : "0px";
					e.setAttribute("style", `--border-width: ${a}; --current-left: ${n}px; --z-index: ${i};`.trim()), e.classList.contains("sticky") ? e.classList.remove("sticky") : e.classList.add("sticky");
				}), n += a;
			}
		});
	}
	_applyKeydownHandler(e) {
		e?.key === "ArrowRight" && e.preventDefault(), e?.key === "ArrowLeft" && e.preventDefault(), e?.key === "Escape" && e.preventDefault(), e?.key === "Enter" && e.preventDefault();
	}
};
n(k, "contract", {
	schema: {
		t: "record",
		open: !0,
		of: {
			header: {
				t: "list",
				of: { t: "any" }
			},
			body: {
				t: "list",
				of: {
					t: "list",
					of: { t: "any" }
				}
			},
			footer: { t: "any" }
		}
	},
	example: {
		header: ["Name", "Qty"],
		body: [["Coffee", 2]]
	}
});
// packages/components/table/adapters/FormAdapter.ts
var A = /* @__PURE__ */ new WeakMap(), j = /* @__PURE__ */ new WeakMap(), M = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakMap(), P = /* @__PURE__ */ new WeakSet(), F = class {
	constructor(e) {
		i(this, P), a(this, A, void 0), a(this, j, null), a(this, M, null), a(this, N, !1), s(A, this, e);
	}
	mount(e) {
		e !== o(A, this).form || o(N, this) || (s(N, this, !0), e.addEventListener("change", (e) => {
			c(P, this, I).call(this, e);
		}));
	}
	renderTable(e, t) {
		if (!e || e.data === void 0) return null;
		let n = new k(), r = n.create({ content: e.data });
		return e.id && (r.id = e.id), t.submitButton.onclick = (e) => {
			e.preventDefault(), n.addRow(c(P, this, L).call(this, t.fieldset));
		}, [r];
	}
	beforeSubmit(e) {
		o(j, this) && o(M, this) && (e[o(M, this)] = o(j, this).toJson());
	}
	destroy() {
		o(j, this)?.destroy?.(), s(j, this, null);
	}
};
async function I(e) {
	let t = o(A, this).form, n = e.target?.closest?.("input[type='file'][data-uploader-csv]");
	if (!n || !t.contains(n) || (t.querySelector(".table-container")?.remove(), o(j, this)?.destroy?.(), s(j, this, null), s(M, this, null), !n.files || n.files.length === 0)) return;
	let r = await h(n.files[0]), i = new k({
		renderAsCard: !1,
		autoFreezeAt: 0
	}), a = i.create({ content: r });
	s(j, this, i), s(M, this, n.name || n.id || null), n.parentElement?.insertAdjacentElement("afterend", a);
}
function L(e) {
	let t = [], n = e.elements;
	for (let e of n) {
		if (!e) break;
		e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? e.checked && t.push(e.value) : t.push(e.value);
	}
	return t;
}
var R = {
	id: r.table,
	load: (e) => new F(e),
	destroy: (e) => e.destroy()
};
export { k as TableBuilder, R as tableFormAdapter };
