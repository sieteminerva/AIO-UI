# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = one line + one pointer.

### 1. Next — release the next version; `@aio-ui/diagram` debuts

No tag has shipped the diagram package. Before the ritual, the tree committed 2026-12-06 must go
green (`vitest` 13 failed / 1208 passed / 1 skipped: release layout, `Header.css` assertions,
colour literals), then `layout.json`, catalogue, api-map and README install blocks follow.
→ `docs/framework/TASK-release-diagram.md`

### 2. Fixed — form toast styled, `loading` owned by `complete()`, flags in the bundle

Form→Message toast goes through `MessageBuilder.create()` (sheet seam). `Form` keeps `.loading`
until `detail.complete()`; a 30 s fallback timer releases it. `build-bundle.mjs` lists
`icons/flags.css` so the released `aio-ui.css` links the 7 flag glyphs in `imgs/`.
→ `packages/components/message/adapters/FormAdapter.ts` · `packages/components/form/Form.ts` · `scripts/build-bundle.mjs`

### 3. Cleaned — dead `button.controls` selectors

The control set is always `div.controls`, so every `button.controls` selector in
`InputControls.css` was dead context. Removed with the stale doc/comment mentions.
→ `packages/components/input/InputControls/InputControls.css`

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
