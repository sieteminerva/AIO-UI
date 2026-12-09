# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g67 — Flat CDN layer + `masonry → grid` (2026-12-10, done)

`build-parts.mjs` publishes one module per specifier (`@aio-ui/input/dropdown` → `input/dropdown.js`),
73 JS + 40 sheets = 1.07 MB, relative edges, and it fails the build on a surviving bare import.
`publish-cdn.mjs` writes that tree, keeps 3 archives and refuses >40 MB; `emit.ts`
`createFlatResolver()` cut the gallery import map from 85 entries / 10.2 KB to 8 / 697 bytes.
The rename is hard: `@aio-ui/grid`, builder word `grid`, `appearance: "default" | "masonry" |
"squared"` (`default` → `masonry`), measured in a browser at 1280px (3 columns; squared = 3 ×
181 px) and 856px (2 columns; 2 × 174 px). Suite: 108 files / 1259 pass / 18 skip.
Open: version bump + `publish-cdn.mjs --apply`, then the `@aio-ui/icons` split.
→ `docs/framework/TASK-cdn-flat.md`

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

- **`v0.3.2` is published** (2026-12-06): 39 packages, branch `releases` @ `5f6a7bc`, tag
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
