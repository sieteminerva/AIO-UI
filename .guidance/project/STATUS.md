# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g91 — v0.3.4 published: tab door, Drive converter, animations sheet (2026-12-13)

`@aio-ui/tab` builds the `…` trigger and its list only when the menu can outgrow `maxMenuItems`
(3 tabs under a cap of 4 used to hold a hidden button); `@aio-ui/input` exports
`FileUploader.toDrivePayload(files)` on the root and `AioUI`, `getFilesForGoogleDrive` delegates,
and the adapter carries the same door; `@aio-ui/animations` `files` ships `*.css`, so
`Animations.css` finally reaches the tarball. Publishes the queued g69 fixes too. 40 packages at
`0.3.4`, tarballs + flat CDN pushed, tag `v0.3.4`, `check:live` 9/9, `verify` 1098 tests.
The same session left the repo self-contained: README lost its status snapshot and every reference
to the moved generator/CMS/orchestrator, `.guidance/plan.md` is now §0–§2 (framework only,
`plan-framework.md` deleted), and the Pages workflow points at `demo/` — run `49093170305` green.

→ `docs/releases/v0.3.4.md` · `1433f4c` · releases `7f5b4b7` · `94b81b0`

## Map

| Need                     | File                                      |
| ------------------------ | ----------------------------------------- |
| Framework queue + landed | `.guidance/project/framework.md`          |
| Process rules            | `.guidance/AGENT_RULES.md`                |
| Component + env rules    | `docs/framework/COMPONENT-CONVENTIONS.md` |
| Release + publish ritual | `docs/live-cdn-repo.md`                   |
| Live writers (lock)      | `.guidance/project/AGENTS.md`             |

## Cross-project

- **`v0.3.4` is queued** (2026-12-10, not tagged): g69 — `@aio-ui/icons` publishes its two
  `*.css.d.ts`, `@aio-ui/input` seeds a textarea from `content.value`, `@aio-ui/tab` gets the phone
  strip + `…` overflow. Until then a consumer keeps `// @ts-ignore` on the icon sheets.
  → `5ed9fbc`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
