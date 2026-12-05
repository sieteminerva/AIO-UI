/**
 * Diagram engine — AST types, the payload/config contracts, and the parser router.
 *
 * This file owns the *language* of the component: what a diagram is once it has been read.
 * It never touches the DOM, so every parser is a pure `string → AST` function a test can
 * call without a browser. The renderer router (`./Diagram.ts`) consumes only these shapes,
 * which keeps parser and renderer swappable per type.
 */
import { parseSequence } from "./engines/sequence.js";
import { parseFlowchart } from "./engines/flowchart.js";
import { parseGantt } from "./engines/gantt.js";
/** Every supported type, in the order the README documents them. */
export const DIAGRAM_TYPES = ["file-structure", "sequence", "flowchart", "gantt"];
/** Upper bounds so a hostile or accidental megafile cannot freeze the renderer. */
export const MAX_LINES = 2000;
export const MAX_NODES = 400;
/** `{ source, type?, caption? }`, a bare string, or an empty document. */
export function normalizePayload(data) {
    if (typeof data === "string")
        return { source: data };
    if (!data || typeof data !== "object")
        return { source: "" };
    const source = typeof data.source === "string" ? data.source : "";
    const type = isDiagramType(data.type) ? data.type : undefined;
    const caption = typeof data.caption === "string" && data.caption.trim() ? data.caption.trim() : undefined;
    return { source, type, caption };
}
/** Narrowing guard for every place a string may carry a type. */
export function isDiagramType(value) {
    return typeof value === "string" && DIAGRAM_TYPES.includes(value);
}
/**
 * The first meaningful line decides the language, the way Mermaid spells it:
 * `sequenceDiagram`, `graph TD` / `flowchart LR`, `gantt`. Anything else is the
 * indentation tree, because that syntax has no declaration line at all.
 */
export function detectType(source) {
    const first = source
        .replace(/^\uFEFF/, "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line && !line.startsWith("%%")) ?? "";
    const head = first.toLowerCase();
    if (head.startsWith("sequencediagram"))
        return "sequence";
    if (/^(graph|flowchart)\b/.test(head))
        return "flowchart";
    if (head === "gantt" || head.startsWith("gantt "))
        return "gantt";
    return "file-structure";
}
/** Parse `source` with the parser for `type`. Never throws — invalid input is an empty AST. */
export function parse(source, type) {
    const lines = source.split(/\r?\n/).slice(0, MAX_LINES);
    try {
        switch (type) {
            case "file-structure":
                return { type, entries: parseFileStructure(lines) };
            case "sequence":
                return { type, ...parseSequence(lines) };
            case "flowchart":
                return { type, ...parseFlowchart(lines) };
            case "gantt":
                return { type, ...parseGantt(lines) };
        }
    }
    catch {
        // A parser is a reader, not a validator: a document it cannot read renders empty.
    }
    return { type: "file-structure", entries: [] };
}
/** `source` → AST in one call, using the same precedence the builder applies. */
export function parseDiagram(source, type) {
    return parse(source, type ?? detectType(source));
}
/**
 * Indentation tree. A line that ends with `/` is a folder, `#` starts a note, and the
 * indent unit is measured from the file itself (2 or 4 spaces both work, tabs count as 2).
 */
export function parseFileStructure(lines) {
    const rows = [];
    for (const line of lines) {
        if (!line.trim())
            continue;
        const expanded = line.replace(/\t/g, "  ");
        const indent = expanded.length - expanded.trimStart().length;
        let body = expanded.trim();
        const hash = body.indexOf("#");
        let comment;
        if (hash === 0)
            continue; // a whole-line note has no node
        if (hash > 0) {
            comment = body.slice(hash + 1).trim() || undefined;
            body = body.slice(0, hash).trim();
        }
        if (!body)
            continue;
        const folder = body.endsWith("/");
        const name = (folder ? body.slice(0, -1) : body).trim();
        if (!name)
            continue;
        rows.push({ indent, name, folder, comment });
        if (rows.length >= MAX_NODES)
            break;
    }
    const unit = smallestUnit(rows.map((row) => row.indent));
    const roots = [];
    const stack = [];
    for (const row of rows) {
        const level = unit ? Math.floor(row.indent / unit) : 0;
        const entry = { name: row.name, folder: row.folder, comment: row.comment, children: [] };
        while (stack.length && stack[stack.length - 1].level >= level)
            stack.pop();
        const parent = stack[stack.length - 1];
        (parent ? parent.entry.children : roots).push(entry);
        stack.push({ level, entry });
    }
    return roots;
}
/** The smallest non-zero indent — the width of one level. `0` when nothing is indented. */
function smallestUnit(indents) {
    let unit = 0;
    for (const indent of indents) {
        if (indent > 0 && (unit === 0 || indent < unit))
            unit = indent;
    }
    return unit;
}
//# sourceMappingURL=Diagram.engine.js.map