/**
 * gantt parser — a title and tasks with a numeric (or percentage) span.
 *
 * The syntax is deliberately small: `title Plan` and `Name : start, end`. The scale is the
 * largest `end` in the document, so `0, 35` and `0, 100` both read as proportions.
 */
import type { iGanttTask } from "../Diagram.engine";
export interface iGanttParseResult {
    title?: string;
    tasks: iGanttTask[];
    /** Largest `end` — the renderer's denominator. At least 1 so a bar always has a scale. */
    max: number;
}
export declare function parseGantt(lines: string[]): iGanttParseResult;
//# sourceMappingURL=gantt.d.ts.map