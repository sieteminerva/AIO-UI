# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g70 — Phase 6 client half + first live job (2026-12-10, pin fixed)

The wizard called `sheet` + `deploy` and never looked at the CMS again, so a project the owner had
not authorised stayed `403` with nobody able to act on it. `examples/rajutan` `c8db6ef`: `#/result`
renders one row per `cms.checked[]`, links `cms.authorizeUrl` on a `reason:"consent"` row, re-checks
via `verifyCms(endpoint, apiKey, homepageSheets)` (read-back only — no second Sheet, no second
deployment), and only when every row is green offers `transferOwnership(cms.sheetId, contact-email)`
→ the existing `action:"transfer"`. Two app defects fell out: `InputAttributeBuilder.create()` takes
`{content}` after the field-schema refactor, and the component sheets are now `Input.css` /
`IdAddress.css`. Browser proof, transport stubbed: `verify` posted
`sheets:["homepage_hero","homepage_faq"]`, 4 rows green, transfer posted `{sheetId,email}`, landing
step shown. Then the **first live job** (one Sheet `uji-g70-rajutan` + one API project, 2 model
calls, 4 pages, `partial`): `site`/`content` answered `403 reason:"consent"` as designed, but
`buildApp` threw `Modul belum terbit di CDN: @aio-ui/icons/Icons.css, @aio-ui/icons/Flags.css,
@aio-ui/grid` — `job.ts` `ENGINE` + `app.ts` `CDN_BASE` pinned `v0.2.4`. **Fixed (b71):** both name
`v0.3.3`, and since that tag is the flat layer (`cdn.json`, no `packages/`) while its `layout.json`
still points there, `app.ts` now emits through `createFlatResolver`; two golden presets named 45
URLs, all `200`.
Open: rebuild `globalThis.__g70` in the page, click Allow on `authorizeUrl`, re-verify; the preset
carried no `homepage` slice (`homepageSheets` `[]`), so phase 4's read-back still needs one.
Addresses/key live in gitignored `temp/g70-live.json`. Suite 14 files / 196 pass / 1 skip.
→ `orchestrator/TASK.md`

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

- **`v0.3.4` is queued** (2026-12-10, not tagged): g69 — `@aio-ui/icons` publishes its two
  `*.css.d.ts`, `@aio-ui/input` seeds a textarea from `content.value`, `@aio-ui/tab` gets the phone
  strip + `…` overflow. Until then a consumer keeps `// @ts-ignore` on the icon sheets.
  → `5ed9fbc`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
