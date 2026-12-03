// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import { DiagramBuilder } from "../Diagram";
import { parseGantt } from "../engines/gantt";

const source = ["gantt", "title Delivery plan", "Parser AST : 0, 35", "Renderer : 30, 70", "Wiring : 70, 100"].join(
  "\n",
);

describe("parseGantt", () => {
  it("reads the title and tasks, and scales by the largest end", () => {
    const parsed = parseGantt(["title Plan", "A : 0, 20", "B : 10, 50", "section Build", "gantt"]);

    expect(parsed.title).toBe("Plan");
    expect(parsed.tasks).toEqual([
      { name: "A", start: 0, end: 20 },
      { name: "B", start: 10, end: 50 },
    ]);
    expect(parsed.max).toBe(50);
  });

  it("swaps a reversed span and survives an empty document", () => {
    expect(parseGantt(["Task : 40, 10"]).tasks[0]).toEqual({ name: "Task", start: 10, end: 40 });
    expect(parseGantt([])).toEqual({ title: undefined, tasks: [], max: 1 });
  });
});

describe("gantt renderer", () => {
  it("renders the title, a grid, task labels and proportional bars", () => {
    const root = new DiagramBuilder({}).create({ content: { source } });
    const svg = root.querySelector("svg.diagram-svg");

    expect(root.className).toContain("diagram--gantt");
    expect(svg?.querySelector("text.diagram-text")?.textContent).toBe("Delivery plan");
    expect(svg?.querySelectorAll("rect.diagram-bar")).toHaveLength(3);
    expect(svg?.querySelectorAll("line.diagram-grid")).toHaveLength(5);
    expect(svg?.querySelectorAll("text.diagram-label").length).toBeGreaterThanOrEqual(3);

    const bars = Array.from(svg?.querySelectorAll("rect.diagram-bar") ?? []);
    const spans = bars.map((bar) => [Number(bar.getAttribute("x")), Number(bar.getAttribute("width"))]);
    // 0–35 starts at the left edge; 70–100 starts further right and is narrower.
    expect(spans[0][0]).toBeLessThan(spans[2][0]);
    expect(spans[2][1]).toBeLessThan(spans[0][1]);
  });
});
