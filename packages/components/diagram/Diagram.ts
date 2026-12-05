import type { iBuilderConfig, iBuilderRegistry, iBuilderSelectorsConfig, iContentContract, iElementProperty } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import { detectType, DIAGRAM_TYPES, normalizePayload, parse } from "./Diagram.engine";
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

/** How long the Copy button wears a checkmark before its own glyph returns, in ms. */
const COPIED_MS = 1200;

/** Every node this component can render. */
export const ELEMENT_KEYS = [
  "@diagram",
  "@diagram>body",
  "@diagram>source",
  "@diagram>source>panel",
  "@diagram>source>code",
  "@diagram>source>actions",
  "@diagram>source>actions>copy",
  "@diagram>source>actions>save",
  "@diagram>caption",
] as const;

export type DiagramElementType = (typeof ELEMENT_KEYS)[number];

/** Default shape per key. The root is a `figure`, the caption a `figcaption`. */
export const DEFAULT_SELECTORS: iBuilderSelectorsConfig<DiagramElementType> = {
  "@diagram": { tagName: "figure", className: "diagram" },
  "@diagram>body": { tagName: "div", className: "diagram-drawing" },
  "@diagram>source": { tagName: "div", className: "code-block diagram-source" },
  "@diagram>source>panel": { tagName: "pre", className: "paper" },
  "@diagram>source>code": { tagName: "code", className: "body" },
  "@diagram>source>actions": { tagName: "div", className: "actions" },
  "@diagram>source>actions>copy": { tagName: "button", className: "copy", icon: "copy file" },
  "@diagram>source>actions>save": { tagName: "button", className: "save", icon: "checkmark circle" },
  "@diagram>caption": { tagName: "figcaption", className: "diagram-caption" },
};

/** Internal config: the public shape plus the builder's own resolved options. */
interface iDiagramBuilderConfig extends iBuilderConfig<DiagramElementType> {
  /** Default pointer; `undefined` means "detect from the source". */
  type?: DiagramType;
  copy: boolean;
  editable: boolean;
  readonly: boolean;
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

  /** Glyphs mid-flash — a re-click must not capture the checkmark as the "original". */
  #flashing = new WeakSet<HTMLElement>();

  constructor(config: DiagramConfig = {}) {
    super();

    const defaultConfig: iDiagramBuilderConfig = {
      themeId: config.themeId ?? "default",
      namespace: config.namespace ?? null,
      emit: () => { },
      selectors: toSelectors(config.selectors),
      type: config.type,
      copy: true,
      editable: false,
      readonly: true,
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

    const holder = this.render("@diagram>body", {});
    if (holder) {
      const body = this.renderAst(parse(payload.source, type));
      if (body) holder.appendChild(body);
      root.appendChild(holder);
    }

    if (this.config.editable) this.#mountSource(root, payload.source);

    if (payload.caption) {
      const caption = this.render("@diagram>caption", { text: payload.caption });
      if (caption) root.appendChild(caption);
    }

    return this.load("@diagram") as HTMLElement;
  }

  /**
   * Hydration valve. Only the leaves are written here — the type tag, the source text and
   * the caption; structure is built in `prepare()`.
   */
  protected template(typeKey: DiagramElementType, el: HTMLElement, payload?: any): void {
    switch (typeKey) {
      case "@diagram":
        el.dataset.diagramType = String(payload?.type ?? "file-structure");
        break;
      case "@diagram>source>code":
        el.textContent = String(payload?.text ?? "");
        break;
      case "@diagram>source>actions>copy":
      case "@diagram>source>actions>save": {
        const button = el as HTMLButtonElement;
        const action = typeKey.endsWith("copy") ? "copy" : "save";
        button.type = "button";
        button.dataset.action = action;
        button.textContent = "";
        button.title = action === "copy" ? "Copy source" : "Apply source";
        const glyph = document.createElement("i");
        glyph.className = action === "copy" ? "copy file icon" : "checkmark circle icon";
        glyph.setAttribute("aria-hidden", "true");
        button.appendChild(glyph);
        break;
      }
      case "@diagram>caption":
        el.textContent = String(payload?.text ?? "");
        break;
      default:
        break;
    }
  }

  /** Wire the source panel: Copy always, Save only when the source is editable. */
  public initialize(el?: HTMLElement): void {
    const root = el ?? (this.load("@diagram") as HTMLElement | null);
    if (!root) return;

    root.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.action === "copy") this.#copy(button);
        if (button.dataset.action === "save") this.#save(button);
      });
    });
  }

  /** The source panel under the drawing: display-only unless `readonly` is `false`. */
  #mountSource(root: HTMLElement, source: string): void {
    const wrapper = this.render("@diagram>source", {});
    const panel = this.render("@diagram>source>panel", {});
    const code = this.render("@diagram>source>code", { text: source });
    if (!wrapper || !panel || !code) return;

    code.contentEditable = this.config.readonly ? "false" : "true";
    if (!this.config.readonly) code.classList.add("editable");
    panel.appendChild(code);

    const actions = this.render("@diagram>source>actions", {});
    if (actions) {
      if (this.config.copy) {
        const copy = this.render("@diagram>source>actions>copy", {});
        if (copy) actions.appendChild(copy);
      }
      if (!this.config.readonly) {
        const save = this.render("@diagram>source>actions>save", {});
        if (save) actions.appendChild(save);
      }
      if (actions.childElementCount) panel.appendChild(actions);
    }

    wrapper.appendChild(panel);
    root.appendChild(wrapper);
  }

  /** Copy the raw source — what the reader needs to reproduce the diagram. */
  #copy(button: HTMLButtonElement): void {
    const value = button.closest("figure.diagram")?.querySelector(".diagram-source code")?.textContent ?? "";
    navigator.clipboard?.writeText(value).then(() => this.#flash(button)).catch(() => undefined);
  }

  /**
   * Committed source → parse → render. The drawing is replaced in place, the panel stays,
   * and the root's type class follows the detected language.
   */
  #save(button: HTMLButtonElement): void {
    const figure = button.closest("figure.diagram") as HTMLElement | null;
    if (!figure) return;

    const source = figure.querySelector(".diagram-source code")?.textContent ?? "";
    const body = figure.querySelector(".diagram-drawing");
    const type = this.config.type ?? detectType(source);

    const node = this.renderAst(parse(source, type));
    if (body) {
      body.replaceChildren();
      if (node) body.appendChild(node);
    }

    for (const candidate of DIAGRAM_TYPES) figure.classList.remove(`diagram--${candidate}`);
    figure.classList.add(`diagram--${type}`);
    figure.dataset.diagramType = type;
  }

  /** A short "copied" confirmation on the glyph, same shape as the markdown Copy button. */
  #flash(button: HTMLButtonElement): void {
    if (this.#flashing.has(button)) return;
    const glyph = button.querySelector("i");
    if (!glyph) return;

    const original = glyph.className;
    this.#flashing.add(button);
    glyph.className = "checkmark icon";
    window.setTimeout(() => {
      glyph.className = original;
      this.#flashing.delete(button);
    }, COPIED_MS);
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
