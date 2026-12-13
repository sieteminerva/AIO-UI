# AIO UI Framework — plan

Long-term **why** for this repository: `@aio-ui/*` (the framework) and `demo/` (the host app that
proves it). Only open work lives here; what landed is `git log` (one commit per decision, each
naming its evidence) and the architecture docs under `docs/`.

Last updated: 2026-12-13 · released `v0.3.4`

Tracking: this file = **why / long-term**. Next actions live in
`.guidance/project/framework.md`, indexed by `.guidance/project/STATUS.md`. One item lives in
exactly one file (`AGENT_RULES.md` §9).

---

## 0. Objective and constraints

### 0.1 Objective

A monorepo framework whose components are independently installable, rendered by one registry,
styled by lazily-loaded stylesheets, and built as real packages (`dist` JS + `.d.ts`). The form
family is the reference implementation: it owns its engines, composes sub-modules through a
manifest, and runs without the app.

`demo/` is the one host application: it proves the framework end to end (kitchen, form, product,
article) and is built by the same gate a consumer would run.

### 0.2 Constraints

- **TypeScript ~6.0** with `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals/Parameters`.
- **Vite 8 / rolldown** for `demo/`; `lightningcss` for sheets.
- **npm workspaces**: `packages/*`, `packages/components/*`, `packages/modules/*`,
  `packages/themes/*`, `packages/kits/*`, `demo`.
- **Boundaries are mechanical** (`scripts/bounds.mjs`): package edges follow the dependency graph,
  every deep import resolves through the target's `exports` map.
- **A capability lives in a module; a component only renders.** No builder imports its own CSS.
- **Distribution is GitHub only** (tarballs on the `releases` branch + the flat CDN tree); no npm
  registry, no server we operate.

### 0.3 Decisions already made

| Area           | Decision                                                                                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package layout | One package per component; sub-modules are subpaths of their owner, not packages — every `exports` subpath names one file.                                                                                                                                |
| Module sets    | `*_DEFINITIONS` (live definitions) + `*_MANIFEST` (refs, `scope: "form" \| "input"`); a nesting component partitions by id.                                                                                                                               |
| Styling        | One sheet per owner, injected once through `@aio-ui/core/Stylesheets`; field styling lives in `@aio-ui/input/Input.css`, form chrome in `Form.css`.                                                                                                       |
| Tokens         | Declared once at `:root` (+ `[data-theme]`, where themes put `--app-*`), never per `.field`.                                                                                                                                                              |
| IdAddress      | Adapter-based: `native`, `aio`, `base`, opt-in via `config.address.useAdapter`; metadata-driven columns, query cache, one HTTP contract.                                                                                                                  |
| Animations     | One uniform contract: `AnimationBehaviour<Options>` with `animate({ node, options, delay, signal, stopped, done })`, resolved through a registry, not a `switch`. Cancellation is an `AbortController` per run.                                            |
| Form messages  | Every user-facing sentence resolves through `iFormConfig.messages` (`category` → `slot` → `code`), with template strings for JSON/CMS config and functions for dynamic cases. Defaults preserve the previous wording exactly.                              |
| Publish        | `tsc` per package to `dist`, `exports` conditional: `development` → source, `types`/`default` → `dist`. Built in dependency order by `scripts/build-pack.mjs`.                                                                                          |

## 1. Framework — `@aio-ui/*` (`packages/*`, `demo`)

The framework ships independently installable packages. Its open work is cleanliness, the
publishing/install path, and the limits accepted on purpose.

### 1.1 Remaining work

#### 1.1.1 Docs and cleanliness

- `docs/framework/FIELD-TYPES.md` is out of sync with `packages/components/input/FieldTypes.ts`.
- Dead `console.log`, commented-out blocks and mojibake left in adapters.
- `Form.css` audit (chrome-only now; verify nothing field-level survived).

#### 1.1.2 Decided but not implemented

- **IdAddress payload names.** `beforeSubmit` maps `<level>_name` → `<level>`, while the demo names
  controls `address-<level>`: ids land in the payload, resolved names do not. Pick one convention,
  then the adapter follows it.
- **Multistep notices.** `messages.multistep.*` exists in config but nothing emits it; decide
  whether step navigation should speak or stay silent (validation already covers it).

### 1.2 Publishing and on-demand install (no npm)

**GitHub as the only origin**, two doors from one build:

- **Semver for real.** Fixed versioning across every package via `scripts/version.mjs`;
  `version:check` runs inside `verify`. Undo with `git restore packages package.json`.
- **Release pipeline.** `scripts/release.mjs` writes one tarball per package plus `registry.json`,
  `layout.json` and `checksums.txt` into the `releases` worktree (`releases/v<version>/`);
  `publish-releases.mjs --apply` commits and pushes the orphan `releases` branch.
- **Flat CDN layer.** `publish-cdn.mjs --apply` assembles `releases/.stage/cdn` (one module per
  specifier, `css/packages/**` with a sheet's linked files beside it, `cdn.json`), wipes and refills
  the branch root, moves the tag and force-pushes. `check:live` probes the published URLs.
- **Release notes are generated.** `release-doc.mjs --version <v> --apply` rewrites the two
  marker-bounded blocks of `docs/releases/v<v>.md`; `--readme --apply` refreshes every package
  README's install block and then `catalogue.mjs --apply`.
- **Host asset maps generated, not hand-written.** `ComponentRegistry.loadModule` only warns when
  missing, so a typo silently falls back to the built-in preset. Derive loaders from
  `import.meta.glob` or generate a virtual module. `scope` must never be derived — it is a
  component decision.
- **Scope vs repo owner.** `github.com/sieteminerva/AIO-UI` ≠ `@aio-ui/*`. Irrelevant for
  tarball/CDN installs; only GitHub Packages would require renaming the scope. Keep the scope.
  `scripts/release.mjs` defaults to that repository; `GITHUB_REPOSITORY` overrides it for a fork.

### 1.3 Known limits, deliberately deferred

- **Node ESM.** `tsc` does not rewrite relative imports, so emitted JS is extensionless
  (`import "./FormLayout"`): consumers must be bundlers. Full support means
  `moduleResolution: node16` plus `.js` extensions in every source import.
- **Fase 7-22 (optional).** `cascade`/`multistep`/`validation`/`calculation` could become
  installable packages instead of subpaths of `@aio-ui/form`.

### 1.4 Order here

1. **Docs batch** (1.1.1) — field types, dead code, `Form.css`.
2. **Release when the owner asks** — `version.mjs` → `verify` → `build:pkgs` → `build:bundle` →
   `release.mjs --apply` → `publish-releases.mjs --apply` → `publish-cdn.mjs --apply` →
   `release-doc.mjs --probe`.
3. **Host asset maps** (1.2) when a new component makes the hand-written map hurt.

## 2. Verification gate

`npm run verify` = typecheck → typecheck:demo → `check:bounds` → `check:edges` → `check:kit` →
`check:bundle` → `check:api` → `check:catalogue` → version → `test`, reading source only via
`customConditions: development`. `npm run verify:pkgs` adds `build:pkgs` (`dist` + `.d.ts` + copied
CSS) and the demo build. Current: **1098 tests / 95 files**, boundaries clean, both builds green.
Browser claims are measured (`getBoundingClientRect`, `getComputedStyle`, DOM counts), not eyeballed.
