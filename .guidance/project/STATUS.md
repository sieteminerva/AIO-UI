# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = one line + one pointer.

### 1. b117 landed — kitchen live toolkit, declared variants, Usage install URLs

Display tab carries an accordion (`appearance: compact`) with a generated `form` — boolean →
toggle, number → input, closed set → select, other string → text — and a variant checklist; each
change rebuilds only the stage (no submit button). Instances are **declared in the manifest**, not
a copy control: accordion shows compact + default, carousel shows fade 1-up + slide-left 2-up, and
the stage **stacks** them in one column. Usage tab gained `Install (.tgz)`, `CDN (ESM)` and
`CDN (CSS)`, versioned from the root `package.json` via Vite `define` (`__AIO_VERSION__`).
`npm run verify` → 1170 pass / 1 skip.
**Open:** focus `packages/components/code-block` next.
→ `examples/demo/src/pages/docs-panels.ts` · `examples/demo/src/docs.ts` · `examples/demo/src/manifest.ts`

### 2. b116 landed — demo frames contained, icon tiles fit, field states

`menu` / `message` / `modal` previews are re-based to their `.preview-frame` (nav static, dialog
absolute, toast in flow; message variants keyed by their own `config.id`); the `#icons`
code-block spans its tile (0 of 112 overflow); `#form` gains a **Field states** topic
(readonly · disabled · error · invalid, plain and with actions). Commits `b7eae62` (packages) +
`d01de0f` (demo). `npm run verify` → 1167 pass / 1 skip.
→ `examples/demo/src/style.css` · `examples/demo/src/form/topics.ts`

### 3. b115 landed — Input.css split into blocks + UI-state tokens

`Input.css` split into **COLORING / BASE / STATES** blocks (loading + inline-style left in
place); dropdown chrome lives in `Dropdown.css`; colour dark-derivations folded into
`light-dark()` (only `--input-number-spin-image` keeps a dark branch). New `--app-status-disabled`
/ `-readonly` (alpha srgb) + `--input-invalid/-disabled/-readonly-*`; `invalid` reads the warning
(amber) while `.error`/`data-error` stay red. `npm run verify` → 1167 pass / 1 skip.
→ `packages/components/input/README.md` · `docs/framework/APP-TOKENS.md`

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

- **`v0.3.0` is published** (2026-11-29): 38 packages, branch `releases` @ `0ba7b7a`, tag
  `v0.3.0`, mode B, 1.45 MB, `check:live` 7/7. `v0.2.9` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.0.md`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
