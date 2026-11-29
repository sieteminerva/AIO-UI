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

Version — `0.2.9` (tag `v0.2.9`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.2.9/aio-ui-code-block-0.2.9.tgz

CDN (ES module, no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.9/packages/components/code-block/dist/index.js`
Stylesheet — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.9/packages/components/code-block/dist/CodeBlock.css`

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

| Option       | Default      | Meaning                                                                        |
| ------------ | ------------ | ------------------------------------------------------------------------------ |
| `selectors`  | see defaults | Per-key tag/class override                                                     |
| `themeId`    | `"default"`  | Passed through to the theme                                                    |
| `namespace`  | `null`       | Prefix for generated ids                                                       |
| `actions`    | `[]`         | Action buttons under every panel; empty keeps it read-only                     |
| `appearance` | `"normal"`   | `normal \| compact` — `compact` is a tighter panel for a short one-line source |
| `color`      | `{}`         | Per-part colour overrides: `{ label?, block?, code?, description? }`           |

### Actions

Same shape as an input field's action set: the callback **is** the emitter, there is no
event name to learn.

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

Editing is an attribute, not a swapped control: `edit` flips `contentEditable` on the panel's
`<code>`, `save` commits through `textContent`. Source that looks like markup is therefore
still printed, never parsed.

## Nodes

| Key                                | Default tag  | Class / note                   |
| ---------------------------------- | ------------ | ------------------------------ |
| `@container`                       | `section`    | `code-block` — holds all       |
| `@container>figure`                | `figure`     | `frame` — one block            |
| `@container>figure>label`          | `figcaption` | `label`, only if set           |
| `@container>figure>block`          | `pre`        | `paper` — the panel            |
| `@container>figure>block>source`   | `code`       | `body` — the text              |
| `@container>figure>actions`        | `div`        | `actions` — only if configured |
| `@container>figure>actions>copy`   | `button`     | `copy`                         |
| `@container>figure>actions>edit`   | `button`     | `edit`                         |
| `@container>figure>actions>save`   | `button`     | `save`                         |
| `@container>figure>actions>custom` | `button`     | `custom`                       |

### Structure

One `figure` per block; `figcaption` is omitted when there is no label.

```html
<section class="code-block">
  <figure class="frame">
    <figcaption class="label">ts · mount</figcaption>
    <pre class="paper"><code class="body">const app = new AioApp({ container: "#app" });</code></pre>
  </figure>
</section>
```

## Tokens

Declared once on `:root, [data-theme]` in `CodeBlock.css`. The two base colours are **literal on
purpose**: a code block is dark paper in light and dark mode alike, so deriving them from
`--app-surface-*` would turn it into a second card that inverts with the theme. Only the radius
joins the app contract.

| Token                                  | Derives from                      | Used for                 |
| -------------------------------------- | --------------------------------- | ------------------------ |
| `--code-block-background`              | literal `#14100c`                 | Panel surface            |
| `--code-block-text-color`              | literal `#e9e2d8`                 | Source text              |
| `--code-block-label-color`             | literal `rgba(233,226,216,.62)`   | Caption text             |
| `--code-block-radius`                  | `--app-component-border-radius`   | Panel corner radius      |
| `--code-block-padding`                 | literal `0.9rem 1rem`             | Panel inner spacing      |
| `--code-block-font-family`             | literal `ui-monospace, monospace` | Source and caption type  |
| `--code-block-font-size`               | literal `0.72rem`                 | Source text size         |
| `--code-block-line-height`             | literal `1.5`                     | Source line spacing      |
| `--code-block-label-font-size`         | literal `0.68rem`                 | Caption size             |
| `--code-block-label-letter-spacing`    | literal `0.08em`                  | Caption tracking         |
| `--code-block-gap`                     | literal `0.5rem`                  | Distance between blocks  |
| `--code-block-label-gap`               | literal `0.35rem`                 | Caption to panel         |
| `--code-block-action-color`            | literal `rgba(233,226,216,.7)`    | Action button text       |
| `--code-block-action-hover-color`      | literal `#e9e2d8`                 | Action button on hover   |
| `--code-block-action-background`       | literal `rgba(233,226,216,.08)`   | Action button fill       |
| `--code-block-action-hover-background` | literal `rgba(233,226,216,.16)`   | Action button hover fill |
| `--code-block-action-padding`          | literal `0.3rem 0.6rem`           | Action button padding    |
| `--code-block-action-gap`              | literal `0.35rem`                 | Spacing between buttons  |
| `--code-block-action-radius`           | `calc(--code-block-radius * .5)`  | Action button corner     |
| `--code-block-edit-outline`            | literal `1px solid rgba(…,.45)`   | Hairline while editing   |

## Wiring checklist

1. Add `"code-block"` to `iBuilderRegistry` in `packages/core/src/types/registry.ts`.
2. Add a loader for `@aio-ui/code-block` to the host's asset map.
3. Add a `stylesheet` loader for `@aio-ui/code-block/CodeBlock.css`.
4. List it in the host's route plan: `registerModule(components, [{ route, components: ["code-block"] }])`.
