import { MAX_NODES } from "../Diagram.engine.js";
const ID = "[A-Za-z0-9_.]+";
export function parseSequence(lines) {
    const participants = [];
    const index = new Map();
    const messages = [];
    const ensure = (id, label) => {
        const existing = index.get(id);
        if (existing) {
            if (label?.trim())
                existing.label = label.trim();
            return;
        }
        const participant = { id, label: label?.trim() || id };
        index.set(id, participant);
        participants.push(participant);
    };
    const declaration = new RegExp(`^participant\\s+(${ID})(?:\\s+as\\s+(.+))?$`, "i");
    const message = new RegExp(`^(${ID})\\s*(-->>|->>|-->|->)\\s*(${ID})\\s*:\\s*(.*)$`);
    for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("%%"))
            continue;
        if (/^sequenceDiagram\b/i.test(line))
            continue;
        const declared = line.match(declaration);
        if (declared) {
            ensure(declared[1], declared[2]);
            continue;
        }
        const arrow = line.match(message);
        if (!arrow)
            continue;
        const [, from, token, to, text] = arrow;
        ensure(from);
        ensure(to);
        messages.push({ from, to, text: text.trim(), dashed: token.startsWith("--") });
        if (messages.length >= MAX_NODES)
            break;
    }
    return { participants, messages };
}
//# sourceMappingURL=sequence.js.map