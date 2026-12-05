/**
 * sequence parser — participants and messages.
 *
 * The syntax is the Mermaid subset the docs write: `participant A as Alice`, `A->>B: text`
 * (solid) and `B-->>A: text` (dashed). Participants are declared implicitly by first use,
 * in the order they appear, so a diagram never needs a header block.
 */
import type { iSequenceMessage, iSequenceParticipant } from "../Diagram.engine";
export interface iSequenceParseResult {
    participants: iSequenceParticipant[];
    messages: iSequenceMessage[];
}
export declare function parseSequence(lines: string[]): iSequenceParseResult;
//# sourceMappingURL=sequence.d.ts.map