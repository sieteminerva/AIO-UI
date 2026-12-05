/**
 * gantt renderer — title, axis, task labels and proportional bars.
 *
 * The chart is a fixed drawing area; bars are a fraction of `max`, so a document that
 * changes its units keeps the same shape.
 */
import type { DiagramFactory } from "../Diagram.engine";
import type { iGanttParseResult } from "../engines/gantt";
export declare function renderGantt(ast: iGanttParseResult, make: DiagramFactory): SVGElement;
//# sourceMappingURL=svg-gantt.d.ts.map