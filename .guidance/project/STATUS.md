# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = one line + one pointer.

### 1. Done — English everywhere (visible demo); B1 landed

B1 landed (`docs(demo)` @ 94537ab): demo docs copy + sample payload translated, inventory grep 0
across `examples/demo/src`. The internal tiers (B2 `docs/generator/`, B3 package JSDoc, B4
orchestrator) are **deferred** — consumed internally, no action per owner. Any lingering visible
Indonesian now lives in package UI (`pricing-card` "Mulai dari", `input`/`id-address` "Pilih/Isi");
touch only if asked.
→ `examples/demo/TASK.md` §Part B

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

- **`v0.3.1` is published** (2026-12-03): 38 packages, branch `releases` @ `7080c88`, tag
  `v0.3.1`, mode B, 1.48 MB, `check:live` 7/7. Carries the code-block icon actions + footer
  brand/socials/nav/appearance. `v0.3.0` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.1.md`
- **`v0.3.0` was published** (2026-11-29): 38 packages, branch `releases` @ `0ba7b7a`, tag
  `v0.3.0`, mode B, 1.45 MB, `check:live` 7/7. `v0.2.9` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.0.md`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
