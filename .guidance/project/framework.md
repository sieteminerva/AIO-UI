# Framework — status (`packages/**`, `examples/demo/**`)

Band rules: `packages/AGENTS.md` → `examples/demo/AGENTS.md`.
Why / stages: `.guidance/plan-framework.md`. Engineering rules:
`docs/framework/COMPONENT-CONVENTIONS.md`. Index: `STATUS.md`.

## Active (max 3)

| #   | Task                     | State       | Gate                                                                                                                    |
| --- | ------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | Theme console view (fab) | shipped     | view composed, gate green, follow-up list cleared 2026-11-29 (`6ace4d2`, batch 39)                                                       |
| 2   | Inspect surface (b43)    | in progress | `inspect()` + `inspectPage()` green; open: dead relay removal, `#cleanupMap` reset                                      |
| 3   | Colour tokens (b82–b94)  | shipped     | T1–T5 shipped in v0.2.6 → `packages/styles/TASK.md`; open: owner taste pass                                             |

## Landed (newest first)

- **g69 (2026-12-10)** — `@aio-ui/icons` shipped no `*.css.d.ts` (`files` listed only the sheets), so
  every consumer kept `// @ts-ignore` on the two icon imports; `build-pack.mjs` now adds a
  stylesheet's declaration to `files`. `FieldTypes.textarea` gained `value`, so `content.value`
  seeds the control. `@aio-ui/tab` puts every menu position above the body below 768px and folds
  everything past `maxMenuItems` (4) into a `…` popover with ellipsized labels.
  `npm run verify` → 109 files / 1290 pass / 1 skip. → `5ed9fbc`
- **v0.3.3 (2026-12-10)** — flat CDN layer + `@aio-ui/icons` (CSS only, 114 glyphs + 7 flags) in
  one tag. 40 packages, mode B, layer 1.43 MB, 121 sidecars copied beside their sheets and audited
  by `scripts/probe-parts.mjs`, `check:live` 9/9. `main` @ `877447d`, tag @ `b513f44`.
  → `docs/live-cdn-repo.md` §2.0 · `docs/releases/v0.3.3.md`
- **v0.3.2 (2026-12-06)** — `@aio-ui/diagram` debuts; 39 packages bumped whole-family, mode B
  1.51 MB, `imgs/` 121 links (incl. the 7 flag glyphs), `check:live` 7/7, `release.test.ts`
  17 pass / 1 skip. Tag `v0.3.2` @ `5f6a7bc`, `main` @ `74bc253`. Also closed the 13 open tests
  (colour literal, Header assertions, release layout). → `docs/releases/v0.3.2.md`
- **b114 (2026-12-01)** — `code-block` reads the `--app-*` contract directly (the token block shrank
  30 → 5: the four `config.color` knobs + the mono stack Markdown reuses); the dropdown mirrors
  the picked option's glyph into the closed control (`@dropdown>icon`, one `glyph()`/`glyphClass()`
  pair for menu, badge and control, `nowrap` so the glyph can never wrap the search box); seven
  flag glyphs ship in `flags.css` and the demo language dropdowns use them; module-loader's host
  importer is marked `@vite-ignore`. The pending visual pass rides along — the compact accordion's
  hover edge is an inset shadow, not a border (a border shifted the row 2px under the pointer).
  Proof: `npm run verify` → 1167 pass / 1 skip; forced `:hover` with transitions off → row height
  35.39px, delta 0.
- **v0.2.9 (2026-11-28)** — the b112/b113 tree reaches the CDN without touching `v0.2.8`
  (jsDelivr had already served it, `immutable`): 38 packages bumped whole-family, `imgs/` carries
  112 links, `min.css` 163.4 kB. `config.minHeight` now reads on the form root (`01a6b9b`);
  package `install` blocks moved `0.2.6` → `0.2.9` (`release-doc --readme`), catalogue regenerated.
  Proved: `verify:pkgs` → green, `sha256sum -c` 46/46 OK, `release.test.ts` 17 pass / 1 skip,
  `check:live` 7/7. → `docs/releases/v0.2.9.md`
- **b112 + b113 (2026-11-27)** — icon channel split: `src/icon.css` is gone, the `<i>` behaviour
  lives in `src/components.css`, `icons.css` is links only (112 glyph files, `close`→`cross`,
  right arrows are mirrors). Input contract: `iFieldNode` replaced `AnyInputSchema` (`iFieldSeed`
  is the builder's loose door) and the Apps Script note is public — `iAppsScriptFieldNode`,
  `range` = a named range on the chooser types only, `config.sheet|cell|skipped` = storage.
  Tab: button↔panel share one id pair, `onTabChanged`/`onContentLoaded` are fed, `active` falls
  back to tab 1, one `btn-label` (the record's `title` is the tooltip). `copy` copies a
  one-control scope's value; `Form.config.minHeight` writes `--form-min-height` (it used to write
  to the never-rendered `@container`). Commits `f7fda8a` `bb5d1e3` `b54b525` `56b32ca`.

## Next

- **`v0.3.4` — the three g69 fixes have to be published.** `@aio-ui/icons` now carries its two
  `*.css.d.ts` in the tarball; `@aio-ui/input` seeds a textarea from `content.value`; `@aio-ui/tab`
  has the phone strip + `…` overflow. Until the tag moves, a consumer keeps `// @ts-ignore` on the
  icon sheets and the CMS keeps `ClientUtils.seedTextareas`. → `5ed9fbc`
- **Flat layer + `@aio-ui/icons`: published.** `v0.3.3` (2026-12-10) carries both — the layer is
  one module per specifier plus `css/packages/**` with a sheet's linked files beside it, and the
  glyphs are their own CSS-only package. `check:live` 9/9. The rule, the traps that cost time and
  the flat tree: `docs/live-cdn-repo.md` §2.0 + §8. This band has nothing queued.
- **Generator wizard — phase 6.** The published-site edit is proved (g64); the wizard still calls
  `sheet` + `deploy` instead of `site` / `authorizeUrl` / `verify`.
  → `.guidance/project/generator.md`
- **`@aio-ui/header` — follow-ups.** Package, `appearance` shapes, the two ink doors and the
  family bump to `0.2.7` are all shipped. Open: a demo control for `appearance`, a browser number
  for the three new shapes, and a `selectors[key].color` rollout check on the other sheets.
  → `packages/components/header/TASK.md`
- **Colour tokens after v0.2.6** — T1–T5 shipped (b95). Only the **T3 taste pass** is open
  (owner reviews colours; taste, not algorithm), plus a picker-upward re-check when a tab is
  visible. Restore tag `color-pre-full-2026-11-25` (547973e). → `packages/styles/TASK.md`
- **`examples/rajutan` own commit** — its two class-sheet files are edited but not committed there.
- **v0.2.7 migration note — shipped.** The note lists the PascalCase sheet swap (`Input.css`,
  `Dropdown.css`, `FileUploader.css`, `InputControls.css`, `InputPicker.css`, `IdAddress.css`);
  `v0.2.6` keeps serving the lowercase names. → `docs/releases/v0.2.7.md`

- **Input breaking changes — shipped in v0.2.6 (b95).** The note lists all three: b76 removed
  `iBasicInputNode`, `iFormGroupNode` and `InputBuilderConfigOptions` from `@aio-ui/core`, b79
  removed `span` from `iInputLayout`, and the repeater flags replaced `minItems`/`atMin`.
  → `docs/releases/v0.2.6.md`
- **Release v0.2.5 — published (b69, 2026-11-24).** Branch `releases` + tag `v0.2.5` pushed and
  probed 6/6 → 200; CDN stays **versioned**. Only the optional GitHub Release asset upload
  (`GITHUB_TOKEN`) remains → `docs/releases/v0.2.5.md`. The official release still waits for the
  `store` / `profile` / `blog` references.
- **Surface generator** — `scripts/surface.mjs --write/--check` to replace 38 hand-edited export
  maps and fail a subpath excluded by `files[]`. Optional, not a blocker. → `scripts/TASK.md`
- **Proof reports** — `scripts/proof.mjs --report` lists every component package and whether it
  carries an `inspect()` assertion (report-only first, gate once covered).

## Landed (newest first)

- **Batch 110 (2026-11-27)** — **`v0.2.8` published.** The bundled sheet links its 107 glyphs
  (`url("./imgs/x.svg")`) and `imgs/` travels beside `aio-ui.css` at the branch root; the asset
  naming collision that shipped one raw `<svg>` as the stylesheet is gone. Carries b108/b109
  (compact code panel, multistep, action seam). Proof: `npm run verify` → 1137 pass / 1 skip,
  `check:live` 7/7, published CSS 107 relative links. → `docs/releases/v0.2.8.md`
- **Batch 108 (2026-11-26)** — an `#icons` docs route (tab Display · Usage · API) whose prose is
  `packages/styles/README.md` (`readme.ts` maps `styles`; sections read with `subsectionOf`).
  Display is 89 square tiles, each a compact `code-block` + copy. `CodeBlock` gained
  `config.appearance = normal | compact`; its root resets the global `section` padding. `verify`
  1114 pass; 89/89 tiles square (measured), `spinner` static in-tile.

- **Batch 99 (2026-11-25)** — row layout, two defects: a toggle child kept `display: block` from
  `.field.group[data-column] > .field` (0,4,0) so its label stacked above the switch → `display`
  is split off and a toggle keeps its grid (`Form.css`); `:has(.switch.control)` also grabbed a
  row that merely held a toggle → now a direct child, with the nested-in-group case restored
  (`Input.css` §8). `column` is the default share too: an undeclared `wide` takes an equal slice
  of its line (34/33/33), a child that no longer fits takes the whole next line
  (`declaredWideOf` + `arrangeRow`). `npm run verify` → 1059 pass / 1 skip.

- **Batch 97 (2026-11-25)** — class files are PascalCase, so their sheets are too:
  `input.css → Input.css`, `InputControls/inputControls.css → InputControls.css`,
  `id-address.css → IdAddress.css`, and `id-address-builder.ts → IdAddressBuilder.ts`. The
  **specifier mirrors the file** (new conventions row): `@aio-ui/input/Input.css`,
  `/Dropdown.css`, `/FileUploader.css`, `/InputControls.css`, `/InputPicker.css`,
  `@aio-ui/id-address/IdAddress.css`. Runtime `stylesheet` strings, host asset maps (demo,
  gallery, rajutan), presets, tests, READMEs and `live-cdn-repo.md` follow; `layout.json` and
  `catalogue.json` regenerated. `release.test.ts` now accepts the published tree
  (`releases/<dir>/<file>`) as well as source, because a rename on `main` legitimately outruns
  `v0.2.6`. Proof: `verify` 1046 pass / 1 skip; demo + gallery build; preview of the built demo
  injects `rajutan-lazy-css____aio-ui_input_Input_css`, `…_InputControls_css`,
  `…_Dropdown_css`, 38 fields, 6 control sets, `--input-font-size: 1.1rem`. Breaking for
  consumers → v0.2.7 note.

- **Batch 96 (2026-11-25)** — the Pages workflow went red on Linux (`Input.test.ts` 510 read
  `packages/components/input/Input.css`; the tree tracks `input.css`, and Windows answers
  `existsSync`/`readFileSync` case-insensitively) — red since run #46, unrelated to v0.2.6. Fix:
  the literal is lowercase, the four working-tree names in `input/` that had drifted
  (`Input.css`, `Input.css.d.ts`, `InputControls.css*`) now match the index, and
  `packaging.test.ts` gains a letter-for-letter check (directory listing vs `exports`) so a
  renamed sheet fails locally instead of on the runner. Proof: guard fails on a forced
  `Input.css` rename and passes after; `npm run verify` 1046 pass / 1 skip.

- **Batch 95 (2026-11-25)** — v0.2.6 published. Whole family → `0.2.6`, install blocks
  regenerated in 37 READMEs, `masonry/README.md` spinner snippet now mirrors
  `mask-image: var(--grid-spinner)`, release note `docs/releases/v0.2.6.md` written with the
  three breaking removals. Artefacts: 37 tarballs / 1.33 MB (mode B), 41 files, checksums OK.
  `publish-releases` → `9d830be`, `publish-cdn` → `f255d82` + tag `v0.2.6`; `check:live` 6/6,
  package probes 200. Side fix: `readme.skeleton.test.ts` counted `packages/components/__tests__`
  (added by b94) as a package and read a missing README — now only folders with a `package.json`.
  Proof: `verify:pkgs` green, `release.test.ts` 16 pass / 1 skip, probes above.

- **Batch 81 (2026-11-24)** — the two remaining owner-reported defects. **Footer:**
  `.form > .form-footer` gets the note-line rule it never had (`--form-footer-*` from the app
  layer), measured 704px right-aligned under `#form/layout`. **Popup:** `position-try-fallbacks:
none` → `--flip-top, flip-block` (surface + picker panel), one `--field-dropdown-anchor` with
  `anchor-scope` on `.field` (generated anchor ids gone), and a probe proving the menu opens
  upward and stays inside the viewport. The trigger-border mirror is not reachable (try rules
  take placing/sizing only; `anchored()` does not match the anchor), documented instead. `span`
  leaves `iInputLayout`. Proof: `check` (api-map + catalogue refreshed) + `verify` green.
- **Batch 80 (2026-11-24)** — a repeater's first row is its **source** and is never deletable
  (it carries the record the clones copy); clones follow `removable` (default `true`) and
  `hideOnSource` hides the source's button instead of leaving it disabled. `minItems`/`atMin`
  are gone (the count-based floor could not express "keep index 0"). Tests, `INPUT-ACTIONS.md`,
  `InputControls.css` comments and the demo label follow. Proof: `InputControls.test.ts` 28/28,
  `check` + `verify` green (92 files, 1011 pass, 1 skip).
- **Batch 79 (2026-11-24)** — one way to size a field: `wide` is a percentage of the row (20/40/40 is
  exactly 20/40/40), absent = the whole row, the integer `span` and the 16-grid are retired, and
  `column` is only the line cap (the 4th child of `column: 3` starts the next line). Placement is
  explicit (`arrangeRow` writes `grid-row`/`grid-column`), the gutter sits inside each share, and a
  share that would pass 100 wraps instead of creating implicit tracks that shrink the row. Proof:
  `#form/layout` 704px → 352/352/704/352/352; calc group 700px → 323/323/646; `types-choice` full
  lines; `check` + `verify` green.
- **Batch 78 (2026-11-24)** — the `.wide`/`span` share is honoured by every container, not only a
  row. `FormLayout` keeps one contract (`spanOf` + `clampSpan` + `declaredColumns`), `renderGroup`
  lays out a `column` group with the same writer a row uses, the cascade stamps a late-built
  child's share (both hold modes), and `@property --span { inherits: false }` stops a share leaking
  into a nested container; `Form.css` gained the `7c. Group Grid` block. Proof: browser numbers on
  the demo (calc group 700 → 314/314/646; layout row 704 → 343/343/704), `check` green, `verify`
  1012 pass / 1 skip.
- **Batch 76 (2026-11-24)** — input legacy sweep closed. `@aio-ui/core` no longer declares a field
  node: `iBasicInputNode`, its duplicate `iFormGroupNode` and `InputBuilderConfigOptions` are gone,
  and the four registry payloads follow the existing `input: any` door rule. Docs stop claiming
  `config.options` (`API.md`, `FIELD-TYPES.md`) and state that `range` is echoed as a control
  attribute. `FieldTypes.test.ts` pins that decision. Rajutan committed in its own repo
  (`1008e4f`). Proof: `check` green (api-map + catalogue refreshed), `verify` 92 files / 997 pass /
  1 skip.
- **Batch 74 (2026-11-24)** — one schema shape for input and form: a form field node is the input
  schema `{ content, config }` (form-owned `condition`/`then` beside the blocks); the adapter's
  flat split is gone and `config.selectors` is lifted into the field's own builder. `@aio-ui/form`
  publishes `FormField`/`FormNode`, so a stale key is a compile error; demo, gallery and the
  rajutan app migrated, `typecheck:examples` joined `check`. Proof: `verify` 996 pass / 1 skip,
  `build:demo` green, render test in `FormModules.test.ts`. Commit `bf5b40c`.
- **Batch 69 (2026-11-24)** — v0.2.5 published: 37 packages at `0.2.5`, branch `releases` + tag
  `v0.2.5` pushed, `check:live` 6/6 → 200; every package README carries an install block; the
  release-automation task doc deleted (§13). Proof: `verify:pkgs` 956 pass / 17 skip, `check`
  green, probe 6/6.
- **Batch 59 (2026-11-24)** — three seams closed. (1) **Tab nesting**: lookups are scoped to the
  instance's own menu/body children and ids come from a per-instance `uid`, so a nested tab no
  longer answers the parent's menu nor collides on `tabpanel-gen-*`. (2) **Message root**: the
  form adapter already leaves from `@aio-ui/message`; a surface test pins it, and the gallery
  asset map now carries the module (it only had the sheet). (3) **Chooser contract**: `options`
  - `multiple` are the field's, for `select`/`dropdown`/`picker`/`radio`/`checkbox`;
    `config.options` is a deprecated lift, `config.isMultiple` is gone, and a `radio`/`checkbox`
    field with `options` now renders a group. Proof: `npm run verify` → 961 pass / 1 skip / 9
    pre-existing release-artefact failures (`orchestrator/__test__/release.test.ts` reads the
    stale `releases/` map, which still names `modules`/`rating`).

- **Batch 52 (2026-11-23)** — the mount point **is** the shell: `AioApp` paints `menu + page roots
  - footer`as direct children of the container and marks it`aio-shell`; every page top-level
entry is rendered and mounted as its own root, so `main.page`+`footer`stay siblings (no bare`div`). `#frame`releases builders per root;`destroy()`clears the host's children. Proof:`npm run verify`→ 954 pass / 1 skip; rajutan probe → 0 bare divs, 1`main` per route.
- **Batch 45 (2026-11-22)** — CDN surface refactor: 131 → 76 rows, 39 → 37 packages. Input modules
  merged into their builders, `table`/`message`/`id-address` adapters into their roots, `rating` and
  the `@aio-ui/modules` kit deleted, core type-only subpaths collapsed. `v0.2.4` artefacts
  regenerated locally. Surface policy: `docs/framework/PUBLIC-API.md`; the tooling left over lives
  in `scripts/TASK.md`.
- **Batch 42–44 (2026-11-21)** — `union` + `element` in `iContentSpec` (7 builders narrowed);
  `v0.2.4` published on `releases` + tag in mode B (39 tarballs, 1.29 MB) with the bundled pair at
  the branch root.
- **Batch 53–56** — the release is a real pipeline: `closure.mjs`, `release.mjs` in two modes (B
  default), the `releases` orphan-branch worktree, `publish-releases.mjs`, `publish-cdn.mjs`,
  `publish-release-assets.mjs`. The form and input presets became opt-in (their live definitions
  moved to subpaths, proved by `check:bundle`).
- **Batch 46–49** — `scripts/catalogue.mjs` compiles every component README into
  `docs/framework/catalogue.json`; gates tiered by cost (`check` 12 s / `verify` 54 s /
  `verify:pkgs` 2 m 23 s, §4); `scripts/session.mjs` freezes the session rituals (`start`, `cp`,
  `end`).
- **Batch 36–43** — masonry lightbox via declared selectors, recursive menu, fab-menu accepts an
  element, theme console composed (`--fab-*` tokens), inspection surface `inspect()` /
  `inspectPage()` landed and proved.

## Open questions

- Generated-site hosting (GitHub Pages vs Cloudflare Pages) — deployment only, not the preset
  contract.
