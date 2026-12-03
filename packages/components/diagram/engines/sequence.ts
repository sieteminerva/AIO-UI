/**
 * sequence parser — participants and messages.
 *
 * The syntax is the Mermaid subset the docs write: `participant A as Alice`, `A->>B: text`
 * (solid) and `B-->>A: text` (dashed). Participants are declared implicitly by first use,
 * in the order they appear, so a diagram never needs a header block.
 */
import type { iSequenceMessage, iSequenceParticipant } from "../Diagram.engine";
import { MAX_NODES } from "../Diagram.engine";

const ID = "[A-Za-z0-9_.]+";

export interface iSequenceParseResult {
  participants: iSequenceParticipant[];
  messages: iSequenceMessage[];
}

export function parseSequence(lines: string[]): iSequenceParseResult {
  const participants: iSequenceParticipant[] = [];
  const index = new Map<string, iSequenceParticipant>();
  const messages: iSequenceMessage[] = [];

  const ensure = (id: string, label?: string): void => {
    const existing = index.get(id);
    if (existing) {
      if (label?.trim()) existing.label = label.trim();
      return;
    }
    const participant: iSequenceParticipant = { id, label: label?.trim() || id };
    index.set(id, participant);
    participants.push(participant);
  };

  const declaration = new RegExp(`^participant\\s+(${ID})(?:\\s+as\\s+(.+))?$`, "i");
  const message = new RegExp(`^(${ID})\\s*(-->>|->>|-->|->)\\s*(${ID})\\s*:\\s*(.*)$`);

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("%%")) continue;
    if (/^sequenceDiagram\b/i.test(line)) continue;

    const declared = line.match(declaration);
    if (declared) {
      ensure(declared[1], declared[2]);
      continue;
    }

    const arrow = line.match(message);
    if (!arrow) continue;

    const [, from, token, to, text] = arrow;
    ensure(from);
    ensure(to);
    messages.push({ from, to, text: text.trim(), dashed: token.startsWith("--") });
    if (messages.length >= MAX_NODES) break;
  }

  return { participants, messages };
}
