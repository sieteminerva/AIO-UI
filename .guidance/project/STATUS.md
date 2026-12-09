# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g63 — Live homepage read-back + label-row guard (2026-12-09, done)

Deployment @30; one live `site` job seeded `homepage_hero`/`homepage_faq` and `verify`
answered `ok` for both (evidence `orchestrator/__test__/golden/warna/cms-readback.json`).
The run found the singleton echoing its own label row as `data[0]` — a CMS defect, now fixed
and re-proved live in **AIO-GAS-CMS** (`b5e5eab` + `7763f7f`); `emitRuntime` keeps its guard for
projects cloned before the fix. Open: the published-site edit proof (PLAN phases 6–7).
→ `.guidance/project/generator.md`

### g62 — Homepage transformer + read-back (2026-12-09, done)

`emitRuntime` compiles and hydrates `preset.homepage` from `homepage_*`; `plan()` registers
the variant builders; `transfer` is the guarded last step.
Open: none — g63 ran the live read-back this card asked for.
→ `orchestrator/PLAN.md`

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
