/**
 * sequence renderer — actors across the top, dashed lifelines, ordered message arrows.
 *
 * All coordinates are SVG user units; the sheet scales the viewBox to the container, so
 * the numbers below only have to agree with each other.
 */
import type { DiagramFactory, iSequenceMessage, iSequenceParticipant } from "../Diagram.engine";
export interface iSequenceAst {
    participants: iSequenceParticipant[];
    messages: iSequenceMessage[];
}
export declare function renderSequence(ast: iSequenceAst, make: DiagramFactory): SVGElement;
//# sourceMappingURL=svg-sequence.d.ts.map