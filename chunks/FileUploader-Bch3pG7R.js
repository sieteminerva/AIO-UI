import { t as e } from "./helper-9-CKWLcX.js";
import { i as t } from "./dist-DqmRCKoW.js";
import { t as n } from "./InputModuleTypes-AYnCpt_6.js";
import { t as r } from "./defineProperty-s2S8BXUc.js";
// packages/components/input/FileUploader/FileUploader.ts
var i = "./FileUploader.css", a = class n {
	constructor(e, a = {}) {
		if (r(this, "input", null), r(this, "container", null), r(this, "viewContainer", null), r(this, "uploadInfo", null), r(this, "filesToUpload", []), r(this, "_selectedFiles", []), r(this, "unAllowedFiles", []), r(this, "_config", {}), t(i).catch(() => null), e._uploaderInstance) return e._uploaderInstance;
		this.input = e, this.input.title = "You can select or drop the files here to upload.", this.container = e.closest(".field");
		let o = (e.getAttribute("accept") || "").split(",").map((e) => e.trim()).filter(Boolean), s = Array.isArray(a.accept) && a.accept.length > 0 ? a.accept.map((e) => e.trim()).filter(Boolean) : void 0, c = Array.isArray(this.config.accept) && this.config.accept.length > 0 ? this.config.accept.map((e) => e.trim()).filter(Boolean) : void 0, l = Number(e.dataset.maxUpload) || a.maxUpload || this.config.maxUpload, u = s ?? (o.length > 0 ? o : c ?? ["image/*", ".pdf"]);
		this._config = {
			...this.config,
			...a,
			maxUpload: l,
			maxFileSize: Number(e.dataset.maxFileSize) * 1024 * 1024 || a.maxFileSize || this.config.maxFileSize,
			warnFileSize: Number(e.dataset.warnFileSize) * 1024 * 1024 || a.warnFileSize || this.config.warnFileSize,
			groupUnallowed: e.dataset.groupUnallowed ?? a.groupUnallowed ?? this.config.groupUnallowed,
			view: e.dataset.view || a.view || this.config.view,
			accept: u,
			renderThumbnail: e.dataset.thumbnail === void 0 ? a.renderThumbnail ?? this.config.renderThumbnail ?? !0 : e.dataset.thumbnail !== "false"
		}, this._syncInputAttributes(), this.viewContainer = document.createElement("div"), this.viewContainer.className = "file hidden", this.container && this.viewContainer && this.container.append(this.viewContainer), this.uploadInfo = null, this.filesToUpload = [], this._selectedFiles = [], this.unAllowedFiles = [], this._onSelectionChange(), this._onDragNdrop();
		let d = this.input.closest("form");
		d && !d.dataset.uploaderResetBound && d instanceof HTMLFormElement && (d.addEventListener("reset", () => n.reset(d)), d.dataset.uploaderResetBound = "true"), e._uploaderInstance = this;
	}
	_onSelectionChange() {
		this.input && this.input.addEventListener("change", (e) => {
			let t = e.target, n = Array.from(t?.files ?? []);
			this.handleFiles(n, !1);
		});
	}
	_onDragNdrop() {
		this.container && (this.container.addEventListener("dragover", (e) => {
			e.preventDefault(), this.container?.classList.add("dragover");
		}), this.container.addEventListener("dragleave", (e) => {
			this.container?.classList.remove("dragover");
		}), this.container.addEventListener("drop", (e) => {
			e.preventDefault(), this.container?.classList.remove("dragover");
			let t = Array.from(e.dataTransfer?.files ?? []);
			t.length && this.input && this.handleFiles(t);
		}));
	}
	_onCloseRemoveItem(e, t, n) {
		t.addEventListener("click", () => {
			n.remove(), this._selectedFiles = this._selectedFiles.filter((t) => t.name !== e.name), this._selectedFiles.length === 0 ? this.clearView(!0, !0) : this.handleFiles([], !0);
		});
	}
	handleFiles(e, t = !0) {
		let r = (e) => `${e.name}|${e.size}|${e.lastModified || 0}`, i = this.input?.multiple ?? !1, a = this.config.maxUpload ?? Infinity;
		if (Array.isArray(e) && e.length > 0) {
			let t = i && a > 1 ? e : [e[0]];
			if (!i || a <= 1) this._selectedFiles = t.filter(Boolean);
			else {
				let e = new Set(this._selectedFiles.map((e) => r(e)));
				for (let n of t) {
					let t = r(n);
					e.has(t) || (this._selectedFiles.push(n), e.add(t));
				}
			}
		}
		this.filesToUpload.length = 0, this.unAllowedFiles.length = 0;
		let o = this.config.maxUpload ?? Infinity, s = this._selectedFiles.map((e, t) => ({
			file: e,
			base: this.runValidation(e, void 0),
			originalIndex: t
		})), c = s.filter((e) => e.base.allowed === !0).slice(0, o).map((e) => e.file), l = new Set(c.map((e) => r(e))), u = s.map((e) => {
			let { file: t, base: i } = e, a = r(t);
			if (l.has(a)) return {
				file: t,
				validation: {
					...i,
					allowed: !0,
					unAllowedGroup: !1
				}
			};
			if (!i.allowed) return {
				file: t,
				validation: {
					...i,
					allowed: !1
				}
			};
			let s = this.config.messages ?? n.config.messages;
			return {
				file: t,
				validation: {
					...i,
					allowed: !1,
					unAllowedGroup: !0,
					message: s?.tooMany(o) ?? null
				}
			};
		}), d = (e) => e.allowed ? 0 : e.notAccepted || e.unAllowedGroup || e.maxFileSize ? 2 : 1, f = u.map((e, t) => ({
			item: e,
			i: t
		}));
		f.sort((e, t) => {
			let n = d(e.item.validation), r = d(t.item.validation);
			return n === r ? e.i - t.i : n - r;
		});
		let p = f.map((e) => e.item);
		this.filesToUpload = p.filter((e) => e.validation.allowed).map((e) => e.file), this.unAllowedFiles = p.filter((e) => !e.validation.allowed).map((e) => {
			let { name: t, ...n } = e.validation;
			return {
				name: e.file.name,
				file: e.file,
				...n
			};
		});
		try {
			let e = new DataTransfer();
			this.filesToUpload.forEach((t) => e.items.add(t)), this.input && (this.input.files = e.files, t && this.input.dispatchEvent(new Event("change", { bubbles: !0 })));
		} catch (e) {
			console.warn("Could not set input.files programmatically:", e);
		}
		this.renderView(u);
	}
	renderView(e) {
		this.viewContainer && (this.viewContainer.className = `file${this.config.view === "list" ? " list" : " thumbnails"} hidden`, this.viewContainer.replaceChildren(), this.viewContainer.classList.remove("hidden"), e.length ? (this.config.view === "list" ? this._buildListView(e) : this._buildThumbnailsView(e), this.updateUploadInfo(this._selectedFiles.length, this.filesToUpload.length)) : (this.viewContainer.replaceChildren(), this.viewContainer.classList.add("hidden")));
	}
	destroy() {
		this.container && this.container.parentNode && this.container.remove(), this.input && delete this.input._uploaderInstance, this.input = null, this.container = null, this.viewContainer = null, this.uploadInfo = null, this.filesToUpload = [], this._selectedFiles = [], this.unAllowedFiles = [];
	}
	_buildListView(e) {
		let t = this.viewContainer;
		if (!t) return;
		let n = 0;
		if (e.forEach(({ file: e, validation: r }) => {
			if (this.config.groupUnallowed && r.unAllowedGroup) return;
			(this.config.groupUnallowed && r.maxFileSize || this.config.groupUnallowed && r.notAccepted) && n++;
			let i = document.createElement("div");
			i.classList.add("item");
			let a = this.config.renderThumbnail ? this.createImageThumbnail(e) : null, o = document.createElement("div");
			o.classList.add("content"), o.appendChild(this.createMessage(e, r));
			let s = document.createElement("div");
			s.classList.add("label", "filesize"), s.textContent = this._formatFileSize(e.size), r.allowed || s.classList.add("unallowed");
			let c = document.createElement("div");
			c.classList.add("close", "button"), c.insertAdjacentHTML("afterbegin", "<i class=\"icon trash\"></i>"), this._onCloseRemoveItem(e, c, i), a && i.append(a), i.append(o, s, c), t.appendChild(i);
		}), this._config.groupUnallowed) {
			let r = e.find((e) => e.validation.unAllowedGroup);
			if (r) {
				let e = this._selectedFiles.length - (this.filesToUpload.length + n), i = r.validation.message ?? "File is not allowed.", a = this.createUnallowedItem("list", i, e);
				a.title = this.unAllowedFiles.map((e) => e.name).join(", "), t.appendChild(a);
			}
		}
	}
	_buildThumbnailsView(e) {
		let t = this.viewContainer;
		if (!t) return;
		let n = document.createElement("div");
		n.classList.add("filerow");
		let r = document.createElement("div");
		r.classList.add("filerow", "details"), r.insertAdjacentHTML("afterbegin", "<div class=\"title\">Details</div>");
		let i = 0;
		if (e.forEach(({ file: e, validation: t }) => {
			if (this.config.groupUnallowed && t.unAllowedGroup) return;
			(this.config.groupUnallowed && t.maxFileSize || this.config.groupUnallowed && t.notAccepted) && i++;
			let a = document.createElement("div");
			if (a.classList.add("item"), this.config.renderThumbnail) {
				let n = this.createImageThumbnail(e);
				t.allowed || n.classList.add("unallowed"), t.allowed && t.warning && n.classList.add("warning"), a.append(n);
			}
			let o = document.createElement("div");
			o.classList.add("label", "filesize"), o.textContent = this._formatFileSize(e.size);
			let s = document.createElement("div");
			s.classList.add("close", "button"), s.title = `Remove ${e.name}`, s.insertAdjacentHTML("afterbegin", "<i class=\"icon cross\"></i>"), this._onCloseRemoveItem(e, s, a), a.append(o, s), n.appendChild(a), r.appendChild(this.createMessage(e, t));
		}), t.append(n, r), this._config.groupUnallowed) {
			let t = e.find((e) => e.validation.unAllowedGroup);
			if (t) {
				let e = this._selectedFiles.length - (this.filesToUpload.length + i), n = this.createUnallowedItem("thumbnails", t.validation.message, e);
				n.dataset.filename = this.unAllowedFiles.map((e) => e.name).join(", "), r.appendChild(n);
			}
		}
	}
	createUnallowedItem(e, t, n) {
		let r = `${n} file(s) will not be uploaded.`;
		if (e === "list") {
			let e = document.createElement("div");
			e.classList.add("item");
			let n = document.createElement("div");
			n.classList.add("thumbnail", "image"), n.insertAdjacentHTML("afterbegin", "<i class=\"icon file\"></i>");
			let i = document.createElement("div");
			i.classList.add("content");
			let a = document.createElement("div");
			a.classList.add("message", "group");
			let o = document.createElement("div");
			o.classList.add("filename"), o.style.color = "var(--input-file-unallowed-color)", o.textContent = r;
			let s = document.createElement("div");
			s.classList.add("info", "unallowed"), s.textContent = t;
			let c = document.createElement("i");
			return c.classList.add("icon", "cross", "circle"), s.appendChild(c), a.append(o, s), i.appendChild(a), e.append(n, i), e;
		}
		{
			let e = document.createElement("div");
			e.classList.add("message", "unallowed", "group");
			let n = document.createElement("div");
			n.classList.add("filename"), n.style.color = "var(--input-file-unallowed-color)", n.insertAdjacentHTML("afterbegin", `<i class="icon file"></i> ${r}`);
			let i = document.createElement("div");
			i.classList.add("info", "unallowed"), i.textContent = t;
			let a = document.createElement("i");
			return a.classList.add("icon", "close", "circle"), i.appendChild(a), e.append(n, i), e;
		}
	}
	createImageThumbnail(e) {
		let t = document.createElement("div");
		t.classList.add("thumbnail", "image");
		let n = document.createElement("img");
		return e.type.startsWith("image/") ? (n.src = URL.createObjectURL(e), n.onload = () => URL.revokeObjectURL(n.src)) : n.src = this._getSvgThumbnail(e), n.title = e.name, t.appendChild(n), t;
	}
	updateUploadInfo(e, t) {
		let r = this.config.messages ?? n.config.messages;
		if (!this.viewContainer || !r) return;
		let i = `
      <div class="message">
        <i class="copy file icon"></i>
        ${r.selectedFiles(e)}
      </div>`, a = `
      <div class="message allowed">
        <i class="checkmark circle icon"></i>
        ${r.readyFiles(t)}
      </div>`, o = `
      <div class="message unallowed">
        <i class="cross circle icon"></i>
        ${r.unAllowedFiles(e - t)}
      </div>`;
		this.uploadInfo = document.createElement("div"), this.uploadInfo.classList.add("item", "info"), this.viewContainer.prepend(this.uploadInfo), this._selectedFiles.length - this.filesToUpload.length > 0 ? this.uploadInfo.insertAdjacentHTML("beforeend", `${i} ${a} ${o}`) : this.uploadInfo.insertAdjacentHTML("beforeend", `${i} ${a}`);
	}
	createMessage(t, n) {
		let r = document.createElement("div");
		r.classList.add("message");
		let i = {
			allowed: "<i class=\"checkmark circle icon\"></i>",
			unallowed: "<i class=\"cross circle icon\"></i>",
			warning: "<i class=\"error icon\"></i>"
		}, a = document.createElement("div");
		a.classList.add("filename"), a.insertAdjacentHTML("beforeend", this._getFileIconSVG(t) + e(t.name, 15));
		let o = document.createElement("div");
		if (o.classList.add("info"), n.message) {
			let e = n.allowed ? "warning" : "unallowed";
			o.classList.add(e), o.insertAdjacentHTML("beforeend", n.message + " " + i[e]);
		} else o.classList.add("allowed"), o.insertAdjacentHTML("beforeend", "Ready to upload " + i.allowed);
		return r.append(a, o), r;
	}
	clearView(e = !1, t = !1) {
		this.viewContainer && (this.viewContainer.className = "", this.viewContainer.replaceChildren(), this.viewContainer.classList.add("hidden")), this.filesToUpload.length = 0, this.unAllowedFiles.length = 0, e && (this._selectedFiles = [], this.input && (this.input.value = "", t && this.input.dispatchEvent(new Event("change", { bubbles: !0 }))));
	}
	runValidation(e, t) {
		let { maxFileSize: r, maxUpload: i, warnFileSize: a, accept: o } = this.config, s = this.config.messages ?? n.config.messages;
		if (typeof t == "number" && i && t >= i) return {
			allowed: !1,
			unAllowedGroup: !0,
			message: s?.tooMany(i) ?? null,
			name: e.name
		};
		if (o && !this._isAcceptedFile(e, o)) {
			let t = o.map((e) => {
				if (e.startsWith(".")) return e.toUpperCase().replace(".", "");
				if (e.includes("/*")) {
					let t = e.split("/")[0];
					return t.charAt(0).toUpperCase() + t.slice(1) + "s";
				}
				return e.includes("/") ? e.split("/")[1].toUpperCase() : e;
			});
			return {
				allowed: !1,
				notAccepted: !0,
				message: (s?.notAccepted(t.join(", ")) ?? "File type is not accepted.") + ` You tried '${e.type || e.name}'.`,
				name: e.name
			};
		}
		if (r && e.size > r) return {
			allowed: !1,
			maxFileSize: !0,
			message: s?.tooLarge(this._formatFileSize(r)) ?? null,
			name: e.name
		};
		let c = r ?? Infinity;
		return a && e.size > a && e.size < c ? {
			allowed: !0,
			warning: !0,
			message: s?.nearLimit(this._formatFileSize(c)) ?? null,
			name: e.name
		} : {
			allowed: !0,
			message: null,
			name: e.name
		};
	}
	get config() {
		return {
			...n.config,
			...this._config
		};
	}
	static get config() {
		return this._configDefaults || {
			accept: ["image/*", ".pdf"],
			input: "input[type=\"file\"][data-uploader]",
			container: "",
			closeButton: ".close.icon",
			maxFileSize: 5242880,
			maxUpload: 10,
			warnFileSize: 2097152,
			view: "thumbnails",
			renderThumbnail: !0,
			groupUnallowed: !0,
			icons: {
				remove: "<i class=\"close icon\"></i>",
				allowed: "<i class=\"check circle icon\"></i>",
				unallowed: "<i class=\"times circle icon\"></i>",
				warning: "<i class=\"circle exclamation icon\"></i>",
				image: "<i class=\"file image icon\"></i>",
				audio: "<i class=\"file audio icon\"></i>",
				video: "<i class=\"file video icon\"></i>",
				pdf: "<i class=\"file pdf icon\"></i>",
				file: "<i class=\"file icon\"></i>",
				files: "<i class=\"copy file icon\"></i>"
			},
			messages: {
				selectedFiles: (e) => `${e} selected file(s)`,
				readyFiles: (e) => `${e} file(s) ready to upload.`,
				unAllowedFiles: (e) => `${e} file(s) not allowed.`,
				tooMany: (e) => `Maximum of ${e} files allowed.`,
				tooLarge: (e) => `Exceeds the maximum file size of ${e}.`,
				nearLimit: (e) => `Is near the max file size (${e}).`,
				notAccepted: (e) => `Only '${e}' type are allowed.`
			}
		};
	}
	static set config(e) {
		this._configDefaults = {
			...this.config,
			...e
		};
	}
	_syncInputAttributes() {
		if (!this.input) return;
		let e = (this._config.accept ?? []).join(",");
		e ? this.input.setAttribute("accept", e) : this.input.removeAttribute("accept"), (this._config.maxUpload ?? Infinity) > 1 ? (this.input.setAttribute("multiple", ""), this.input.multiple = !0) : (this.input.removeAttribute("multiple"), this.input.multiple = !1);
	}
	static reset(e = null) {
		let t = this.config.input ?? "input[type=\"file\"][data-uploader]";
		if (e instanceof HTMLInputElement) {
			let t = e._uploaderInstance;
			t && t.clearView(!0);
		} else e instanceof HTMLFormElement ? e.querySelectorAll(t).forEach((e) => {
			e._uploaderInstance?.clearView(!0);
		}) : document.querySelectorAll(t).forEach((e) => {
			e._uploaderInstance?.clearView(!0);
		});
	}
	static getFiles(e) {
		let t = e ? document.getElementById(e) : null, n = this.config.input ?? "input[type=\"file\"][data-uploader]", r = (t || document).querySelectorAll(n), i = {};
		return r.forEach((e) => {
			let t = e._uploaderInstance;
			t && e.name && (i[e.name] = Array.from(t.filesToUpload));
		}), i;
	}
	static async getFilesForGoogleDrive(e) {
		return n.toDrivePayload(n.getFiles(e));
	}
	static async toDrivePayload(e) {
		let t = {};
		if (!e || typeof e != "object") return t;
		for (let [n, r] of Object.entries(e)) r && r.length !== 0 && (t[n] = await Promise.all(r.map((e) => new Promise((t, n) => {
			let r = new FileReader();
			r.readAsArrayBuffer(e), r.onload = () => {
				let i = r.result;
				i instanceof ArrayBuffer ? t({
					name: e.name,
					mimeType: e.type,
					size: e.size,
					bytes: Array.from(new Uint8Array(i))
				}) : n(/* @__PURE__ */ Error(`Unable to read file data for '${e.name}'.`));
			}, r.onerror = (t) => {
				console.error(`[FileUploader] Failed to process payload data for '${e.name}':`, t), n(t);
			};
		}))));
		return t;
	}
	static initAll(e = document, t = {}) {
		let r = {
			...this.config,
			...t
		}.input ?? "input[type=\"file\"][data-uploader]", i = e.querySelectorAll(r), a = [];
		return i.forEach((e) => {
			e instanceof HTMLInputElement && e.dataset.uploaderInitialized !== "true" && a.push(new n(e, t));
		}), a;
	}
	_formatFileSize(e) {
		let t = [
			"B",
			"KB",
			"MB",
			"GB"
		], n = 0;
		for (; e >= 1024 && n < t.length - 1;) e /= 1024, n++;
		return `${e.toFixed(1)} ${t[n]}`;
	}
	_isAcceptedFile(e, t) {
		if (!t || t.length === 0) return !0;
		let n = e.name.toLowerCase(), r = e.type.toLowerCase();
		return t.some((e) => (e = e.toLowerCase().trim(), e.startsWith(".") ? n.endsWith(e) : e.endsWith("/*") ? r.startsWith(e.replace("/*", "")) : r === e));
	}
	_getFileIconSVG(e) {
		let t = e.type;
		return t.startsWith("image/") ? "<i class=\"file jpg icon\"></i>" : t.startsWith("audio/") ? "<i class=\"file mp3 icon\"></i>" : t.startsWith("video/") ? "<i class=\"file mp4 icon\"></i>" : t === "application/pdf" ? "<i class=\"file pdf icon\"></i>" : "<i class=\"file icon\"></i>";
	}
	_getSvgThumbnail(e) {
		let t = (e.name.split(".").pop() || "").toLowerCase(), n = "#888";
		["pdf"].includes(t) && (n = "#e63946"), ["doc", "docx"].includes(t) && (n = "#457b9d"), ["xls", "xlsx"].includes(t) && (n = "#2a9d8f"), ["ppt", "pptx"].includes(t) && (n = "#f4a261"), ["zip", "rar"].includes(t) && (n = "#6d597a");
		let r = `
        <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"${n}\">
          <path d=\"M6 2C5.4477 2 5 2.4477 5 3V21C5 21.5523 5.4477 22 6 22H18C18.5523 22 19 21.5523 19 21V8L13 2H6Z\"/>
          <text x=\"12\" y=\"17\" text-anchor=\"middle\" font-size=\"5\" fill=\"white\" font-family=\"Arial, sans-serif\">
            ${t.toUpperCase()}
          </text>
        </svg>
      `;
		return `data:image/svg+xml;base64,${btoa(r)}`;
	}
};
r(a, "_configDefaults", void 0);
var o = class {
	decorate(e, t, n, r) {
		if (n.type === "file" && t instanceof HTMLInputElement) {
			t.__fileSelectedBound || (t.__fileSelectedBound = !0, t.addEventListener("change", () => {
				let e = Array.from(t.files ?? []), i = n.config?.onFileSelected;
				if (typeof i == "function") try {
					i(e, n);
				} catch (e) {
					console.error("[InputBuilder] onFileSelected failed:", e);
				}
				r.builderConfig.emit?.("elementChanged", {
					builder: "input",
					type: "@field>file",
					element: t,
					data: {
						field: n.id,
						files: e
					}
				});
			}));
			try {
				new a(t);
			} catch (e) {
				console.warn("[InputBuilder] file adapter init failed:", e);
			}
		}
	}
	mount(e) {
		try {
			a.initAll(e);
		} catch (e) {
			console.warn("[InputBuilder] file adapter init failed:", e);
		}
	}
	getFiles(e) {
		return a.getFiles(e);
	}
	getFilesForGoogleDrive(e) {
		return a.getFilesForGoogleDrive(e);
	}
}, s = {
	id: n.file,
	load: () => new o()
};
export { a as n, s as r, i as t };
