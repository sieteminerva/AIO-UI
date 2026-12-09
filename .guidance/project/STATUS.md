# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g66 — Flat CDN layer: design written (2026-12-09, awaiting decision)

`.guidance/plan-cdn-flat.md` compares the flat path against bundle-only, per-component-inlined
core and npm, with measured numbers (tag 55.1 MB / packages 6.0 MB / 85 import-map entries /
68 requests) and two blocking defects in the CSS seam. **Revision 2** adds the rule that answers
"form and input have sub-modules and cross-dependencies": the published name **is** the
specifier (`@aio-ui/input/dropdown` → `input/dropdown.js`), derived from 39 packages / 78 edges,
so the map disappears with no package merged. Five batches, risks and open questions inside.
Nothing built.
Open: the owner's answers on tag contents, icons timing, source maps, npm.
→ `.guidance/plan-cdn-flat.md`

### g65 — jsDelivr tag size (2026-12-09, queued)

The `v0.3.2` tag tree is **55.1 MB** uncompressed — **46.1 MB** of it is the 12 archived
`v0.2.x/`…`v0.3.2/` folders, while `packages/**` is only 6.0 MB. jsDelivr refuses a package
above 50 MB, so any file it has not cached answers `403 "Package size exceeded … 50 MB"` and a
first visit can fail to boot (mirrors answered 200 seconds later). Tags are immutable: the fix
is the next release's tag tree + a `check:live` retry.
Open: scheduled with the next release, not blocking orchestrator work.
→ `.guidance/project/framework.md` (Next)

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
