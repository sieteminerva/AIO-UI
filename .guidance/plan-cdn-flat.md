# Plan — flat CDN layer (design note, not execution)

Status: **batches 1–4 built 2026-12-10; publishing awaits a version bump.** Written 2026-12-10
at the owner's request, after the `v0.3.2` tag failed jsDelivr's 50 MB package limit. It answers
one question ("should the CDN be one flat path with per-component files and self-injecting CSS?")
and records the plus/minus of each architecture, so the decision can be made before any code moves.

**Revision 2 (2026-12-10, later the same day):** the owner raised the real objection — `form`
and `input` carry sub-modules, and components depend on each other; that is why there are many
packages. §9 answers it with a rule that keeps every package and subpath exactly as it is and
still removes the import map. Read §9 before §3's verdicts.

Read with: `docs/live-cdn-repo.md` (the current ritual), `scripts/build-bundle.mjs` (the bundle
that already exists), `packages/core/src/Stylesheets.ts` (the lazy-CSS seam).

## 1. Measured starting point

| Fact | Value | Where measured |
| --- | --- | --- |
| `v0.3.2` tag tree, uncompressed | **55.1 MB** (2538 blobs) | `git/trees?recursive=1` |
| of which archived `v0.2.x/`…`v0.3.2/` folders | **46.1 MB** (12 folders, ≈4.4 MB each) | same |
| of which `packages/**` | **6.0 MB** | same |
| of which root bundles + `imgs/` + docs | 2.9 MB | same |
| jsDelivr limit per package (per tag) | 50 MB | the 403 body |
| Import map for one small app | **85 entries, 10.2 KB** of an 11.1 KB `index.html` | `temp/g64-site/index.html` |
| HTTP requests for that app | **68 resources** | Playwright `performance.getEntriesByType` |
| Existing no-build bundle | `aio-ui.js` 1.43 MB · `.min.js` 572 KB · `.css` 338 KB · `.min.css` 173 KB | `releases/` |

So the pain is not per-file size — `accordion/dist/Accordion.js` is 6 KB. The pain is that the
served tree carries every past release, and that a single app has to name 85 paths to boot.

## 2. What "flat" actually touches — three layers, not one

| Layer | File(s) | Change size |
| --- | --- | --- |
| Build | `scripts/build-bundle.mjs` (Vite/Rollup, already a dependency) | new output mode: code-split ESM, one chunk per package |
| Runtime | `packages/core/src/ComponentRegistry.ts`, `Stylesheets.ts` | ~15 lines: fix `stylesheet` lookup, add a `fetch(import.meta.url)` fallback |
| Publish | `scripts/publish-cdn.mjs`, `release.mjs`, `docs/live-cdn-repo.md` | new tree layout, retention, size guard |
| Consumer | `orchestrator/src/emit.ts` (+ tests) | flat resolver; the import map shrinks to a module list |
| Source | `packages/**` | only `static readonly stylesheet` (3 builders) and the icons move |

**Answer to "is this an overhaul?"** — Of *packaging*, yes: build, runtime, publish and the
emitted-app resolver all move together. Of the *framework kernel*, almost no: no builder
contract changes, no CSS house-style change, no component rewrites. The risk is concentrated in
the release ritual, not in `packages/components/**`.

## 3. Options

### A. Status quo (39 packages, 85-entry import map, per-file URLs)

- **Plus:** everything proven; `dev/` + tarballs + deep paths all work; zero work now.
- **Minus:** tag stays >50 MB until the archives are pruned; any uncached file can 403 on first
  visit; 68 requests per app; 10 KB of path bookkeeping in every generated `index.html`; every
  new package widens the map.
- **Verdict:** unacceptable as-is. Pruning alone fixes the 403, not the shape.

### B. One flat folder, code-split ESM, CSS beside the module

```text
@v0.4.0/aio-ui.css  aio-ui.min.css  aio-ui.js  aio-ui.min.js
@v0.4.0/core.js  dom-renderer.js  router.js  theme.js  animations.js …
@v0.4.0/accordion.js  accordion.css
@v0.4.0/carousel.js   carousel.css
@v0.4.0/icons.js      icons.css
```

- **Plus:** no import map (`aio-ui.css` + `app.js` is the whole page); ~10 requests instead of
  68; CSS ships with its component and injects itself, so a page cannot forget it; one path
  prefix to document; `aio-ui.js` stays as the zero-config global; the emitted app becomes much
  smaller, which the orchestrator gets for free.
- **Minus:** a second build product to keep honest (parts must be rebuilt every release and
  must not drift from `aio-ui.js`); the split must keep **one** copy of core or singletons
  duplicate; per-chunk `.css` ordering can still be wrong (tokens before component sheet);
  Rollup `manualChunks` naming has to be pinned so URLs are stable.
- **Verdict:** the shape worth choosing.

### C. Bundle only (`aio-ui.js` + `aio-ui.css`, nothing else)

- **Plus:** one file pair, trivially cacheable, no split, no chunk graph.
- **Minus:** 572 KB min JS on every page even for a single accordion; no per-component loading;
  kills the "click a component, get its file" ergonomics the owner asked for.
- **Verdict:** keep as the *no-build* door, not as the only door.

### D. Per-component bundles that each inline core

- **Plus:** every file is truly self-contained.
- **Minus:** N copies of `ComponentRegistry`/`BuilderPort`/`ThemeRegistry` → components register
  into a different singleton than the renderer reads. Runtime-broken, and duplicates bytes.
- **Verdict:** rejected. Any "standalone component file" must import a shared `core.js`.

### E. Publish to npm and let jsDelivr serve `npm/`

- **Plus:** 50 MB limit applies per package, and every package is far below it; `npm i` becomes
  legal; jsDelivr handles versioning/pinning.
- **Minus:** a new release surface to own (auth, `files[]`, source maps, dist-tags); URLs change
  shape again; nothing about the import-map count improves by itself.
- **Verdict:** an independent decision, not required for B. Worth revisiting once the flat
  layer exists — the flat layer is a strict subset of what an npm publish needs.

### F. Keep `packages/**` on the tag beside the flat layer

- **Plus:** no consumer of a deep path breaks; `layout.json` keeps meaning what it says today.
- **Minus:** tag = 6.0 (packages) + ≈3.5–4 (flat) + 2.9 (root) ≈ **13 MB**, plus retained
  versions; the archives problem returns as soon as retention slips.
- **Verdict:** a safe intermediate, at the cost of the thing we are trying to delete.

### G. Flat only on the tag; `packages/**` ships in tarballs + Release assets

- **Plus:** tag ≈ **4 MB** (+ 3 retained versions ≈ 12 MB); the 50 MB ceiling stops being a
  design constraint; one path to document; deep package paths were only ever a build-time
  detail of `emit.ts`, which moves to the flat resolver in the same batch.
- **Minus:** anyone who wrote a deep CDN path by hand breaks (audited: no consumer does — the
  only `cdn.jsdelivr` references live in `scripts/`, and generated sites pin a tag, so they are
  immune); `layout.json` becomes dev-only metadata.
- **Verdict:** the target, if the audit holds through batch 3.

## 4. Sub-decisions

### 4.1 How CSS reaches the page

| Option | Plus | Minus |
| --- | --- | --- |
| `<link>` list computed by `emit.ts` (today) | no FOUC, cacheable, order explicit | every consumer must know the list; a hand-written page forgets it |
| Component self-injects `fetch(new URL("./x.css", import.meta.url))` | one link for tokens, components bring their own sheet | one extra round trip; ordering vs `aio-ui.css` must be enforced by specificity, not by document order |
| CSS import attributes / CSS module scripts | native, no fetch | browser support still uneven; breaks the build-free promise |
| Ship CSS as text inside the JS chunk | zero extra request | component JS grows; sheet cannot be cached separately; defeats lazy loading (this is why `Stylesheets.ts` exists) |

**Recommendation:** keep `aio-ui.css` (tokens, typography, base component surfaces) as the
required `<link>`, and let a component sheet carry only its own rules and inject itself. That
is exactly what the seam was built for; today it is dead because of the two defects in §5.

### 4.2 Icons as a component

- Move `packages/styles/icons/**` into `@aio-ui/icons` with `./Icons.css` + `./Flags.css` in
  `exports`, and drop the two `@import`s from `packages/styles/src/index.css`.
- **Plus:** an app that uses no icons stops downloading 11.8 KB; the rule "one sheet per
  component" becomes true for icons too; `i.icon` gets a home.
- **Minus:** a release-wide breaking change for anyone who relied on icons arriving with
  `@aio-ui/styles`; `emit.ts` `baseStyles`, `examples/demo`, `examples/gallery` and
  `layout.json` must each add the sheet.
- **Verdict:** yes, but as its own batch so a regression is attributable.

## 5. Two defects that block "CSS handled by the script"

1. `readonly stylesheet = "./Accordion.css"` in `Accordion.ts` (also `Menu.ts`,
   `PricingCard.ts`) is an **instance field**, so `builderClass.stylesheet` and
   `prototype.stylesheet` are both `undefined` at `ComponentRegistry.ts:381-383`. It must be
   `static readonly` for the auto path to see it.
2. For a bare specifier (`"@aio-ui/accordion"`) the registry cannot derive a `.css` name — the
   derivation at `ComponentRegistry.ts:388` only applies when `script` ends in `.js`. A flat
   chunk (`accordion.js`) satisfies that; a package specifier never will. This is the concrete
   reason the flat layer makes self-injecting CSS possible at all.

A third, cosmetic: `@aio-ui/styles` exports `./index.css` from `src/`, so CSS *sources* are
published. Worth aligning to `dist/` while the layout is being touched.

## 6. Phasing (if approved)

| Batch | Content | Proof |
| --- | --- | --- |
| 1 | `build-parts.mjs` (code-split ESM, one chunk per package, CSS emitted beside), `static readonly stylesheet`, `fetch` fallback in the seam | a 2-link page renders an accordion with its sheet injected; one `core.js` chunk, asserted by module identity across two components |
| 2 | `@aio-ui/icons` split from `@aio-ui/styles` | gallery renders its glyphs with `icons.css` linked once; no icon rule left in `styles/dist` |
| 3 | `publish-cdn.mjs` writes the flat tree; retention 3; 40 MB pre-push guard; `docs/live-cdn-repo.md` rewritten | tag tree measured < 5 MB; a cold-file fetch of a fresh tag answers 200 on the first try |
| 4 | `emit.ts` flat resolver, then delete the import-map branch and its tests | generated `index.html` < 3 KB; `inspectPage` on the emitted app unchanged; homepage render tests still green |

Batches 1–2 are additive (old paths keep serving). Batch 3 is the irreversible one. Batch 4 is
where the orchestrator gets the benefit — it can follow the landing page, since a flat tag must
exist first.

## 7. Risks

| Risk | Mitigation |
| --- | --- |
| Two singletons after splitting (components register nowhere) | single entry, `manualChunks` per package, plus a test that imports two component chunks and asserts the same `ComponentRegistry` instance |
| Chunk filenames drift between releases (URL is a contract) | fixed `fileName` per package, asserted in `release.test.ts` |
| CSS order regression (a component sheet wins over tokens) | tokens stay in `aio-ui.css`; component sheets scoped by their own root selector (`rules.md`), never redefining `--app-*` |
| Broken deep-path consumer | audited: only `scripts/**` references `cdn.jsdelivr`; generated sites pin a tag; `dev/` resolves from the workspace |
| Retention silently violated | pre-push size guard fails at 40 MB, before the tag moves |
| Two bundle products drift (`aio-ui.js` vs parts) | both built in one run from the same entry set, and the run fails if a package barrel is missing from either |

## 8. Open questions for the owner

1. **Tag contents:** flat only (≈4 MB, batch 3 deletes `packages/**` from the tag) or flat +
   packages (≈13 MB, nothing breaks but the archives problem can come back)?
2. **Icons timing:** same release as the flat layer, or one release later?
3. **Source maps** in the flat layer: ship (≈2× size, debuggable) or omit?
4. **npm:** park it until the flat layer ships, or keep it as a parallel goal?

Until these are answered, nothing beyond this file should move.

---

## 9. Revision 2 — the flat layer is a *mirror of the specifier graph*
The objection that produced this section: `form` and `input` are not simple, they have
sub-modules, and components depend on one another. That is true, and it is **not** the thing to
fix. Nothing here merges packages or deletes subpaths. What was actually broken is that a
*name* could not be turned into a *URL*, so every consumer had to carry a map.

### 9.1 Measured shape of the graph (2026-12-10)

| Fact | Value |
| --- | --- |
| packages | **39** |
| declared internal edges | **78** (`node scripts/edges.mjs` → clean) |
| fan-in: `core` | **35** packages depend on it |
| fan-in: `base` | **23** |
| fan-in: `utilities` | **11** |
| fan-in: `module-loader` | **5** |
| leaves (nobody imports) | **25** — the ones a page picks by hand |
| widest fan-out | `form` 7 · `table` 5 · `input`/`id-address`/`message` 4 |
| subpaths on one package | `input` 9 export entries (root + 4 modules + 4 sheets) · `form` 7 |
| CSS edges between packages | 3: `Diagram.css`/`Markdown.css` → `../code-block/CodeBlock.css`; `ProductGrid.css` → `ProductCard.css` |

### 9.2 The rule

```text
<base>/<specifier with "@aio-ui/" removed>.js      ← the module
<base>/<same path>.css                             ← its sheet, when it has one
```

| Specifier | URL |
| --- | --- |
| `@aio-ui/accordion` | `<base>/accordion.js` |
| `@aio-ui/input/dropdown` | `<base>/input/dropdown.js` |
| `@aio-ui/form/multistep-adapter` | `<base>/form/multistep-adapter.js` |
| `@aio-ui/form` (sheet) | `<base>/form.css` |

**Every specifier in the repo becomes derivable.** That is what removes the import map — not
flattening the package set. Today the map exists precisely because a subpath is *not* derivable
(`emit.ts:33`: `input/dropdown/module` → `dist/Dropdown/Dropdown.InputModule.js`); once the
published name is the specifier path, the map has nothing left to say.

### 9.3 Consequences, stated as build rules

1. **Node = (package, subpath).** ±60 published modules, not 39 and not 2538 files. A subpath
   that the manifest does not export cannot exist on the CDN.
2. **Edges are relative imports inside the chunks.** `form.js` imports `./core.js`,
   `./base.js`, `./utilities.js`, … and `form/multistep-adapter.js` imports `./../form.js`.
   The browser resolves them; a bare `@aio-ui/` import left in any chunk fails the build.
3. **Hubs are single chunks, by construction.** `core.js` / `base.js` / `utilities.js` /
   `module-loader.js` are shared nodes of the split, so there is exactly one
   `ComponentRegistry` — the duplicate-singleton risk disappears instead of being policed.
4. **The chunk graph must equal the declared edge graph.** `edges.mjs` already knows the 78
   edges; the chunk build reads the same manifests, so a mismatch (an edge that is imported but
   not declared, or the reverse) fails the same way it does today.
5. **Sub-modules stay separate files.** Merging `form`'s four adapters into `form.js` would drag
   `cascade` (31 KB) and `calculation` (11 KB) into every page with a form. They stay lazy at
   `form/cascade-adapter.js`, exactly as `modules: iComponentModuleRef[]` already declares.
6. **CSS follows the same rule, including cross-package `@import`.** The 3 measured edges are
   rewritten at build to the derived flat name and then asserted absent — a surviving
   `@import "../code-block/CodeBlock.css"` would be a 404 plus an extra request chain.
7. **`cdn.json` is metadata, never resolution.** `{ version, base, files: { "<specifier>":
   { js, css?, deps[], exports[], bytes, sha256 } } }` feeds the smoke test, the release test,
   the docs and an optional integrity check. Nothing resolves through it — if anything did, we
   would have rebuilt the import map under a new name.
8. **One door per use case, one build.** `aio-ui.js` + `aio-ui.css` (no-build, global `AioUI`)
   and the chunks (module) are produced in one run from the same entry set; a package missing
   from either fails the build.

### 9.4 What the generated app carries

Today: 85 map entries. After: **one constant**.

```js
const CHUNK = "https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.4.0/";
registry.register("form", { path: "form.js", export: "FormBuilder" });
registry.register("accordion", { path: "accordion.js" });
```

`ModuleLoader`/`ComponentRegistry` already accept an injectable importer
(`packages/modules/module-loader/Resolve.ts` — "so a host can swap in its own loader (import
maps, a CDN shim)"), so `specifier → CHUNK + specifier + ".js"` is a host rule, not a lookup
table.

### 9.5 Budget

| Metric | Today | Mirror rule |
| --- | --- | --- |
| Files on the tag | 2538 | ≈60 chunks + ≈20 sheets + `aio-ui.*` + `cdn.json` ≈ **85** |
| Tag size | 55.1 MB | ≈**4 MB** per version |
| Requests, one small app | **68** | ≈**8** (1 sheet + app + core + the used leaves) |
| `index.html` | 11.1 KB (10.2 KB map) | **< 3 KB** |
| New package added | +2 map entries in every site | **+1 chunk, no consumer change** |

### 9.6 Revised phasing

Landed 2026-12-10 (g67), with the owner's choices: **flat-only tag**, sheets keep their depth
(so relative `@import` stays valid), no source maps, `masonry → grid` as a hard rename with
`appearance: "default" | "masonry" | "squared"` (`default` resolves to `masonry`).

| Batch | Content | Proof |
| --- | --- | --- |
| 1 ✅ | `scripts/build-parts.mjs`: 47 entry modules from 39 packages, relative edges, minified, `cdn.json` | 73 JS + 40 sheets, **1.07 MB**; the build fails on any surviving bare `@aio-ui/` import |
| 2 ✅ | sheets mirrored under `css/packages/**` (depth kept), `data-appearance` on `.cells`, `Grid.css` `squared` rules | browser measure at 1280px: masonry 3 columns with 120/220/160px cards, squared 3 × 181×181; at 856px: 2 columns / 2 × 174×174 |
| 3 ✅ | `@aio-ui/icons` split out of `@aio-ui/styles` — CSS only, no builder: `Icons.css` + `Flags.css` beside `imgs/` and `flags/`, `BASE_STYLES` links both, 13 glyph-emitting packages declare an install edge | 114 + 7 glyph files; suite 1264 pass / 18 skip; flat tag serves `css/packages/icons/Icons.css` and its glyphs (browser: `mask-image` 200, 16×16) |
| 4 ✅ | `publish-cdn.mjs`: flat tree, retention 3, 40 MB guard | dry run: flat layer 1.07 MB + 3 archives ≈ 15 MB; `--with-packages` restores the old tree |
| 5 ✅ | `emit.ts` `createFlatResolver()`; `exact()` returns `{}` so the map carries only the names the app uses | gallery fixture: **8 entries / 697 bytes** (old layout: 85 / 10.2 KB); every URL exists on disk |

Published as **`v0.3.3`** (2026-12-10, `releases` @ `b513f44`): 40 packages, layer 1.43 MB (tree
17.63 MB with three archives), `check:live` 9/9. The owner overrode the planned `0.4.0` to a patch
number — nothing is externally released yet, so one tag carries the layer and the icons split.

### 9.8 Traps that cost time (read before the next tag)

- **A sheet's linked files are not implied by `cdn.json`.** The layer shipped `icons.css` with 121
  `url()` links and 0 glyphs; the emitter probe only asks for URLs `cdn.json` lists. `build-parts.mjs`
  now copies sidecar assets (svg/png/woff) at the sheet's depth, records them as
  `packages[n].assets`, and `scripts/probe-parts.mjs` resolves every link — `publish-cdn.mjs` runs
  it before committing.
- **A media rule must re-name the selector it scopes.** Root `section:is(.grid), .grid` is
  `(0,2,1)`; a media query with bare `.grid > .cells` is `(0,2,0)` and silently loses.
- **`dist/` must come from `build-pack.mjs`**, not `tsc`: only that pipeline adds `.js` to relative
  imports (`node scripts/api.mjs --check` fails otherwise).
- **`npm install` after a package move** — `node_modules/@aio-ui/*` are workspace junctions and
  keep pointing at the old directory.
- **`--no-minify` is not a safe switch for the bare-import guard**: the old regex bridged newlines,
  so a doc comment naming a specifier looked like a surviving import. Comments are stripped first;
  the bridge stops at `;`/quote/paren.
- **`check:live` reads `cdn.json`** and probes one flat sheet plus one glyph; without a flat layer
  it falls back to the registry paths. `release-doc` maps subpaths through `releases/cdn.json`, so
  notes and README install blocks print URLs the tag actually serves.
- **Windows**: `tar` needs repo-relative paths, and every CRLF warning on commit is `.gitattributes`
  noise, not a failure.

### 9.7 What this revision changes in §3

Option **B** stands, but "flat" now means *flat names mirroring the specifier*, not "one file
per component". Option **D** stays rejected for a second reason: it would also duplicate the
shared hubs. Options **F/G** are unchanged. Option **E** (npm) becomes cheaper later, because
the same derived-name rule is what an npm `exports` map already is.
