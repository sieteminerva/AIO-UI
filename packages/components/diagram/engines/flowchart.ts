/**
 * flowchart parser — direction, node shapes, and labelled edges.
 *
 * Supported spelling: `graph TD` / `flowchart LR` (also `TB`/`RL`), `A[Label]`,
 * `B(Label)`, `C{Label}`, chained edges (`A --> B --> C`) and a piped label
 * (`A -->|yes| B`). A bare identifier is a node with its id as the label.
 */
import type { iFlowEdge, iFlowNode } from "../Diagram.engine";
import { MAX_NODES } from "../Diagram.engine";

export interface iFlowchartParseResult {
  direction: "TD" | "LR";
  nodes: iFlowNode[];
  edges: iFlowEdge[];
}

const HEADER = /^(?:graph|flowchart)\s+(TD|TB|LR|RL)\b/i;
const NODE = /^([A-Za-z0-9_.]+)\s*(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?$/;

export function parseFlowchart(lines: string[]): iFlowchartParseResult {
  let direction: "TD" | "LR" = "TD";
  const nodes = new Map<string, iFlowNode>();
  const order: string[] = [];
  const edges: iFlowEdge[] = [];

  const ensure = (id: string, label?: string, shape?: iFlowNode["shape"]): void => {
    const existing = nodes.get(id);
    if (existing) {
      if (label !== undefined) existing.label = label;
      if (shape) existing.shape = shape;
      return;
    }
    nodes.set(id, { id, label: label ?? id, shape: shape ?? "rect" });
    order.push(id);
  };

  for (const raw of lines) {
    for (const piece of raw.split(";")) {
      let line = piece.trim();
      if (!line || line.startsWith("%%")) continue;

      const header = line.match(HEADER);
      if (header) {
        direction = header[1].toUpperCase().startsWith("L") ? "LR" : "TD";
        line = line.slice(header[0].length).trim();
        if (!line) continue;
      }

      const segments = line.split("-->");
      let previous: string | null = null;

      for (let index = 0; index < segments.length; index++) {
        let segment = segments[index].trim();
        let edgeLabel: string | undefined;

        if (index > 0) {
          const piped = segment.match(/^\|([^|]*)\|\s*(.*)$/);
          if (piped) {
            edgeLabel = piped[1].trim() || undefined;
            segment = piped[2].trim();
          }
        }

        const parsed = parseNode(segment);
        if (!parsed) continue;

        ensure(parsed.id, parsed.label, parsed.shape);
        if (previous) edges.push({ from: previous, to: parsed.id, label: edgeLabel });
        previous = parsed.id;

        if (nodes.size >= MAX_NODES) break;
      }
    }
  }

  return { direction, nodes: order.map((id) => nodes.get(id)!), edges };
}

function parseNode(segment: string): { id: string; label?: string; shape?: iFlowNode["shape"] } | null {
  const match = segment.match(NODE);
  if (!match) return null;

  const [, id, square, round, diamond] = match;
  if (square !== undefined) return { id, label: square.trim() || id, shape: "rect" };
  if (round !== undefined) return { id, label: round.trim() || id, shape: "rounded" };
  if (diamond !== undefined) return { id, label: diamond.trim() || id, shape: "decision" };
  return { id };
}
