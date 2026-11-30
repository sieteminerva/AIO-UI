// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DropdownBuilder } from "../Dropdown/Dropdown";

const content = {
  options: [
    { id: "1", label: "Jakarta" },
    { id: "2", label: "Bandung" },
  ],
  config: { style: "select" },
};

/**
 * The dropdown used to keep two `document` listeners (`click` + `mousedown`) for its whole
 * life. Nothing destroys a page-built form, so every mount pinned one builder plus its DOM
 * subtree: measured in `docs/framework/APP-LIFECYCLE.md` §3 (L5).
 */

function mount(): { root: HTMLElement } {
  const root = new DropdownBuilder({} as any).create({ content }) as HTMLElement;
  document.body.appendChild(root);
  return { root };
}

const docListeners = (spy: ReturnType<typeof vi.spyOn>, type: string) =>
  spy.mock.calls.filter((call: any[]) => call[0] === type) as any[][];

describe("DropdownBuilder document listeners", () => {
  beforeEach(() => {
    // happy-dom ships no Popover API; the dropdown only needs the two calls.
    (HTMLElement.prototype as any).showPopover = function () { /* no-op */ };
    (HTMLElement.prototype as any).hidePopover = function () { /* no-op */ };
  });

  afterEach(() => {
    delete (HTMLElement.prototype as any).showPopover;
    delete (HTMLElement.prototype as any).hidePopover;
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("registers nothing on document while the menu is closed", () => {
    const addSpy = vi.spyOn(document, "addEventListener");

    mount();

    expect(docListeners(addSpy, "click")).toHaveLength(0);
    expect(docListeners(addSpy, "mousedown")).toHaveLength(0);
  });

  it("binds the outside-close listener on open and drops it on the next outside mousedown", () => {
    const { root } = mount();
    const addSpy = vi.spyOn(document, "addEventListener");
    const removeSpy = vi.spyOn(document, "removeEventListener");

    // A click on the field box (not the input, not an item) opens the menu.
    root.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const added = docListeners(addSpy, "mousedown");
    expect(added).toHaveLength(1);

    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));

    const removed = docListeners(removeSpy, "mousedown").some((call) => call[1] === added[0][1]);
    expect(removed).toBe(true);
  });

  it("binds at most once per open, never once per instance", () => {
    const { root } = mount();
    const addSpy = vi.spyOn(document, "addEventListener");

    root.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    root.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    // Second click re-opens (happy-dom has no popover state); rebinding stays guarded.
    expect(docListeners(addSpy, "mousedown").length).toBeLessThanOrEqual(1);
  });
});

/**
 * `iBasicSelectOption.icon` used to stop at the schema: the menu item printed the label and
 * dropped the glyph. These read the built DOM, so a change that stops drawing the `<i>` fails
 * here instead of being noticed by eye in the demo.
 */
describe("DropdownBuilder option icon + placeholder", () => {
  const build = (content: any) =>
    new DropdownBuilder({}).create({ content }) as HTMLElement;

  it("draws `<i class=\"icon …\">` before the label when an option declares an icon", () => {
    const root = build({
      options: [{ id: "a", label: "CSS", icon: "css file icon" }],
      config: { style: "select" },
    });

    const item = root.querySelector(".menu > .item") as HTMLElement;
    const icon = item.querySelector("i.icon") as HTMLElement;
    expect(icon).not.toBeNull();
    // The channel matches by class set, so `"css file icon"` and `"icon css file"` both hit
    // `i.icon.css.file`; the element must carry every word plus `icon`.
    for (const cls of ["css", "file", "icon"]) expect(icon.classList.contains(cls)).toBe(true);
    expect(item.querySelector(".text")?.textContent).toBe("CSS");
  });

  it("keeps a plain label untouched when the option has no icon", () => {
    const root = build({
      options: [{ id: "a", label: "CSS" }],
      config: { style: "select" },
    });

    const item = root.querySelector(".menu > .item") as HTMLElement;
    expect(item.querySelector("i.icon")).toBeNull();
    expect(item.textContent).toBe("CSS");
  });

  it("defaults an undeclared placeholder to \"Select Options\"", () => {
    const root = build({ options: [], config: { style: "select" } });
    const input = root.querySelector("input[type='text']") as HTMLInputElement;
    expect(input.getAttribute("placeholder")).toBe("Select Options");
  });

  it("carries the icon onto the picked badge in multiple mode", () => {
    const root = build({
      multiple: true,
      options: [{ id: "a", label: "CSS", icon: "css file icon" }],
      config: { style: "select" },
    });

    const item = root.querySelector(".menu > .item") as HTMLElement;
    item.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const badge = root.querySelector(".tags .badge") as HTMLElement;
    expect(badge).not.toBeNull();
    const icon = badge.querySelector("i.icon") as HTMLElement;
    expect(icon.classList.contains("css")).toBe(true);
    expect(icon.classList.contains("file")).toBe(true);
    expect(badge.querySelector(".text")?.textContent).toBe("CSS");
    // The remove button survives the rewrite (it used to come from one innerHTML string).
    expect(badge.querySelector("button.remove")).not.toBeNull();
  });
});

/**
 * The picked option's glyph used to stop at the menu row: the closed control showed text
 * only. `@dropdown>icon` is the one `<i>` that mirrors it, hidden while the field is empty.
 */
describe("DropdownBuilder selected icon in the closed control", () => {
  const build = (content: any) =>
    new DropdownBuilder({}).create({ content }) as HTMLElement;

  /** Direct `<i>` child of the control (the menu rows live deeper). */
  const controlIcon = (root: HTMLElement) =>
    Array.from(root.children).find((child) => child.tagName === "I") as HTMLElement | undefined;

  it("shows the picked option's glyph when the field starts with a value", () => {
    const root = build({
      value: "a",
      options: [{ id: "a", label: "CSS", icon: "css file icon" }],
      config: { style: "select" },
    });

    const icon = controlIcon(root)!;
    expect(icon).toBeDefined();
    expect(icon.hasAttribute("hidden")).toBe(false);
    expect(icon.classList.contains("css")).toBe(true);
    expect(icon.classList.contains("file")).toBe(true);
  });

  it("hides the glyph when the field starts empty", () => {
    const root = build({
      options: [{ id: "a", label: "CSS", icon: "css file icon" }],
      config: { style: "select" },
    });

    expect(controlIcon(root)!.hasAttribute("hidden")).toBe(true);
  });

  it("swaps the glyph when another option is picked", () => {
    const root = build({
      value: "a",
      options: [
        { id: "a", label: "CSS", icon: "css file icon" },
        { id: "b", label: "PDF", icon: "file pdf icon" },
      ],
      config: { style: "select" },
    });

    (root.querySelector('.menu .item[data-id="b"]') as HTMLElement)
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const icon = controlIcon(root)!;
    expect(icon.hasAttribute("hidden")).toBe(false);
    expect(icon.classList.contains("pdf")).toBe(true);
    expect(icon.classList.contains("css")).toBe(false);
  });

  it("hides the glyph when the picked option declares no icon", () => {
    const root = build({
      value: "a",
      options: [
        { id: "a", label: "CSS", icon: "css file icon" },
        { id: "b", label: "Plain" },
      ],
      config: { style: "select" },
    });

    (root.querySelector('.menu .item[data-id="b"]') as HTMLElement)
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(controlIcon(root)!.hasAttribute("hidden")).toBe(true);
  });

  it("keeps it hidden in multiple mode — the badges carry their own", () => {
    const root = build({
      multiple: true,
      value: "a",
      options: [{ id: "a", label: "CSS", icon: "css file icon" }],
      config: { style: "select" },
    });

    expect(controlIcon(root)!.hasAttribute("hidden")).toBe(true);
  });
});
