// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";

import { GridBuilder } from "../Grid";

/**
 * Grid renders a filter menu, a grid of items and a "more" trigger. Items are paginated by
 * `maxDisplayed`, so a short payload renders everything and no load function is called.
 */

const items = [
  { image: "a.png", title: "One", description: "First", category: "alpha" },
  { image: "b.png", title: "Two", description: "Second", category: "beta" },
];

function build(data: any, config: Record<string, any> = {}): HTMLElement {
  return new GridBuilder({ lazyload: false, useLoadButton: false, ...config }).create({ content: data }) as HTMLElement;
}

describe("grid", () => {
  it("renders the gallery root and a grid for a bare array", () => {
    const root = build(items);

    expect(root.tagName).toBe("SECTION");
    expect(root.classList.contains("grid")).toBe(true);
    expect(root.querySelector(".cells")).not.toBeNull();
  });

  it("renders one item per record with its title and description", () => {
    const root = build(items);
    const rendered = root.querySelectorAll(".cells .item");

    expect(rendered).toHaveLength(2);
    expect(rendered[0].querySelector("img")?.getAttribute("src")).toBe("a.png");
    expect(rendered[0].querySelector(".title")?.textContent).toBe("One");
    expect(rendered[0].querySelector(".desc")?.textContent).toBe("First");
  });

  it("accepts the { items } envelope and no longer { content }", () => {
    expect(build({ items }).querySelectorAll(".cells .item")).toHaveLength(2);
    expect(build({ content: items }).querySelectorAll(".cells .item")).toHaveLength(0);
  });

  it("falls back to the masonry appearance and honours squared", () => {
    // `default` is a vocabulary word, not a layout: the DOM always names the flow it
    // actually rendered, so CSS never has to guess.
    expect(build(items).querySelector(".cells")?.getAttribute("data-appearance")).toBe("masonry");
    expect(build(items, { appearance: "masonry" }).querySelector(".cells")?.getAttribute("data-appearance")).toBe("masonry");
    expect(build(items, { appearance: "squared" }).querySelector(".cells")?.getAttribute("data-appearance")).toBe("squared");
  });

  it("derives the filter categories from the records", () => {    const root = build(items);
    const labels = Array.from(root.querySelectorAll(".filter .item")).map((el) => el.textContent);

    expect(labels).toContain("alpha");
    expect(labels).toContain("beta");
  });

  it("keeps its keyboard handling on the modal, never on document", () => {
    // Regression: a `document` listener captured the builder (`show` reads `this`), so every
    // mount pinned the whole gallery — 21 live instances / ~260 KB per visit on the demo.
    const documentSpy = vi.spyOn(document, "addEventListener");

    try {
      build(items);

      const globalKeys = documentSpy.mock.calls.filter(([type]) => type === "keydown");
      expect(globalKeys).toHaveLength(0);
    } finally {
      documentSpy.mockRestore();
    }
  });
});
