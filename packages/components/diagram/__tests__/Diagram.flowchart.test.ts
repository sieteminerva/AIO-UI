// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import { DiagramBuilder } from "../Diagram";
import { parseFlowchart } from "../engines/flowchart";

const source = [
  "flowchart TD",
  "A[Start] --> B{Ready?}",
  "B -->|yes| C(Done)",
  "B -->|no| A",
].join("\n");

describe("parseFlowchart", () => {
  it("reads direction, shapes, labels and chained edges", () => {
    const parsed = parseFlowchart([
      "graph LR",
      "A[Start] --> B(Rounded) --> C{Decision}",
      "C -->|yes| D",
    ]);

    expect(parsed.direction).toBe("LR");
    expect(parsed.nodes.map((node) => [node.id, node.label, node.shape])).toEqual([
      ["A", "Start", "rect"],
      ["B", "Rounded", "rounded"],
      ["C", "Decision", "decision"],
      ["D", "D", "rect"],
    ]);
    expect(parsed.edges).toEqual([
      { from: "A", to: "B", label: undefined },
      { from: "B", to: "C", label: undefined },
      { from: "C", to: "D", label: "yes" },
    ]);
  });

  it("accepts a bare graph header and `TB` as top-down", () => {
    expect(parseFlowchart(["graph TB", "A --> B"]).direction).toBe("TD");
  });
});

describe("flowchart renderer", () => {
  it("layers the nodes and draws labelled edges with an arrow marker", () => {
    const root = new DiagramBuilder({}).create({ content: { source } });
    const svg = root.querySelector("svg.diagram-svg");

    expect(root.className).toContain("diagram--flowchart");
    expect(svg).not.toBeNull();
    expect(svg?.querySelectorAll("polygon.diagram-node")).toHaveLength(1);
    expect(svg?.querySelectorAll("rect.diagram-node")).toHaveLength(2);
    expect(svg?.querySelectorAll("path.diagram-edge")).toHaveLength(3);
    expect(svg?.querySelector("marker path.diagram-arrow")).not.toBeNull();

    const labels = Array.from(svg?.querySelectorAll("text.diagram-label") ?? []).map((node) => node.textContent);
    expect(labels).toEqual(["yes", "no"]);
  });

  it("puts a TD layer below its parent and an LR layer to the right", () => {
    const td = new DiagramBuilder({}).create({ content: { source: "graph TD\nA --> B" } });
    const [firstTd, secondTd] = Array.from(td.querySelectorAll("rect.diagram-node"));
    expect(Number(secondTd.getAttribute("y"))).toBeGreaterThan(Number(firstTd.getAttribute("y")));

    const lr = new DiagramBuilder({}).create({ content: { source: "graph LR\nA --> B" } });
    const [firstLr, secondLr] = Array.from(lr.querySelectorAll("rect.diagram-node"));
    expect(Number(secondLr.getAttribute("x"))).toBeGreaterThan(Number(firstLr.getAttribute("x")));
  });
});
