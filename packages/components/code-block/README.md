# Code Block (`@aio-ui/code-block`)

One or more light "paper" panels holding source text: an optional pill caption, then `pre > code`.
The source is written with `textContent`, so a snippet that contains markup is printed and never
parsed.

**The builder is an element factory.** It assembles the markup below, and `CodeBlock.css` only
targets those classes and tokens. The CSS therefore behaves like a plain CSS library: the same
nesting and class names written by hand are styled identically. Customise it by overriding a
selector, or retheme it without touching markup by redeclaring a `--app-*` token on an ancestor
(or one `--code-block-*` token for this component only).

<!-- install:begin -->

## Install

Version — `0.3.1` (tag `v0.3.1`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.3.1/aio-ui-code-block-0.3.1.tgz

CDN (ES module, no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.1/packages/components/code-block/dist/index.js`
Stylesheet — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.1/packages/components/code-block/dist/CodeBlock.css`

<!-- install:end -->

## Payload

```ts
{ code: "const app = new AioApp({ container: \"#app\" });", label: "ts · mount", language: "ts" }
```

Accepted shapes:

| Shape                                       | Result                              |
| ------------------------------------------- | ----------------------------------- |
| `{ code, label?, description?, language? }` | one block                           |
| `{ blocks: [ … ] }`                         | several labelled blocks in one call |
| `[…]`                                       | bare array of the records above     |
| `"…"`                                       | source only, no caption             |
| `{}` / `null` / `undefined`                 | nothing renders                     |

`normalizePayload()` is the only place that decides this, and it is exported so the contract is
testable without a DOM. `language` is written to `data-language` on the `pre`; this sheet does
not highlight anything, it only reserves the hook a highlighter would use.

## Config

| Option       | Default      | Meaning                                                                                      |
| ------------ | ------------ | -------------------------------------------------------------------------------------------- |
| `selectors`  | see defaults | Per-key tag/class override                                                                   |
| `themeId`    | `"default"`  | Passed through to the theme                                                                  |
| `namespace`  | `null`       | Prefix for generated ids                                                                     |
| `actions`    | `[]`         | Action buttons under every panel; empty keeps it read-only                                   |
| `copy`       | `false`      | Shorthand: a built-in `Copy` on every panel; combines with `editable`                        |
| `editable`   | `false`      | Shorthand: `Edit` swaps to `Save` while editing; combines with `copy`                        |
| `readonly`   | `false`      | Locks the panel: no `Edit`/`Save` is rendered and the source stays `contenteditable="false"` |
| `appearance` | `"normal"`   | `normal \| compact` — `compact` is a tighter panel for a short one-line source               |
| `color`      | `{}`         | Per-part colour overrides: `{ label?, block?, code?, description? }`                         |

The action row is anchored to the top-right corner of the `pre.paper` panel (padding `0.25em`) —
a caption above never drags it up. It is **hidden by default** and fades in on hover or keyboard
focus (and stays visible while editing). Under `compact` (meant for short one-line sources) the
buttons stack **vertically** with tighter padding.

### Actions

Same shape as an input field's action set: the callback **is** the emitter, there is no
event name to learn.

Two shorthands turn the common cases on without listing actions:

```ts
const block = new CodeBlockBuilder({ copy: true, editable: true });
```

`editable` behaves like an `input` control: only `Edit` shows, and `Save` replaces it while the
panel is being edited. `copy` and `editable` can be combined; a type already present in
`actions` wins, so the shorthand never duplicates a button you configured yourself.

```ts
const block = new CodeBlockBuilder({
  actions: [
    { type: "copy", onClick: (_panel, { value }) => navigator.clipboard.writeText(value) },
    { type: "edit", onClick: () => undefined },
    {
      type: "save",
      label: "Simpan",
      onClick: (panel, { value, index }) => persist(panel.dataset.id, value, index),
    },
  ],
});
```

| Type     | Built-in behaviour per panel                                             | Default label |
| -------- | ------------------------------------------------------------------------ | ------------- |
| `copy`   | Copies the panel's text with `navigator.clipboard`                       | `Copy`        |
| `edit`   | Sets `contentEditable="true"` on `<code>`, adds `.editing` on `<figure>` | `Edit`        |
| `save`   | Writes the text back, trims trailing blank lines, locks again            | `Save`        |
| `custom` | Nothing — only `onClick` runs                                            | `Run`         |

`onClick(parentElement, context)` receives `parentElement` (the `<figure>`) and a context with
`action`, `element` (the `<code>`), `value`, `label?`, `language?`, `index`, `button`, `event`
— the same vocabulary as `iInputActionContext`. A returned promise is awaited only far enough
to swallow its rejection: a failing save never breaks the click.

An action may also carry `icon` — a glyph class list such as `"copy file"` (the `icon` class is
appended when missing), rendered as `<i class="copy file icon" aria-hidden="true">` before the
label. With no `label` the button is **icon-only**; its `title` falls back to the default type
name so hover and assistive tech still name it.

Editing is an attribute, not a swapped control: `edit` flips `contentEditable` on the panel's
`<code>`, `save` commits through `textContent`. Source that looks like markup is therefore
still printed, never parsed.

## Nodes

| Key                                      | Default tag  | Class / note                   |
| ---------------------------------------- | ------------ | ------------------------------ |
| `@container`                             | `div`        | `code-block` — holds all       |
| `@container>figure`                      | `figure`     | `frame` — one block            |
| `@container>figure>label`                | `figcaption` | `label`, only if set           |
| `@container>figure>block`                | `pre`        | `paper` — the panel            |
| `@container>figure>block>source`         | `code`       | `body` — the text              |
| `@container>figure>block>actions`        | `div`        | `actions` — only if configured |
| `@container>figure>block>actions>copy`   | `button`     | `copy`                         |
| `@container>figure>block>actions>edit`   | `button`     | `edit`                         |
| `@container>figure>block>actions>save`   | `button`     | `save`                         |
| `@container>figure>block>actions>custom` | `button`     | `custom`                       |

### Structure

One `figure` per block; `figcaption` is omitted when there is no label. The action row lives
**inside** the `pre.paper`, so it aligns to the panel's corner with `position: absolute` and
never has to fight the caption above it.

```html
<div class="code-block">
  <figure class="frame">
    <figcaption class="label">ts · mount</figcaption>
    <pre class="paper">
      <code class="body">const app = new AioApp({ container: "#app" });</code>
      <div class="actions"><button class="copy">Copy</button></div>
    </pre>
  </figure>
</div>
```

## Tokens

Only the per-part colours are component tokens, declared once on `:root, [data-theme]` in
`CodeBlock.css`. `config.color` writes them on the root, and `@aio-ui/markdown` reuses the mono
stack for its fences.

| Token                            | Derives from                      | Used for             |
| -------------------------------- | --------------------------------- | -------------------- |
| `--code-block-label-color`       | `--app-text-on-primary`           | Caption text         |
| `--code-block-text-color`        | `--app-text-color`                | Panel text           |
| `--code-block-code-color`        | `--code-block-text-color`         | Source text          |
| `--code-block-description-color` | `--app-text-accent-color`         | Prose note           |
| `--code-block-font-family`       | literal `ui-monospace, monospace` | Panel and fence type |

Everything else reads the `--app-*` contract directly, each with a literal fallback: the panel is
a `10%` wash of `--app-primary-color` over `--app-surface-strong` (the `.lite` variant uses
`--app-accent-color`), the caption is `--app-primary-color`, and radius, padding and type come
from `--app-component-border-radius`, `--app-padding-component` and `--app-font-size-sm` /
`-xs`. A theme retunes the block with no `--code-block-*` override.

## Wiring checklist

1. Add `"code-block"` to `iBuilderRegistry` in `packages/core/src/types/registry.ts`.
2. Add a loader for `@aio-ui/code-block` to the host's asset map.
3. Add a `stylesheet` loader for `@aio-ui/code-block/CodeBlock.css`.
4. List it in the host's route plan: `registerModule(components, [{ route, components: ["code-block"] }])`.
