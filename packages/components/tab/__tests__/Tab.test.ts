// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { TabBuilder } from "../Tab";

/**
 * A tab set is a menu plus one panel per body item. Panels are built lazily by default, so the
 * content test turns `lazyload` off to have something to assert on.
 *
 * The sheet is read from disk so a rule that the build silently drops cannot hide from these
 * tests. The path is resolved from the repo root because Vitest runs from there and happy-dom's
 * `URL` is not Node's, which makes `new URL(…, import.meta.url)` unusable here.
 */
const sheet = readFileSync(resolve(process.cwd(), "packages/components/tab/Tab.css"), "utf8");

function build(content: any, config: Record<string, any> = {}): HTMLElement {
  return new TabBuilder({ lazyload: false, ...config }).create({ content }) as HTMLElement;
}

const content = {
  menu: [{ label: "Satu", title: "Satu" }],
  body: [{ panel: { title: "Isi", description: "Desc" } }],
};

describe("tab", () => {
  it("renders a tab root with a menu item per menu record", () => {
    const root = build(content);

    // Regression: the root class list used to repeat `tab`. The position and the look are
    // data attributes now, so the class list stays exactly one word.
    expect(root.className).toBe("tab");
    expect(root.dataset.menu).toBe("top");
    expect(root.dataset.tabStyle).toBeUndefined();
    const items = root.querySelectorAll(".menu > [role='tab']");
    expect(items).toHaveLength(1);
    expect(items[0].getAttribute("role")).toBe("tab");
    expect(items[0].querySelector(".btn-label")?.textContent).toBe("Satu");
    // One text node, and the record's `title` is the tooltip — not a second, empty span
    // with its own styling (the old `btn-title` was never given text).
    expect(items[0].querySelectorAll("span")).toHaveLength(1);
    expect(items[0].getAttribute("title")).toBe("Satu");
  });

  it("renders one panel per body item with its content", () => {
    const root = build(content);
    const panels = root.querySelectorAll(".body .panel");

    expect(panels).toHaveLength(1);
    expect(panels[0].getAttribute("role")).toBe("tabpanel");
    expect(panels[0].querySelector(".content .title")?.textContent).toBe("Isi");
    expect(panels[0].querySelector(".content .desc")?.textContent).toBe("Desc");
  });

  it("renders the footer only when the payload has one", () => {
    expect(build(content).querySelector(".footer")).toBeNull();
    expect(build({ ...content, footer: { text: "Catatan" } }).querySelector(".footer")).not.toBeNull();
  });

  it("marks only the first menu item as selected on first paint", () => {
    const root = build({
      menu: [
        { label: "Satu", title: "Satu" },
        { label: "Dua", title: "Dua" },
      ],
      body: [{ panel: { title: "A" } }, { panel: { title: "B" } }],
    });
    const items = root.querySelectorAll(".menu > [role='tab']");

    expect(items).toHaveLength(2);
    expect(items[0].getAttribute("aria-selected")).toBe("true");
    expect(items[0].classList.contains("active")).toBe(true);
    expect(items[1].getAttribute("aria-selected")).toBe("false");
  });

  it("stamps the appearance requested by config", () => {
    expect(build(content, { appearance: "underline" }).dataset.appearance).toBe("underline");
    expect(build(content).dataset.appearance).toBeUndefined();
  });

  it("keeps the folder look on every menu position", () => {
    // The sheet is nested CSS: a Sass-style suffix would be dropped silently by the build, so
    // the source is checked for one position block per edge of the panel.
    for (const position of ["top", "bottom", "left", "right"]) {
      expect(sheet).toContain(`&[data-menu="${position}"] {`);
    }

    expect(build(content, { appearance: "folder", menuPosition: "bottom" }).dataset.appearance).toBe(
      "folder",
    );
  });

  it("does not emit Sass-style `&-` selectors", () => {
    expect(sheet).not.toMatch(/&-[a-z]/);
  });

  it("collapses every menu position to the top strip on a phone", () => {
    // A side rail costs a third of a phone's width, and a bottom strip scrolls the labels
    // away from the panel they name, so the sheet — not a listener — puts the menu above the
    // body below 768px. Measured in a browser at a 390px viewport: every position/appearance
    // pair gives a 375px menu above the body, while a 1280px viewport keeps the side rails.
    const start = sheet.indexOf("@media (max-width: 768px)");
    expect(start).toBeGreaterThan(-1);

    const mobile = sheet.slice(start);
    for (const position of ["left", "right", "bottom"]) {
      expect(mobile).toContain(`.tab[data-menu="${position}"] > .menu`);
      expect(mobile).toContain(`.tab[data-appearance="folder"][data-menu="${position}"] > .menu`);
    }
    expect(mobile).toMatch(/flex-direction: row/);
  });

  it("honours `active` given as a label", () => {
    const root = build(
      {
        menu: [
          { label: "Satu", title: "Satu" },
          { label: "Dua", title: "Dua" },
        ],
        body: [{ panel: { title: "A" } }, { panel: { title: "B" } }],
      },
      { active: "Dua" },
    );
    const items = root.querySelectorAll(".menu > [role='tab']");

    expect(items[0].getAttribute("aria-selected")).toBe("false");
    expect(items[1].getAttribute("aria-selected")).toBe("true");
  });

  it("turns panel motion off through `data-animation=\"none\"`", () => {
    expect(build(content, { animation: false }).dataset.animation).toBe("none");
  });

  it("passes keyframe names through to the sheet", () => {
    const root = build(content, { animation: { in: "slideUp", out: "slideDown" } });

    expect(root.dataset.animation).toBe("custom");
    expect(root.style.getPropertyValue("--tab-anim-in")).toBe("slideUp");
    expect(root.style.getPropertyValue("--tab-anim-out")).toBe("slideDown");
  });

  it("keeps the previous panel content until the out animation ends", () => {
    const builder = new TabBuilder({
      lazyload: false,
      destroyPrevious: true,
      animation: { out: "slideDown" },
    });
    const root = builder.create({
      content: {
        menu: [
          { label: "Satu", title: "Satu" },
          { label: "Dua", title: "Dua" },
        ],
        body: [{ panel: { title: "A" } }, { panel: { title: "B" } }],
      },
    }) as HTMLElement;
    const panels = root.querySelectorAll<HTMLElement>(".body .panel");

    builder.navigateTo(1);

    // Leaving, not yet wiped: the wipe waits for `animationend`.
    expect(panels[0].classList.contains("is-leaving")).toBe(true);
    expect(panels[0].querySelector(".content .title")?.textContent).toBe("A");

    panels[0].dispatchEvent(new Event("animationend"));

    expect(panels[0].children).toHaveLength(0);
    expect(panels[0].dataset.loaded).toBe("false");
    expect(panels[0].classList.contains("hidden")).toBe(true);
  });

  it("keeps a nested tab's menu and panels out of its parent's list", () => {
    const inner = build({
      menu: [{ label: "C1" }, { label: "C2" }],
      body: [{ panel: { title: "c1" } }, { panel: { title: "c2" } }],
    });
    const outer = build({
      menu: [{ label: "P1" }, { label: "P2" }],
      body: [{ panel: { title: "p1" } }, { panel: { title: "p2" } }],
    });

    // The way an application nests: a built child element inside a parent panel.
    (outer.querySelector(".body") as HTMLElement).children[0].append(inner);
    document.body.append(outer);

    // Direct children only: a descendant query would mix the child's panels into the list,
    // which is the bug under test.
    const own = Array.from((outer.querySelector(".body") as HTMLElement).children) as HTMLElement[];
    // The menu also carries the `…` trigger and its list; a tab is a `[role="tab"]` child.
    const tabsOf = (root: Element) =>
      Array.from(root.children).filter((child) => child.getAttribute("role") === "tab") as HTMLElement[];
    const ownMenu = tabsOf(outer.querySelector(".menu") as HTMLElement);
    const childPanels = Array.from((inner.querySelector(".body") as HTMLElement).children) as HTMLElement[];
    const childMenu = tabsOf(inner.querySelector(".menu") as HTMLElement);

    // Parent tab 2 must open the parent's own second panel, not the child's first.
    ownMenu[1].click();

    expect(own[1].style.display).toBe("block");
    expect(own[1].querySelector(".content .title")?.textContent).toBe("p2");
    expect(childPanels[0].style.display).toBe("block");
    expect(childPanels[1].style.display).toBe("none");

    // And clicking a child tab moves only the child.
    childMenu[1].click();

    expect(childPanels[0].style.display).toBe("none");
    expect(childPanels[1].style.display).toBe("block");
    expect(own[1].style.display).toBe("block");
    expect(ownMenu.map((b) => b.getAttribute("aria-selected"))).toEqual(["false", "true"]);
  });

  it("gives each instance its own id stem, so nested ids never collide", () => {
    const first = build(content);
    const second = build(content);

    const id = (root: HTMLElement) => root.querySelector<HTMLElement>(".body > .panel")?.id;

    expect(id(first)).toMatch(/^tabpanel-tab-/);
    expect(id(first)).not.toBe(id(second));
  });

  it("pairs every button with its panel through the same ids", () => {
    const root = build(content);
    const button = root.querySelector<HTMLElement>(".menu > [role='tab']")!;
    const panel = root.querySelector<HTMLElement>(".body > .panel")!;

    // The pair is the contract: each attribute names an element that exists. The old ids
    // were generated on both sides independently, so an id of the record's own broke it.
    expect(panel.getAttribute("aria-labelledby")).toBe(button.id);
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    expect(root.querySelector(`#${button.id}`)).toBe(button);
    expect(root.querySelector(`#${panel.id}`)).toBe(panel);
  });

  it("keeps the pairing when a record brings its own id", () => {
    const root = build({
      menu: [{ label: "Satu", title: "Satu", id: "btn-satu" }],
      body: [{ id: "panel-satu", panel: { title: "Isi" } }],
    });
    const button = root.querySelector<HTMLElement>(".menu > [role='tab']")!;
    const panel = root.querySelector<HTMLElement>(".body > .panel")!;

    expect(button.id).toBe("btn-satu");
    expect(panel.id).toBe("panel-satu");
    expect(panel.getAttribute("aria-labelledby")).toBe("btn-satu");
    expect(button.getAttribute("aria-controls")).toBe("panel-satu");
  });

  it("falls back to the first tab when `active` matches nothing", () => {
    const root = build(content, { active: "tidak-ada" });
    const button = root.querySelector<HTMLElement>(".menu > [role='tab']")!;

    // No active panel painted an empty box with no selected button.
    expect(button.getAttribute("aria-selected")).toBe("true");
    expect(root.querySelector<HTMLElement>(".body > .panel")!.style.display).toBe("block");
  });

  it("feeds the callbacks registered on the instance", () => {
    const builder = new TabBuilder({ lazyload: true });
    const seen: number[] = [];
    builder.onTabChanged((detail) => seen.push(detail.index));

    const root = builder.create({
      content: {
        menu: [
          { label: "Satu", title: "Satu" },
          { label: "Dua", title: "Dua" },
        ],
        body: [{ panel: { title: "A" } }, { panel: { title: "B" } }],
      },
    }) as HTMLElement;

    root.querySelectorAll<HTMLElement>(".menu > [role='tab']")[1].click();

    expect(seen).toEqual([0, 1]);
  });
});

describe("tab menu overflow", () => {
  const menuItems = Array.from({ length: 8 }, (_, index) => ({ label: `Tab ${index + 1}`, title: `Tab ${index + 1}` }));
  const many = { menu: menuItems, body: menuItems.map(() => ({ panel: { title: "Isi" } })) };

  let resize: () => void;

  beforeEach(() => {
    // happy-dom has no layout: these three facts are what the cap reads.
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    vi.stubGlobal(
      "ResizeObserver",
      class {
        #callback: ResizeObserverCallback;

        constructor (callback: ResizeObserverCallback) {
          this.#callback = callback;
        }

        observe() {
          resize = () => this.#callback([], this as unknown as ResizeObserver);
        }

        unobserve() { }
        disconnect() { }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** The two widths the strip is measured against, plus the direction it lays out in. */
  function stubStrip(root: HTMLElement, options: { childWidth: number; clientWidth: number; direction?: string; }) {
    const menu = root.querySelector<HTMLElement>(".menu")!;

    Object.defineProperty(menu, "clientWidth", { configurable: true, value: options.clientWidth });
    // Each label reports the width its text needs — what the strip compares against.
    for (const label of menu.querySelectorAll<HTMLElement>(".btn-label")) {
      Object.defineProperty(label, "scrollWidth", { configurable: true, value: options.childWidth });
    }
    // The trigger has no label: its own width is what it costs the strip.
    Object.defineProperty(menu.querySelector<HTMLElement>(".more")!, "offsetWidth", {
      configurable: true,
      value: options.childWidth,
    });
    vi.spyOn(globalThis, "getComputedStyle").mockReturnValue({
      flexDirection: options.direction ?? "row",
      columnGap: "0",
      paddingLeft: "0",
      paddingRight: "0",
      borderLeftWidth: "0",
      borderRightWidth: "0",
    } as unknown as CSSStyleDeclaration);
  }

  const tabs = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(".menu > .button[role='tab']")];
  const moreOf = (root: HTMLElement) => root.querySelector<HTMLElement>(".menu > .button.more")!;
  const listOf = (root: HTMLElement) => root.querySelector<HTMLElement>(".menu > .more-list")!;

  it("folds everything past `maxMenuItems` into a `…` list", () => {
    const root = build(many);
    stubStrip(root, { childWidth: 100, clientWidth: 500 });
    resize();

    expect(tabs(root).map((button) => button.classList.contains("is-folded"))).toEqual([
      false, false, false, false, true, true, true, true,
    ]);
    // Folding hides, it never removes: one button per tab keeps every index and
    // `aria-controls` pair where the panel expects it.
    expect(tabs(root)).toHaveLength(8);

    const more = moreOf(root);
    expect(more.hidden).toBe(false);
    expect(more.querySelector("i.icon")?.classList.contains("horizontal")).toBe(true);
    expect(listOf(root).hidden).toBe(true);

    more.click();
    expect(listOf(root).hidden).toBe(false);
    expect([...listOf(root).children].map((item) => item.textContent)).toEqual([
      "Tab 5", "Tab 6", "Tab 7", "Tab 8",
    ]);
  });

  it("opens a folded tab from the list and marks the trigger", () => {
    const root = build(many);
    stubStrip(root, { childWidth: 100, clientWidth: 500 });
    resize();

    moreOf(root).click();
    (listOf(root).children[1] as HTMLElement).click();

    expect(root.querySelectorAll<HTMLElement>(".body > .panel")[5].style.display).toBe("block");
    expect(listOf(root).hidden).toBe(true);
    expect(moreOf(root).classList.contains("active")).toBe(true);
    expect(moreOf(root).getAttribute("aria-expanded")).toBe("false");
  });

  it("leaves a wide strip uncapped", () => {
    const root = build(many);
    stubStrip(root, { childWidth: 100, clientWidth: 1000 });
    resize();

    // Eight tabs in 1000px: the cap is a consequence of not fitting, never a shape of its own.
    expect(root.querySelectorAll(".menu > .button.is-folded")).toHaveLength(0);
    expect(moreOf(root).hidden).toBe(true);
  });

  it("leaves a column rail uncapped", () => {
    const root = build(many, { menuPosition: "left" });
    stubStrip(root, { childWidth: 100, clientWidth: 1000, direction: "column" });
    resize();

    expect(root.querySelectorAll(".menu > .button.is-folded")).toHaveLength(0);
    expect(moreOf(root).hidden).toBe(true);
  });

  it("keeps exactly `maxMenuItems` buttons and lets the sheet cut the labels", () => {
    const root = build(many);
    stubStrip(root, { childWidth: 100, clientWidth: 450 });
    resize();

    // 4 × 100px in 450px: the strip keeps its four and the labels ellipsize, instead of
    // dropping a tab the visitor did not ask to hide.
    expect(tabs(root).filter((button) => !button.classList.contains("is-folded"))).toHaveLength(4);
  });

  it("takes the cap from `maxMenuItems`", () => {
    const root = build(many, { maxMenuItems: 2 });
    stubStrip(root, { childWidth: 100, clientWidth: 500 });
    resize();

    expect(tabs(root).filter((button) => !button.classList.contains("is-folded"))).toHaveLength(2);
  });

  it("builds no `…` door while the menu cannot outgrow the cap", () => {
    const slice = (count: number) => ({
      menu: menuItems.slice(0, count),
      body: menuItems.slice(0, count).map(() => ({ panel: { title: "Isi" } })),
    });

    // Below and exactly at the cap there is nothing to fold, so neither the trigger nor
    // its list exists in the DOM — not merely hidden.
    expect(build(slice(3)).querySelector(".menu > .button.more")).toBeNull();
    expect(build(slice(3)).querySelector(".more-list")).toBeNull();
    expect(build(slice(4)).querySelector(".menu > .button.more")).toBeNull();

    // One record past the cap: the door exists, hidden until the strip is measured.
    const past = build(slice(5));
    expect(past.querySelector(".menu > .button.more")).not.toBeNull();
    expect(moreOf(past).hidden).toBe(true);
  });
});
