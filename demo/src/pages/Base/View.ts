/**
 * Docs primitives shared by every route.
 *
 * A docs page is always the same three things — a sidebar menu, a tab with three panels, and
 * Markdown rendered by the `markdown` builder. The difference between routes is the data they
 * feed in, never the assembly. Keeping the assembly here means a route that repeats it is a bug,
 * not a variation.
 *
 * Placement only: nothing here decides how a panel looks — that stays in `style.css`.
 */
import { mountInto, node } from "../../dom";
import { sectionOf } from "../../readme";
import type { iReadmeDoc } from "../../readme";

import { MENU_CONFIG, TAB_CONFIG, TAB_MENU, WIDE } from "./config";

/** Every page receives this function from the renderer; a builder call, nothing more. */
export type BuildFn = (name: string, data?: any) => HTMLElement;

/** One sidebar link. `className` carries the active mark and the tier colour. */
export interface iNavLeaf {
  label: string;
  href: string;
  className?: string;
}

/** One sidebar group. `label: null` means the leaves are a flat list, not a submenu. */
export interface iNavGroup {
  label: string | null;
  children: iNavLeaf[];
}

/** What a sidebar needs besides the host: its brand, its groups, and the brand's dead click. */
export interface iSidebarOptions {
  brand: { label: string; href: string };
  groups: iNavGroup[];
  /** `true` when the brand href has no destination and the menu should swallow the click. */
  swallow: (href?: string) => boolean;
}

/**
 * A labelled group opens its submenu once after mount, only where the aside is a column.
 *
 * Activation stays `click`, so a resize down to a phone can still close the group by tap.
 */
function openTiers(host: HTMLElement): void {
  if (typeof window === "undefined" || !window.matchMedia(WIDE).matches) return;
  host.querySelectorAll<HTMLElement>(".item.submenu > a").forEach((link) => link.click());
}

/**
 * The docs sidebar: one `menu`, `position: "left sticky"`.
 *
 * The loop belongs inside the list (`aside > .menus > .item`), not around the aside: three
 * menus would nest three `<aside class="sidebar">` and repeat `id="primary-navigations"`.
 * A labelled group becomes an `li[data-submenu]` whose heading is the control; `label: null`
 * keeps the children as a flat list (`#modules`).
 */
export function mountSidebar(host: HTMLElement, build: BuildFn, options: iSidebarOptions): void {
  // A labelled group is a submenu node; `label: null` keeps its children as flat links.
  const navigations: any[] = [];
  for (const group of options.groups) {
    if (group.label === null) navigations.push(...group.children);
    else navigations.push({ label: group.label, children: group.children });
  }

  mountInto(
    host,
    build("menu", {
      builder: "menu",
      content: { brand: options.brand, navigations },
      config: { ...MENU_CONFIG, onNavigate: options.swallow },
    }),
  );

  openTiers(host);
}

/** What the tab needs: a Display descriptor, two ready-made panels, and a fill hook. */
export interface iTabsOptions {
  eyebrow: string;
  title: string;
  description: string;
  usage: HTMLElement;
  api: HTMLElement;
  /** Merged over `TAB_CONFIG`, so a route can drop or add one key without copying the rest. */
  config?: Record<string, any>;
  /**
   * Runs after the tab is in the document, with the Display panel host. The Display panel is
   * shown first, and a component can only mount once its host is attached.
   */
  onDisplay?: (panel: HTMLElement, build: BuildFn) => void;
}

/**
 * One tab, three panels: Display · Usage · API.
 *
 * Display is a descriptor (the tab prints the title); Usage and API are elements passed as
 * `panel`, which the tab renders lazily. `onDisplay` is the only reason a route still hands
 * this a callback — the live preview has to wait for the panel to exist.
 */
export function mountTabs(host: HTMLElement, build: BuildFn, options: iTabsOptions): void {
  mountInto(
    host,
    build("tab", {
      builder: "tab",
      content: {
        menu: TAB_MENU,
        body: [
          {
            id: "panel-display",
            panel: {
              eyebrow: options.eyebrow,
              title: options.title,
              description: options.description,
            },
          },
          { id: "panel-usage", panel: options.usage },
          { id: "panel-api", panel: options.api },
        ],
      },
      config: { ...TAB_CONFIG, ...options.config },
    }),
  );

  if (!options.onDisplay) return;
  const panel = host.querySelector<HTMLElement>("#panel-display");
  if (panel) options.onDisplay(panel, build);
}

/**
 * Render Markdown with the `markdown` builder — the only sink, never `innerHTML`.
 *
 * `parts` selects README anchors the document declares; without it the source renders whole.
 */
export function renderMarkdown(
  host: HTMLElement,
  build: BuildFn,
  source: string | null | undefined,
  parts?: readonly string[],
): void {
  if (!source || !source.trim()) return;
  const data = parts
    ? { source, outline: { parts: [...parts], section: true } }
    : { source };
  mountInto(host, build("markdown", data));
}

/** One README section as Markdown, heading included; `null` when the section is absent. */
export function sectionMarkdown(doc: iReadmeDoc, heading: string): string | null {
  const section = sectionOf(doc, heading);
  if (!section) return null;
  return `## ${section.heading}\n\n${section.body}`.trim();
}

/** `path`, `stylesheet`, `builder` … as a definition list, one pair per fact. */
export function factList(fields: { label: string; value: string }[]): HTMLElement {
  const list = node("dl", "facts");
  for (const field of fields) {
    list.append(node("dt", undefined, field.label), node("dd", undefined, field.value));
  }
  return list;
}

/** A header row plus one row per entry, under the `api-config` table style. */
export function rowsTable(headers: string[], rows: string[][]): HTMLElement {
  const element = node("table", "api-config");
  const head = node("tr");
  for (const label of headers) head.append(node("th", undefined, label));
  element.append(head);

  for (const row of rows) {
    const line = node("tr");
    for (const cell of row) line.append(node("td", undefined, cell));
    element.append(line);
  }

  return element;
}

/** A `doc-section` with a title, an optional summary paragraph, then the children as-is. */
export function section(
  title: string,
  summary?: string | null,
  ...children: (HTMLElement | string)[]
): HTMLElement {
  const block = node("section", "doc-section");
  block.append(node("h2", undefined, title));
  if (summary) block.append(node("p", "summary", summary));
  for (const child of children) {
    block.append(typeof child === "string" ? node("p", "summary", child) : child);
  }
  return block;
}
