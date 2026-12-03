// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CodeBlockBuilder } from "../CodeBlock";
import type { iCodeBlockActionContext } from "../CodeBlock";

/**
 * The action set is the only interactive part of a code block, so it is pinned in the DOM:
 * the buttons must be per panel, `edit`/`save` must flip `contentEditable` on that panel's
 * `<code>` only, and the caller's `onClick` must be the sink (no invented event name).
 */

const clipboard = { writeText: vi.fn(() => Promise.resolve()) };

beforeEach(() => {
  clipboard.writeText.mockClear();
  Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
});

const build = (config: ConstructorParameters<typeof CodeBlockBuilder>[0], payload: any) =>
  new CodeBlockBuilder(config).create({ content: payload });

describe("Code Block actions", () => {
  it("renders no action row when nothing is configured", () => {
    const root = build({}, { code: "const a = 1;" });

    expect(root.querySelectorAll(".actions")).toHaveLength(0);
    expect(root.querySelectorAll("button")).toHaveLength(0);
  });

  it("renders and wires a copy button from the `copy` shorthand", () => {
    const root = new CodeBlockBuilder({ copy: true }).create({ content: { code: "npm run verify" } });
    const copy = root.querySelector('[data-action="copy"]') as HTMLButtonElement;

    expect(copy).not.toBeNull();
    expect(copy.querySelector("i.icon")).not.toBeNull();
    copy.click();
    expect(clipboard.writeText).toHaveBeenCalledWith("npm run verify");
  });

  it("prints one action row per panel, in config order", () => {
    const root = build(
      {
        actions: [
          { type: "copy", onClick: () => undefined },
          { type: "edit", onClick: () => undefined },
          { type: "save", label: "Simpan", onClick: () => undefined },
        ],
      },
      { blocks: [{ code: "a" }, { code: "b" }] },
    );

    const figures = root.querySelectorAll("figure.frame");
    expect(figures).toHaveLength(2);

    for (const figure of Array.from(figures)) {
      const buttons = Array.from(figure.querySelectorAll<HTMLButtonElement>(".actions button"));
      expect(buttons.map((button) => button.dataset.action)).toEqual(["copy", "edit", "save"]);
      expect(buttons.map((button) => button.type)).toEqual(["button", "button", "button"]);
    }

    expect(root.querySelector('[data-action="save"]')?.textContent).toBe("Simpan");
    // No declared label → icon-only, never a default word.
    const copy = root.querySelector('[data-action="copy"]') as HTMLElement;
    expect(copy.querySelector("i.icon")).not.toBeNull();
    expect(copy.textContent).toBe("");
  });

  it("turns the panel into an editor on edit and commits on save", () => {
    const root = build(
      {
        actions: [
          { type: "edit", onClick: () => undefined },
          { type: "save", onClick: () => undefined },
        ],
      },
      { blocks: [{ code: "first\n" }, { code: "second" }] },
    );

    const [first, second] = Array.from(root.querySelectorAll("figure.frame"));
    const firstCode = first.querySelector("code") as HTMLElement;
    const secondCode = second.querySelector("code") as HTMLElement;

    (first.querySelector('[data-action="edit"]') as HTMLButtonElement).click();

    expect(firstCode.contentEditable).toBe("true");
    expect(first.classList.contains("editing")).toBe(true);
    // The other panel is untouched: actions are scoped to their own figure.
    expect(secondCode.hasAttribute("contenteditable")).toBe(false);
    expect(second.classList.contains("editing")).toBe(false);

    firstCode.textContent = "first edited   \n\n";
    (first.querySelector('[data-action="save"]') as HTMLButtonElement).click();

    expect(firstCode.textContent).toBe("first edited");
    expect(firstCode.contentEditable).toBe("false");
    expect(first.classList.contains("editing")).toBe(false);
  });

  it("copies the panel text", () => {
    const root = build(
      { actions: [{ type: "copy", onClick: () => undefined }] },
      { code: "npm run verify" },
    );

    (root.querySelector('[data-action="copy"]') as HTMLButtonElement).click();

    expect(clipboard.writeText).toHaveBeenCalledWith("npm run verify");
  });

  it("hands the caller the figure and an input-shaped context", () => {
    const seen: Array<{ panel: HTMLElement; context: iCodeBlockActionContext }> = [];
    const root = build(
      {
        actions: [
          {
            type: "custom",
            label: "Lint",
            onClick: (panel, context) => {
              seen.push({ panel, context });
            },
          },
        ],
      },
      { blocks: [{ code: "x" }, { code: "y", label: "ts", language: "ts" }] },
    );

    const figure = root.querySelectorAll("figure.frame")[1] as HTMLElement;
    (figure.querySelector('[data-action="custom"]') as HTMLButtonElement).click();

    expect(seen).toHaveLength(1);
    expect(seen[0].panel).toBe(figure);
    expect(seen[0].context.action).toBe("custom");
    expect(seen[0].context.element).toBe(figure.querySelector("code"));
    expect(seen[0].context.value).toBe("y");
    expect(seen[0].context.label).toBe("Lint");
    expect(seen[0].context.language).toBe("ts");
    expect(seen[0].context.index).toBe(1);
  });

  it("survives an action whose handler rejects", async () => {
    const root = build(
      { actions: [{ type: "save", onClick: () => Promise.reject(new Error("offline")) }] },
      { code: "kept" },
    );

    expect(() => (root.querySelector('[data-action="save"]') as HTMLButtonElement).click()).not.toThrow();
    await Promise.resolve();
  });
});

describe("Code Block action shorthand", () => {
  it("adds a working Copy button for `copy: true`", () => {
    const root = build({ copy: true }, { code: "npm run check" });

    const button = root.querySelector('[data-action="copy"]') as HTMLButtonElement;
    expect(button).not.toBeNull();
    // Shorthand copy is icon-only (default glyph), no text until a label is declared.
    expect(button.textContent).toBe("");
    expect(button.querySelector("i.icon")).not.toBeNull();
    expect(button.title).toBe("Copy");

    button.click();
    expect(clipboard.writeText).toHaveBeenCalledWith("npm run check");
  });

  it("renders an Edit/Save pair for `editable: true` and swaps via `.editing`", () => {
    const root = build({ editable: true }, { code: "draft\n" });

    const figure = root.querySelector("figure.frame") as HTMLElement;
    const code = figure.querySelector("code") as HTMLElement;
    const types = Array.from(figure.querySelectorAll<HTMLButtonElement>(".actions button")).map(
      (button) => button.dataset.action,
    );
    expect(types).toEqual(["edit", "save"]);

    (figure.querySelector('[data-action="edit"]') as HTMLButtonElement).click();
    expect(code.contentEditable).toBe("true");
    expect(figure.classList.contains("editing")).toBe(true);

    code.textContent = "draft edited   \n\n";
    (figure.querySelector('[data-action="save"]') as HTMLButtonElement).click();
    expect(code.textContent).toBe("draft edited");
    expect(code.contentEditable).toBe("false");
    expect(figure.classList.contains("editing")).toBe(false);
  });

  it("combines `copy` and `editable`", () => {
    const root = build({ copy: true, editable: true }, { code: "x" });

    const types = Array.from(root.querySelectorAll<HTMLButtonElement>(".actions button")).map(
      (button) => button.dataset.action,
    );
    expect(types).toEqual(["copy", "edit", "save"]);
  });

  it("locks editing when `readonly` is on, even with `editable: true`", () => {
    const root = build({ copy: true, editable: true, readonly: true }, { code: "locked" });

    const types = Array.from(root.querySelectorAll<HTMLButtonElement>(".actions button")).map(
      (button) => button.dataset.action,
    );
    expect(types).toEqual(["copy"]);
    expect(root.querySelector("code")?.getAttribute("contenteditable")).toBe("false");
  });

  it("does not duplicate an action already declared in `actions`", () => {
    const root = build(
      { copy: true, editable: true, actions: [{ type: "edit", label: "Ubah", onClick: () => undefined }] },
      { code: "x" },
    );

    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>(".actions button"));
    expect(buttons.map((button) => button.dataset.action)).toEqual(["edit", "copy", "save"]);
    // The caller's own label wins over the shorthand's default.
    expect(root.querySelector('[data-action="edit"]')?.textContent).toBe("Ubah");
  });
});

describe("Code Block action icons", () => {
  it("draws a glyph and stays icon-only when no label is given", () => {
    const root = build(
      { actions: [{ type: "custom", icon: "copy file", onClick: () => undefined }] },
      { code: "x" },
    );

    const button = root.querySelector('[data-action="custom"]') as HTMLButtonElement;
    const glyph = button.querySelector("i.icon") as HTMLElement;
    expect(glyph).not.toBeNull();
    // `icon` is appended when the string does not already carry it.
    for (const cls of ["copy", "file", "icon"]) expect(glyph.classList.contains(cls)).toBe(true);
    expect(glyph.getAttribute("aria-hidden")).toBe("true");
    // Icon-only: no default text, but the default type name is the tooltip.
    expect(button.textContent).toBe("");
    expect(button.title).toBe("Custom");
  });

  it("keeps an explicit label beside the icon and never doubles the icon class", () => {
    const root = build(
      { actions: [{ type: "copy", label: "Salin", icon: "icon copy file", onClick: () => undefined }] },
      { code: "x" },
    );

    const button = root.querySelector('[data-action="copy"]') as HTMLButtonElement;
    expect(button.querySelector("i")).not.toBeNull();
    expect(button.textContent).toContain("Salin");
    expect((button.querySelector("i") as HTMLElement).className).toBe("icon copy file");
  });
});

describe("Code Block shape", () => {
  it("roots at a div (not a section) and prints the optional description", () => {
    const root = build({}, { code: "a", label: "ts", description: "why" });

    expect(root.tagName).toBe("DIV");
    expect(root.classList.contains("code-block")).toBe(true);

    const frame = root.querySelector("figure.frame") as HTMLElement;
    expect(frame.querySelector("figcaption.label")?.textContent).toBe("ts");
    expect(frame.querySelector("pre.paper code.body")?.textContent).toBe("a");
    expect(frame.querySelector("p.description")?.textContent).toBe("why");
  });

  it("applies per-part colours as the sheet's tokens on the root", () => {
    const root = build({ color: { label: "red", code: "blue", description: "green" } }, { code: "a" });

    expect(root.style.getPropertyValue("--code-block-label-color")).toBe("red");
    expect(root.style.getPropertyValue("--code-block-code-color")).toBe("blue");
    expect(root.style.getPropertyValue("--code-block-description-color")).toBe("green");
  });
});
