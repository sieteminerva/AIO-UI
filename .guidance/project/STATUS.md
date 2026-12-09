# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = one line + one pointer.

- **Homepage transformer + read-back, g62 (2026-12-09, done)**: `emitRuntime` compiles and hydrates
  `preset.homepage` from `homepage_*` (Published/Order, seed fallback, `isRoot`); `plan()` registers
  the variant builders; `site`/`verify` read the tables back; `transfer` is the guarded last step.
  Open: one live `site` run with `homepage_*` read-back, then the published-site edit proof.
  → `orchestrator/PLAN.md`

- **Homepage intent, g61 (2026-12-08, done)**: `parseAiContent()` validates the optional `homepage`
  slice and `assemblePreset()` carries it into `preset.homepage`; prompt and catalogue stay in lockstep.
  Open: live read-back; the frontend transformer landed in g62.
  → `orchestrator/PLAN.md`

- **Homepage content model, g60 (2026-12-08, done)**: `homepage.ts` + `cmsTables()` build
  `homepage_hero`/`homepage_faq` from a validated blueprint; golden fixture `__test__/golden/warna/`.
  Open: live read-back; the frontend transformer landed in g62.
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
