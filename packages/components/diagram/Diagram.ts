import type { iBuilderConfig, iBuilderRegistry, iBuilderSelectorsConfig, iContentContract, iElementProperty } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import { detectType, normalizePayload, parse } from "./Diagram.engine";
import type { DiagramAst, DiagramConfig, DiagramFactory, DiagramType } from "./Diagram.engine";
import { renderDomTree } from "./renderers/dom-tree";
import { renderSequence } from "./renderers/svg-sequence";
import { renderFlowchart } from "./renderers/svg-flowchart";
import { renderGantt } from "./renderers/svg-gantt";

/**
 * Diagram — renders a diagram source string as DOM or SVG.
 *
 * The parsers (`./Diagram.engine.ts` and `./engines/*`) read text into an AST; this builder
 * routes each AST to the renderer for its type and is the *only* place that creates DOM or
 * SVG elements (`html`, `text`, `svg`). Renderers never touch `document`, so every one can
 * be tested against a stub factory.
 *
 * Nothing here is HTML-string based: all user text is written with `textContent` or text
 * nodes, so a source that contains `<script>` prints it instead of running it.
 */

/** Every node this component can render. */
export const ELEMENT_KEYS = ["@diagram", "@diagram>caption"] as const;

export type DiagramElementType = (typeof ELEMENT_KEYS)[number];

/** Default shape per key. The root is a `figure`, the caption a `figcaption`. */
export const DEFAULT_SELECTORS: iBuilderSelectorsConfig<DiagramElementType> = {
  "@diagram": { tagName: "figure", className: "diagram" },
  "@diagram>caption": { tagName: "figcaption", className: "diagram-caption" },
};

/** Internal config: the public shape plus the builder's own resolved options. */
interface iDiagramBuilderConfig extends iBuilderConfig<DiagramElementType> {
  /** Default pointer; `undefined` means "detect from the source". */
  type?: DiagramType;
}

/** Maps the public `selectors.tag` shape onto the builder's `tagName` vocabulary. */
function toSelectors(input?: DiagramConfig["selectors"]): iBuilderSelectorsConfig<DiagramElementType> {
  const merged: iBuilderSelectorsConfig<DiagramElementType> = { ...DEFAULT_SELECTORS };
  for (const [key, value] of Object.entries(input ?? {})) {
    const selector = merged[key as DiagramElementType];
    if (!selector || !value) continue;
    const next: iElementProperty = { ...selector };
    if (value.tag) next.tagName = value.tag;
    if (value.className) next.className = value.className;
    merged[key as DiagramElementType] = next;
  }
  return merged;
}

export class DiagramBuilder extends Builder<DiagramElementType, iDiagramBuilderConfig> {
  readonly builderId: keyof iBuilderRegistry = "diagram";
  readonly name: keyof iBuilderRegistry = "diagram";
  readonly stylesheet: string = "./Diagram.css";

  /** `{ source }`, `{ source, type?, caption? }`, or a bare string. */
  static readonly contract: iContentContract = {
    schema: {
      t: "union",
      of: [
        { t: "record", open: true, of: { source: { t: "string", req: true } } },
        { t: "string" },
      ],
    },
    example: { source: "src/\n  Diagram.ts\n  Diagram.css" },
  };

  /** The one factory every renderer builds through. */
  readonly #make: DiagramFactory = {
    html: (tag, className) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      return element;
    },
    text: (value) => document.createTextNode(value),
    svg: (tag, attrs) => {
      const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [name, value] of Object.entries(attrs ?? {})) element.setAttribute(name, String(value));
      return element as SVGElement;
    },
  };

  constructor(config: DiagramConfig = {}) {
    super();

    const defaultConfig: iDiagramBuilderConfig = {
      themeId: config.themeId ?? "default",
      namespace: config.namespace ?? null,
      emit: () => { },
      selectors: toSelectors(config.selectors),
      type: config.type,
    };

    this.config = this.resolveConfig(defaultConfig, config as Partial<iDiagramBuilderConfig>) as Required<iDiagramBuilderConfig>;
  }

  /** Parse the source, then render the AST for its type. */
  public prepare(data: any): HTMLElement {
    const payload = normalizePayload(data);
    const type = payload.type ?? this.config.type ?? detectType(payload.source);

    const root = this.render("@diagram", { type });
    if (!root) return this.load("@diagram") as HTMLElement;

    root.classList.add(`diagram--${type}`);

    const body = this.renderAst(parse(payload.source, type));
    if (body) root.appendChild(body);

    if (payload.caption) {
      const caption = this.render("@diagram>caption", { text: payload.caption });
      if (caption) root.appendChild(caption);
    }

    return this.load("@diagram") as HTMLElement;
  }

  /**
   * Hydration valve. Only the leaves are written here — the type tag and the caption text;
   * the diagram body is structure, built in `prepare()`.
   */
  protected template(typeKey: DiagramElementType, el: HTMLElement, payload?: any): void {
    switch (typeKey) {
      case "@diagram":
        el.dataset.diagramType = String(payload?.type ?? "file-structure");
        break;
      case "@diagram>caption":
        el.textContent = String(payload?.text ?? "");
        break;
      default:
        break;
    }
  }

  /** A diagram is static: there is nothing to wire. */
  public initialize(): void {
    // Intentionally empty — the contract requires the hook, not a behaviour.
  }

  /** AST → node. An unknown or empty AST renders nothing, never an error. */
  private renderAst(ast: DiagramAst): Element | null {
    switch (ast.type) {
      case "file-structure":
        return ast.entries.length ? renderDomTree(ast.entries, this.#make) : null;
      case "sequence":
        return ast.messages.length || ast.participants.length ? renderSequence(ast, this.#make) : null;
      case "flowchart":
        return ast.nodes.length ? renderFlowchart(ast, this.#make) : null;
      case "gantt":
        return ast.tasks.length ? renderGantt(ast, this.#make) : null;
      default:
        return null;
    }
  }
}
