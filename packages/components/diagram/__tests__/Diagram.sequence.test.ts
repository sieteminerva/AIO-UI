// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import { DiagramBuilder } from "../Diagram";
import { parse } from "../Diagram.engine";
import { parseSequence } from "../engines/sequence";

const source = [
  "sequenceDiagram",
  "participant A as Alice",
  "participant B",
  "A->>B: request",
  "B-->>A: reply",
].join("\n");

describe("parseSequence", () => {
  it("declares participants implicitly, in first-use order", () => {
    const { participants, messages } = parseSequence([
      "participant A as Alice",
      "A->>B: request",
      "B-->>A: reply",
    ]);

    expect(participants.map((participant) => participant.label)).toEqual(["Alice", "B"]);
    expect(messages).toEqual([
      { from: "A", to: "B", text: "request", dashed: false },
      { from: "B", to: "A", text: "reply", dashed: true },
    ]);
  });

  it("ignores the header, comments and unknown lines", () => {
    const { messages } = parseSequence(["sequenceDiagram", "%% note", "not a message", "A->>B: hi"]);
    expect(messages).toHaveLength(1);
  });
});

describe("sequence renderer", () => {
  it("parses through the router and draws lifelines, arrows and labels", () => {
    const root = new DiagramBuilder({}).create({ content: { source } });
    const svg = root.querySelector("svg.diagram-svg");

    expect(root.className).toContain("diagram--sequence");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toMatch(/^0 0 \d+ \d+$/);
    expect(svg?.querySelectorAll("line.diagram-lifeline")).toHaveLength(2);
    expect(svg?.querySelectorAll("line.diagram-edge")).toHaveLength(2);
    expect(svg?.querySelector('line.diagram-edge[stroke-dasharray="5 4"]')).not.toBeNull();
    expect(svg?.querySelector("marker")).not.toBeNull();
    expect(svg?.querySelector("text.diagram-text")?.textContent).toBe("Alice");
    const labels = Array.from(svg?.querySelectorAll("text.diagram-label") ?? []).map((node) => node.textContent);
    expect(labels).toEqual(["request", "reply"]);
  });

  it("returns the AST from the router for a sequence document", () => {
    const ast = parse(source, "sequence");
    expect(ast.type).toBe("sequence");
    if (ast.type !== "sequence") return;
    expect(ast.participants).toHaveLength(2);
    expect(ast.messages).toHaveLength(2);
  });
});
