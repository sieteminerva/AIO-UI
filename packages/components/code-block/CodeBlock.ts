import type { iBuilderConfig, iBuilderRegistry, iBuilderSelectorsConfig, iContentContract, iElementProperty } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import { Skeleton } from "@aio-ui/skeleton";

/**
 * Code Block — one or more dark "paper" panels holding source text.
 *
 * Why it is a component: every docs surface in this repo (kitchen panels, the demo's
 * Getting Started and Modules pages, every README preview) needs the same block, and it
 * was being hand-rolled as `<pre class="snippet">` with its look living in demo CSS.
 *
 * The contract of a component file, in the order it appears below:
 *
 *   1. `ELEMENT_KEYS`      every node this component renders. A key IS the selector token.
 *   2. `DEFAULT_SELECTORS` tag + class per key — the shape of the rendered output.
 *   3. `normalizePayload`  the single place that decides which input shapes are accepted.
 *   4. `prepare()`         builds the tree with `render()`, never `document.createElement`.
 *   5. `template()`        hydrates text/attributes per key, never HTML strings.
 *
 * The source text is written with `textContent`, so a snippet containing markup is shown,
 * never executed.
 */

/** Every node this component can render. Order is documentation, not behaviour. */
export const ELEMENT_KEYS = [
  "@container",
  "@container>figure",
  "@container>figure>label",
  "@container>figure>block",
  "@container>figure>block>source",
  "@container>figure>description",
  "@container>figure>block>actions",
  "@container>figure>block>actions>copy",
  "@container>figure>block>actions>edit",
  "@container>figure>block>actions>save",
  "@container>figure>block>actions>custom",
] as const;

export type CodeBlockElementType = (typeof ELEMENT_KEYS)[number];


/** One panel of source text. `label` prints above it, `description` below it. */
export interface iCodeBlockEntry {
  code: string;
  /** Caption above the panel, e.g. `ts · register`. */
  label?: string;
  /** Prose under the panel, when the source needs a note. */
  description?: string;
  /** Written to `data-language`; this sheet does not highlight, a highlighter can. */
  language?: string;
}

/**
 * Per-part colour overrides. Each key maps to one CSS token used by the sheet, so a
 * caller can recolour a label, the panel ink, the code ink or the note without writing a
 * stylesheet. Omit a key and the theme's token applies.
 */
export interface iCodeBlockColours {
  label?: string;
  block?: string;
  code?: string;
  description?: string;
}

/** What an action button can do. `custom` only runs its own `onClick`. */
export type iCodeBlockActionType = "copy" | "edit" | "save" | "custom";

/**
 * Handed to `onClick` — same vocabulary as `iInputActionContext`, so a caller that already
 * writes input actions reads the same fields here.
 */
export interface iCodeBlockActionContext {
  /** The button's own type. */
  action: iCodeBlockActionType;
  /** Element the action acts on: the `<code>` panel, or `null` if the figure is gone. */
  element: HTMLElement | null;
  /** The `<figure>` that owns the panel. */
  parentElement: HTMLElement;
  /** Panel text: the current source, or the committed text after a `save`. */
  value: string;
  /** Caption of the panel, when it has one. */
  label?: string;
  /** `data-language` of the panel, when it was set. */
  language?: string;
  /** Position of the panel inside its container, `0`-based. */
  index: number;
  button: HTMLButtonElement;
  event: MouseEvent;
  /** Free slot for whatever the handler produced. */
  result?: unknown;
}

/** Emitter for an action: the callback in the config IS the event sink. */
export type iCodeBlockActionHandler = (
  parentElement: HTMLElement,
  context: iCodeBlockActionContext,
) => void | Promise<void>;

/**
 * One button printed at the panel's top-right corner.
 *
 * `copy` / `edit` / `save` are wired here and need nothing from the caller; `custom` is a
 * plain button whose only behaviour is `onClick`. Editable mode is a `contentEditable`
 * attribute on the `<code>` element (the same mechanism `Table` uses per cell), so the
 * panel becomes its own editor instead of a swapped-in `<textarea>`.
 */
export interface iCodeBlockAction {
  type: iCodeBlockActionType;
  /** Button text. Omitted → the button is icon-only (no default word is printed). */
  label?: string;
  /**
   * Glyph class list drawn inside the button, e.g. `"copy file"` or `"icon edit"` (the
   * `icon` class is appended when missing). With no `label` the button is icon-only; the
   * default type name still becomes its `title` for hover and assistive tech.
   */
  icon?: string | boolean;
  onClick: iCodeBlockActionHandler;
}



/** One glyph class list: `icon` is appended unless the string already carries it. */
function glyphClass(icon: string): string {
  return /(^|\s)icon(\s|$)/.test(icon) ? icon : `${icon} icon`;
}

/** Component options. Add only what a caller genuinely needs to change per instance. */
export interface iCodeBlockConfig extends iBuilderConfig<CodeBlockElementType> {
  /** Buttons under every panel. Empty (the default) keeps the block read-only. */
  actions?: iCodeBlockAction[];
  /**
   * Shorthand: add a built-in `Copy` button to every panel. Combines with `editable`.
   * A `copy` action already declared in `config.actions` wins, so the shorthand never
   * duplicates a button the caller tuned itself.
   */
  copy?: boolean;
  /**
   * Shorthand: editable mode, shaped like `input` control — only an `Edit` button shows,
   * and `Save` replaces it while the panel is being edited. Combines with `copy`.
   * An `edit` / `save` action already declared in `config.actions` wins.
   */
  editable?: boolean;
  /**
   * Lock the panel even when it would otherwise be editable: no `Edit`/`Save` is rendered
   * and the source stays `contenteditable="false"`. Defaults to `!editable` — a block is
   * read-only unless it asked to be editable; `readonly: true` is how a caller keeps an
   * `editable` block display-only (e.g. showing a diagram's source without re-rendering).
   */
  readonly?: boolean;
  /**
   * Panel shape. `compact` is a tighter panel for short, one-line sources (an icon class,
   * a file name): the builder adds the `compact` class and `CodeBlock.css` retunes its
   * tokens under `&.compact`. `normal` (the default) keeps the roomy panel.
   */
  appearance?: "normal" | "compact";
  /** Per-part colour overrides, applied as the sheet's own tokens on the root. */
  color?: iCodeBlockColours;
}

/**
 * Payload normalizer.
 *
 * Accepted shapes:
 *
 *   - `{ code, label?, language? }`   one block
 *   - `{ blocks: [...] }`             several labelled blocks in one call
 *   - `[...]`                         bare array of the same records
 *   - `"…"`                           source only, no label
 *   - `{ content: … }`                the registry's default unwrapping
 *   - `{}` / `null` / `undefined`     nothing
 */
export function normalizePayload(data: any): iCodeBlockEntry[] {
  const toEntry = (value: any): iCodeBlockEntry | null => {
    if (typeof value === "string") return value ? { code: value } : null;
    if (!value || typeof value !== "object") return null;
    if (typeof value.code !== "string") return null;
    return {
      code: value.code,
      label: value.label,
      description: value.description,
      language: value.language,
    };
  };

  const collect = (value: any): iCodeBlockEntry[] => {
    if (Array.isArray(value)) return value.map(toEntry).filter(Boolean) as iCodeBlockEntry[];
    const entry = toEntry(value);
    return entry ? [entry] : [];
  };

  if (data === null || data === undefined) return [];
  if (typeof data === "string") return collect(data);
  if (typeof data !== "object") return [];

  if (Array.isArray(data)) return collect(data);
  if (Array.isArray(data.blocks)) return collect(data.blocks);
  if (typeof data.code === "string") return collect(data);

  return [];
}

/**
 * Default shape per key. The root is a real `div` — a code block is not a page section,
 * and the styles layer gives every `section` page padding. The panel itself is a real
 * `pre`, so a caller that only knows "this is code" still gets a correct element even
 * when it overrides the wrapper.
 */
export const DEFAULT_SELECTORS: iBuilderSelectorsConfig<CodeBlockElementType> = {
  "@container": { tagName: "div", className: "code-block" },
  "@container>figure": { tagName: "figure", className: "frame" },
  "@container>figure>label": { tagName: "figcaption", className: "label" },
  "@container>figure>block": { tagName: "pre", className: "paper" },
  "@container>figure>block>source": { tagName: "code", className: "body" },
  "@container>figure>description": { tagName: "p", className: "description" },
  "@container>figure>block>actions": { tagName: "div", className: "actions" },
  "@container>figure>block>actions>copy": { tagName: "button", className: "copy", icon: "copy file", textContent: "copy" },
  "@container>figure>block>actions>edit": { tagName: "button", className: "edit", icon: "edit round", textContent: "edit" },
  "@container>figure>block>actions>save": { tagName: "button", className: "save", icon: "checkmark circle", textContent: "save" },
  "@container>figure>block>actions>custom": { tagName: "button", className: "custom" },
};

export class CodeBlockBuilder extends Builder<CodeBlockElementType, iCodeBlockConfig> {
  readonly builderId: keyof iBuilderRegistry = "code-block";
  readonly name: keyof iBuilderRegistry = "code-block";
  readonly stylesheet: string = "./CodeBlock.css";

  /**
   * The payload is a union: `{ code }`, `{ blocks }`, an array of records, or a bare string.
   * Records stay `open` so an extra key never becomes noise; `normalizePayload()` still owns
   * the branch.
   */
  static readonly contract: iContentContract = {
    schema: {
      t: "union",
      of: [
        { t: "record", open: true, of: { code: { t: "string" }, label: { t: "string" }, description: { t: "string" }, language: { t: "string" } } },
        { t: "record", open: true, of: { blocks: { t: "list", of: { t: "record", open: true } } } },
        { t: "list", of: { t: "record", open: true } },
        { t: "string" },
      ],
    },
    example: { code: "const app = new AioApp({ container: \"#app\" });", label: "ts · mount", language: "ts" },
  };
  public config: Required<iCodeBlockConfig>;

  /**
   * 🪶 LOADING MOCKUP — the frame's own anatomy (label, paper, action row), drawn with the
   * mandatory `@aio-ui/skeleton` primitive. The line count is the payload's business; the
   * mockup only reserves the box the sheet will take over.
   */
  protected loading(): HTMLElement {
    return Skeleton.create({
      shape: "stack",
      children: [
        { shape: "row", gap: "0.5rem", children: [{ shape: "bone", width: "30%", height: "0.9rem" }] },
        { shape: "bone", height: "12rem" },
        { shape: "row", gap: "0.5rem", children: [{ shape: "bone", width: "4.5rem", height: "1.75rem", count: 3 }] },
      ],
    });
  }

  constructor(config: Partial<iCodeBlockConfig> = {}) {
    super();

    const defaultConfig: Required<iCodeBlockConfig> = {
      themeId: "default",
      namespace: null,
      emit: () => { },
      selectors: DEFAULT_SELECTORS,
      actions: [],
      copy: false,
      editable: false,
      // Off by default: a declared `edit` action must keep working. Pass `readonly: true`
      // to lock a block that would otherwise offer editing.
      readonly: false,
      appearance: "normal",
      color: {},
    };

    this.config = this.resolveConfig(defaultConfig, config);
  }

  /**
   * Build the tree: one `figure` per entry (label above, `pre > code` below), and one
   * stack that holds them all. A block without a label simply has no caption node.
   */
  public prepare(data: any): HTMLElement {
    const entries = normalizePayload(data);

    const container = this.render("@container", { count: entries.length });
    if (container) {
      if (this.config.appearance === "compact") container.classList.add("compact");
      this.#applyColours(container);
    }

    for (const entry of entries) {
      const figure = this.render("@container>figure", entry);
      if (!figure) continue;

      if (entry.label) {
        const label = this.render("@container>figure>label", entry);
        if (label) figure.appendChild(label);
      }

      const block = this.render("@container>figure>block", entry);
      if (block) {
        const source = this.render("@container>figure>block>source", entry);
        if (source) {
          // A locked panel never becomes writable, even through a browser's edit mode.
          if (this.config.readonly) source.setAttribute("contenteditable", "false");
          block.appendChild(source);
        }
        figure.appendChild(block);
      }

      if (entry.description) {
        const description = this.render("@container>figure>description", entry);
        if (description) figure.appendChild(description);
      }

      // Actions live inside the panel (`pre.paper`) so they align to its corner, not the
      // figure — a caption above never offsets them. Every button acts on this panel's own
      // `<code>`. Nothing is rendered when the caller configured none.
      const actions = this.#actions();
      if (actions.length && block) {
        const row = this.render("@container>figure>block>actions", { count: actions.length });
        for (const action of actions) {
          const key = `@container>figure>block>actions>${action.type}` as CodeBlockElementType;
          const button = this.render(key, action);
          if (button) row?.appendChild(button);
        }
        if (row) block.appendChild(row);
      }

      container?.appendChild(figure);
    }

    return this.load("@container") as HTMLElement;
  }

  /**
   * Hydration valve. Text and attributes only — `textContent`, never `innerHTML`, so
   * source that happens to contain markup is printed instead of parsed.
   */
  protected template(typeKey: CodeBlockElementType, el: HTMLElement, payload: any, props: iElementProperty): void {
    switch (typeKey) {
      case "@container>figure>label":
        el.textContent = payload?.label ?? "";
        break;

      case "@container>figure>block":
        if (payload?.language) el.dataset.language = String(payload.language);
        break;

      case "@container>figure>block>source":
        el.textContent = payload?.code ?? "";
        break;

      case "@container>figure>description":
        el.textContent = payload?.description ?? "";
        break;

      case "@container>figure>block>actions>copy":
      case "@container>figure>block>actions>edit":
      case "@container>figure>block>actions>save":
      case "@container>figure>block>actions>custom": {
        const button = el as HTMLButtonElement;
        const type = typeKey.split(">").pop() as iCodeBlockActionType;
        const label = payload?.label;
        // The selector's `textContent` is a default hint only: clear it so no word prints
        // unless the caller declares a `label` in `config.actions`. `icon: false` drops the
        // default glyph; a string names its own; otherwise the selector's glyph is used.
        const icon =
          payload?.icon === false
            ? undefined
            : typeof payload?.icon === "string"
              ? payload.icon
              : props?.icon;

        button.textContent = "";
        button.type = "button";
        button.dataset.action = type;
        button.title = label ?? type.charAt(0).toUpperCase() + type.slice(1);

        if (icon) {
          const glyph = document.createElement("i");
          glyph.className = glyphClass(String(icon));
          glyph.setAttribute("aria-hidden", "true");
          button.appendChild(glyph);
        }
        if (label) button.append(document.createTextNode(String(label)));
        break;
      }

      default:
        break;
    }
  }

  /**
   * Wire the action buttons — one listener per button, resolved against the action set
   * returned by `#actions()` (declared actions plus the shorthands).
   *
   * `edit` / `save` only flip the `contentEditable` attribute on the panel's `<code>`; the
   * committed text goes back through `textContent`, so nothing is ever parsed as HTML.
   * Reporting is the caller's: the action's own `onClick` is the sink, exactly like an
   * input field's action set — there is no separate event name to learn.
   */
  public initialize(el?: HTMLElement): void {
    const container = el ?? (this.load("@container") as HTMLElement | null);
    if (!container) return;

    container.querySelectorAll<HTMLButtonElement>("button[data-action]").forEach((button) => {
      button.addEventListener("click", (event) => this.#runAction(event, button));
    });
  }

  /**
   * Apply per-part colours as the sheet's own tokens on the root.
   *
   * The sheet reads one token per part, so a caller's `config.color` only has to set the
   * matching custom property — no inline styles on the panel itself, and an author can
   * still override the same token from a stylesheet.
   */
  #applyColours(container: HTMLElement): void {
    const colour = this.config.color ?? {};
    const tokens: Array<[keyof iCodeBlockColours, string]> = [
      ["label", "--code-block-label-color"],
      ["block", "--code-block-text-color"],
      ["code", "--code-block-code-color"],
      ["description", "--code-block-description-color"],
    ];
    for (const [key, token] of tokens) {
      const value = colour[key];
      if (value) container.style.setProperty(token, value);
    }
  }

  /**
   * The action set actually rendered: `config.actions` plus the `copy` / `editable`
   * shorthands. A shorthand never duplicates a type the caller already declared, so an
   * explicit action keeps its own label and handler. Built-in behaviour is wired in
   * `#runAction`; the shorthand's `onClick` is inert because there is nothing to report.
   */
  #actions(): iCodeBlockAction[] {
    const list = [...(this.config.actions ?? [])];
    const has = (type: iCodeBlockActionType) => list.some((entry) => entry.type === type);
    const inert = () => undefined;

    if (this.config.copy && !has("copy")) list.push({ type: "copy", onClick: inert });

    // Read-only wins over every source of editing: neither the shorthand nor a declared
    // `edit`/`save` can make the panel writable when the caller locked it. Copy still shows.
    if (this.config.readonly) return list.filter((entry) => entry.type !== "edit" && entry.type !== "save");

    if (this.config.editable) {
      if (!has("edit")) list.push({ type: "edit", onClick: inert });
      if (!has("save")) list.push({ type: "save", onClick: inert });
    }

    return list;
  }

  #runAction(event: MouseEvent, button: HTMLButtonElement): void {
    event.preventDefault();

    const type = button.dataset.action as iCodeBlockActionType | undefined;
    const action = this.#actions().find((entry) => entry.type === type);
    if (!type || !action || !button.closest("figure")) return;

    const figure = button.closest("figure") as HTMLElement;
    const code = (figure.querySelector("code") ?? null) as HTMLElement | null;
    const panel = (figure.querySelector("pre") ?? null) as HTMLElement | null;

    if (type === "edit" && code) {
      code.contentEditable = "true";
      figure.classList.add("editing");
      code.focus();
    }

    if (type === "save" && code) {
      const committed = (code.textContent ?? "").replace(/\s+$/, "");
      code.textContent = committed;
      code.contentEditable = "false";
      figure.classList.remove("editing");
    }

    const value = code?.textContent ?? "";

    if (type === "copy") {
      // Clipboard access is async and can be denied; a click must not throw either way.
      const clipboard = navigator.clipboard;
      if (clipboard) void clipboard.writeText(value).catch(() => undefined);
    }

    const context: iCodeBlockActionContext = {
      action: type,
      element: code,
      parentElement: figure,
      value,
      label: action.label,
      language: panel?.dataset.language,
      index: Array.from(figure.parentElement?.children ?? []).indexOf(figure),
      button,
      event,
    };

    // A handler may be async (persist the edited source); a rejection belongs to the caller.
    const outcome = action.onClick(figure, context);
    if (outcome) void outcome.catch(() => undefined);
  }
}
