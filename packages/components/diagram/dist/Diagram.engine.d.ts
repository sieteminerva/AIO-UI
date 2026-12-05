/** The four diagram languages this package understands. */
export type DiagramType = "file-structure" | "sequence" | "flowchart" | "gantt";
/** Every supported type, in the order the README documents them. */
export declare const DIAGRAM_TYPES: readonly DiagramType[];
/** What a caller hands the builder. A bare string is accepted as `{ source }`. */
export interface DiagramPayload {
    source: string;
    /** Per-instance override of `config.type`; wins over auto-detection. */
    type?: DiagramType;
    /** Rendered as `<figcaption class="diagram-caption">` after the diagram. */
    caption?: string;
}
/** The host-facing config shape. `selectors.tag` maps to the builder's `tagName`. */
export interface DiagramConfig {
    /** Default parser/renderer pointer; auto-detected from the source when omitted. */
    type?: DiagramType;
    /** Override the markup of a key: `{ tag: "figure", className: "diagram" }`. */
    selectors?: Record<string, {
        tag?: string;
        className?: string;
    }>;
    themeId?: string;
    namespace?: string | null;
    /** Show a Copy button on the source panel. Default `true`. */
    copy?: boolean;
    /** Show the diagram source under the drawing. Default `false`. */
    editable?: boolean;
    /**
     * With `editable`, keep the source display-only. Default `true` — the source is shown so a
     * reader can see the code; set `false` to allow editing and re-rendering on Save.
     */
    readonly?: boolean;
}
/**
 * The DOM/SVG factory `./Diagram.ts` implements and every renderer receives.
 *
 * Renderers build structure; they never call `document.*` themselves. That is what keeps
 * `Diagram.ts` the single factory and lets a renderer be tested against a stub.
 */
export interface DiagramFactory {
    /** An HTML element with an optional class list. */
    html(tag: string, className?: string): HTMLElement;
    /** A text node — the only way user text enters the tree. */
    text(value: string): Text;
    /** An SVG element in the SVG namespace. */
    svg(tag: string, attrs?: Record<string, string | number>): SVGElement;
}
/** One node of the indentation tree. A folder's `children` are its contents. */
export interface iDiagramTreeEntry {
    name: string;
    folder: boolean;
    /** Short note written after `#` on the same line. */
    comment?: string;
    children: iDiagramTreeEntry[];
}
export interface iSequenceParticipant {
    id: string;
    /** Display name — `participant A as Alice` prints "Alice". */
    label: string;
}
export interface iSequenceMessage {
    from: string;
    to: string;
    text: string;
    /** `-->>` draws a dashed lifeline arrow; `->>` is solid. */
    dashed: boolean;
}
export type FlowShape = "rect" | "rounded" | "decision";
export interface iFlowNode {
    id: string;
    label: string;
    shape: FlowShape;
}
export interface iFlowEdge {
    from: string;
    to: string;
    /** Text between pipes: `A -->|yes| B`. */
    label?: string;
}
export interface iGanttTask {
    name: string;
    start: number;
    end: number;
}
/** The parsed document, tagged by the type that produced it. */
export type DiagramAst = {
    type: "file-structure";
    entries: iDiagramTreeEntry[];
} | {
    type: "sequence";
    participants: iSequenceParticipant[];
    messages: iSequenceMessage[];
} | {
    type: "flowchart";
    direction: "TD" | "LR";
    nodes: iFlowNode[];
    edges: iFlowEdge[];
} | {
    type: "gantt";
    title?: string;
    tasks: iGanttTask[];
    max: number;
};
/** Upper bounds so a hostile or accidental megafile cannot freeze the renderer. */
export declare const MAX_LINES = 2000;
export declare const MAX_NODES = 400;
/** `{ source, type?, caption? }`, a bare string, or an empty document. */
export declare function normalizePayload(data: any): DiagramPayload;
/** Narrowing guard for every place a string may carry a type. */
export declare function isDiagramType(value: unknown): value is DiagramType;
/**
 * The first meaningful line decides the language, the way Mermaid spells it:
 * `sequenceDiagram`, `graph TD` / `flowchart LR`, `gantt`. Anything else is the
 * indentation tree, because that syntax has no declaration line at all.
 */
export declare function detectType(source: string): DiagramType;
/** Parse `source` with the parser for `type`. Never throws — invalid input is an empty AST. */
export declare function parse(source: string, type: DiagramType): DiagramAst;
/** `source` → AST in one call, using the same precedence the builder applies. */
export declare function parseDiagram(source: string, type?: DiagramType): DiagramAst;
/**
 * Indentation tree. A line that ends with `/` is a folder, `#` starts a note, and the
 * indent unit is measured from the file itself (2 or 4 spaces both work, tabs count as 2).
 */
export declare function parseFileStructure(lines: string[]): iDiagramTreeEntry[];
//# sourceMappingURL=Diagram.engine.d.ts.map