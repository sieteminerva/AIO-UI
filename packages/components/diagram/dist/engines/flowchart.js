import { MAX_NODES } from "../Diagram.engine.js";
const HEADER = /^(?:graph|flowchart)\s+(TD|TB|LR|RL)\b/i;
const NODE = /^([A-Za-z0-9_.]+)\s*(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?$/;
export function parseFlowchart(lines) {
    let direction = "TD";
    const nodes = new Map();
    const order = [];
    const edges = [];
    const ensure = (id, label, shape) => {
        const existing = nodes.get(id);
        if (existing) {
            if (label !== undefined)
                existing.label = label;
            if (shape)
                existing.shape = shape;
            return;
        }
        nodes.set(id, { id, label: label ?? id, shape: shape ?? "rect" });
        order.push(id);
    };
    for (const raw of lines) {
        for (const piece of raw.split(";")) {
            let line = piece.trim();
            if (!line || line.startsWith("%%"))
                continue;
            const header = line.match(HEADER);
            if (header) {
                direction = header[1].toUpperCase().startsWith("L") ? "LR" : "TD";
                line = line.slice(header[0].length).trim();
                if (!line)
                    continue;
            }
            const segments = line.split("-->");
            let previous = null;
            for (let index = 0; index < segments.length; index++) {
                let segment = segments[index].trim();
                let edgeLabel;
                if (index > 0) {
                    const piped = segment.match(/^\|([^|]*)\|\s*(.*)$/);
                    if (piped) {
                        edgeLabel = piped[1].trim() || undefined;
                        segment = piped[2].trim();
                    }
                }
                const parsed = parseNode(segment);
                if (!parsed)
                    continue;
                ensure(parsed.id, parsed.label, parsed.shape);
                if (previous)
                    edges.push({ from: previous, to: parsed.id, label: edgeLabel });
                previous = parsed.id;
                if (nodes.size >= MAX_NODES)
                    break;
            }
        }
    }
    return { direction, nodes: order.map((id) => nodes.get(id)), edges };
}
function parseNode(segment) {
    const match = segment.match(NODE);
    if (!match)
        return null;
    const [, id, square, round, diamond] = match;
    if (square !== undefined)
        return { id, label: square.trim() || id, shape: "rect" };
    if (round !== undefined)
        return { id, label: round.trim() || id, shape: "rounded" };
    if (diamond !== undefined)
        return { id, label: diamond.trim() || id, shape: "decision" };
    return { id };
}
//# sourceMappingURL=flowchart.js.map