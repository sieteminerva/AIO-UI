// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import { DiagramBuilder } from "../Diagram";
import { detectType, normalizePayload, parseFileStructure } from "../Diagram.engine";

const tree = (lines: string[]) =>
  new DiagramBuilder({}).create({ content: { source: lines.join("\n") } });

describe("parseFileStructure", () => {
  it("nests by indentation, folders end with `/`, `#` starts a comment", () => {
    const entries = parseFileStructure([
      "src/",
      "  Diagram.ts # the builder",
      "  Diagram.css",
      "  renderers/",
      "    dom-tree.ts",
    ]);

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ name: "src", folder: true });
    expect(entries[0].children.map((entry) => entry.name)).toEqual(["Diagram.ts", "Diagram.css", "renderers"]);
    expect(entries[0].children[0]).toMatchObject({ folder: false, comment: "the builder" });
    expect(entries[0].children[2].children[0].name).toBe("dom-tree.ts");
  });

  it("accepts a 4-space unit and tabs as two spaces", () => {
    const four = parseFileStructure(["root/", "    child.ts"]);
    expect(four[0].children[0].name).toBe("child.ts");

    const tabs = parseFileStructure(["root/", "\tchild.ts"]);
    expect(tabs[0].children[0].name).toBe("child.ts");
  });

  it("ignores notes, blank lines and a folder with no children", () => {
    const entries = parseFileStructure(["# a note", "", "empty/", "  file.ts"]);
    expect(entries).toHaveLength(1);
    expect(entries[0].children).toHaveLength(1);
  });
});

describe("detectType", () => {
  it("reads the first meaningful line", () => {
    expect(detectType("sequenceDiagram\nA->>B: hi")).toBe("sequence");
    expect(detectType("graph TD\nA --> B")).toBe("flowchart");
    expect(detectType("flowchart LR\nA --> B")).toBe("flowchart");
    expect(detectType("gantt\ntitle Plan")).toBe("gantt");
    expect(detectType("src/\n  file.ts")).toBe("file-structure");
    expect(detectType("")).toBe("file-structure");
  });

  it("keeps a payload type over auto-detection in normalizePayload", () => {
    expect(normalizePayload({ source: "gantt", type: "flowchart" }).type).toBe("flowchart");
    expect(normalizePayload({ source: "x", type: "nope" as any }).type).toBeUndefined();
  });
});

describe("DiagramBuilder source panel", () => {
  const ask = (lines: string[]) => lines.join("\n");

  it("shows a read-only source when `editable` is on and stays read-only by default", () => {
    const root = new DiagramBuilder({ editable: true }).create({
      content: { source: ask(["src/", "  Diagram.ts"]) },
    });

    const code = root.querySelector<HTMLElement>(".diagram-source code");
    expect(code?.textContent).toBe(ask(["src/", "  Diagram.ts"]));
    expect(code?.getAttribute("contenteditable")).toBe("false");
    expect(root.querySelector('.diagram-source [data-action="copy"]')).not.toBeNull();
    expect(root.querySelector('.diagram-source [data-action="save"]')).toBeNull();
  });

  it("renders no source panel unless `editable` is on", () => {
    const root = new DiagramBuilder({}).create({ content: { source: "src/" } });
    expect(root.querySelector(".diagram-source")).toBeNull();
  });

  it("re-parses and re-renders on Save when `readonly` is false", () => {
    const root = new DiagramBuilder({ editable: true, readonly: false }).create({
      content: { source: "graph TD\nA --> B" },
    });

    const code = root.querySelector<HTMLElement>(".diagram-source code")!;
    expect(code.getAttribute("contenteditable")).toBe("true");

    code.textContent = "gantt\ntitle Plan\nTask : 0, 50";
    (root.querySelector('.diagram-source [data-action="save"]') as HTMLButtonElement).click();

    expect(root.classList.contains("diagram--gantt")).toBe(true);
    expect(root.classList.contains("diagram--flowchart")).toBe(false);
    expect(root.querySelectorAll("rect.diagram-bar")).toHaveLength(1);
    expect(root.querySelector(".diagram-source")).not.toBeNull();
  });
});

describe("DiagramBuilder", () => {
  it("wraps the tree in `figure.diagram.diagram--file-structure` with a caption", () => {
    const root = new DiagramBuilder({}).create({
      content: { source: "src/\n  Diagram.ts", caption: "Package layout" },
    });

    expect(root.tagName).toBe("FIGURE");
    expect(root.className).toContain("diagram");
    expect(root.className).toContain("diagram--file-structure");
    expect(root.querySelector("ul.diagram-tree")).not.toBeNull();
    expect(root.querySelector("li.diagram-tree-item.folder > ul")).not.toBeNull();
    expect(root.querySelector(".diagram-tree-item.file .diagram-tree-name")?.textContent).toBe("Diagram.ts");
    expect(root.querySelector("figcaption.diagram-caption")?.textContent).toBe("Package layout");
  });

  it("writes user text as text, never as markup", () => {
    const root = tree(["src/", "  <script>alert(1)</script>.ts"]);

    expect(root.querySelector("script")).toBeNull();
    expect(root.querySelector('.diagram-tree-item.file .diagram-tree-name')?.textContent).toBe(
      "<script>alert(1)</script>.ts",
    );
  });

  it("renders an empty figure for invalid input instead of throwing", () => {
    const root = new DiagramBuilder({}).create({ content: {} });

    expect(root.tagName).toBe("FIGURE");
    expect(root.querySelector(".diagram-tree")).toBeNull();
    expect(root.querySelector(".diagram-caption")).toBeNull();
  });
});
