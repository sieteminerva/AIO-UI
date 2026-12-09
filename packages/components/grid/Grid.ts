import type { iElementProperty, iBasicNode, iBuilderConfig, iBuilderRegistry, iContentContract } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import { Skeleton } from "@aio-ui/skeleton";
import { createImageError } from "@aio-ui/utilities";

export type GridElementType =
  | "@container"

  | "@grid"
  | "@grid>filter"
  | "@grid>filter>item"
  | "@grid>filter>slider"

  | "@grid>item"
  | "@grid>item>image"
  | "@grid>item>title"
  | "@grid>item>desc"
  | "@grid>item>actions"

  | "@grid>modal"
  | "@grid>modal>stage"
  | "@grid>modal>image"
  | "@grid>modal>caption"
  | "@grid>modal>title"
  | "@grid>modal>desc"
  | "@grid>modal>close"
  | "@grid>modal>next"
  | "@grid>modal>previous"

  | "@grid>spinner"
  | "@grid>trigger"
  | "@grid>sentinel"

export type GridAppearance = "default" | "masonry" | "squared";

export interface iGridConfig extends iBuilderConfig<GridElementType> {
  container?: string | HTMLElement | null; // if defined will be the root container to replace <section>
  column: number; // how many column will be displayed on init
  /**
   * How the cards are laid out. `masonry` is the column flow where each card keeps
   * its own height; `squared` puts one card in one equal-sized cell; `default`
   * resolves to `masonry` so an existing preset keeps its look.
   */
  appearance?: GridAppearance;
  lazyload: boolean; // lazyload the image / content
  maxDisplayed: number; // if content > maxDisplayed will create `more / next` button, and the loadMore will check the remaining content and load at maxDisplayed limit, and so on
  useLoadButton?: boolean;
  category: string | null;
  /**
   * Category highlighted on first render.
   *
   * `null` (default) shows everything — the "All" button is active. A name that is not
   * present in the current data falls back to `null` instead of rendering an empty grid.
   */
  defaultCategory?: string | null;

  loadFn?: null | ((page: number, category: string | null) => Promise<any[]>); // Default untuk load data baru dari GAS Server
  onScrollEnd?: null | (() => void);      // Meletup saat user menyentuh lantai terbawah dokumen bodi HTML
  onLoadTriggered?: null | ((page: number) => void); // Meletup tepat saat hitmundur loading data baru dimulai
}

export class GridBuilder extends Builder<GridElementType, iGridConfig> {
  readonly builderId: keyof iBuilderRegistry = "grid";
  readonly name: keyof iBuilderRegistry = "grid";
  public readonly stylesheet: string = "./Grid.css";

  /** `{ items }` or a bare array (the builder wraps it), and an item may be an element. */
  static readonly contract: iContentContract = {
    schema: {
      t: "union",
      of: [
        {
          t: "record",
          open: true,
          of: { items: { t: "list", req: true, of: { t: "union", of: [{ t: "element" }, { t: "record", open: true }] } } },
        },
        { t: "list", of: { t: "union", of: [{ t: "element" }, { t: "record", open: true }] } },
      ],
    },
    example: { items: [{ image: "a.png", category: "Branding", title: "Project A" }] },
  };

  #items: (iBasicNode | HTMLElement)[] = [];
  private displayedCount = 0;
  private selectedCategory: string | null = null;

  private currentPage = 1;      // Penunjuk halaman untuk Apps Script Pagination
  private isServerFetching = false; // Flag pelindung agar tidak terjadi double-fetch tabrakan

  private modal!: {
    show: (index: number) => void;
    destroy: () => void;
  };
  private observer?: IntersectionObserver;

  /**
   * 🪶 LOADING MOCKUP — the filter row and three staggered boards, drawn with the mandatory
   * `@aio-ui/skeleton` primitive. The aspect ratios (not a payload loop) are what make the
   * grid read as masonry, and they are geometry, not data.
   */
  protected loading(): HTMLElement {
    return Skeleton.create({
      shape: "stack",
      children: [
        { shape: "row", gap: "0.5rem", children: [{ shape: "bone", width: "4.5rem", height: "1.4rem", count: 3 }] },
        {
          shape: "row",
          gap: "0.9rem",
          children: [
            { shape: "bone", width: "28%", aspect: "3 / 4" },
            { shape: "bone", width: "28%", aspect: "1 / 1.6" },
            { shape: "bone", width: "28%", aspect: "3 / 5" },
          ],
        },
      ],
    });
  }

  constructor(config: Partial<iGridConfig> = {}) {
    super();

    const defaultSelectors = {
      "@container": { tagName: "section", className: "grid gallery" },
      "@grid": { tagName: "div", className: "cells" },
      "@grid>filter": { tagName: "nav", className: "filter menu" },
      "@grid>filter>item": { tagName: "button", className: "item" },
      "@grid>filter>slider": { tagName: "span", className: "slider" },
      "@grid>item": { tagName: "figure", className: "item is-fade-in" },
      "@grid>item>image": { tagName: "img" },
      "@grid>item>title": { tagName: "h3", className: "title" },
      "@grid>item>desc": { tagName: "p", className: "desc" },
      "@grid>item>actions": { tagName: "div", className: "actions" },
      "@grid>modal": { tagName: "div", className: "modal hidden" },
      /* The lightbox shows the whole record: the grid is a preview, so the modal repeats the
         image at full size **and** the text the card only reveals on hover. `stage` is the
         figure that holds both, which is what makes the caption sit under the picture. */
      "@grid>modal>stage": { tagName: "figure", className: "stage" },
      "@grid>modal>image": { tagName: "img", className: "img" },
      "@grid>modal>caption": { tagName: "figcaption", className: "caption" },
      "@grid>modal>title": { tagName: "h3", className: "title" },
      "@grid>modal>desc": { tagName: "p", className: "desc" },
      "@grid>modal>close": { tagName: "i", className: "icon cross", wrapper: ".close" },
      "@grid>modal>next": { tagName: "i", className: "icon arrow right", wrapper: ".next" },
      "@grid>modal>previous": { tagName: "i", className: "icon arrow left", wrapper: ".previous" },
      "@grid>spinner": { tagName: "div", className: "spinner hidden" },
      "@grid>sentinel": { tagName: "div", className: "sentinel" },
      "@grid>trigger": { tagName: "button", className: "more" },
    };

    const defaultConfig: Required<iGridConfig> = {
      themeId: "default",
      container: null,
      column: 3,
      appearance: "default",
      lazyload: true,
      maxDisplayed: 5,
      useLoadButton: true,
      category: null,
      defaultCategory: null,
      selectors: defaultSelectors,
      loadFn: null, // Default untuk load data baru dari GAS Server
      onScrollEnd: null,    // Meletup saat user menyentuh lantai terbawah dokumen bodi HTML
      onLoadTriggered: null, // Meletup tepat saat hitmundur loading data baru dimulai
      namespace: null,
      emit: null
    };

    this.config = this.resolveConfig(defaultConfig, config);
  }

  /**
   * SETTER: Tempat validasi pusat untuk mengamankan data sebelum masuk ke aplikasi
   */
  public set items(newItems: (iBasicNode | HTMLElement)[]) {
    // Validasi Keamanan: Pastikan data berupa array dan lakukan pembersihan
    if (!Array.isArray(newItems)) {
      console.error('Validasi Gagal: Data grid harus berupa array.');
      return;
    }

    // Bekukan data (Immutability) agar tidak bisa dimutasi secara ilegal dari luar skrip
    this.#items = newItems.map(item => {
      if (item instanceof HTMLElement) return item;

      // Sanitasi dasar: Pastikan properti penting aman dari manipulasi tipe data
      return Object.freeze({
        ...item,
        title: item.title ? String(item.title).trim() : undefined,
        description: item.description ? String(item.description).trim() : undefined,
        category: item.category ? String(item.category).trim() : undefined,
        image: item.image || item.imageUrl ? String(item.image || item.imageUrl).trim() : undefined
      });
    });
  }


  /**
   * GETTER KATEGORI: record yang AKTIF dan SUDAH TER-RENDER di layar.
   *
   * The whole record, not just its URL: the grid is a preview, so the lightbox has to repeat
   * the picture **and** the text the card only reveals on hover. Filtering by "is on screen"
   * is what keeps the arrows inside the current filter instead of walking hidden records.
   */
  private get currentVisibleRecords(): iBasicNode[] {
    // 1. Ambil data yang lolos saringan kategori saat ini
    const filtered = this.#items.filter(item => {
      if (item instanceof HTMLElement) return false;
      return this.selectedCategory === null || item.category === this.selectedCategory;
    }) as iBasicNode[];

    // 2. Batasi hanya sebanyak jumlah item yang sedang aktif di-render di layar (displayedCount)
    const visibleBatch = filtered.slice(0, this.displayedCount);

    // 3. Simpan record utuhnya, bukan cuma URL-nya: modal menampilkan gambar **dan** teks
    return visibleBatch.filter(item => !!(item.image || item.imageUrl));
  }

  public prepare(data: any, _config?: Partial<iGridConfig>): HTMLElement {

    let normalizedData = data;
    if (Array.isArray(data)) {
      normalizedData = {
        id: this.config.container instanceof HTMLElement ? this.config.container.id : "grid-legacy-root",
        className: "section grid gallery",
        items: data // Bare array is the item list; the payload key is `items`.
      };
    }

    // Pasok data array murni ksatria Anda ke Immutable Setter Tracker
    this.items = normalizedData.items || [];
    this.displayedCount = 0;
    this.currentPage = 1; // Reset nomor halaman awal

    const rootContainer = this.render("@container", normalizedData);

    const categoriesSet = new Set<string>();
    this.#items.forEach(item => {
      if (!(item instanceof HTMLElement) && item.category) categoriesSet.add(item.category.trim());
    });
    const categories = Array.from(categoriesSet);

    // Start on the configured category, or on "All" (null) when none is configured.
    // A name that does not exist in the current data also means "All": an empty grid on
    // first paint is worse than showing everything.
    const preferred = this.config.defaultCategory;
    this.selectedCategory = preferred && categories.includes(preferred) ? preferred : null;

    if (categories.length > 0) {
      const filterMenuElement = this._renderFilterMenu(categories, this.selectedCategory as string);
      rootContainer?.appendChild(filterMenuElement!);
    }

    const gridElement = this.render("@grid", data);
    rootContainer?.appendChild(gridElement!);

    this.modal = this._initModal();

    // Jalankan penyaringan & pemuatan batch pagination pertama kali
    this._applyFilter(this.selectedCategory as string);

    return this.load("@container") as HTMLElement;
  }

  protected template(typeKey: GridElementType, el: HTMLElement, payload?: any): void {
    // 🧱 SELURUH LOGIKA PEMBANGUNAN DOM TERKONSENTRASI DI SINI (pola Accordion).
    // render() pusat menganugerahi setiap balok bersih, lalu template() merakit
    // keturunannya secara rekursif & menanamkan konten/data aktifnya.
    switch (typeKey) {
      case "@container":
        if (this.config.container instanceof HTMLElement) {
          el.id = this.config.container.id || el.id;
          el.className = `${this.config.container.className} ${el.className}`.trim();
        } else if (typeof this.config.container === 'string') {
          const target = document.querySelector(this.config.container);
          if (target) el.id = target.id;
        }
        break;

      case "@grid":
        el.dataset.appearance = this.config.appearance === "squared" ? "squared" : "masonry";
        el.style.setProperty("--grid-columns", this.config.column.toString());
        break;

      // ── FILTER MENU ─────────────────────────────────────────────
      case "@grid>filter": {
        const categories: string[] = payload?.categories || [];
        const selected: string | null = payload?.selected ?? null;
        const onSelect = payload?.onSelect;

        // Tombol "All" (selalu tersedia sebagai pos default)
        const allBtn = this.render("@grid>filter>item", {
          label: "All",
          active: selected === null,
          onSelect,
        });
        if (allBtn) el.appendChild(allBtn);

        // Tombol kategori hasil dedupe data
        categories.forEach((catName) => {
          const btn = this.render("@grid>filter>item", {
            label: catName,
            active: selected === catName,
            onSelect,
          });
          if (btn) el.appendChild(btn);
        });

        // Indikator slider (digeser presisi oleh _updateSlider)
        const slider = this.render("@grid>filter>slider");
        if (slider) el.appendChild(slider);
        break;
      }

      case "@grid>filter>item":
        el.textContent = payload?.label || "";
        el.classList.toggle("active", !!payload?.active);
        (el as any)._categoryToken = payload?.label;
        // Wiring klik: teruskan label & elemen tombol untuk sinkronisasi slider
        if (typeof payload?.onSelect === "function") {
          el.onclick = () => payload.onSelect(payload.label, el);
        }
        break;

      // ── GRID CARD ─────────────────────────────────────────────
      case "@grid>item": {
        const content = payload?.item ?? payload;
        const modalIndex = payload?.modalIndex ?? -1;

        // Passthrough langsung untuk elemen DOM mentah yang disuntikkan pemanggil
        if (content instanceof HTMLElement) {
          el.appendChild(content);
          break;
        }

        const item = content as iBasicNode;
        if (item.className) el.classList.add(...String(item.className).split(" "));
        if (item.id) el.id = item.id;

        if (item.image || item.imageUrl) {
          const img = this.render("@grid>item>image", { ...item, modalIndex });
          if (img) el.appendChild(img);
        }

        if (item.title || item.description) {
          const overlay = document.createElement("header")
          overlay.className = "caption";
          if (item.title) {
            const h2 = this.render("@grid>item>title", item);
            if (h2) overlay.appendChild(h2);
          }

          if (item.description) {
            const p = this.render("@grid>item>desc", item);
            if (p) overlay.appendChild(p);
          }
          el.appendChild(overlay);
        }


        if (item.actions && Array.isArray(item.actions)) {
          const actionsEl = this.render("@grid>item>actions", item.actions);
          if (actionsEl) el.appendChild(actionsEl);
        }

        /*
         * The whole card opens the lightbox, not only its picture: the grid is a preview, so
         * anywhere on it is a fair target. `onclick` rather than `addEventListener`, on
         * purpose — one handler per card, overwritten by a rebuild and collected with the
         * node. A filter empties `.grid`, so no listener list has to be walked to unhook it
         * (see `_applyFilter`), and `unmount()` has nothing beyond the modal to clean.
         */
        if (payload?.modalIndex !== undefined && payload?.modalIndex !== -1) {
          el.onclick = (event) => {
            event.stopPropagation();
            this.modal.show(payload.modalIndex);
          };
        }

        break;
      }

      case "@grid>item>image": {
        const img = el as HTMLImageElement;
        img.src = encodeURI(payload?.image || payload?.imageUrl || "");
        img.alt = payload?.title || "Gallery image";
        if (this.config.lazyload) img.loading = "lazy";

        // Fallback saat URL gambar gagal dimuat dari server statis
        img.onerror = () => {
          img.src = createImageError();
        };

        break;
      }

      case "@grid>item>title":
        el.textContent = payload?.title || "";
        break;

      case "@grid>item>desc":
        el.textContent = payload?.description || "";
        break;

      case "@grid>item>actions": {
        const actions: iElementProperty[] = Array.isArray(payload) ? payload : [];
        for (const action of actions) {
          const btn = action.href ? document.createElement("a") : document.createElement("button");
          if (action.id) btn.id = action.id;
          if (btn instanceof HTMLAnchorElement && action.href) btn.href = action.href;
          btn.textContent = action.label || "Click";
          if (action.onClick) btn.addEventListener("click", (e) => action.onClick!(e as MouseEvent));
          el.appendChild(btn);
        }
        break;
      }

      // ── MODAL ─────────────────────────────────────────────
      // Every modal block reads the payload assembled by `_initModal`: one record, already
      // normalised (`image`, `title`, `description`). The lightbox is re-rendered per open,
      // so the markup below is the whole story — nothing patches it afterwards.
      case "@grid>modal": {
        const previous = this.render("@grid>modal>previous", payload) as HTMLElement & { __outer?: HTMLElement } | null;
        const stage = this.render("@grid>modal>stage", payload);
        const next = this.render("@grid>modal>next", payload) as HTMLElement & { __outer?: HTMLElement } | null;
        const close = this.render("@grid>modal>close", payload) as HTMLElement & { __outer?: HTMLElement } | null;

        // The controls are wrapped (`i.icon` inside its `.close` / `.next` / `.previous`
        // wrapper), so the wrapper is the node the overlay lays out; `__outer` is what the
        // builder hands back.
        if (previous) el.appendChild(previous.__outer ?? previous);
        if (stage) el.appendChild(stage);
        if (next) el.appendChild(next.__outer ?? next);
        if (close) el.appendChild(close.__outer ?? close);
        break;
      }

      case "@grid>modal>stage": {
        const image = this.render("@grid>modal>image", payload);
        const caption = this.render("@grid>modal>caption", payload);
        if (image) el.appendChild(image);
        if (caption) el.appendChild(caption);
        break;
      }

      case "@grid>modal>caption": {
        const title = this.render("@grid>item>title", payload);
        const desc = this.render("@grid>item>desc", payload);
        if (title) el.appendChild(title);
        if (desc) el.appendChild(desc);
        break;
      }

      case "@grid>modal>image": {
        const img = el as HTMLImageElement;
        img.decoding = "async";
        img.src = encodeURI(String(payload?.image || ""));
        img.alt = payload?.title || "Gallery image";
        break;
      }

      case "@grid>modal>close":
        (el.closest("button") ?? el.parentElement ?? el).setAttribute("aria-label", "Close image");
        break;

      case "@grid>modal>next":
        (el.closest("button") ?? el.parentElement ?? el).setAttribute("aria-label", "Next image");
        break;

      case "@grid>modal>previous":
        (el.closest("button") ?? el.parentElement ?? el).setAttribute("aria-label", "Previous image");
        break;

      // ── PAGINATION ─────────────────────────────────────────────
      case "@grid>trigger":
        el.textContent = "Load More";
        break;
    }
  }

  public initialize(): void {
    const activeBtn = (this.load("@grid>filter") as HTMLElement)?.querySelector(".item.active") as HTMLButtonElement;
    if (activeBtn) {
      // Browser sudah sukses menggambar ukuran piksel, hitung slider koordinat dengan presisi 100%!
      requestAnimationFrame(() => this._updateSlider(activeBtn, true));
    }
    // console.log("[Grid Lifecycle] Advanced photo gallery layout synchronized successfully.");
  }

  public unmount(): void {
    // Panggil logika pembersih aseli bawaan Anda tanpa ada yang ketinggalan
    if (this.observer) {
      this.observer.disconnect();
      this.observer = undefined;
    }
    // The modal is the one node with listeners that outlive their parent: its key handler,
    // the backdrop click and the two arrows all close over `show`. Cards need no equivalent —
    // they carry a single `onclick` and leave with their node (see `_applyFilter`).
    if (this.modal && typeof this.modal.destroy === 'function') {
      this.modal.destroy();
    }

    this.remove("@grid>trigger", "@grid>spinner")

    // Hancurkan saku Map dan likuidasi RAM via destroy base class terpusat!
    this.destroy();
  }

  private _initPaginationTrigger(root: HTMLElement): void {
    if (this.config.useLoadButton) {

      const button = (this.load("@grid>trigger") || this.render("@grid>trigger")) as HTMLButtonElement;
      button.onclick = () => this._handleNextBatchTrigger();
      root.append(button);
      // this._handleNextBatchTrigger();
    } else {
      const sentinel = (this.load("@grid>sentinel") || this.render("@grid>sentinel")) as HTMLElement;
      root.insertBefore(sentinel!, this.load("@grid>spinner") as HTMLElement || null);

      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          const totalInActiveCat = this.#items.filter(item => {
            if (item instanceof HTMLElement) return false;
            return this.selectedCategory === null || item.category === this.selectedCategory;
          }).length;

          if (entry.isIntersecting && this.displayedCount < totalInActiveCat) {
            this._handleNextBatchTrigger();
          }
        });
      }, { rootMargin: '200px' });

      this.observer.observe(sentinel!);
    }
    this._handleNextBatchTrigger();  // <= panggil dulu supaya first load ga kosong
  }

  private async _handleNextBatchTrigger(): Promise<void> {
    const filteredPool = this.#items.filter(item => this.selectedCategory === null || (item as any).category === this.selectedCategory);

    // 💡 Skenario A: Jika data lokal masih ada, suntikkan langsung brik fotonya ke layar
    if (this.displayedCount < filteredPool.length) {
      this._loadNextBatch();
      return;
    }

    // 💡 Skenario B: Jika data lokal sudah habis, tembak server JIT via loadFn andalan Anda!
    if (typeof this.config.loadFn === "function" && !this.isServerFetching) {
      this.isServerFetching = true;
      this.currentPage++;

      // Letupkan callback laporan waktu tunggu loading dimulai
      if (this.config.onLoadTriggered && typeof this.config.onLoadTriggered === "function") { this.config.onLoadTriggered(this.currentPage); }
      (this.load("@grid>spinner") as HTMLElement)?.classList.remove('hidden');

      try {
        console.log(`🚀 [GAS Data Stream] Querying page ${this.currentPage} for category: ${this.selectedCategory}`);
        const freshServerItems = await this.config.loadFn(this.currentPage, this.selectedCategory);

        if (freshServerItems && freshServerItems.length > 0) {
          // ====================================================
          // 🔒 RAM LEAK PROTECTION SYSTEM (MANAJEMEN NEGATIVE MEMORY TRACKING)
          // Jika Galeri Anda super raksasa (ribuan foto), kita kuras array element 
          // angkatan paling lama dari dalam tabel _nodes pusat sebelum memasukkan yang baru!
          // ====================================================

          const itemNodesRecord = Array.from(
            (this.load("@grid") as HTMLElement).querySelectorAll(".item")
          );
          if (itemNodesRecord.length > 24) {
            console.log(`🧹 [RAM Shield]: Flushing past batch elements to optimize physical RAM memory.`);
            // Potong dan hapus 8 elemen fisik pertama dari layar dokumen browser
            for (let i = 0; i < 8; i++) {
              const garbageNode = itemNodesRecord.shift();
              garbageNode?.remove();
            }
          }

          // Gabungkan data baru hantaran server ke dalam saku internal #items ksatria Anda!
          this.#items = [...this.#items, ...freshServerItems];
          // Semburkan angkatan baru tersebut langsung ke dinding grid
          this._loadNextBatch();
        } else {
          // Jika server memutahkan array kosong [], tandanya data di database GAS habis total!
          console.log(`🏁 [GAS Data Stream] Reach end of server rows database table.`);
          if (this.config.onScrollEnd && typeof this.config.onScrollEnd === "function") this.config.onScrollEnd(); // Letupkan callback penanda lantai terbawah
          this._killPaginationControls();
        }
      } catch (streamError) {
        console.error(`[GAS Data Stream Error]:`, streamError);
      } finally {
        this.isServerFetching = false;
        (this.load("@grid>spinner") as HTMLElement)?.classList.add('hidden');
      }
    }
  }

  private _loadNextBatch(): void {

    const filtered = this.#items.filter(item => {
      if (item instanceof HTMLElement) return false;
      return this.selectedCategory === null || item.category === this.selectedCategory;
    });

    const start = this.displayedCount;
    const end = Math.min(start + this.config.maxDisplayed, filtered.length);

    this._syncColumnCount();

    if (start >= end) return;

    const spinner = this.load("@grid>spinner") as HTMLElement;
    spinner?.classList.remove('hidden');

    const fragment = document.createDocumentFragment();
    // Hitung index modal dari item yang SUDAH ter-render di grid (bukan dari tabel _nodes pusat)
    const grid = this.load("@grid") as HTMLElement;
    const renderedItems = grid.querySelectorAll(".item");
    let imageIndexCounter = renderedItems.length;
    let batchIndex = 0;

    for (let i = start; i < end; i++) {
      const content = filtered[i];
      let assignedIndex = -1;

      if (!(content instanceof HTMLElement) && (content.image || content.imageUrl)) {
        assignedIndex = imageIndexCounter;
        imageIndexCounter++;
      }

      const item = this._createItem(content, assignedIndex);
      item.style.setProperty('--batch-index', batchIndex.toString());
      batchIndex++;

      fragment.appendChild(item);
    }

    (this.load("@grid") as HTMLElement).appendChild(fragment);
    this.displayedCount = end;

    // Jika seluruh data (lokal + server hantaran baru) sudah benar-benar habis, matikan kontroler
    if (this.displayedCount >= filtered.length && !this.config.loadFn) { this._killPaginationControls(); }

    setTimeout(() => {
      spinner?.classList.add('hidden');
    }, 200);

    if (this.displayedCount >= filtered.length) {
      if (this.observer) this.observer.disconnect();
      this.remove("@grid>spinner")
    }
  }

  /**
   * Pins the column count to the configuration, never to how many items a filter
   * happened to leave behind.
   *
   * A card is one column wide, so its size must not change when the visitor filters:
   * clamping the count to the item total (`min(configured, itemCount)`) made a single
   * match stretch across the whole grid, and two matches each half of it — the same
   * card, three different sizes, depending only on how many siblings it had.
   * The responsive clamps live in `Grid.css`, which is where viewport width belongs.
   */
  private _syncColumnCount(): void {
    const grid = this.load("@grid") as HTMLElement | null;
    if (!grid) return;

    const configuredColumns = Math.max(1, Number(this.config.column) || 1);
    grid.style.setProperty("--grid-columns", String(configuredColumns));
  }

  private _killPaginationControls(): void {
    if (this.observer) this.observer.disconnect();
    this.remove("@grid>trigger", "@grid>spinner");
  }

  private _renderFilterMenu(categories: string[], selectedCategory: string) {
    // Seluruh balok menu (tombol "All" + kategori + slider) dirakit oleh template()
    // lewat render("...") — pola Accordion. Di sini hanya menyambungkan wiring pilihan.
    const menu = this.render("@grid>filter", {
      categories,
      selected: selectedCategory,
      onSelect: (category: string | null, activeBtn: HTMLButtonElement) => {
        this._handleCategoryChange(category === "All" ? null : category, activeBtn);
      },
    });

    return menu as HTMLElement
  }

  private _updateSlider = (activeBtn: HTMLButtonElement, isInit = false) => {
    const slider = this.load("@grid>filter>slider") as HTMLElement;
    if (!slider || !activeBtn) return;

    // 1. Jika inisialisasi awal, matikan transisi agar tidak melompat dari atas/kiri screen
    if (isInit) {
      slider.style.transition = 'none';
    } else {
      // Kembalikan ke animasi bawaan jika ini adalah klik manual pengguna
      slider.style.transition = '';
    }

    // 2. Ambil posisi relatif menggunakan offsetLeft & offsetTop yang presisi terhadap induknya
    const leftPosition = activeBtn.offsetLeft;
    const topPosition = activeBtn.offsetTop;
    const width = activeBtn.offsetWidth;
    const height = activeBtn.offsetHeight;

    // 3. Terapkan dimensi dan geser menggunakan translate3d
    slider.style.width = `${width}px`;
    slider.style.height = `${height}px`;
    slider.style.transform = `translate3d(${leftPosition}px, ${topPosition}px, 0)`;

    // 🛡️ RETRY: Jika ukuran belum terhitung (0), tunggu frame berikutnya lalu ukur ulang
    if (activeBtn.offsetWidth === 0 && isInit) {
      requestAnimationFrame(() => {
        this._updateSlider(activeBtn, true)
      });
      return;
    }

    // 🎯 INIT SETTLE CORRECTION (FIX POSISI SLIDER NYUNGKUR KE BAWAH):
    // rAF pertama sering berjalan SELAGI layout flex-wrap & font menu masih bergeser,
    // sehingga offsetTop tombol aktif saat itu tertolak ke baris bawah. Alih-alih hanya
    // mengandalkan offsetWidth, kita ukur ulang setelah browser tuntas menggambar layout
    // (double-rAF + jeda mikro timeout) agar slider menempel presisi ke tombol aktif.
    if (isInit) {
      const settle = () => this._measureSlider(activeBtn);
      requestAnimationFrame(() => requestAnimationFrame(settle));
      window.setTimeout(settle, 350);
    }

    // 4. Jika baru diinisialisasi, hidupkan kembali transisinya di frame berikutnya agar klik berikutnya lancar
    if (isInit) {
      requestAnimationFrame(() => {
        // Berikan jeda mikro agar browser menerapkan posisi "none" terlebih dahulu
        setTimeout(() => {
          slider.style.transition = '';
        }, 50);
      });
    }
  }

  /**
   * Pengukur ulang slider dengan transisi dimatikan (untuk koreksi posisi saat init).
   * Dipisah dari _updateSlider agar panggilan berulang warnanya bersih tanpa animasi lompat.
   */
  private _measureSlider = (activeBtn: HTMLButtonElement) => {
    const slider = this.load("@grid>filter>slider") as HTMLElement;
    if (!slider || !activeBtn) return;

    slider.style.transition = 'none';
    slider.style.width = `${activeBtn.offsetWidth}px`;
    slider.style.height = `${activeBtn.offsetHeight}px`;
    slider.style.transform = `translate3d(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px, 0)`;

    // Nyalakan kembali transisi di frame berikutnya agar interaksi klik tetap mulus
    requestAnimationFrame(() => {
      slider.style.transition = '';
    });
  }

  private _handleCategoryChange(category: string | null, activeBtn: HTMLButtonElement): void {

    // Update class active pada tombol menu
    const splitActive = "active";

    (this.load("@grid>filter") as HTMLElement)?.querySelectorAll(".item").forEach(btn => {
      btn.classList.remove(splitActive);
    });

    activeBtn.classList.add(splitActive);

    this._updateSlider(activeBtn);

    // Simpan ke config & jalankan re-render
    this.selectedCategory = category;
    // console.log({ selectedCategory: this.selectedCategory })
    this._applyFilter(category as string);
  }

  private _applyFilter(category: string) {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = undefined;
    }

    // Drop the builder's handles on the old cards **before** the nodes leave the document:
    // each card carries its own `onclick` into `modal.show`, so nothing else has to walk a
    // listener list — replacing the children collects the handlers with the nodes.
    this.remove(
      "@grid>item",
      "@grid>item>actions",
      "@grid>item>image",
      "@grid>item>title",
      "@grid>item>desc",
      "@grid>spinner",
      "@grid>trigger",
    );

    const grid = this.load("@grid") as HTMLElement;
    grid.replaceChildren();

    this.displayedCount = 0;
    this.currentPage = 1;
    this.selectedCategory = category;

    this._syncColumnCount();

    const container = this.load("@container") as HTMLElement;
    this._createSpinner(container);
    this._initPaginationTrigger(container);
  }

  private _createSpinner(root: HTMLElement): void {
    const spinner = (this.load("@grid>spinner") || this.render("@grid>spinner"));
    root.appendChild(spinner as HTMLElement);
  }

  private _createItem(content: iBasicNode | HTMLElement, modalIndex: number): HTMLElement {

    // Bangun seluruh jeroan kartu (gambar, judul, deskripsi, aksi) secara rekursif
    // lewat template() — pola Accordion. Di sini hanya menyalakan perilaku animasi.
    const card = this.render("@grid>item", { item: content, modalIndex }) as HTMLElement;

    // SAFE CLASS REMOVAL: Menggunakan `animationend` untuk melepas class animasi
    // tanpa risiko bug macet (lebih andal daripada setTimeout)
    card?.addEventListener('animationend', () => {
      card.classList.remove("is-fade-in");
    }, { once: true });

    return card!;
  }

  /**
   * The lightbox: one record at a time, re-rendered per open.
   *
   * The markup is `template()`'s, so opening a card is a `render("@grid>modal", payload)`
   * with the record reduced to what the modal shows. Nothing here writes text or touches an
   * `img` — that is why this method is only about payload, wiring and teardown.
   */
  private _initModal() {
    let currentIndex = 0;
    let isModalOpen = false;
    let modalEl: HTMLElement | null = null;

    const container = this.load("@container") as HTMLElement;

    /** What the modal shows of a record: the grid is a preview, so the text comes along. */
    const payloadOf = (record: iBasicNode) => ({
      image: record.image || record.imageUrl || "",
      title: record.title,
      description: record.description,
    });

    const hide = () => {
      if (!modalEl) return;
      modalEl.classList.add("hidden");
      isModalOpen = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isModalOpen) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault(); show(currentIndex + 1);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault(); show(currentIndex - 1);
      }
      if (event.key === 'Escape') {
        event.preventDefault(); hide();
      }
    };

    /** A click on the backdrop (i.e. outside the stage) closes the lightbox. */
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === modalEl) hide();
    };

    /**
     * Wires one freshly rendered lightbox. The arrow handlers read `currentIndex` live, so
     * a re-render can never leave them pointing at a record that is no longer shown — which
     * is why nothing outside has to refresh them.
     */
    const wire = (element: HTMLElement) => {
      element.setAttribute('tabindex', '-1');
      element.addEventListener('keydown', handleKeyDown);
      element.addEventListener('click', handleBackdropClick);

      const close = element.querySelector<HTMLElement>(".close");
      const next = element.querySelector<HTMLElement>(".next");
      const previous = element.querySelector<HTMLElement>(".previous");
      if (close) close.onclick = hide;
      if (next) next.onclick = () => show(currentIndex + 1);
      if (previous) previous.onclick = () => show(currentIndex - 1);
    };

    const show = (index: number) => {
      const records = this.currentVisibleRecords;
      if (!records.length) return;

      currentIndex = (index + records.length) % records.length;

      // Drop the previous lightbox through the builder, so no orphan node keeps a second
      // set of handlers alive; `render()` then owns the new one under the same key.
      if (modalEl) this.remove("@grid>modal");

      modalEl = this.render("@grid>modal", payloadOf(records[currentIndex])) as HTMLElement;
      wire(modalEl);
      container.appendChild(modalEl);
      modalEl.classList.remove("hidden");

      isModalOpen = true;
      setTimeout(() => modalEl?.focus(), 50);
    };

    const destroy = () => {
      // The handlers on `.close` / `.next` / `.previous` are own properties of nodes that
      // leave with the modal; only the two on the overlay itself need unhooking — they
      // close over `show`, and a document-level keydown is what used to pin the gallery.
      modalEl?.removeEventListener('keydown', handleKeyDown);
      modalEl?.removeEventListener('click', handleBackdropClick);
      modalEl?.remove();
      modalEl = null;
      isModalOpen = false;
    };

    return { show, destroy };
  }
}

