/**
 * Diagram engine — AST types, the payload/config contracts, and the parser router.
 *
 * This file owns the *language* of the component: what a diagram is once it has been read.
 * It never touches the DOM, so every parser is a pure `string → AST` function a test can
 * call without a browser. The renderer router (`./Diagram.ts`) consumes only these shapes,
 * which keeps parser and renderer swappable per type.
 */
import { parseSequence } from "./engines/sequence";
import { parseFlowchart } from "./engines/flowchart";
import { parseGantt } from "./engines/gantt";

/** The four diagram languages this package understands. */
export type DiagramType = "file-structure" | "sequence" | "flowchart" | "gantt";

/** Every supported type, in the order the README documents them. */
export const DIAGRAM_TYPES: readonly DiagramType[] = ["file-structure", "sequence", "flowchart", "gantt"];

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
  selectors?: Record<string, { tag?: string; className?: string }>;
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

// ── file-structure ─────────────────────────────────────────────────────────────

/** One node of the indentation tree. A folder's `children` are its contents. */
export interface iDiagramTreeEntry {
  name: string;
  folder: boolean;
  /** Short note written after `#` on the same line. */
  comment?: string;
  children: iDiagramTreeEntry[];
}

// ── sequence ───────────────────────────────────────────────────────────────────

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

// ── flowchart ──────────────────────────────────────────────────────────────────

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

// ── gantt ──────────────────────────────────────────────────────────────────────

export interface iGanttTask {
  name: string;
  start: number;
  end: number;
}

/** The parsed document, tagged by the type that produced it. */
export type DiagramAst =
  | { type: "file-structure"; entries: iDiagramTreeEntry[] }
  | { type: "sequence"; participants: iSequenceParticipant[]; messages: iSequenceMessage[] }
  | { type: "flowchart"; direction: "TD" | "LR"; nodes: iFlowNode[]; edges: iFlowEdge[] }
  | { type: "gantt"; title?: string; tasks: iGanttTask[]; max: number };

/** Upper bounds so a hostile or accidental megafile cannot freeze the renderer. */
export const MAX_LINES = 2000;
export const MAX_NODES = 400;

/** `{ source, type?, caption? }`, a bare string, or an empty document. */
export function normalizePayload(data: any): DiagramPayload {
  if (typeof data === "string") return { source: data };
  if (!data || typeof data !== "object") return { source: "" };

  const source = typeof data.source === "string" ? data.source : "";
  const type = isDiagramType(data.type) ? data.type : undefined;
  const caption = typeof data.caption === "string" && data.caption.trim() ? data.caption.trim() : undefined;

  return { source, type, caption };
}

/** Narrowing guard for every place a string may carry a type. */
export function isDiagramType(value: unknown): value is DiagramType {
  return typeof value === "string" && (DIAGRAM_TYPES as readonly string[]).includes(value);
}

/**
 * The first meaningful line decides the language, the way Mermaid spells it:
 * `sequenceDiagram`, `graph TD` / `flowchart LR`, `gantt`. Anything else is the
 * indentation tree, because that syntax has no declaration line at all.
 */
export function detectType(source: string): DiagramType {
  const first = source
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith("%%")) ?? "";

  const head = first.toLowerCase();
  if (head.startsWith("sequencediagram")) return "sequence";
  if (/^(graph|flowchart)\b/.test(head)) return "flowchart";
  if (head === "gantt" || head.startsWith("gantt ")) return "gantt";
  return "file-structure";
}

/** Parse `source` with the parser for `type`. Never throws — invalid input is an empty AST. */
export function parse(source: string, type: DiagramType): DiagramAst {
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
  } catch {
    // A parser is a reader, not a validator: a document it cannot read renders empty.
  }

  return { type: "file-structure", entries: [] };
}

/** `source` → AST in one call, using the same precedence the builder applies. */
export function parseDiagram(source: string, type?: DiagramType): DiagramAst {
  return parse(source, type ?? detectType(source));
}

/**
 * Indentation tree. A line that ends with `/` is a folder, `#` starts a note, and the
 * indent unit is measured from the file itself (2 or 4 spaces both work, tabs count as 2).
 */
export function parseFileStructure(lines: string[]): iDiagramTreeEntry[] {
  type Row = { indent: number; name: string; folder: boolean; comment?: string };
  const rows: Row[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;

    const expanded = line.replace(/\t/g, "  ");
    const indent = expanded.length - expanded.trimStart().length;
    let body = expanded.trim();

    const hash = body.indexOf("#");
    let comment: string | undefined;
    if (hash === 0) continue; // a whole-line note has no node
    if (hash > 0) {
      comment = body.slice(hash + 1).trim() || undefined;
      body = body.slice(0, hash).trim();
    }

    if (!body) continue;

    const folder = body.endsWith("/");
    const name = (folder ? body.slice(0, -1) : body).trim();
    if (!name) continue;

    rows.push({ indent, name, folder, comment });
    if (rows.length >= MAX_NODES) break;
  }

  const unit = smallestUnit(rows.map((row) => row.indent));
  const roots: iDiagramTreeEntry[] = [];
  const stack: Array<{ level: number; entry: iDiagramTreeEntry }> = [];

  for (const row of rows) {
    const level = unit ? Math.floor(row.indent / unit) : 0;
    const entry: iDiagramTreeEntry = { name: row.name, folder: row.folder, comment: row.comment, children: [] };

    while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
    const parent = stack[stack.length - 1];
    (parent ? parent.entry.children : roots).push(entry);
    stack.push({ level, entry });
  }

  return roots;
}

/** The smallest non-zero indent — the width of one level. `0` when nothing is indented. */
function smallestUnit(indents: number[]): number {
  let unit = 0;
  for (const indent of indents) {
    if (indent > 0 && (unit === 0 || indent < unit)) unit = indent;
  }
  return unit;
}
