/**
 * flowchart parser — direction, node shapes, and labelled edges.
 *
 * Supported spelling: `graph TD` / `flowchart LR` (also `TB`/`RL`), `A[Label]`,
 * `B(Label)`, `C{Label}`, chained edges (`A --> B --> C`) and a piped label
 * (`A -->|yes| B`). A bare identifier is a node with its id as the label.
 */
import type { iFlowEdge, iFlowNode } from "../Diagram.engine";
export interface iFlowchartParseResult {
    direction: "TD" | "LR";
    nodes: iFlowNode[];
    edges: iFlowEdge[];
}
export declare function parseFlowchart(lines: string[]): iFlowchartParseResult;
//# sourceMappingURL=flowchart.d.ts.map