import { Builder } from "@aio-ui/base";
import { INPUT_MODULE_IDS } from "../InputModuleTypes.js";
export class DropdownBuilder extends Builder {
    builderId = "dropdown";
    name = "dropdown";
    stylesheet = "./Dropdown.css";
    listId;
    debounceTimeout = null;
    // ‼️ Wadah sinyal pembatalan untuk SEMUA listener (global & lokal).
    // Dipanggil sekali di destroy() → semua addEventListener dengan sinyal ini otomatis dibersihkan,
    // mencegah kebocoran memori dari listener document/window yang masih menahan `this`.
    abortController = new AbortController();
    // State reaktif utama komponen
    #state;
    /** Set from `content.multiple` on every prepare: one field, one schema object. */
    multiple = false;
    constructor(config) {
        super();
        // Membuat ID unik agar input dan datalist saling terhubung dengan aman
        this.listId = `dl-${Math.random().toString(36).substr(2, 9)}`;
        const defaultSelector = {
            "@dropdown": { tagName: "div", className: "dropdown" },
            // The picked option's glyph, mirrored into the closed control (single select).
            "@dropdown>icon": { tagName: "i", className: "icon", attrs: { "aria-hidden": "true", hidden: "" } },
            "@dropdown>label": { tagName: "label", className: "label" },
            "@dropdown>input": {
                tagName: "input",
                attrs: { type: "text", list: this.listId, autocomplete: "off" }
            },
            "@dropdown>hidden": { tagName: "input", attrs: { type: "hidden" } },
            "@dropdown>list": { tagName: "datalist", attrs: { id: this.listId }, className: "list" },
            "@dropdown>list>option": { tagName: "option", className: "item" },
            "@dropdown>menu": { tagName: "div", className: "menu" },
            "@dropdown>menu>item": { tagName: "div", className: "item" },
            "@dropdown>menu>empty": { tagName: "div", className: "no-results" },
            "@dropdown>tags": { tagName: "div", className: "tags" },
            "@dropdown>tags>item": { tagName: "span", className: "badge" }
        };
        const defaultConfig = {
            themeId: "default",
            namespace: null,
            selectors: defaultSelector,
            emit: null,
            attributes: [],
            apiUrl: null,
            debounceDelay: 400,
            style: "select",
            min: 3, // Menggantikan hardcode keyword.length < 2
            max: 10, // Membatasi jumlah option yang dirender ke DOM
            onMultiChange: (_a) => { },
            onSelect: () => { },
        };
        this.config = this.resolveConfig(defaultConfig, config);
    }
    /** One glyph class list: `icon` is appended unless the string already carries it. */
    static glyphClass(icon) {
        return /(^|\s)icon(\s|$)/.test(icon) ? icon : `${icon} icon`;
    }
    /** `<i class="… icon" aria-hidden="true">` — the one way this builder draws a glyph. */
    static glyph(icon) {
        const el = document.createElement("i");
        el.className = DropdownBuilder.glyphClass(icon);
        el.setAttribute("aria-hidden", "true");
        return el;
    }
    template(typeKey, el, payload) {
        switch (typeKey) {
            case "@dropdown":
                el.dataset.style = this.config.style || "select";
                // el.classList.add(`style-${this.config.style || "select"}`);
                // The picked option's glyph rides into the closed control. Skipped in multi mode
                // (each badge carries its own) and hidden when the field is empty or the option
                // declares no icon.
                const selected = !this.multiple && payload?.value != null
                    ? payload?.options?.find((option) => String(option.id) === String(payload.value) || option.label === String(payload.value))
                    : undefined;
                const icon = this.render("@dropdown>icon", selected ?? null);
                const hidden = this.render("@dropdown>hidden", payload);
                const input = this.render("@dropdown>input", payload);
                const options = (this.config.style === "datalist")
                    ? this.render("@dropdown>list", payload?.options || [])
                    : this.render("@dropdown>menu", payload?.options || []);
                const tags = this.render("@dropdown>tags", payload?.selectedMultiItems || []);
                el.append(...[icon, tags, input, hidden, options].filter(Boolean));
                break;
            case "@dropdown>icon":
                // Decorative: the label already names the choice, so the glyph is `aria-hidden`.
                // `hidden` (not an empty class) keeps the flex gap from leaving a hole.
                if (payload?.icon) {
                    el.className = DropdownBuilder.glyphClass(payload.icon);
                    el.removeAttribute("hidden");
                }
                else {
                    el.className = "icon";
                    el.setAttribute("hidden", "");
                }
                break;
            case "@dropdown>input":
                if (payload?.id)
                    el.id = String(payload.id);
                // One default wording for every dropdown that declares no placeholder.
                el.setAttribute("placeholder", payload?.placeholder ? String(payload.placeholder) : "Select Options");
                if (payload?.value != null)
                    el.value = String(payload.value);
                el.ariaReadOnly = "true";
                // el.setAttribute("readonly", "true");
                // Dalam mode select tidak ada <datalist> sehingga atribut list harus dibuang
                if (this.config.style !== "datalist")
                    el.removeAttribute("list");
                break;
            case "@dropdown>label":
                el.setAttribute("for", String(payload.id));
                el.textContent = payload.title || "";
                break;
            case "@dropdown>hidden":
                // Digunakan sebagai penampung nilai ID terpilih
                if (payload?.name)
                    el.setAttribute("name", payload.name);
                if (payload?.id)
                    el.id = `${payload.id}-value`;
                if (payload?.value != null)
                    el.value = String(payload.value);
                this.applyAttributes(el, payload?.attributes || this.config.attributes);
                break;
            case "@dropdown>list":
                const limit = this.config.max || 10;
                const limitedPayload = payload.slice(0, limit);
                if (Array.isArray(payload)) {
                    for (const itemData of limitedPayload) {
                        const item = this.render("@dropdown>list>option", itemData);
                        if (item)
                            el.appendChild(item);
                    }
                }
                break;
            case "@dropdown>list>option":
                // Payload berformat iDropdownOption: { id: "1", label: "Jakarta", icon?: "…" }
                if (payload) {
                    el.setAttribute("value", payload.label);
                    el.setAttribute("data-id", String(payload.id));
                    // The badge (`@dropdown>tags>item`) reads this back on pick — a datalist has no
                    // row of its own to hang a glyph on, so the icon travels as data.
                    if (payload.icon)
                        el.setAttribute("data-icon", payload.icon);
                }
                break;
            case "@dropdown>menu":
                // Manajemen tampilan didelegasikan ke Popover API (top layer)
                // → bebas dari masalah z-index & clipping ancestor.
                if (this.config.style !== "datalist") {
                    el.setAttribute("popover", "manual");
                    el.setAttribute("role", "listbox");
                }
                if (Array.isArray(payload)) {
                    const items = payload.slice(0, this.config.max || 10);
                    for (const itemData of items) {
                        const item = this.render("@dropdown>menu>item", itemData);
                        if (item)
                            el.appendChild(item);
                    }
                    // State kosong: tidak ada hasil yang cocok
                    if (items.length === 0) {
                        el.classList.add("empty");
                        const empty = this.render("@dropdown>menu>empty", null);
                        if (empty)
                            el.appendChild(empty);
                    }
                    else {
                        el.classList.remove("empty");
                    }
                }
                break;
            case "@dropdown>menu>empty":
                el.setAttribute("role", "option");
                el.setAttribute("aria-disabled", "true");
                el.textContent = "Tidak ada hasil yang cocok";
                break;
            case "@dropdown>menu>item":
                // Payload berformat iDropdownOption: { id: "1", label: "Jakarta", icon?: "…" }
                if (payload) {
                    el.setAttribute("role", "option");
                    el.setAttribute("data-id", String(payload.id));
                    el.setAttribute("data-label", String(payload.label));
                    if (payload.icon) {
                        // Same glyph goes on the picked badge — keep the source of truth on the row.
                        el.setAttribute("data-icon", payload.icon);
                        // `<i class="icon …">` sits before the label; the span keeps ellipsis on the
                        // text alone, so a long label never pushes the glyph out of the row.
                        const text = document.createElement("span");
                        text.className = "text";
                        text.textContent = payload.label;
                        el.append(DropdownBuilder.glyph(payload.icon), text);
                    }
                    else {
                        el.textContent = payload.label;
                    }
                }
                break;
            case "@dropdown>tags":
                if (Array.isArray(payload)) {
                    for (const item of payload) {
                        const tag = this.render("@dropdown>tags>item", item);
                        if (tag)
                            el.appendChild(tag);
                    }
                }
                break;
            case "@dropdown>tags>item":
                // Payload: { id: "101", label: "Jakarta", icon?: "…" }
                // Built node by node: the label is text, the remove button is the only markup.
                if (payload) {
                    if (payload.icon)
                        el.append(DropdownBuilder.glyph(payload.icon));
                    const text = document.createElement("span");
                    text.className = "text";
                    text.textContent = payload.label;
                    const remove = document.createElement("button");
                    remove.type = "button";
                    remove.className = "remove";
                    remove.setAttribute("data-id", String(payload.id));
                    remove.innerHTML = "&times;";
                    el.append(text, remove);
                }
                break;
        }
    }
    prepare(content, _config) {
        // `multiple` is part of the field's content, next to `options` and `value` — the same
        // door a `select` uses for its own `multiple`.
        this.multiple = content?.multiple === true;
        // Inisialisasi state awal sebelum dibungkus Proxy oleh framework Anda
        this.#state = {
            options: Array.isArray(content?.options) ? content.options : [],
            selectedMultiItems: [],
            keyword: "",
            isLoading: false,
            value: content?.value
        };
        // Kembalikan element. Framework Anda akan membalut 'this.state' ke dalam Proxy 
        // sehingga jika properti di dalam `this.state` berubah, ia otomatis memicu sub-render.
        return this.render("@dropdown", { ...content, ...this.#state });
    }
    initialize(el, _payload, _context) {
        if (!el)
            return;
        const style = el.dataset.style || "select";
        const input = el.querySelector("input[type='text']");
        const tagsContainer = el.querySelector(".tags");
        if (!input || !tagsContainer)
            return;
        const hidden = el.querySelector("input[type='hidden']");
        if (style === "datalist") {
            this.initDatalistMode(el, input, tagsContainer, hidden);
        }
        else {
            this.initSelectMode(el, input, tagsContainer, hidden);
        }
    }
    // --- MODE: <datalist> (native; tidak bisa di-style penuh) ---
    initDatalistMode(el, input, tagsContainer, hidden) {
        const datalist = el.querySelector("datalist");
        if (!datalist)
            return;
        if (this.#state.options.length > 0) {
            datalist.dataset.options = JSON.stringify(this.#state.options);
        }
        // 1. Listener saat mengetik
        input.addEventListener("input", (_e) => {
            this.#state.keyword = input.value;
            this.handleSearch(input, datalist, hidden);
        }, { signal: this.abortController.signal });
        // 2. PROTEKSI NILAI TIDAK VALID (Strict Mode saat Blur)
        input.addEventListener("blur", () => {
            if (this.multiple)
                return;
            const prevValue = this.#state.value; // Nilai sebelum potensi reset di bawah
            const currentText = input.value;
            if (currentText === "") {
                this.#state.value = "";
                const hid = input.closest(".dropdown")?.querySelector("input[type='hidden']");
                if (hid)
                    hid.value = "";
                this.setControlIcon(input.closest(".dropdown"), null);
                if (this.config.onSelect)
                    this.config.onSelect("", null);
                this.emitChange(hid ?? input, prevValue);
                return;
            }
            const matchedOption = datalist.querySelector(`option[value="${CSS.escape(currentText)}"]`);
            if (!matchedOption) {
                input.value = "";
                this.#state.keyword = "";
                this.#state.value = "";
                const hid = input.closest(".dropdown")?.querySelector("input[type='hidden']");
                if (hid)
                    hid.value = "";
                this.setControlIcon(input.closest(".dropdown"), null);
                if (this.config.onSelect)
                    this.config.onSelect("", null);
                this.emitChange(hid ?? input, prevValue);
                this.renderOptions(datalist);
            }
        }, { signal: this.abortController.signal });
        // 3. Listener hapus tag khusus multi-select
        tagsContainer.addEventListener("click", (e) => {
            const target = e.target;
            if (target.classList.contains("remove")) {
                const idToRemove = target.getAttribute("data-id");
                this.removeTag(idToRemove, tagsContainer);
                this.renderTags(tagsContainer);
            }
        }, { signal: this.abortController.signal });
    }
    // --- MODE: <select> (Semantic-UI style: div.menu > div.item) ---
    initSelectMode(el, input, tagsContainer, hidden) {
        const menu = el.querySelector(".menu");
        if (!menu)
            return;
        if (this.#state.options.length > 0) {
            menu.dataset.options = JSON.stringify(this.#state.options);
        }
        // ‼️ InputBuilder memindahkan child dropdown ke wrapper miliknya, jadi `el`
        // (root @dropdown) menjadi TERLEPAS dari DOM. Selalu pakai parent HIDUP dari
        // menu sebagai batas luar klik — dihitung saat event berlangsung, bukan saat init.
        const box = () => menu.parentElement;
        input.setAttribute("aria-haspopup", "listbox");
        input.setAttribute("aria-expanded", "false");
        // One anchor name, scoped by `.field` (`anchor-scope`): two dropdowns on a page never
        // compete and no id is generated. The CSS owns where it lands.
        const anchorName = "--field-dropdown-anchor";
        const control = input.closest(".dropdown");
        (control || input).style.setProperty("anchor-name", anchorName);
        menu.style.setProperty("position-anchor", anchorName);
        // 🔊 Popover API + CSS Anchor Positioning: menu dirender di top layer dan
        // menempel otomatis ke input via anchor-name → posisi/lebar dikelola CSS,
        // mengikuti scroll/resize tanpa listener tambahan.
        // DOM timer id, not a Node handle: both assignments below go through `window`.
        let hideTimer = null;
        // 🔒 `document` listener hanya hidup SELAMA menu terbuka. Listener permanen
        // yang menutup `this` adalah akar kebocoran halaman form: setiap dropdown
        // memegang dua listener `document` (click + mousedown) sampai `destroy()`,
        // dan tidak ada yang memanggil `destroy()` saat rute berganti. Bukti dan
        // angka: `docs/framework/APP-LIFECYCLE.md` §3.
        let outsideBound = false;
        const onOutsideDown = (e) => {
            const boxEl = box();
            if (boxEl && !boxEl.contains(e.target))
                close();
        };
        const unbindOutside = () => {
            if (!outsideBound)
                return;
            document.removeEventListener("mousedown", onOutsideDown);
            outsideBound = false;
        };
        const bindOutside = () => {
            if (outsideBound)
                return;
            document.addEventListener("mousedown", onOutsideDown, { signal: this.abortController.signal });
            outsideBound = true;
        };
        // 🧭 Placement has ONE source: this function. It reads the space around the control and
        // writes `data-placement`; CSS derives every edge (which border is dropped, which
        // corners are squared, which anchor edge is used) from that attribute alone. The
        // platform fallbacks are off for `.menu`, so nothing else can move the sheet — that
        // second arbiter was what made the seam "sometimes flush, sometimes shifted".
        const place = () => {
            const own = box()?.getBoundingClientRect();
            if (!own)
                return;
            menu.dataset.placement = "below";
            // `offsetHeight`, not a rect: the entrance transform is `scaleY(0)` at this moment, and
            // a collapsed rect would report 0 height and decide "fits" for any space.
            const need = menu.offsetHeight;
            const spaceBelow = window.innerHeight - own.bottom;
            menu.dataset.placement = spaceBelow < need && own.top > spaceBelow ? "above" : "below";
        };
        let placeBound = false;
        const bindPlacement = () => {
            if (placeBound)
                return;
            window.addEventListener("scroll", place, { capture: true, passive: true, signal: this.abortController.signal });
            window.addEventListener("resize", place, { passive: true, signal: this.abortController.signal });
            placeBound = true;
        };
        const open = () => {
            if (hideTimer) {
                window.clearTimeout(hideTimer);
                hideTimer = null;
            }
            bindBoxClick();
            bindOutside();
            bindPlacement();
            if (!menu.matches(":popover-open"))
                menu.showPopover();
            place();
            // Tambahkan .visible pada frame berikutnya agar animasi masuk terlihat
            requestAnimationFrame(() => menu.classList.add("visible"));
            input.setAttribute("aria-expanded", "true");
        };
        const close = () => {
            unbindOutside();
            menu.classList.remove("visible");
            input.setAttribute("aria-expanded", "false");
            if (hideTimer)
                window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
                if (!menu.classList.contains("visible") && menu.matches(":popover-open")) {
                    try {
                        menu.hidePopover();
                    }
                    catch { /* sudah tertutup */ }
                }
            }, 160);
        };
        const toggle = () => (menu.matches(":popover-open") ? close() : open());
        // Klik area field lain (label/tag/combo padding) → buka/tutup + fokus ke input.
        // Dipasang di box HIDUP, bukan di `document`: listener milik node ikut mati
        // bersama nodenya, jadi form yang dibangun ulang tidak tertahan olehnya.
        let clickBoundTo = null;
        const onBoxClick = (e) => {
            const boxEl = box();
            if (!boxEl || !boxEl.contains(e.target))
                return;
            const t = e.target;
            if (t.closest(".item") || t === input)
                return;
            if (!t.closest(".remove")) {
                toggle();
                input.focus();
            }
        };
        const bindBoxClick = () => {
            const boxEl = box();
            if (!boxEl || boxEl === clickBoundTo)
                return;
            clickBoundTo?.removeEventListener("click", onBoxClick);
            boxEl.addEventListener("click", onBoxClick, { signal: this.abortController.signal });
            clickBoundTo = boxEl;
        };
        bindBoxClick();
        // Jaga input tetap fokus saat berinteraksi dengan menu
        menu.addEventListener("mousedown", (e) => e.preventDefault(), { signal: this.abortController.signal });
        // Klik input → buka/tutup (toggle), bukan reopen terus-menerus saat fokus
        input.addEventListener("click", toggle, { signal: this.abortController.signal });
        // Mengetik → buka menu + filter (lokal / API berdebounce)
        input.addEventListener("input", () => {
            this.#state.keyword = input.value;
            open();
            this.handleSelectSearch(menu, input);
        }, { signal: this.abortController.signal });
        // Pemilihan item
        menu.addEventListener("click", (e) => {
            const item = e.target.closest(".item");
            if (!item)
                return;
            const id = String(item.getAttribute("data-id") ?? "");
            const label = item.getAttribute("data-label") || item.textContent || "";
            const items = menu.querySelectorAll(".item");
            items.forEach((opt) => {
                if (this.multiple) {
                    // Untuk Multi-Select: Cek apakah ID item ini ada di dalam array selectedMultiItems
                    const optId = String(opt.getAttribute("data-id") ?? "");
                    const isSelected = this.#state.selectedMultiItems.some(i => String(i.id) === optId) || opt === item;
                    // Catatan: 'opt === item' ditambahkan agar item yang baru diklik langsung menyala sebelum render ulang
                    opt.classList.toggle("selected", isSelected);
                }
                else {
                    // Untuk Single-Select: Hanya item yang diklik yang mendapat kelas "selected"
                    opt.classList.toggle("selected", opt === item);
                }
            });
            // Patokan deteksi perubahan untuk emit change di bawah (nilai sebelum mutasi)
            const prevValue = this.#state.value;
            if (this.multiple) {
                const exists = this.#state.selectedMultiItems.some(i => String(i.id) === id);
                if (!exists)
                    this.#state.selectedMultiItems.push({ id, label, icon: item.getAttribute("data-icon") || undefined });
                this.#state.value = this.#state.selectedMultiItems.map(i => i.id).join(",");
                if (hidden)
                    hidden.value = this.#state.value;
                if (this.config.onMultiChange)
                    this.config.onMultiChange(this.#state.selectedMultiItems);
                input.value = "";
                this.#state.keyword = "";
                this.renderTags(tagsContainer);
                this.filterMenu(menu, "");
                input.focus();
            }
            else {
                this.#state.value = id;
                if (hidden)
                    hidden.value = id;
                input.value = label;
                this.#state.keyword = "";
                this.setControlIcon(input.closest(".dropdown"), item.getAttribute("data-icon"));
                if (this.config.onSelect)
                    this.config.onSelect(label, id);
                close();
            }
            // 🔔 Event `change` BAWAAN (default): tujukan ke input tersembunyi
            // (pembawa `name`) — bukan input teks — agar listener langsung pada
            // elemen [name] (BuilderProxy.bind) dan delegasi form (Cascade) ikut
            // terpicu. Hanya ditembak saat nilai berubah (lihat emitChange).
            this.emitChange(hidden ?? input, prevValue);
        }, { signal: this.abortController.signal });
        // Hapus tag (multi-select): klik × pada badge → JANGAN membuka popover lagi
        tagsContainer.addEventListener("click", (e) => {
            const target = e.target;
            if (target.classList.contains("remove")) {
                const idToRemove = target.getAttribute("data-id");
                this.removeTag(idToRemove, tagsContainer);
                this.renderTags(tagsContainer);
                // Karena hidden kini bukan saudara tags di dalam kombo, update manual
                if (hidden)
                    hidden.value = this.#state.value;
            }
        }, { signal: this.abortController.signal });
        // Keyboard: Enter memilih item pertama, Escape menutup
        input.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                close();
            }
            if (e.key === "Enter") {
                e.preventDefault();
                const first = menu.querySelector(".item");
                if (first)
                    first.click();
            }
        }, { signal: this.abortController.signal });
    }
    // Pencarian + filter untuk mode select (lokal atau API debounce)
    handleSelectSearch(menu, input) {
        const value = input.value;
        if (!this.config.apiUrl) {
            this.filterMenu(menu, value);
            return;
        }
        // API dengan Debounce
        this.#state.isLoading = true;
        this.renderInputState(input);
        clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(value)}`);
                const data = await response.json();
                const unselectedData = this.multiple
                    ? data.filter(p => !this.#state.selectedMultiItems.some(item => String(item.id) === String(p.id)))
                    : data;
                this.#state.options = unselectedData.slice(0, this.config.max || 10);
                this.renderOptions(menu);
            }
            catch (error) {
                console.error("DropdownBuilder Fetch Error:", error);
            }
            finally {
                this.#state.isLoading = false;
                this.renderInputState(input);
            }
        }, this.config.debounceDelay);
    }
    // Filter opsi lokal dari dataset.options, lalu render ulang menu
    filterMenu(menu, keyword) {
        const serialized = menu.dataset.options;
        const source = serialized ? JSON.parse(serialized) : this.#state.options;
        const norm = keyword.trim().toLocaleLowerCase();
        this.#state.options = source
            .filter(option => option.label.toLocaleLowerCase().includes(norm))
            .slice(0, this.config.max || 10);
        this.renderOptions(menu);
    }
    handleSearch(input, datalist, hidden) {
        const value = this.#state.keyword;
        const prevValue = this.#state.value; // Patokan: nilai SEBELUM mutasi di bawah
        const minLength = this.config.min ?? 2;
        // 1. Cek Match Terpilih
        const matchedOption = datalist.querySelector(`option[value="${CSS.escape(value)}"]`);
        if (matchedOption) {
            const selectedId = matchedOption.getAttribute("data-id") || "";
            if (this.multiple) {
                const alreadyExists = this.#state.selectedMultiItems.some(item => String(item.id) === String(selectedId));
                if (!alreadyExists) {
                    // Cukup ubah datanya secara reaktif!
                    this.#state.selectedMultiItems.push({
                        id: selectedId,
                        label: value,
                        icon: matchedOption.getAttribute("data-icon") || undefined,
                    });
                    this.#state.value = this.#state.selectedMultiItems.map(item => item.id).join(",");
                    const hidden = input.closest(".dropdown")?.querySelector("input[type='hidden']");
                    if (hidden)
                        hidden.value = this.#state.value;
                    if (this.config.onMultiChange)
                        this.config.onMultiChange(this.#state.selectedMultiItems);
                }
                // Reset kolom pencarian
                input.value = "";
                this.#state.keyword = "";
                this.#state.options = [];
            }
            else {
                this.#state.value = selectedId;
                const hidden = input.closest(".dropdown")?.querySelector("input[type='hidden']");
                if (hidden)
                    hidden.value = selectedId;
                this.setControlIcon(input.closest(".dropdown"), matchedOption.getAttribute("data-icon"));
                if (this.config.onSelect)
                    this.config.onSelect(value, selectedId);
            }
            // Trigger render ulang bagian DOM yang terpengaruh perubahan state
            if (this.multiple)
                this.renderOptions(datalist);
            const tagsContainer = datalist.parentElement?.querySelector(".tags");
            if (tagsContainer)
                this.renderTags(tagsContainer);
            // 🔔 Mode datalist: commit pemilihan (single maupun multi) → emit change bawaan
            this.emitChange(hidden ?? input, prevValue);
            return;
        }
        if (value.length < minLength) {
            if (!this.config.apiUrl)
                this.renderLocalOptions(datalist, value);
            else {
                this.#state.options = [];
                this.renderOptions(datalist);
            }
            return;
        }
        if (!this.config.apiUrl) {
            this.renderLocalOptions(datalist, value);
            return;
        }
        // 2. Handle API dengan Debounce (Hanya mutasi data state)
        this.#state.isLoading = true;
        this.renderInputState(input);
        clearTimeout(this.debounceTimeout);
        this.debounceTimeout = setTimeout(async () => {
            try {
                const response = await fetch(`${this.config.apiUrl}?search=${encodeURIComponent(value)}`);
                const data = await response.json();
                // Filter out yang sudah di-select
                const unselectedData = data.filter(p => !this.#state.selectedMultiItems.some(item => String(item.id) === String(p.id)));
                const maxLimit = this.config.max || 10;
                // MUTASI DATA: Mengubah array di state otomatis merubah payload yang mengalir
                this.#state.options = unselectedData.slice(0, maxLimit);
                // Panggil internal re-render khusus untuk element datalist saja
                this.renderOptions(datalist);
            }
            catch (error) {
                console.error("DropdownBuilder Fetch Error:", error);
            }
            finally {
                this.#state.isLoading = false;
                this.renderInputState(input);
            }
        }, this.config.debounceDelay);
    }
    // --- SUB RENDERING UTILITIES (Mengikuti Aturan Main Framework Anda) ---
    renderOptions(listEl) {
        listEl.innerHTML = ""; // Kosongkan container target saja
        const typeKey = listEl.tagName === "DATALIST" ? "@dropdown>list" : "@dropdown>menu";
        // Jalankan partial template re-render menggunakan state terbaru
        this.template(typeKey, listEl, this.#state.options);
    }
    renderLocalOptions(datalist, keyword) {
        const serializedOptions = datalist.dataset.options;
        const sourceOptions = serializedOptions
            ? JSON.parse(serializedOptions)
            : this.#state.options;
        const normalizedKeyword = keyword.trim().toLocaleLowerCase();
        this.#state.options = sourceOptions
            .filter(option => option.label.toLocaleLowerCase().includes(normalizedKeyword))
            .slice(0, this.config.max || 10);
        this.renderOptions(datalist);
    }
    renderTags(tagsContainerEl) {
        tagsContainerEl.innerHTML = "";
        this.template("@dropdown>tags", tagsContainerEl, this.#state.selectedMultiItems);
    }
    /**
     * Mirrors the picked option's glyph into the closed control.
     *
     * `@dropdown>icon` is one `<i>` rendered first inside `.dropdown`; this swaps its class
     * set and hides it again when the option carries no glyph. Multi mode never calls it —
     * each badge owns its own icon — so the control stays clean there.
     */
    setControlIcon(control, icon) {
        const el = control?.querySelector(":scope > i.icon");
        if (!el)
            return;
        if (!icon) {
            el.className = "icon";
            el.setAttribute("hidden", "");
            return;
        }
        el.className = DropdownBuilder.glyphClass(icon);
        el.removeAttribute("hidden");
    }
    renderInputState(inputEl) {
        inputEl.classList.toggle("loading", this.#state.isLoading);
    }
    /**
     * 🔔 Event `change` BAWAAN (default) — meniru semantik <select>/<input> native:
     * 1. Ditembak pada input tersembunyi (pembawa atribut `name`), BUKAN input teks:
     *    - BuilderProxy.bind() menempelkan listener `change` LANGSUNG di elemen [name].
     *    - Delegasi form (Cascade.attach) menangkap event yang menggelembung dari sana.
     * 2. Hanya ditembak jika `#state.value` benar-benar berbeda dari `prevValue`
     *    (klik item yang sama / hapus tag yang tidak ada TIDAK memicu change — persis native).
     * 3. `bubbles: true` mengikuti konvensi codebase (InputControls/Cascade/FileUploader).
     */
    emitChange(target, prevValue) {
        if (!target || prevValue === this.#state.value)
            return;
        target.dispatchEvent(new Event("change", { bubbles: true }));
    }
    removeTag(id, tagsContainer) {
        if (!id)
            return;
        const prevValue = this.#state.value;
        this.#state.selectedMultiItems = this.#state.selectedMultiItems.filter(item => String(item.id) !== String(id));
        this.#state.value = this.#state.selectedMultiItems.map(item => item.id).join(",");
        const hidden = tagsContainer.closest(".dropdown")?.querySelector("input[type='hidden']");
        if (hidden)
            hidden.value = this.#state.value;
        if (this.config.onMultiChange)
            this.config.onMultiChange(this.#state.selectedMultiItems);
        // 🔔 Hapus tag = perubahan nilai → emit change bawaan (dipakai mode datalist & select)
        this.emitChange(hidden, prevValue);
    }
    /**
     * Lifecycle: batalkan semua listener (via AbortController), bersihkan debounce,
     * lalu serahkan pembersihan DOM/registry ke induk Builder.
     */
    destroy(typeKey) {
        this.abortController.abort();
        if (this.debounceTimeout) {
            clearTimeout(this.debounceTimeout);
            this.debounceTimeout = null;
        }
        super.destroy(typeKey);
    }
    applyAttributes(el, attributes) {
        for (const attribute of attributes) {
            if (!attribute?.name)
                continue;
            el.setAttribute(attribute.name, String(attribute.value ?? ""));
        }
    }
}
/**
 * Dropdown input module.
 *
 * `type: "dropdown"` is the one field type whose markup a sibling builder owns: the
 * dropdown has its own open/close state, filtering and keyboard handling. Owning it here
 * keeps `InputBuilder` free of a direct import, so a project that never uses a dropdown
 * never pays for it.
 */
class DropdownInputModule {
    #context;
    constructor(context) {
        this.#context = context;
    }
    /**
     * Builds the dropdown for a `dropdown` field.
     *
     * @param field - Resolved field payload.
     * @returns The dropdown root, or `null` for any other type.
     */
    renderControl(field) {
        if (field.type !== "dropdown")
            return null;
        const cfg = field.config ?? {};
        const options = (field.options || []).map((option) => typeof option === "string"
            ? { id: option, label: option }
            : { id: option.value, label: option.label, icon: option.icon });
        const payload = {
            id: field.id,
            title: field.label,
            placeholder: field.placeholder,
            // Choices and multiplicity: the choices are content, the single-vs-many flag is a
            // constraint and lives in the config bag.
            options,
            multiple: cfg.multiple === true,
            value: field.value,
            name: field.name || field.id,
            attributes: cfg.attributes || [],
        };
        const builder = new DropdownBuilder({
            ...cfg.dropdown,
            themeId: this.#context.builderConfig.themeId || "default",
            namespace: this.#context.builderConfig.namespace,
            emit: this.#context.builderConfig.emit,
        });
        const element = builder.create({
            content: payload,
            config: {
                apiUrl: cfg.apiUrl || null,
                debounceDelay: cfg.debounceDelay,
                // `view` is the field's one visual word (dropdown: `select` | `datalist`).
                style: cfg.view || "select",
                min: cfg.min,
                max: cfg.max,
                onSelect: cfg.onSelect,
                onMultiChange: cfg.onMultiChange,
            },
        });
        // The dropdown root already is a `.field`-shaped block: give its hidden input the
        // form field name so submission works without a second wrapper.
        const hidden = element.querySelector("input[type='hidden']");
        if (hidden && field.id)
            hidden.setAttribute("name", field.name || field.id);
        return element;
    }
}
/**
 * Dropdown module definition.
 *
 * @example
 * // registered by INPUT_MODULE_DEFINITIONS; omit it from a custom preset to drop the builder
 */
export const dropdownInputModule = {
    id: INPUT_MODULE_IDS.dropdown,
    load: (context) => new DropdownInputModule(context),
};
//# sourceMappingURL=Dropdown.js.map