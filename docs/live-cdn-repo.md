# Live CDN repository

Operational guide for the published `@aio-ui/*` packages: what is live, which repository and tag
serve it, the commands that publish it, and the checks that must pass before anything is pushed.

Last verified: **2026-12-03** — the published tag is **`v0.3.1`** (**38 packages**, 77 exact + 2
wildcard subpath rows, mode B, jsDelivr `200`). Probed on `v0.3.1`: `registry.json`,
`aio-ui{,.min}.{js,css}`, the glyph `imgs/add-cart.svg` and
`raw/releases/v0.3.1/aio-ui-base-0.3.1.tgz` all return `200`
(`check:live` 7/7), the package
modules and stylesheets answer `200`, and the CDN `checksums.txt` is byte-identical to the local
one. Tags `v0.2.1` … `v0.3.1` exist; the earlier ones (`v0.1.0`, `v0.1.1`, `v0.2.0`) were deleted
when the repository was renamed, because their content named the old repository and jsDelivr pins
a served tag permanently — a fix ships as a **new version** (§8). Installing from a clone is §3,
the branch README is §2.1.

> **Branch rename (2026-11-18).** The orphan branch is now **`releases`**, not `cdn`; it carries
> both the unpacked tree (jsDelivr import maps) and each version's `v<version>/*.tgz`, so one
> checkout serves `npm i` and the browser. It lives at `<repo>/releases` (a git worktree, ignored
> on `main`) and `temp/` is scratch only. `@cdn` URLs are retired — use `@releases` or the tag.
> GitHub release assets are no longer part of the flow: a tarball is a file on the branch.

> **`v0.3.1` published (2026-12-03).** 38 packages, **mode B**, 1.48 MB total, heaviest `input`
> 0.24 MB; branch root `aio-ui{,.min}.{js,css}` (`min.js` 550.9 kB, `min.css` 169.9 kB) plus
> `imgs/` — **114 glyphs**. Carries the code-block icon actions (`iCodeBlockAction.icon`, `copy` /
> `editable` shorthands, action row inside `pre.paper`) and the footer rebuild (`contacts`,
> `socials`, `navigations`, `appearance` variants), plus the Form spinner selector fix that
> unblocked the bundled minify. `publish-releases` (branch `2f2ecf8`) then `publish-cdn` (branch
> `7080c88`, tag `v0.3.1`); `check:live` 7/7. `v0.3.0` stays untouched.
> → `docs/releases/v0.3.1.md`
>
> **`v0.3.0` published (2026-11-29).** 38 packages, **mode B**, 1.45 MB total, heaviest `input`
> 0.24 MB; branch root `aio-ui{,.min}.{js,css}` (`min.js` 545.7 kB, `min.css` 167.5 kB) plus
> `imgs/` — **112 glyphs**. Carries the dropdown icon work (`iBasicSelectOption.icon` reaching
> `@dropdown>menu>item` and the picked badge, default placeholder `Select Options`), composite
> field states on the whole frame, the public `iFormNode` / `iFormSchema` / `formConfig` aliases,
> and the `http-service` cache-namespace fix. `v0.2.9` stays untouched. `publish-releases`
> (branch `118a495`) then `publish-cdn` (branch `0ba7b7a`, tag `v0.3.0`); `check:live` 7/7.
> → `docs/releases/v0.3.0.md`
>
> **`v0.2.9` published (2026-11-28).** 38 packages, **mode B**, 1.44 MB total, heaviest `input`
> 0.24 MB; branch root `aio-ui{,.min}.{js,css}` (`min.js` 544.8 kB, `min.css` 163.4 kB) plus
> `imgs/` — **112 glyphs**, `close` retired for `cross`. Carries the b112/b113 work: one field
> schema (`iFieldNode`, `AnyInputSchema` gone), `icons.css` links only, one tab id pair, and
> `config.minHeight` landing on the form root. `v0.2.8` stays untouched: jsDelivr had already
> served it (`immutable`), so the fix ships as a new version — the `v0.1.1` lesson. `publish-releases`
> (branch `fe8e2ba`) then `publish-cdn` (branch `0282f4e`, tag `v0.2.9`); `check:live` 7/7.
> → `docs/releases/v0.2.9.md`
>
> **`v0.2.8` published (2026-11-27).** 38 packages, **mode B**, 1.44 MB total, heaviest `input`
> 0.23 MB; branch root `aio-ui{,.min}.{js,css}` (`min.js` 543.9 kB, `min.css` 173.7 kB) **plus
> `imgs/`** — the bundled sheet links its 107 glyphs (`url("./imgs/x.svg")`) instead of inlining
> them, so the folder travels beside the CSS and `registry.bundle.imgs` records it. `publish-releases`
> (branch `832f891`) then `publish-cdn` (branch `be9be5b`, tag `v0.2.8`); `check:live` 7/7.
> → `docs/releases/v0.2.8.md`
>
> **`v0.2.7` published (2026-11-26).** 38 packages (was 37 — `@aio-ui/header` joins), **mode B**,
> 1.39 MB total, heaviest `input` 0.23 MB; branch root `aio-ui{,.min}.{js,css}` (`min.js`
> 543.4 kB, `min.css` 379.2 kB). `publish-releases` (branch `9087efc`) then `publish-cdn` (branch
> `3d15f1a`, tag `v0.2.7`); `check:live` 6/6. Carries the PascalCase class-file rename (see the
> migration note). → `docs/releases/v0.2.7.md`
>
> **`v0.2.6` published (2026-11-25).** 37 packages, **mode B** (declared: every internal edge is a
> tarball URL), 1.33 MB total, heaviest `input` 0.23 MB; branch root `aio-ui{,.min}.{js,css}`
> (`min.js` 539.1 kB, `min.css` 374.3 kB). `publish-releases` (branch `9d830be`) then
> `publish-cdn` (branch `f255d82`, tag `v0.2.6`); `check:live` 6/6 → `200`, package probes `200`,
> published and local `checksums.txt` agree on `aio-ui-input-0.2.6.tgz` (`ed3ffe28…30ffdb`).
> → `docs/releases/v0.2.6.md`
>
> **`v0.2.4` published (2026-11-21).** 39 packages, **mode B** (declared: every internal edge is a
> tarball URL). Mode A was produced first and refused by the size gate — 34.07 MB total, heaviest
> tarball `table` 3.80 MB against the 2.00 MB budget. Mode B: 1.29 MB total, heaviest `input`
> 0.20 MB, 1.28 MB gzipped. The branch root also carries `aio-ui{,.min}.{js,css}`
> (`min.js` 371.5 kB, `min.css` 372.5 kB). Probed after publish: `@v0.2.4/registry.json`,
> `aio-ui.min.js`, `aio-ui.min.css`, `raw/releases/v0.2.4/aio-ui-form-0.2.4.tgz`, and
> `releases/README.md` all return `200`; the local and published `checksums.txt` sha256 for
> `aio-ui-form-0.2.4.tgz` agree (`93be0648…5a568`).

## 1. What is live

> **Repository rename (2026-11-16).** The project moved from `sieteminerva/-aio-ui-dev` to
> `sieteminerva/AIO-UI`; branches and tags moved with it, and `v0.2.1` is the first release built
> under the new name — its `registry.json` names it throughout. Two facts worth keeping straight:
>
> - `@v0.2.0` stays **pinned** at jsDelivr against the content it first served, which named the old
>   repository. That is why the rename shipped as `0.2.1` and not as a re-tag: a purge does not move
>   a pinned version.
> - The **release assets** (the `.tgz` files) are attachments, not git objects, so they do not travel
>   with a clone or a push. `v0.2.1` carries all 43 of them, uploaded after the rename — that is what
>   makes the `tarball` URLs inside `registry.json` resolve. Publishing a new version means repeating
>   that upload (`gh` is absent on this machine, so it is a REST call or the web UI).

| Piece          | Value                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Repository     | `https://github.com/sieteminerva/AIO-UI` (public)                                              |
| Default branch | `main` — source only; `dist/` is gitignored                                                    |
| CDN branch     | `releases` — orphan branch: the unpacked tree at the root **and** `v<version>/*.tgz` beside it |
| Local checkout | `<repo>/releases` — a git worktree of that branch, ignored on `main`                           |
| Version tag    | `v0.3.1` — the current published tag (38 packages, 77 exact + 2 wildcard rows)                 |
| CDN base       | `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.1/`                                      |
| Branch README  | `…@v0.3.1/README.md` — generated at publish time, see §2.1                                     |
| Install URL    | `…/raw/releases/v<version>/aio-ui-<name>-<version>.tgz` — no GitHub release asset to upload    |
| Packages       | 38 (4 framework roots, 23 components, 7 modules, 3 themes, 1 kit)                              |
| Glyph folder   | `imgs/` at the branch root — 112 files, beside `aio-ui.css` (`registry.bundle.imgs`)           |

Why the split: jsDelivr serves **repository files**, and `dist/` is not committed on `main`.
`scripts/publish-cdn.mjs` rebuilds the tag content from the release tarballs on `releases`, so the
import map works while `main` stays source-only. The same branch carries the tarballs, so one URL
installs a package and one ref serves it to the browser.

> **Resolved 2026-11-13.** `v0.1.0` was published and then force-moved; jsDelivr had already
> pinned it, so that tag keeps serving the first commit it saw (37 packages, old `integrity`).
> Batch 13 stopped repairing it and published `v0.1.1`. Never move a tag jsDelivr has served —
> bump the version. `@releases` and `@<commit-sha>` are the only refs that revalidate.

## 2. Live URLs

### 2.0 Flat layer (from `v0.3.3`)

The tag carries the **flat layer**, built by `scripts/build-parts.mjs`: the published module
name **is** the specifier with the scope stripped, so nothing has to be looked up. Files a sheet
links (`url("imgs/…")`) travel beside it, and `scripts/probe-parts.mjs` resolves every link
against the staged tree before `publish-cdn.mjs` commits.

The rule, stated once: `<base>/<specifier with "@aio-ui/" removed>.js` and the same path with
`.css` when the subpath has a sheet. Every specifier in the repo is derivable, which is what
removes the import map — not flattening the package set. Sub-modules stay separate files
(`input/dropdown.js`, `form/multistep-adapter.js`) and hubs are single shared chunks
(`core.js`, `base.js`, `utilities.js`, `module-loader.js`), so there is exactly one
`ComponentRegistry`. A bare `@aio-ui/` import left in any chunk fails the build.

```text
@aio-ui/grid                     …@v0.4.0/grid.js
@aio-ui/input/dropdown           …@v0.4.0/input/dropdown.js
@aio-ui/form/multistep-adapter   …@v0.4.0/form/multistep-adapter.js

sheet for @aio-ui/input/Dropdown.css
                                 …@v0.4.0/css/packages/components/input/Dropdown.css

manifest                         …@v0.4.0/cdn.json
no-build pair                    …@v0.4.0/aio-ui.js   …/aio-ui.min.js   …/aio-ui.css   …/aio-ui.min.css
```

- A chunk resolves its neighbours by a relative URL, so a generated site needs **no import map**
  beyond the specifiers it names (`emit.ts` → `createFlatResolver()`, 8 entries for the gallery
  fixture where the package tree needed 85).
- Sheets keep the `css/packages/<group>/<package>/` depth because a parent component `@import`s
  its child's sheet by a relative path.
- `cdn.json` is metadata (per-file bytes + sha256); nothing resolves through it.
- `packages/**` is **not** on the tag any more: the tarballs are the install path, GitHub Release
  assets are the archive. Reason: the tag had grown to 55.1 MB (46 MB of it archived past
  releases) and jsDelivr refuses a package above 50 MB, so a cold file answered 403.
- Retention keeps the newest 3 `v<version>/` archives; `publish-cdn.mjs` refuses to push a tree
  above 40 MB.

Legacy layout (tags up to `v0.3.2`) — kept here for the URLs older sites pin:

```text
registry     https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.8/registry.json
layout       https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.8/layout.json
checksums    https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.8/checksums.txt
readme       https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.8/README.md

glyph        https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.8/imgs/add-cart.svg

# bare package root → <dir>/<entry>
@aio-ui/core         …@v0.2.8/packages/core/dist/index.js
@aio-ui/form         …@v0.2.8/packages/components/form/dist/index.js

# exact export subpath → <dir>/<real file>
@aio-ui/form/validation-adapter
    …@v0.2.7/packages/components/form/dist/adapters/Validation.js
@aio-ui/input/dropdown
    …@v0.2.7/packages/components/input/dist/Dropdown/Dropdown.js

# stylesheet → dist/ (never the source root)
@aio-ui/form/Form.css
    …@v0.2.7/packages/components/form/dist/Form.css
```

URL = `base` + `layout[pkg].dir` + the file from that package's `exports` map. Prefixes alone
(`@aio-ui/utilities/` → `…/utilities/dist/`) cannot add `.js`; the import map therefore carries
every exact subpath too (`emit.ts` → `createCdnResolver().exact()`).

`@v0.2.8` is the current published tag. jsDelivr also accepts `@0.2.8` (it normalises), but
generated sites always use the tag name recorded as `engine.resolved`.

### 2.1 Branch README

`publish-cdn.mjs` renders `templates/cdn/README.md.tpl` into `README.md` on the `releases` branch, so
the published branch documents itself instead of depending on a guide that never ships there. The
package table is generated from `registry.json` at publish time (name, directory, root entry,
release asset), so it cannot go stale; the rest covers import-map refs, offline install from the
release assets with the peer closure, updates, and tag immutability.

Verified at publish time: `node scripts/release-doc.mjs --probe` → `7/7` on `v0.2.8`, and the
published `aio-ui.css` answers `200` with 107 relative `url("./imgs/…")` links (the first one,
`imgs/add-cart.svg`, answers `200 image/svg+xml`). Body of the branch README reports `Version
0.2.8` / `Packages 38`.

## 3. Installing locally (the packages are not on npm)

No `@aio-ui/*` package is published to the npm registry, so `npm i @aio-ui/core` fails. A
project consumes the framework from this repository. Two facts follow from that:

- `dist/` is gitignored — a fresh clone has **no** `dist/`, and nothing is importable until
  `npm run build:pkgs` has run once.
- The workspace is **38 packages** in six globs: `packages/*` (4: `base`, `core`,
  `styles`, `utilities`), `packages/components/*` (22), `packages/modules/*` (7),
  `packages/themes/*` (3), `packages/kits/*` (1: `themes`), plus `demo/` (1 app).

### 3.1 Clone and build once

```bash
git clone https://github.com/sieteminerva/AIO-UI.git aio-ui
cd aio-ui
npm install          # workspace install: 38 packages + 2 examples
npm run build:pkgs   # writes dist/ (JS + .d.ts + copied CSS) for every TS package
npm run verify:pkgs  # the release gate: build → typecheck → bounds → api → catalogue → version → tests → examples
```

`npm run build:pkgs` builds **36** of the 37: `@aio-ui/styles` is CSS-only and has no build
script. `check:api` and `version:check` report all 37.

### 3.2 Consume it from another project

**A. `file:` dependencies (bundled app).** Declare every package you need. Components depend on
each other through `peerDependencies` (`@aio-ui/base`, `@aio-ui/core`, …); npm resolves a peer to
the installed copy only when that copy is declared locally, otherwise it tries the registry and
404s.

```json
{
  "dependencies": {
    "@aio-ui/core": "file:../aio-ui/packages/core",
    "@aio-ui/base": "file:../aio-ui/packages/base",
    "@aio-ui/code-block": "file:../aio-ui/packages/components/code-block"
  }
}
```

Then `npm install`. `file:` copies at install time, so re-run it after every framework pull.

> Do **not** consume `@aio-ui/themes` as a `file:` dep: the kit declares a real `dependency` on
> publication packages, so npm would go to the registry. Import the individual packages instead, or use option B.

**B. Workspace link (framework and app in one repo).** Add the app as another workspace member —
this is what `demo/` does:

```bash
mkdir -p my-app && cd my-app && npm init -y
cd ../.. && npm install     # links every @aio-ui/* into node_modules
```

…and add the folder to `workspaces` in the root `package.json`.

Imports then resolve through the workspace symlinks; `npm run build:pkgs` is the only rebuild
step (a new `exports` entry additionally needs a dev-server restart — Vite caches the map).

**C. Browser import map (no bundler).** Serve the built files and map each specifier to the file
`layout.json` names for it:

```html
<script type="importmap">
  {
    "imports": {
      "@aio-ui/core": "/aio-ui/packages/core/dist/interface.js",
      "@aio-ui/code-block": "/aio-ui/packages/components/code-block/dist/index.js",
      "@aio-ui/code-block/CodeBlock.css": "/aio-ui/packages/components/code-block/dist/CodeBlock.css"
    }
  }
</script>
```

A prefix cannot add `.js`, so map every package root **and** every exact `exports` subpath.

### 3.3 Update to the newest repository state

```bash
cd aio-ui
git switch main
git pull --ff-only      # fast-forward only: main is never rewritten
npm install             # required when a package or dependency was added
npm run build:pkgs      # dist/ is not tracked, so this always follows a pull
npm run verify          # optional
```

If a package was **added or renamed**, refresh the map the generator and installer read:

```bash
node scripts/release.mjs --version <v> --apply   # writes releases/v<v>/layout.json
```

In the consuming project, run `npm install` again for `file:` deps and add a `file:` entry for
any package that did not exist before.

### 3.4 Package list — name → directory → entry

Generated from `releases/v<version>/layout.json`, so it matches what the resolver and the CDN serve.
The CDN URL of any row is the tag base + `Directory` + the file, e.g.
`…@v0.2.7/packages/components/code-block/dist/index.js`.

> **Shipped in `v0.2.7`.** Class sheets are PascalCase, so the specifiers are `Input.css`,
> `Dropdown.css`, `FileUploader.css`, `InputControls.css`, `InputPicker.css` and `IdAddress.css`.
> The table below describes the source surface; `v0.2.7` serves these names, while **`v0.2.6` and
> earlier still serve the lowercase names** (`@aio-ui/input/input.css` …) — a pinned tag never moves.

| Package                    | Directory                           | Entry (`exports["."]`) | Stylesheet subpath                                                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ---------------- | ---------------------------- | --------------- | -------------------------------- | --- | ---------------------- | ------------------------------- | --------------- | --- |
| `@aio-ui/accordion`        | `packages/components/accordion`     | `dist/index.js`        | `Accordion.css` → `dist/Accordion.css`                                                                                                                                                                                                                         |
| `@aio-ui/animations`       | `packages/modules/animations`       | `dist/index.js`        | `Animations.css` → `dist/Animations.css`                                                                                                                                                                                                                       |
| `@aio-ui/article`          | `packages/components/article`       | `dist/index.js`        | `Article.css` → `dist/Article.css`                                                                                                                                                                                                                             |
| `@aio-ui/badge`            | `packages/components/badge`         | `dist/index.js`        | `Badge.css` → `dist/Badge.css`                                                                                                                                                                                                                                 |
| `@aio-ui/base`             | `packages/base`                     | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/carousel`         | `packages/components/carousel`      | `dist/index.js`        | `Carousel.css` → `dist/Carousel.css`                                                                                                                                                                                                                           |
| `@aio-ui/code-block`       | `packages/components/code-block`    | `dist/index.js`        | `CodeBlock.css` → `dist/CodeBlock.css`                                                                                                                                                                                                                         |
| `@aio-ui/core`             | `packages/core`                     | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/dom-renderer`     | `packages/modules/dom-renderer`     | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/event-emitter`    | `packages/modules/event-emitter`    | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/fab-menu`         | `packages/components/fab-menu`      | `dist/index.js`        | `FabMenu.css` → `dist/FabMenu.css`                                                                                                                                                                                                                             |
| `@aio-ui/footer`           | `packages/components/footer`        | `dist/index.js`        | `Footer.css` → `dist/Footer.css`                                                                                                                                                                                                                               |
| `@aio-ui/form`             | `packages/components/form`          | `dist/index.js`        | `Form.css` → `dist/Form.css`                                                                                                                                                                                                                                   |     | `@aio-ui/header` | `packages/components/header` | `dist/index.js` | `Header.css` → `dist/Header.css` |     | `@aio-ui/http-service` | `packages/modules/http-service` | `dist/index.js` | —   |
| `@aio-ui/id-address`       | `packages/components/id-address`    | `dist/index.js`        | `IdAddress.css` → `dist/IdAddress.css`                                                                                                                                                                                                                         |
| `@aio-ui/input`            | `packages/components/input`         | `dist/index.js`        | `Input.css` → `dist/Input.css`, `Dropdown.css` → `dist/Dropdown/Dropdown.css`, `FileUploader.css` → `dist/FileUploader/FileUploader.css`, `InputControls.css` → `dist/InputControls/InputControls.css`, `InputPicker.css` → `dist/InputPicker/InputPicker.css` |
| `@aio-ui/markdown`         | `packages/components/markdown`      | `dist/index.js`        | `Markdown.css` → `dist/Markdown.css`                                                                                                                                                                                                                           |
| `@aio-ui/grid`             | `packages/components/masonry`       | `dist/index.js`        | `Grid.css` → `dist/Grid.css`                                                                                                                                                                                                                                   |
| `@aio-ui/menu`             | `packages/components/menu`          | `dist/index.js`        | `Menu.css` → `dist/Menu.css`                                                                                                                                                                                                                                   |
| `@aio-ui/message`          | `packages/components/message`       | `dist/index.js`        | `Message.css` → `dist/Message.css`                                                                                                                                                                                                                             |
| `@aio-ui/modal`            | `packages/components/modal`         | `dist/index.js`        | `Modal.css` → `dist/Modal.css`                                                                                                                                                                                                                                 |
| `@aio-ui/mode-switcher`    | `packages/components/mode-switcher` | `dist/index.js`        | `ModeSwitcher.css` → `dist/ModeSwitcher.css`                                                                                                                                                                                                                   |
| `@aio-ui/module-loader`    | `packages/modules/module-loader`    | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/pricing-card`     | `packages/components/pricing-card`  | `dist/index.js`        | `PricingCard.css` → `dist/PricingCard.css`                                                                                                                                                                                                                     |
| `@aio-ui/product`          | `packages/components/product`       | `dist/index.js`        | `index.css` → `dist/index.css`                                                                                                                                                                                                                                 |
| `@aio-ui/router`           | `packages/modules/router`           | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/section`          | `packages/components/section`       | `dist/index.js`        | `Section.css` → `dist/Section.css`                                                                                                                                                                                                                             |
| `@aio-ui/skeleton`         | `packages/components/skeleton`      | `dist/index.js`        | `Skeleton.css` → `dist/Skeleton.css`                                                                                                                                                                                                                           |
| `@aio-ui/styles`           | `packages/styles`                   | — (CSS only)           | `index.css` → `src/index.css`                                                                                                                                                                                                                                  |
| `@aio-ui/tab`              | `packages/components/tab`           | `dist/index.js`        | `Tab.css` → `dist/Tab.css`                                                                                                                                                                                                                                     |
| `@aio-ui/table`            | `packages/components/table`         | `dist/index.js`        | `Table.css` → `dist/Table.css`                                                                                                                                                                                                                                 |
| `@aio-ui/theme`            | `packages/modules/theme`            | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/theme-cyberpunk`  | `packages/themes/cyberpunk`         | `dist/index.js`        | `CyberpunkTheme.css` → `dist/src/CyberpunkTheme.css`                                                                                                                                                                                                           |
| `@aio-ui/theme-default`    | `packages/themes/default`           | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/theme-horizontal` | `packages/themes/horizontal`        | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/themes`           | `packages/kits/themes`              | `dist/index.js`        | —                                                                                                                                                                                                                                                              |
| `@aio-ui/utilities`        | `packages/utilities`                | `dist/index.js`        | —                                                                                                                                                                                                                                                              |

## 4. Prerequisites (do not skip)

1. **Public repository.** jsDelivr cannot serve private repos. If it must stay private, host the
   CDN tree on GitHub Pages/Cloudflare instead and change `registry.base`.
2. **Right remote.** `origin` must be the publish repository:
   ```bash
   git remote -v
   # origin  https://github.com/sieteminerva/AIO-UI.git
   # rajutan https://github.com/sieteminerva/rajutan.git   ← older repo, never push main here
   ```
3. **Credentials.** Git Credential Manager (browser login) or a PAT with `repo` scope. CI must use
   `GIT_TERMINAL_PROMPT=0` and/or a token, never an interactive prompt.
4. **Clean, committed `main`.** The tag is built from release artefacts, but source must compile
   from the commit you intend to publish.
5. **Tooling.** Node 20+, Git, and `tar` on PATH (Git for Windows ships bsdtar). The publisher
   passes repo-relative paths because Windows `tar` treats `C:\...` as a remote host.
6. **Version alignment.** Every package must already be at the target version:
   ```bash
   npm run version:report
   npm run version:check
   ```
7. **Green gate.** `npm run verify:pkgs` must pass (build 36 TS packages → typecheck → bounds → api →
   catalogue → version → tests → example builds; `@aio-ui/styles` is CSS-only).
8. **Fresh layout.** `layout.json` describes packages by directory and exports; regenerate it
   before packaging so a moved package cannot produce a stale map.
9. **Coordinates.** `scripts/release.mjs` defaults to `sieteminerva/AIO-UI`. Override with
   `GITHUB_REPOSITORY=<owner>/<repo>` when publishing a fork; the base URL is written into
   `registry.json` and into every generated import map.

## 5. Procedure — publish (or refresh) a release

Run from the repository root.

### Step 1 — gate

```bash
npm run verify
```

### Step 2 — build every package

```bash
npm run build:pkgs
```

This emits `dist` (JS + `.d.ts` + copied CSS), adds `.js` to relative imports, and strips CSS
side-effect imports. `dist/` stays untracked.

### Step 3 — regenerate the layout map

```bash
node scripts/release.mjs --version <v> --apply   # writes releases/v<v>/layout.json
```

### Step 4 — build release artefacts

```bash
V=0.2.1                                            # the version being published
node scripts/release.mjs --version "$V"            # dry run: prints the target and first packages
node scripts/release.mjs --version "$V" --apply    # writes releases/v$V/ (branch worktree)
```

Expected output: `38 tarball(s) + registry.json + layout.json + checksums.txt`.

Sanity checks:

```bash
node -e "const r=require('./releases/v$V/registry.json'); console.log(r.repository, Object.keys(r.packages).length)"
cd "releases/v$V" && sha256sum -c checksums.txt | grep -v ': OK$' ; cd -
```

> A release directory that does not exist yet is normal before Step 4, but it makes
> the generator repository's compat test **skips its 15 contract tests** rather than fail — re-run that
> file after Step 4 to prove the artefacts.

### Step 5 — publish the tarballs and the CDN tree

The two publishers share one worktree (`releases/`, created on first use by
`scripts/releases-worktree.mjs`), and the same branch now carries both halves:

```bash
node scripts/publish-releases.mjs            # dry run: registry vs tarballs, file list, total size
node scripts/publish-releases.mjs --apply    # commit v$V/ and push `releases`

node scripts/publish-cdn.mjs                 # dry run: assembles releases/.stage/cdn and stops
node scripts/publish-cdn.mjs --apply         # unpacked tree + tag, push branch + tag
```

What `publish-cdn.mjs` does (from `2026-12-10`, the **flat** mode):

1. runs `scripts/build-parts.mjs` into `releases/.stage/cdn` — `accordion.js`, `input/dropdown.js`,
   `css/packages/**`, `cdn.json` (one file per specifier, derived name, relative edges);
2. copies the no-build pair (`aio-ui.js/.min.js/.css/.min.css`), `imgs/` and the metadata
   (`registry.json`, `layout.json`, `checksums.txt`);
3. renders `README.md` from `templates/cdn/README.md.tpl`;
4. wipes the branch root except `.git` and the `v<version>/` archives, prunes archives beyond the
   newest **3** (`--keep <n>`), then copies the staged tree in;
5. refuses to continue when the resulting tag would exceed **40 MB**;
6. commits, moves tag `v<version>` onto that commit, force-pushes `releases` and the tag.

`--with-packages` restores the pre-2026-12-10 behaviour (unpack every tarball into the tag) for a
one-off comparison. The flat mode is the default because the old tag reached 55.1 MB — past
jsDelivr's 50 MB package limit, which made uncached files answer 403.

> **Never re-move a tag jsDelivr already served.** It pins the tag to the first commit it saw
> (`immutable, max-age=31536000`) and ignores purges, so the ref would report a new commit while
> the CDN kept answering the old files. Re-publishing the same version is only safe before the
> first probe; after that, bump (`node scripts/version.mjs --apply --version 0.1.2`) and push a
> new tag. This is how `v0.1.1` came to exist.

### Step 6 — commit and push source/docs

```bash
git add -A
git commit -F <message-file>
git push origin main
```

### Step 6b — the GitHub release page (manual, needs a token)

Everything above works without GitHub auth; the tarballs are files on the `releases` branch and
`registry.json` points at `raw/releases/v<version>/…`. The **Releases page** is a separate
artefact: it needs a release object plus one uploaded asset per package, and that is the only step
this repository cannot do unattended (no `gh`, no token on the build machine).

The script is ready — run it yourself, token inline, never pasted into chat:

```bash
GITHUB_TOKEN=<your token> node scripts/publish-release-assets.mjs \
  --tag v<version> --body <release-notes.md> --apply
```

It creates the release (pre-release, body from the file) if it is missing and uploads every
`releases/v<version>/*.tgz`; re-running skips assets that already exist. Web-UI equivalent: open
`…/releases/new?tag=v<version>`, paste the notes, drag the contents of `releases/v<version>/`.
Treat this as the **last manual action** of a release, after the branch and tag are verified —
it changes nothing on the CDN, only what a human sees on the Releases page.

### Step 7 — purge and verify jsDelivr

```bash
curl -s "https://purge.jsdelivr.net/gh/sieteminerva/AIO-UI@v$V/registry.json" > /dev/null
sleep 3

for u in registry.json \
  packages/core/dist/index.js \
  packages/utilities/dist/AttributeUtils.js \
  packages/kits/frameworks/dist/index.js \
  packages/components/input/dist/Dropdown/Dropdown.InputModule.js \
  packages/modules/animations/dist/Animations.css \
  packages/components/form/dist/Form.css; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v$V/$u")" "$u"
done
```

Every line must be `200`.

### Step 8 — real-CDN smoke test

Generate copies whose import map points at the published tag, then serve the files locally:

```bash
SMOKE_BASE=https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v$V/ \
  (the compat test runs in the generator repository against this tag)

node temp/smoke/serve.mjs 5300
# open http://localhost:5300/temp/cdn-smoke/store/#checkout
# open http://localhost:5300/temp/cdn-smoke/gallery/#home
```

Pass criteria: store form renders a fieldset with fields; gallery mounts masonry and carousel;
hosts are `div#masonry` / `div#carousel` (no custom elements); console has no error, warning or
404; stylesheet links point at `cdn.jsdelivr.net`.

### Step 9 — commit and push source/docs

```bash
git add -A
git commit -m "chore(release): v$V"
git push origin main
```

Never push `main` to the old `rajutan` remote.

## 6. Updating an existing version vs a new version

| Situation                          | Action                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| Same version, bytes not served yet | Steps 2–8 with the same `--version`; safe only **before** the first probe of the new tag |
| New version                        | `node scripts/version.mjs --apply --version 0.2.1` → steps 2–8 with the new number       |
| Only docs/scripts changed          | Normal commit to `main`; no CDN work                                                     |
| A site must stay on the old engine | Do nothing — presets pin `engine.resolved`; regeneration is explicit                     |

## 7. Rollback

- **Restore an earlier CDN tree:** move the `releases` **branch** back to the previous commit. The tag
  cannot be repaired once jsDelivr has served it — publish a new version instead.
  ```bash
  git push origin <old-cdn-commit>:refs/heads/releases --force
  curl -s "https://purge.jsdelivr.net/gh/sieteminerva/AIO-UI@releases/registry.json" > /dev/null
  ```
- **Remove local artefacts:** `rm -rf releases/v<version> releases/.stage` (the worktree itself
  stays — `git worktree remove releases` only when the branch is abandoned).
- **Undo a version bump:** `git restore packages package.json package-lock.json`.
- Do not rewrite `main`; revert with a new commit.

## 8. Troubleshooting

| Symptom                                                                              | Cause                                                                                                                                     | Fix                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every package URL 404s, `registry.json` 404s                                         | Tag still points at `main` (no `dist`)                                                                                                    | Run `publish-cdn.mjs --apply`                                                                                                                                                                     |
| One subpath 404s (`dropdown/module`)                                                 | URL derived from the specifier                                                                                                            | Check `layout.subpaths`; resolver must use `exports`                                                                                                                                              |
| A stylesheet 404s at the package root                                                | CSS export names a source file                                                                                                            | Prefer `dist/` for CSS in `release.mjs` / `layout.mjs`                                                                                                                                            |
| Browser ignores the import map                                                       | Missing `"imports"` wrapper                                                                                                               | `runtime.ts` serialises `site.importMap`                                                                                                                                                          |
| `tar (child): Cannot connect to …`                                                   | Absolute Windows path passed to tar                                                                                                       | Use repo-relative paths (the script already does)                                                                                                                                                 |
| `422 already_exists` on upload                                                       | Asset name already present                                                                                                                | Delete the old asset, then upload                                                                                                                                                                 |
| jsDelivr keeps serving the old bytes                                                 | CDN cache                                                                                                                                 | Purge the URL(s), wait a few seconds, hard-reload                                                                                                                                                 |
| `@releases` still reports the previous version                                       | Branch refs are cached `s-maxage=43200` (12 h); a wildcard purge does not always evict the file                                           | Purge the **exact** file (`…@releases/registry.json`), then re-probe                                                                                                                              |
| Moved the tag, jsDelivr still serves the old tree                                    | jsDelivr pins a tag to a commit (`immutable, max-age=31536000`); purge reports `finished` and changes nothing                             | Closed in `v0.1.1`: never force-move a served tag. Publish a **new version** (`version.mjs --apply --version 0.2.1`) or point `registry.base` at `@<commit-sha>` / `@releases`.                   |
| Old registry + new assets (`integrity` mismatch)                                     | A tag's registry was cached before the assets were replaced                                                                               | Treat that tag as unusable; publish a new version                                                                                                                                                 |
| jsDelivr 404s the whole repo                                                         | Repository is private or tag missing                                                                                                      | Make it public / check `git ls-remote`                                                                                                                                                            |
| `fatal: not a git repository: …/boilerplate-rajutan/gallery/.git/worktrees/releases` | `releases/.git` still points at the pre-rename checkout; the admin dir is gone                                                            | `rm -f releases/.git` → `git worktree prune` → empty `releases/` → `git worktree add -B releases releases origin/releases`. Do **not** delete `releases/v<version>/` folders you have not pushed. |
| `spawnSync … ENOBUFS` inside `release.mjs`                                           | `npm pack --json` prints the whole file list; the 1 MB `execSync` default buffer is too small for mode A                                  | Fixed 2026-11-21: `maxBuffer: 256 MB` in the pack call                                                                                                                                            |
| `aio-ui.min.css` larger than `aio-ui.css`                                            | Lightning CSS downlevelled native nesting into expanded rules (saw 677 vs 500 kB)                                                         | Fixed 2026-11-21: `cssTarget: "chrome130"` + `cssMinify: "esbuild"` → `min.css` 372.5 kB                                                                                                          |
| A release folder exists but nothing published                                        | `release.mjs --apply` writes into the worktree; publishing is a separate commit                                                           | `publish-releases.mjs --apply` then `publish-cdn.mjs --apply`                                                                                                                                     |
| A flat sheet 200s but its glyphs/woff files 404                                      | A sheet's `url()` links are not implied by `cdn.json` (the layer once shipped `icons.css` with 121 links and 0 files)                     | `build-parts.mjs` copies sidecar assets (svg/png/woff) at the sheet's depth into `packages[n].assets`; `probe-parts.mjs` resolves every link and `publish-cdn.mjs` runs it before pushing         |
| A media-query rule silently loses to the base rule                                   | The media selector was not re-named to the same specificity (`section:is(.grid), .grid` is `(0,2,1)`; bare `.grid > .cells` is `(0,2,0)`) | Re-name the full selector inside the media block, per `rules.md`                                                                                                                                  |
| `api.mjs --check` fails after a build                                                | `dist/` came from `tsc`, which does not add `.js` to relative imports                                                                     | Build `dist/` with `build-pack.mjs`, never `tsc`                                                                                                                                                  |
| Flat chunks still import `@aio-ui/…` after a rename                                  | `node_modules/@aio-ui/*` are workspace junctions that keep pointing at the old directory                                                  | `npm install` after moving a package folder                                                                                                                                                       |
| The bare-import guard fires on a doc comment                                         | `--no-minify` leaves comments in the output; the old regex bridged newlines                                                               | The guard strips comments first and stops the bridge at `;`/quote/paren — do not "fix" it by minifying                                                                                            |
| `check:live` probes the wrong URLs                                                   | It reads `cdn.json`; without a flat layer it falls back to the registry paths                                                             | Publish the flat layer first, then `release-doc` maps subpaths through `releases/cdn.json`                                                                                                        |

## 9. Pre-flight checklist

Last published: **`v0.3.3`** — 2026-12-10, branch `releases` at `b513f44`, **40** packages, mode B,
flat layer 1.43 MB (tag tree 17.63 MB with three archives), `check:live` 9/9. It carries the flat
layer and `@aio-ui/icons` in one tag. `v0.3.2` (2026-12-06) published before it: whole-family bump
for the `@aio-ui/diagram` debut. `v0.3.4` is queued (the three g69 fixes, not yet tagged).

**One tag per release; package versions may differ from it.** The folder is `v<tag>/`, the
tarball is `aio-ui-<package>-<package version>.tgz`, and `registry.packages[name].version` records
which one a file carries. A patch therefore ships as `version.mjs --apply --bump <pkg> --tag <new>`
plus a `release.mjs --apply` that copies the unchanged tarballs instead of repacking them.

> **A partial bump still repacks every dependent.** Each internal edge is a tarball URL that
> carries the _tag_, so a dependent's manifest changes even when its own source did not — it comes
> back with the same package version and different bytes, which `release.test.ts` refuses ("keeps
> an unchanged package's bytes identical"). `v0.2.8` was therefore published as a **whole-family**
> bump (`version.mjs --apply --version 0.2.8`); the reuse path only helps a package whose
> dependency set did not move at all.

```text
[ ] origin → sieteminerva/AIO-UI (rajutan is only the legacy remote)
[ ] working tree committed
[ ] npm run verify:pkgs → exit 0 (build:pkgs + check + test + gallery build)
[ ] npm run build:bundle → aio-ui{,.min}.{js,css} in temp/bundle/dist
[ ] version.mjs --apply --bump <pkg…> --tag <x.y.z> → only the changed packages move
[ ] release.mjs --version <x> --apply --strict [--bundle] → unchanged tarballs copied, not
    repacked; the drift report refuses a change with no bump; size gate prints heaviest + total
[ ] publish-releases.mjs --apply → v<version>/ committed and pushed
[ ] publish-cdn.mjs --apply → branch root + bundled pair + tag pushed
[ ] docs/releases/v<version>.md carries the FULL live CDN path table — generated by
    `node scripts/release-doc.mjs --version <x> --apply` from `registry.json` (one row per
    package subpath, wildcards included) plus the four branch-root bundle rows
    (`<!-- artefacts:begin/end -->`, not packages — no tarball, no exports)
[ ] probes: `npm run check:live` → 200 for @v<version>/registry.json, aio-ui{,.min}.{js,css}, raw tarball
[ ] checksums: one local sha256 equals the published checksums.txt line
[ ] main pushed to origin
```

## 10. References

- `scripts/release.mjs` — tarballs, `registry.json`, `layout.json`, `checksums.txt`
- `scripts/publish-cdn.mjs` — orphan `cdn` branch, branch README, tag, push
- `orchestrator/src/emit.ts` — `createCdnResolver()`: base + `dir` + `exports` subpaths + prefixes
- `orchestrator/__test__/release.test.ts` — counts, checksums, every URL on disk, import-map closure
- `orchestrator/src/prompt.content.md` — agent handoff
- `.guidance/RAJUTAN.md` §6–§8 — pipeline and commands
