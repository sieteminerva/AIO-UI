# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g68 — `@aio-ui/icons` split + flat sidecars (2026-12-10, done)

`packages/icons` ships `Icons.css` + `Flags.css` (114 + 7 glyphs, no builder, no JavaScript);
`@aio-ui/styles` dropped both `@import`s and the `./icons.css` export, so a host links the glyphs
itself. `BASE_STYLES` gained both sheets and the 13 glyph-emitting packages declare an install edge
(`scripts/edges.mjs` → `INSTALL_ONLY`). The flat layer had been publishing the icons sheet with
**121 `url()` links and 0 glyph files**; `build-parts.mjs` now copies a sheet's sidecars and
`scripts/probe-parts.mjs` resolves every link before `publish-cdn.mjs` commits. Published as
`v0.3.3` — `check:live` **9/9**, suite 108 files / 1264 pass / 18 skip.
Open: the next work is band **orchestrator** — the wizard still calls `sheet` + `deploy`, not
`site` / `authorizeUrl` / `verify`; any wiring that links `@aio-ui/styles` alone must add
`@aio-ui/icons/Icons.css` + `Flags.css`.
→ `.guidance/plan-cdn-flat.md`

### g67 — Flat CDN layer + `masonry → grid` (2026-12-10, done)

`build-parts.mjs` publishes one module per specifier (`@aio-ui/input/dropdown` → `input/dropdown.js`),
73 JS + 40 sheets = 1.07 MB, relative edges, and it fails the build on a surviving bare import.
`publish-cdn.mjs` writes that tree, keeps 3 archives and refuses >40 MB; `emit.ts`
`createFlatResolver()` cut the gallery import map from 85 entries / 10.2 KB to 8 / 697 bytes.
The rename is hard: `@aio-ui/grid`, builder word `grid`, `appearance: "default" | "masonry" |
"squared"` (`default` → `masonry`), measured in a browser at 1280px (3 columns; squared = 3 ×
181 px) and 856px (2 columns; 2 × 174 px). Suite: 108 files / 1259 pass / 18 skip.
Open: the generator wizard still calls `sheet` + `deploy` (g64 phase 6); the icon channel now lives
in `@aio-ui/icons` (g68), so any generator wiring that links `@aio-ui/styles` alone must add it.
→ `.guidance/plan-cdn-flat.md`

### g64 — Published-site edit proved (2026-12-09, done)

The WARNA homepage slice was emitted at CDN `v0.3.2` and deployed through `deploy` to
`sieteminerva/test_site_rajutan` (`https://sieteminerva.github.io/test_site_rajutan/`). The
published app answers its seed copy, then one `homepage_hero` title edit and one new
`homepage_faq` row after a refresh — clean console, and the revert returns to the seed. No
redeploy for either edit. Found: live `delete` needs `data.uuid`, and jsDelivr can answer a
transient 403 on a cold file. Evidence `orchestrator/__test__/golden/warna/cms-live.json`.
Open: phase 6 — the wizard still calls `sheet` + `deploy`, not `site`/`authorizeUrl`/`verify`.
→ `.guidance/project/generator.md`

## Map

| Need                      | File                                            |
| ------------------------- | ----------------------------------------------- |
| Framework queue + landed  | `.guidance/project/framework.md`                |
| Gallery / generator queue | `.guidance/project/gallery.md` · `generator.md` |
| Process rules             | `.guidance/AGENT_RULES.md`                      |
| Component + env rules     | `docs/framework/COMPONENT-CONVENTIONS.md`       |
| Release + publish ritual  | `docs/live-cdn-repo.md`                         |
| Live writers (lock)       | `.guidance/project/AGENTS.md`                   |

## Cross-project

- **`v0.3.3` is published** (2026-12-10): 40 packages, branch `releases` @ `b513f44`, tag `v0.3.3`,
  mode B, flat layer 1.43 MB (tree 17.63 MB with 3 archives), `check:live` **9/9**. Debuts
  `@aio-ui/icons` (CSS only) and ships a sheet's linked files — the layer had been serving 121
  `url()` links with 0 glyphs. `v0.3.2` stays as served (jsDelivr immutable).
  → `.guidance/plan-cdn-flat.md`
- **`v0.3.2` was published** (2026-12-06): 39 packages, branch `releases` @ `5f6a7bc`, tag
  `v0.3.2`, mode B, 1.51 MB, `check:live` 7/7. Debuts `@aio-ui/diagram`; carries the header
  chrome pass and the form→message toast seam. `v0.3.1` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.2.md`
- **`v0.3.1` was published** (2026-12-03): 38 packages, branch `releases` @ `7080c88`, tag
  `v0.3.1`, mode B, 1.48 MB, `check:live` 7/7. Carries the code-block icon actions + footer
  brand/socials/nav/appearance. `v0.3.0` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.1.md`
- **`v0.3.0` was published** (2026-11-29): 38 packages, branch `releases` @ `0ba7b7a`, tag
  `v0.3.0`, mode B, 1.45 MB, `check:live` 7/7. `v0.2.9` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.0.md`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
