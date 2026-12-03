# TASK — demo page split (A) + English documentation sweep (B)

Band: **Framework + Demo** (`packages/AGENTS.md` → `examples/demo/AGENTS.md`).
Logbook card: `.guidance/project/STATUS.md` §1 _"Next — English everywhere, starting with demo copy (B1)"_.
Status: **Part A landed** (5 batches, `pages/<Route>/{controller,view,config}` on `Base/`); **B1
landed** (`docs(demo)` @ 94537ab — demo copy + fixtures translated, inventory grep 0). Internal tiers
B2–B4 (docs/generator, package JSDoc, orchestrator) **deferred per owner** — visible sweep done.

Two parts, separate commits on purpose: **A** restructures the demo source (5 batches, rendered
output unchanged); **B** converts every Indonesian string still in the tree to English —
comments, docs, and sample data alike (5 tiers).

# Part A — page structure

## Why

`examples/demo/src/pages` mixes three jobs in one file per route: the controller class, the DOM
assembly, and the string/config literals. The same docs shape (sidebar + `Display · Usage · API`
tab) is then re-implemented per route, and the duplication is now copy-paste, not resemblance:

| Duplicate                                                      | Where                                                                                         |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `WIDE` + `openTiers()` — byte-identical                        | `pages/docs-panels.ts`, `form/panels.ts`                                                      |
| `mountMain()` — tab + 3 panels + "append after the tab exists" | `pages/kitchen.ts:32`, `pages/form.ts:31`, `pages/icons.ts:~120`                              |
| `#shell` + `releaseBuilders` lifecycle                         | `pages/kitchen.ts:81`, `pages/form.ts:82`, `pages/icons.ts:~140`                              |
| `renderMarkdown()` (two versions)                              | `pages/docs-panels.ts:33`, `form/panels.ts:25`, `pages/icons.ts:22`                           |
| sidebar `menu` + config block                                  | `mountSidebar` (kitchen), `mountFormSidebar`, `pages/modules.ts`                              |
| `section()` / `table()` local helpers                          | `pages/getting-started.ts:27`, `pages/data-binding.ts:17`, `apiPanel` tables                  |
| dead code in the toolkit                                       | `pages/docs-panels.ts` — `targetColumn`, `targetWide`, `isCbx` computed, `wide` commented out |

Reference for the _layering_ (not the code): `AIO-GAS-CMS/src-client/pages` — base controller,
one view factory, config defaults, thin controllers. **Not** the monolith: that factory is 1169
lines. Here the factory is split per page.

## Invariant

**Rendered output must not change.** This is a move/split, not a redesign. Every route must paint
the same nodes, in the same order, from the same builders.

## Target tree

PascalCase folder = the page, same precedent as `src/ColorTheme/ColorTheme.engine.ts`.

```
src/pages/
  Base/
    Page.ts            abstract controller: #shell · onReady · onDestroy(releaseBuilders)
    View.ts            docs primitives: mountSidebar · mountTabs · renderMarkdown · factList · rowsTable · section
    config.ts          TAB_MENU · TAB_CONFIG · MENU_CONFIG · WIDE · PreviewConfig defaults
  Kitchen/
    Kitchen.config.ts  TOOLKIT_SKIP · TOOLKIT_CHOICES · labels · tab config · toolkit debounce
    Kitchen.model.ts   ← src/docs.ts (pure view-model; `install.test.ts` imports `installOf` from it)
    Kitchen.view.ts    ← pages/docs-panels.ts (previewPanel · usagePanel · apiPanel · sidebar)
    Kitchen.controller.ts ← pages/kitchen.ts
  Form/
    Form.config.ts
    Form.view.ts       ← src/form/panels.ts
    Form.controller.ts ← pages/form.ts
  Icons/ Modules/ DataBinding/ Product/ Article/ GettingStarted/   (same three files)
```

Untouched: `src/form/topics.ts`, `src/form/schema.ts` (data + contract, `form-docs.test.ts`
imports them), `src/manifest.ts`, `src/readme.ts`, `src/modules.ts`, `src/states.ts`, `src/dom.ts`,
`src/shell.ts`, `src/theme-switcher.ts`, `src/ColorTheme/**`.

## Base contracts

```ts
// Base/Page.ts
export abstract class Page implements iPageController {
  #shell: HTMLElement | null = null;
  abstract onPrepare(ctx: iPageContext): Promise<iPageContent | void>;
  onReady({ shell }: iPageReadyContext): void;   // stores
  onDestroy(): void;                             // releaseBuilders(#shell)
}

// Base/View.ts
interface iNavLeaf  { label: string; href: string; className?: string }
interface iNavGroup { label: string | null; children: iNavLeaf[] }   // null = flat list (#modules)

mountSidebar(host, build, { brand, groups, swallow }): void
  // swallow(href) is the "brand has no destination" predicate:
  //   kitchen `href === "kitchen"` · form `href === "form"` · modules `!href.includes("/")`
  // a labelled group opens its submenu once after mount, only at >= 901px (the current openTiers)

mountTabs(host, build, { eyebrow, title, description, usage, api, onDisplay?, config? }): void
  // builds the tab, then calls onDisplay(panelDisplay, build) AFTER the tab is in the document
  // — the only reason kitchen/form/icons each hand-roll this today

renderMarkdown(host, build, source, parts?): void   // parts → markdown `outline.parts` variant
factList(fields) · rowsTable(headers, rows) · section(title, summary?, ...children)
```

A page's `*.config.ts` holds the literals a caller would change: page head title/meta, tab labels,
tab builder config, component config passed to `build`. A rule of thumb, not a quota: if a page has
two such literals it has a config file.

## Batches

One commit per gate. Claim the row on `.guidance/project/AGENTS.md` before batch 1 (band
`Framework`, scope `examples/demo/src/**`), and keep it `active` until batch 5 lands.

1. **Base + Kitchen.** Create `Base/`. Move `pages/docs-panels.ts` → `Kitchen/Kitchen.view.ts`,
   `pages/kitchen.ts` → `Kitchen/Kitchen.controller.ts`, `src/docs.ts` → `Kitchen/Kitchen.model.ts`
   (update `install.test.ts`), extract `Kitchen.config.ts`. Delete the toolkit dead code. Capture
   the render baseline first (below). Gate: `npm run check`.
2. **Form.** `src/form/panels.ts` → `Form/Form.view.ts`, `pages/form.ts` → controller, add config.
   Gate: `npm run check`.
3. **Icons + Modules.** Both are docs-tab routes and should collapse onto `mountTabs` /
   `mountSidebar`; `Modules` is the flat-list case (`label: null`). Gate: `npm run check`.
4. **DataBinding + Product + Article + GettingStarted.** Thin pages: controller + view + config;
   `section()`/`table()` come from `Base/View.ts`. Product and Article keep `shellPage` + their own
   view — they are **not** forced into `mountTabs`. Gate: `npm run check`.
5. **Wiring + docs.** Update `src/main.ts` imports; update `examples/demo/AGENTS.md` lines that
   name `src/form/panels.ts` and `src/pages/form.ts`; refresh the logbook card. Gate:
   `npm run verify` (once, ~54 s) + `npm run build:demo`.

## Proof of render (§16)

Output is supposed to be identical, so the proof is a comparison, not a screenshot alone.

1. Before batch 1, capture a baseline from `npm run dev:demo`: for each of the 8 routes
   (`#getting-started`, `#modules`, `#data-binding`, `#kitchen`, `#icons`, `#product`, `#article`,
   `#form`) record — tab panel count, mounted builder count (the `__app` handle in `main.ts`), and
   one screenshot into `temp/refactor-probe/` (scratch, deletable).
2. After each batch, re-run the same capture and diff the numbers. Any delta is a bug in the move,
   not an improvement.
3. Kitchen sizes: also step `#kitchen/accordion` (variants + toolkit rebuild) and `#kitchen/footer`
   (stage/containing-block path) — the two rows with the most state.

## Done when

- `grep -rc "openTiers\|function renderMarkdown" examples/demo/src` finds **one** of each, in `Base/`.
- No `pages/*.ts` file mixes a controller class with DOM assembly; every route is
  `<Route>.controller.ts` + `<Route>.view.ts` + `<Route>.config.ts`.
- No file grows past ~250 lines except `Kitchen/Kitchen.view.ts` (the live toolkit is genuinely big;
  461 lines today minus dead code).
- Baseline diff empty; `npm run verify` green; the claim row dropped and the logbook card closed.

## Out of scope

- Any visual/CSS change (`src/style.css`, component sheets). Phase 3 of the docs shell.
- Framework packages (`packages/**`). This touches the demo only.
- Moving `src/form/topics.ts` / `schema.ts`, or rewriting the README-driven panel logic.
- A generic `docsRoute(source)` abstraction with a source parameter — deliberately skipped: two
  sources today (manifest, form topics) and a third (modules) with a different shape. Revisit only
  if a fourth docs source appears.

## Stop conditions

- If `mountTabs` needs a seventh option to fit a route, that route keeps its own view.
- If a batch's baseline diff is not empty and the cause is not found in one pass, revert the batch
  and report instead of pushing a "close enough" render.

# Part B — English everywhere

Rule it enforces (root `AGENTS.md`): _answer in Bahasa Indonesia; repo artifacts (code, comments,
docs, copy) stay English._ Chat is Indonesian; the tree is not. Today the tree is mixed.

**No carve-out for sample data.** A fixture in Indonesian does not stay "because it is realistic":
the next agent reads the tree, treats what it finds as the house voice, and starts writing new
documentation in Indonesian. The demo has to be English top to bottom, payload included.

## Inventory (measured 2026-12-03)

Regex used per file: `\b(yang|untuk|dengan|tidak|belum|sudah|gagal|memuat|dipakai|halaman|komponen|
tampil|adalah|atau|dari|karena|bisa|jadi|dalam|ditambahkan|kosong|semua|apakah|yaitu|tersebut|
hanya|masih)\b` — a hit means "a human sentence in Indonesian", not a keyword.

| Scope                            | Files | Hit lines | Class                                                               |
| -------------------------------- | ----- | --------- | ------------------------------------------------------------------- |
| `packages/**/*.ts` (no `dist/`)  | 53    | 613       | **B3** comments + JSDoc                                             |
| `examples/rajutan/**`            | 34    | 389       | **B4** `src/content/**` site copy + `draft/**` scratch              |
| `examples/gallery/**`            | 11    | 154       | **B5** `src/content/copy.md` — a portfolio, authored not mechanical |
| `orchestrator/**`                | 7     | 95        | **B4** (comments first, then generator copy)                        |
| `docs/generator/*.md`            | 2     | 81        | **B2** documentation                                                |
| `examples/demo/src/**/*.ts`      | 9     | 52        | **B1** docs copy + fixtures — both convert                          |
| `scripts/**`, `docs/releases/**` | 0     | 0         | already English                                                     |

`releases/` is the immutable branch worktree, `temp/` is scratch, `node_modules/` and any `dist/`
are build output: none are edited. A `dist/` file that holds Indonesian is fixed by fixing its
source and rebuilding, never by patching the artefact.

The one thing that stays verbatim is a **quote**: a sentence attributed to a third party (a press
line, a client testimonial). Translate the surrounding prose, mark the quote as a quote.

## Tiers

- **B1 — demo: copy and fixtures.** 9 files, 52 hits. Documentation copy (`docs.ts` `summary` /
  `limits`, tab `description` / `eyebrow`, `stateBlock` titles in `product.ts` / `article.ts`, stage
  notes and toolkit labels in `docs-panels.ts`, `TIER_*` in `manifest.ts:23-24`) **and** the sample
  payload (`manifest.ts` travel / carousel / FAQ / article rows, `form/schema.ts` labels and
  placeholders). The payload is prose, not machine data: write plausible English of similar length
  and re-check card / slide overflow. **Run after A batch 4**, because both touch `pages/*.view.ts`.
- **B2 — `docs/generator/`.** `apps-script-integration.md` (58), `presentation0.md` (23). Docs only,
  no gate; Generator band, so claim that row when it starts.
- **B3 — package comments + JSDoc.** 53 files, 613 lines. Mechanical but large: one sub-batch of
  ~8 files per commit, `npm run check` per sub-batch. **Caveat:** `scripts/api.mjs` reads JSDoc —
  if a description is extracted into an API artefact, regenerate it in the same commit. Confirm
  which artefact before the first sub-batch, not after.
- **B4 — `orchestrator/` + `rajutan/`.** Comments and generator copy first; then
  `rajutan/src/content/**` site copy. `rajutan/draft/` is scratch: if no build references it,
  deleting it beats translating it.
- **B5 — `gallery/src/content/copy.md`.** A portfolio's own voice, 154 hits. This is authoring, not
  a sweep: draft it, show the owner the English before committing. Last, so the mechanical tiers
  land first.

## Method

- Translate prose, never identifiers: class/function/option/token/`data-*`/CSS names, JSON keys and
  file paths stay byte-identical. A rename is a different task with different gates.
- Preserve meaning and length-budget: a JSDoc line that says _why_ keeps saying _why_, not a
  restatement of the code. A slide title that fit in 24 characters fits in the English too.
- No behaviour change. B3/B4 comment batches touch no executable line; B1 changes strings only.
- **Proof per batch:** re-run the inventory `grep` scoped to the batch's paths and expect **0**
  hits — there is no fixture exemption any more.
- **B1 proof of render** is inverted: the rendered text is _supposed_ to change. Screenshot each
  route, check the new strings read naturally and that no card, slide, table cell or toolkit label
  overflows.

## Done when

- The inventory `grep` returns 0 hits across `examples/**`, `packages/**`, `orchestrator/**`,
  `docs/**` — the only remaining hits are `releases/`, `temp/`, `dist/`, `node_modules/` and
  marked third-party quotes.
- No new Indonesian string can be introduced silently: the same regex is cheap enough to keep in
  `scripts/` (out of scope here, a candidate follow-up: a `lint:lang` gate).
- Every batch committed with its gate; `npm run verify:pkgs` once at the end of B3.

## Stop conditions

- A "translation" that changes a public name (option key, token, `data-*`) — stop, revert the line.
- A sentence quoted from a press article or a client testimonial: keep it, translate around it.
- A fixture whose English no longer fits its container (a slide, a card, a nav label): change the
  English, not the layout — layout work belongs to a CSS batch.
- B3 growing past ~15 files per session: hand off with the inventory table rather than a half-read
  tree.
