const PAD = 40;
const COLUMN = 220;
const HEADER_H = 30;
const ROW = 38;
const BOTTOM = 16;
const HEADER_W = 132;
let markerSeq = 0;
export function renderSequence(ast, make) {
    const participants = ast.participants.length ? ast.participants : [{ id: "?", label: "?" }];
    const columns = new Map(participants.map((participant, position) => [participant.id, position]));
    const width = PAD * 2 + (participants.length - 1) * COLUMN;
    const top = PAD + HEADER_H;
    const firstRow = top + ROW;
    const height = firstRow + Math.max(ast.messages.length - 1, 0) * ROW + ROW / 2 + BOTTOM;
    const svg = make.svg("svg", {
        viewBox: `0 0 ${width} ${height}`,
        class: "diagram-svg",
        role: "img",
        "aria-label": "Sequence diagram",
    });
    const markerId = `diagram-sequence-arrow-${++markerSeq}`;
    svg.appendChild(arrowMarker(make, markerId));
    const xOf = (id) => {
        const position = columns.get(id) ?? 0;
        return PAD + position * COLUMN;
    };
    for (const participant of participants) {
        const x = xOf(participant.id);
        const heading = make.svg("rect", {
            x: x - HEADER_W / 2,
            y: PAD,
            width: HEADER_W,
            height: HEADER_H,
            rx: 6,
            class: "diagram-node",
        });
        svg.appendChild(heading);
        svg.appendChild(label(make, x, PAD + HEADER_H / 2 + 4, participant.label, "diagram-text", "middle"));
        svg.appendChild(make.svg("line", {
            x1: x,
            y1: top,
            x2: x,
            y2: height - BOTTOM,
            class: "diagram-lifeline",
        }));
    }
    ast.messages.forEach((message, index) => {
        const y = firstRow + index * ROW;
        svg.appendChild(messageArrow(make, message, y, xOf(message.from), xOf(message.to), markerId));
    });
    return svg;
}
function messageArrow(make, message, y, x1, x2, markerId) {
    const group = make.svg("g");
    if (x1 === x2) {
        const path = `M ${x1} ${y - 8} h 36 v 18 h -36`;
        group.appendChild(make.svg("path", { d: path, class: "diagram-edge", "marker-end": `url(#${markerId})` }));
        group.appendChild(label(make, x1 + 44, y - 4, message.text, "diagram-label", "start"));
        return group;
    }
    group.appendChild(make.svg("line", {
        x1,
        y1: y,
        x2,
        y2: y,
        class: "diagram-edge",
        "marker-end": `url(#${markerId})`,
        ...(message.dashed ? { "stroke-dasharray": "5 4" } : {}),
    }));
    group.appendChild(label(make, (x1 + x2) / 2, y - 7, message.text, "diagram-label", "middle"));
    return group;
}
function label(make, x, y, text, className, anchor) {
    const node = make.svg("text", { x, y, class: className, "text-anchor": anchor });
    node.appendChild(make.text(text));
    return node;
}
function arrowMarker(make, id) {
    const defs = make.svg("defs");
    const marker = make.svg("marker", {
        id,
        viewBox: "0 0 10 10",
        refX: 9,
        refY: 5,
        markerWidth: 8,
        markerHeight: 8,
        orient: "auto-start-reverse",
    });
    marker.appendChild(make.svg("path", { d: "M 0 0 L 10 5 L 0 10 z", class: "diagram-arrow" }));
    defs.appendChild(marker);
    return defs;
}
//# sourceMappingURL=svg-sequence.js.map