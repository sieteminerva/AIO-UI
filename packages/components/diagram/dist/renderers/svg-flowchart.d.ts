/**
 * flowchart renderer — layered layout with straight-ish cubic edges.
 *
 * Nodes are assigned a layer by longest path from a source (Kahn order), then distributed
 * symmetrically inside their layer. TD stacks layers vertically, LR horizontally; the same
 * geometry function is used with the axes swapped.
 */
import type { DiagramFactory } from "../Diagram.engine";
import type { iFlowchartParseResult } from "../engines/flowchart";
export declare function renderFlowchart(ast: iFlowchartParseResult, make: DiagramFactory): SVGElement;
//# sourceMappingURL=svg-flowchart.d.ts.map