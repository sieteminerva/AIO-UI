# Diagram (`@aio-ui/diagram`)

A diagram rendered from a source language: file trees as DOM, sequence / flowchart / Gantt as
SVG. The parsers are this package's own (`./Diagram.engine.ts` and `./engines/*`) with zero
external dependencies; the builder routes an AST to a renderer and is the only place that
creates DOM or SVG elements. All source text is written with `textContent` and text nodes, so
a document containing `<script>` prints it instead of running it.

It is a Markdown extension as much as a component: `@aio-ui/markdown` delegates a fence whose
language names a diagram to this builder.

<!-- install:begin -->
## Install

Version — `0.3.2` (tag `v0.3.2`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.3.2/aio-ui-diagram-0.3.2.tgz

CDN (ES module, no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.2/packages/components/diagram/dist/index.js`
Stylesheet — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.2/packages/components/diagram/dist/Diagram.css`
<!-- install:end -->

## Install

```ts
import { DiagramBuilder } from "@aio-ui/diagram";
import "@aio-ui/diagram/Diagram.css";
```

## Payload

| Field   | Type                                                       | Meaning                                            |
| ------- | ---------------------------------------------------------- | -------------------------------------------------- |
| source  | `string`                                                   | The diagram source. Required.                      |
| type    | `"file-structure" \| "sequence" \| "flowchart" \| "gantt"` | Per-instance override of `config.type`.            |
| caption | `string`                                                   | Printed as `<figcaption class="diagram-caption">`. |

A bare string is accepted as `{ source }`. With neither `type` nor `config.type`, the first
line decides: `sequenceDiagram`, `graph TD` / `flowchart LR`, `gantt`, else the indentation
tree.

## Config

| Key       | Type                                   | Default                                                               |
| --------- | -------------------------------------- | --------------------------------------------------------------------- |
| type      | `DiagramType`                          | auto-detected from source                                             |
| copy      | `boolean`                              | `true` — Copy on the source panel                                     |
| editable  | `boolean`                              | `false` — show the source under the drawing                           |
| readonly  | `boolean`                              | `true` — source is display-only; `false` edits and re-renders on Save |
| selectors | `Record<string, { tag?, className? }>` | `figure.diagram` / `figcaption.diagram-caption`                       |
| themeId   | `string`                               | `"default"`                                                           |
| namespace | `string \| null`                       | `null`                                                                |

## Supported syntax

| Type             | Declaration                 | Example line                         |
| ---------------- | --------------------------- | ------------------------------------ |
| `file-structure` | none (indent 2 or 4 spaces) | `src/`, `  Diagram.ts # the builder` |
| `sequence`       | `sequenceDiagram`           | `A->>B: request`, `B-->>A: reply`    |
| `flowchart`      | `graph TD` / `flowchart LR` | `A[Start] -->\|yes\| B{Ready?}`      |
| `gantt`          | `gantt`                     | `Parser AST : 0, 35`                 |

## Nodes

```
figure.diagram.diagram--<type>
├─ ul.diagram-tree / svg.diagram-svg
└─ figcaption.diagram-caption   (only when `caption` is set)
```

## Tokens

`--diagram-gap`, `--diagram-surface`, `--diagram-border-color`, `--diagram-text-color`,
`--diagram-muted-color`, `--diagram-accent-color`, `--diagram-font-size`, `--diagram-radius` —
all derived from the host's `--app-*` tokens, so light and dark mode follow the theme.

## Wiring checklist

- Register `"diagram"` in the host loader map (module + `Diagram.css`).
- A Markdown host needs nothing beyond this package: the fence delegation ships in
  `@aio-ui/markdown`.
