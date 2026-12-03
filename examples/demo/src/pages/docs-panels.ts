/**
 * The three tab panels and the sidebar, assembled from builders.
 *
 * Placement only: every string comes from `docs.ts`, every component from the registry via
 * `build`. Nothing here decides how it looks — that is phase 3, and it stays in `style.css`.
 *
 * Panels are plain elements on purpose: the tab builder appends an `HTMLElement` item
 * as-is (see `TabBuilder._renderPanelContent`), which is the only way to put a real mounted
 * component and a real table inside a panel.
 */
import { releaseBuilders } from "@aio-ui/core";

import { apiOf, entryHash, tierGroups, usageOf, variantsOf } from "../docs";
import { mountInto, node } from "../dom";
import type { iDemoEntry, iDemoVariant } from "../manifest";
import { readmeFor, sectionOf } from "../readme";
import type { iReadmeDoc } from "../readme";

type BuildFn = (name: string, data?: any) => HTMLElement;

/**
 * One README section as Markdown, heading included.
 *
 * The heading travels with the body so the rendered panel keeps the document's own structure,
 * and `null` is the signal that the README does not have this section at all.
 */
function sectionMarkdown(doc: iReadmeDoc, heading: string): string | null {
  const section = sectionOf(doc, heading);
  if (!section) return null;
  return `## ${section.heading}\n\n${section.body}`.trim();
}

/** Render Markdown with the `markdown` builder — the only sink, never `innerHTML`. */
function renderMarkdown(host: HTMLElement, build: BuildFn, source: string): void {
  if (!source.trim()) return;
  mountInto(host, build("markdown", { source }));
}

/** `path`, `stylesheet`, `builder` … as a definition list, one pair per fact. */
function factList(fields: { label: string; value: string }[]): HTMLElement {
  const list = node("dl", "facts");
  for (const field of fields) {
    list.append(node("dt", undefined, field.label), node("dd", undefined, field.value));
  }
  return list;
}

/**
 * Config keys the toolkit leaves alone: identity and wiring, not behaviour.
 * They are still passed to the builder through `entry.config`; they are just not editable.
 */
const TOOLKIT_SKIP = new Set([
  "id",
  "element",
  "namespace",
  "themeId",
  "selectors",
  "actions",
  "onReady",
  "onOpen",
  "onClose",
  "onNavigate",
]);

/** Config keys whose value is a closed set; a form `select` replaces the free text input. */
const TOOLKIT_CHOICES: Record<string, string[]> = {
  appearance: ["default", "compact"],
  position: ["top", "bottom", "left", "right", "left sticky", "right sticky"],
  menuPosition: ["top", "bottom"],
  tabStyle: ["folder", "underline"],
  size: ["small", "medium", "large"],
  shape: ["round", "square"],
};

/**
 * The editable subset of a config: booleans, numbers and strings only.
 *
 * A key any declared variant pins in its own `config` is left out: showing a control that
 * every variant then overrides would be a lie. `appearance` on the two-accordion row, for
 * example, is what makes the two instances look different — it is not a shared knob.
 */
function editableConfig(entry: iDemoEntry): Record<string, any> {
  const pinned = new Set(entry.variants?.flatMap((variant) => Object.keys(variant.config ?? {})) ?? []);
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(entry.config ?? {})) {
    if (TOOLKIT_SKIP.has(key) || pinned.has(key)) continue;
    const type = typeof value;
    if (type === "boolean" || type === "number" || type === "string") out[key] = value;
  }
  return out;
}

/**
 * The form control id for one config key. The form lowercases `id` attributes, so the id is
 * lowercased here too; otherwise `querySelector("#tk-x-menuPosition")` misses the rendered
 * `#tk-x-menuposition` and a camelCase key looks like it has no effect.
 */
function fieldId(entry: iDemoEntry, key: string): string {
  return `tk-${entry.name}-${key}`.toLowerCase();
}

/** One form field per editable config key, typed by its current value. */
function configNodes(entry: iDemoEntry, config: Record<string, any>): any[] {
  return Object.entries(config).map(([key, value]) => {
    const id = fieldId(entry, key);
    if (typeof value === "boolean") {
      return { content: { type: "checkbox", id, label: key, checked: value }, config: { view: "toggle" } };
    }
    if (typeof value === "number") {
      return { content: { type: "number", id, label: key, value }, config: {} };
    }
    const options = entry.choices?.[key] ?? TOOLKIT_CHOICES[key];
    return options
      ? { content: { type: "select", id, label: key, value, options }, config: {} }
      : { content: { type: "text", id, label: key, value }, config: {} };
  });
}

interface iPreviewState {
  /** Toolkit-owned config overrides, merged over `entry.config` on every build. */
  config: Record<string, any>;
  /** One flag per declared variant; the first is always kept so the stage is never empty. */
  variants: boolean[];
}

/** One mounted instance — the block the old static preview rendered, now reusable. */
function renderInstance(
  entry: iDemoEntry,
  variant: iDemoVariant,
  state: iPreviewState,
  build: BuildFn,
): HTMLElement {
  const block = node("article", "preview-variant");
  const frame = node("div", "preview-frame");
  const note = node("p", "stage-note");
  block.append(node("p", "eyebrow", variant.label), frame, note);
  let opener: HTMLElement | null = null;

  try {
    const built = build(entry.name, {
      builder: entry.name,
      content: variant.payload,
      // Order: row → toolkit → variant. A variant is the more specific declaration (its own
      // `appearance`, a toast's `id`), so it wins over a shared toolkit knob.
      config: { ...entry.config, ...state.config, ...variant.config },
    });
    mountInto(frame, built);
    block.dataset.status = "ok";

    // Out-of-flow (`fab`) and open-on-demand (`modal`) components need a containing block:
    // the table says which rows those are (`stage`) — nothing is measured here.
    if (entry.stage) {
      frame.classList.add("is-stage");
      note.textContent =
        entry.kind === "modal"
          ? "dialog tampil sebagai overlay di dalam frame ini begitu dibuka"
          : "komponen memosisikan dirinya sendiri; frame ini menjadi containing block";
    }

    // A modal renders nothing until it is opened; the handle arrives through `onReady`.
    if (entry.kind === "modal") {
      const controls = built as any;
      const button = node("button", "open-modal", "open modal") as HTMLButtonElement;
      button.type = "button";
      button.addEventListener("click", () => {
        const handle = typeof controls?.open === "function" ? controls : (globalThis as any).__demoModal;
        handle?.open?.();
      });
      opener = button;
    }
  } catch (error) {
    block.dataset.status = "error";
    frame.append(node("p", "error", `✖ ${(error as Error).message}`));
  }

  if (opener) block.append(opener);
  return block;
}

/** Rebuild the whole stage from the current state; old builders are released first. */
function renderStage(
  stage: HTMLElement,
  entry: iDemoEntry,
  variants: iDemoVariant[],
  state: iPreviewState,
  build: BuildFn,
): void {
  releaseBuilders(stage);
  stage.replaceChildren();

  const chosen = variants.filter((_variant, index) => state.variants[index] !== false);
  const list = chosen.length ? chosen : [variants[0]];
  for (const variant of list) stage.append(renderInstance(entry, variant, state, build));
}

/** Read the generated form back into the state (the form only holds strings and booleans). */
function readToolkit(entry: iDemoEntry, form: HTMLElement, state: iPreviewState): void {
  const read = (id: string) =>
    form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`#${id}`);

  entry.variants?.forEach((_variant, index) => {
    const control = read(fieldId(entry, `variant-${index}`)) as HTMLInputElement | null;
    state.variants[index] = control ? control.checked : true;
  });

  for (const key of Object.keys(state.config)) {
    const control = read(fieldId(entry, key));
    const current = state.config[key];
    if (typeof current === "boolean") {
      state.config[key] = (control as HTMLInputElement | null)?.checked ?? current;
    } else if (typeof current === "number") {
      const value = Number(control?.value);
      state.config[key] = Number.isFinite(value) ? value : current;
    } else {
      state.config[key] = control?.value ?? current;
    }
  }
}

/**
 * Display: a live preview with a toolkit.
 *
 * The toolkit is the framework's own `accordion` (`appearance: compact`) holding a generated
 * `form` — one field per editable config key: boolean → toggle, number → number input, a known
 * closed set → select, any other string → text. Editing a value rebuilds only the stage, so
 * focus stays in the form. Multiple instances are declared in the manifest as `variants`
 * (one component each); the stage lays them in a responsive grid, never a copy control.
 */
export function previewPanel(entry: iDemoEntry, build: BuildFn): HTMLElement {
  const panel = node("div", "preview-panel");
  const variants = variantsOf(entry);
  const state: iPreviewState = {
    config: editableConfig(entry),
    variants: variants.map(() => true),
  };

  const stage = node("div", "preview-stage");
  const toolkitHost = node("div", "preview-toolkit");

  const rows: any[] = [];
  if (variants.length > 1) {
    for (const [index, variant] of variants.entries()) {
      rows.push({
        content: {
          type: "checkbox",
          id: `tk-${entry.name}-variant-${index}`,
          label: variant.label,
          checked: true
        },
        config: { view: "toggle" },
      });
    }
  }
  rows.push(...configNodes(entry, state.config));

  const schemaConfigurator = rows.reduce((acc, item) => {
    const isCheckbox = item.content.type === "checkbox";

    // 1. Tentukan target column & nilai wide
    const targetColumn = isCheckbox ? 2 : 2;
    const targetWide = isCheckbox ? 50 : 50;

    // 2. Buat salinan item dengan tambahan config.wide
    const itemBaru = {
      ...item,
      config: {
        ...item.config,
        wide: targetWide
      }
    };

    // 3. Cari atau buat grup berdasarkan targetColumn
    let grup = acc.find((g: any) => g.column === targetColumn);
    if (!grup) {
      grup = { column: targetColumn, row: [] };
      acc.push(grup);
    }

    // 4. Masukkan item yang sudah dimodifikasi ke dalam row
    grup.row.push(itemBaru);

    return acc;
  }, []);

  if (rows.length) {
    const accordion = build("accordion", {
      builder: "accordion",
      content: [{ title: "Configure", description: "Ubah config — preview ikut diperbarui." }],
      config: { appearance: "compact", expanded: true },
    });

    const form = build("form", {
      builder: "form",
      content: schemaConfigurator,
      config: { id: `tk-form-${entry.name}`, submitButton: false, minHeight: "auto" },
    });

    // The accordion payload is data, not a node; the form is injected into its content box.
    const content = accordion.querySelector<HTMLElement>(".content");
    if (content) {
      content.replaceChildren();
      mountInto(content, form);
    } else {
      mountInto(accordion, form);
    }
    mountInto(toolkitHost, accordion);
    panel.append(toolkitHost);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const apply = () => {
      readToolkit(entry, form, state);
      renderStage(stage, entry, variants, state, build);
    };
    const schedule = () => {
      globalThis.clearTimeout(timer);
      timer = globalThis.setTimeout(apply, 200);
    };
    form.addEventListener("input", schedule);
    form.addEventListener("change", schedule);
    form.addEventListener("formSubmit", (event) => {
      event.preventDefault();
      apply();
    });
  }

  panel.append(stage);
  renderStage(stage, entry, variants, state, build);
  return panel;
}

/**
 * Usage: the measured facts, then the package's own `## Payload` documentation.
 *
 * The prose is not written here — it is the README, split by heading and rendered by the markdown
 * builder. When the package has no README, or none of the sections this tab wants, the panel falls
 * back to the hand-written view-model instead of rendering an empty tab.
 */
export function usagePanel(entry: iDemoEntry, build: BuildFn): HTMLElement {
  const view = usageOf(entry);
  const panel = node("div", "usage-panel");

  panel.append(node("p", "summary", view.summary), factList(view.fields));

  const doc = readmeFor(entry.path);
  const blocks = doc
    ? [doc.lead, sectionMarkdown(doc, "Payload"), sectionMarkdown(doc, "Supported syntax")].filter(
      (block): block is string => Boolean(block),
    )
    : [];

  // A README with none of these headings is still documentation: render it whole rather than
  // showing a facts list and nothing else.
  renderMarkdown(panel, build, blocks.length ? blocks.join("\n\n") : (doc?.text ?? ""));

  // The snippet is the real `code-block` component, not a hand-rolled `<pre>`: the demo
  // shows the framework by using it, and its look lives in the package, not in demo CSS.
  // `copy: true` is a demo-wide default (`components.setConfig`), so every block copies.
  mountInto(panel, build("code-block", { code: view.snippet }));

  if (view.limits.length) {
    const limits = node("ul", "limits");
    for (const limit of view.limits) limits.append(node("li", undefined, limit));
    panel.append(limits);
  }

  return panel;
}

/**
 * API: the manifest's measured tables, then the README's contract sections.
 *
 * `Config` / `Nodes` / `Tokens` / `Wiring checklist` are read from the package README, never
 * restated, so a component change updates the page by updating its README.
 */
export function apiPanel(entry: iDemoEntry, build: BuildFn): HTMLElement {
  const view = apiOf(entry);
  const panel = node("div", "api-panel");

  const rows = node("table", "api-rows");
  for (const row of view.rows) {
    const line = node("tr");
    line.append(node("th", undefined, row.label), node("td", undefined, row.value));
    rows.append(line);
  }
  panel.append(rows);

  if (view.config.length) {
    const config = node("table", "api-config");
    const head = node("tr");
    head.append(node("th", undefined, "key"), node("th", undefined, "type"), node("th", undefined, "nilai"));
    config.append(head);
    for (const row of view.config) {
      const line = node("tr");
      line.append(node("td", undefined, row.key), node("td", undefined, row.type), node("td", undefined, row.example));
      config.append(line);
    }
    panel.append(node("h4", undefined, "config"), config);
  }

  const doc = readmeFor(entry.path);
  if (doc) {
    const blocks = ["Config", "Nodes", "Tokens", "Wiring checklist"]
      .map((heading) => sectionMarkdown(doc, heading))
      .filter((block): block is string => Boolean(block));

    renderMarkdown(panel, build, blocks.length ? blocks.join("\n\n") : doc.text);
  }

  return panel;
}

/**
 * The one sidebar.
 *
 * One `menu` with `position: "left sticky"` — the loop belongs inside the list
 * (`aside > .menus > .item`), not around the aside: three menus would nest three
 * `<aside class="sidebar">` and repeat `id="primary-navigations"` three times.
 *
 * The tier heading is no longer a fake link marked `.group`: it is an `li[data-submenu]`
 * whose children are the components of that tier, so the heading is the control and
 * `config.multilevel.property` says which key holds them. Activation is `click` at every
 * width: a docs column reads better with every tier open, so `openTiers()` clicks them once
 * after mount where the aside is really a column — and because the activation never changes
 * to `always`, a resize down to a phone keeps them closeable by tap.
 */
const WIDE = "(min-width: 901px)";

function openTiers(host: HTMLElement): void {
  if (typeof window === "undefined" || !window.matchMedia(WIDE).matches) return;
  host.querySelectorAll<HTMLElement>(".item.submenu > a").forEach((link) => link.click());
}
export function mountSidebar(host: HTMLElement, build: BuildFn, activeName: string): void {
  const brand = { label: "Components", href: "#kitchen" };

  const navigations = tierGroups().map((group) => ({
    label: group.label,
    children: group.rows.map((row) => ({
      label: row.name,
      href: entryHash(row.name),
      className: `tier-${group.tier}${row.name === activeName ? " is-active" : ""}`,
    })),
  }));

  mountInto(
    host,
    build("menu", {
      builder: "menu",
      content: { brand, navigations },
      config: {
        position: "left sticky",
        multilevel: { activation: "click", property: "children", multicolumn: false },
        // `#kitchen` is the brand, not a destination to jump to.
        onNavigate: (href?: string) => href === "kitchen",
      },
    }),
  );

  openTiers(host);
}


