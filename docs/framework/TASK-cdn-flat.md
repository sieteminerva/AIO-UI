# TASK — publish the flat CDN layer (`v0.3.3`)

Status: **published as `v0.3.3` (2026-12-10)** — `check:live` 9/9, including the flat
`css/packages/icons/Icons.css` and a glyph beside it. Tag carries the flat layer **and** the
`@aio-ui/icons` split; owner decision: one patch tag for both, because nothing is released yet.

Why this exists: `v0.3.2`'s tag tree was 55.1 MB (46 MB of archived past releases), over jsDelivr's
50 MB package limit, and an uncached file answered `403 "Package size exceeded…"`. The flat layer
replaces that tree with one module per specifier. Design and measurements:
`../../.guidance/plan-cdn-flat.md` §9.

## What already works (do not rebuild)

| Piece | Where | Proven |
| --- | --- | --- |
| Flat layer build | `scripts/build-parts.mjs` | 47 entries from 39 packages → 73 JS + 40 sheets, **1.07 MB**; fails on a surviving bare `@aio-ui/` import |
| Flat publish | `scripts/publish-cdn.mjs` (default mode) | dry run: layer 1.07 MB + 3 archives ≈ 15 MB; retention `--keep 3`, guard 40 MB, `--with-packages` restores the old tree |
| Flat resolver | `orchestrator/src/emit.ts` → `createFlatResolver()` | gallery fixture map 85 entries/10.2 KB → **8/697 bytes**, every URL exists on disk |
| Rename | `packages/components/grid/**` | `@aio-ui/grid`, builder word `grid`, `--grid-*`, `.grid > .cells`; suite green |
| Appearance | `packages/components/grid/Grid.ts` + `Grid.css` | `appearance: "default" \| "masonry" \| "squared"`, `default` → `masonry`, rendered as `data-appearance` on `.cells` |

Owner decisions already taken (do **not** re-ask): tag carries the **flat layer only**; sheets keep
their `css/packages/…` depth (relative `@import` stays valid); **no source maps**; `masonry → grid`
is a **hard** rename; `appearance` default is `"default"` which resolves to `masonry`.

## Next — in this order

1. **Bump the family version.** Tags are immutable once jsDelivr serves them, so `v0.3.2` cannot be
   reused for a different tree. The original plan said `0.4.0` ("the URL shape changes"); the owner
   overrode it to **`0.3.3`** for everything — pre-release, one tag for the flat layer and the icons
   split. Do not "correct" this back to `0.4.0`.
   ```bash
   node scripts/version.mjs --apply --version 0.4.0   # then inspect: git --no-pager diff --stat
   npm run version:check
   ```
2. **Rebuild artefacts for the new version** (they live in the `releases/` worktree):
   ```bash
   npm run verify:pkgs                                # ~2 m 23 s: build 39 pkgs + check + tests + example builds
   node scripts/release.mjs --version 0.4.0 --apply
   ```
   Then `orchestrator/__test__/release.test.ts` stops skipping: its `describesWorkspace()` guard
   compares `orchestrator/layout.json` against `releases/v0.4.0/registry.json`.
3. **Dry-run the publish and read the numbers** (nothing is pushed):
   ```bash
   node scripts/publish-cdn.mjs
   ```
   Expect: `[parts] … 73 JS file(s)`, `cdn.json: 39 packages, …`, and a staged tree well under
   40 MB. Inspect `releases/.stage/cdn/cdn.json` and `releases/.stage/cdn/grid.js`.
4. **Smoke the staged tree before pushing** (proves the published paths, not the source ones):
   ```bash
   node temp/probe-flat.mjs        # rebuild parts to temp/parts first: npm run build:parts
   ```
   `probe-flat.mjs` reads `temp/parts/cdn.json` and asserts every emitted URL exists on disk.
5. **Publish** (pushes the `releases` branch and moves the tag):
   ```bash
   node scripts/publish-cdn.mjs --apply
   ```
   Then prove the tag is servable and small:
   ```bash
   npm run check:live              # 7/7 on the new tag
   ```
   Note: `check:live` still probes with the layout resolver; if it fails on a flat tag, the fix is
   to point it at `cdn.json` — that is a follow-up, not a blocker for the tag itself.
6. **Notify the generator of the new pin.** `examples/rajutan/src/lib/app.ts` `CDN_BASE` still says
   `@v0.2.4` and uses `createCdnResolver`; switching it to `@v0.4.0` + `createFlatResolver` is the
   client half (file is gitignored, so it is a local edit only).
7. **Batch 3 of the plan — `@aio-ui/icons`.** **Done** in `877447d`: `packages/icons` ships
   `Icons.css` + `Flags.css` (CSS only, no builder), `packages/styles` dropped both `@import`s and
   the `./icons.css` export, `BASE_STYLES` gained both sheets, and the 13 glyph-emitting packages
   declare an install edge. The flat layer copies a sheet's sidecars and audits them, so the tag
   serves the 121 glyph files the sheet links.

## Traps found the hard way (save the next session the time)

- **A sheet's linked files are not implied by `cdn.json`.** The layer used to copy `.css` only, so
  `icons.css` published with **121 `url()` links and 0 glyphs** — invisible to the emitter probe,
  which only asks for URLs `cdn.json` lists. `build-parts.mjs` now copies sidecar assets
  (`svg/png/woff…`) at the sheet's own depth, `cdn.json` records them as `packages[n].assets`, and
  `scripts/probe-parts.mjs` resolves every link against the staged tree;
  `publish-cdn.mjs` runs that audit before it commits.
- **`--no-minify` is not a safe switch for the bare-import guard.** The old regex let
  `[^"'()]*?` bridge newlines, so a doc comment mentioning `"@aio-ui/input/dropdown"` looked like a
  surviving bare import (`chunks/dist-*.js`, `input.js`, `module-loader.js` all "failed"). Comments
  are stripped first and the bridge stops at `;`/quote/paren; the guard now fails only on a real
  statement, side-effect or dynamic import.
- **A media rule must re-name the selector it scopes.** The root is written as
  `section:is(.grid), .grid { & > .cells {…} }`, whose specificity is `(0,2,1)`. A media query with a
  bare `.grid > .cells` is `(0,2,0)` and silently loses — that is why the responsive column clamp
  had been dead. Same shape applies to every component sheet.
- **`min()` is fine for `column-count`** (Chrome computes it); the cascade was the only problem.
- **`dist/` must be built by `scripts/build-pack.mjs`**, not `tsc` directly: only that pipeline adds
  `.js` to relative imports (`node scripts/api.mjs --check` fails otherwise).
- **`npm install` is required after a package rename** — the `node_modules/@aio-ui/*` junctions are
  workspace links and keep pointing at the old directory.
- **`release.test.ts` skip guard** — `describesWorkspace()` in that file explains the 18 skipped
  tests; regenerate artefacts instead of weakening it.
- **Windows**: `tar` needs repo-relative paths (already handled), and every CRLF warning on commit
  is noise from `.gitattributes`, not a failure.

## Gate for this batch

`npm run check` clean · `npm test` **108 files / 1259 pass / 18 skip** · `npm run build:pkgs` 38 ok ·
gallery + demo `vite build` ok · browser measurement at 1280 px (masonry 3 cols with 120/220/160 px
cards, squared 3 × 181×181) and 856 px (2 cols, 2 × 174×174).
