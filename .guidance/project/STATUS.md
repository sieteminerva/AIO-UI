# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g70 — landing page slice: live run + template repaired (2026-12-11)

b71 pinned the client at `v0.3.3` and made `app.ts` emit through the flat `cdn.json`. b72 found the
prompt never asked for the editable slice → `editableHomepage: true`; job `uji-g70b-rajutan-com`
seeded 5 homepage tables, `buildApp` stayed clean and the site deployed to
`sieteminerva/test_site_rajutan` (renders fully with the cache bypassed). b73 wrote
`docs/generator/mockup.md` (input → AI output → handler map). b76 added `temp/audit.mjs`, which
found the real drift: orchestrator head ≠ v30. b77 makes `writeKv` create a missing kv tab
(`Field | Value | Id`, matching `_renderKV`) → pushed, **v31**, deployment `AKfycbwP…` redeployed;
audit now says head == v31 == live. b78 audited the template pin (one id in the repo, Drive name
`TEST_AIO_GAS_CMS`) and corrected the stale "profile already exists in the template" claim in
`cms.ts` + two docs. b79 ran a real job on that template (4 homepage tables + deploy). b80–b82
started the CMS alignment: properties are the single source (renamed `TEMPLATE_SPREADSHEET_ID`,
`checkProperties()`), `openrouter` is a third provider and every raw model answer is logged, and
`Site.js` now seeds tables through `AIO_CMS.CORE.createTable`/`submitFormRecord` (kv `profile`
still manual). b83 pushed that code and moved the live deployment to **v33** (`clasp push` must be
`--force`: a plain push says "Skipping push." and silently keeps the old remote); `GET /exec` now
answers `providers:["gemini","deepseek","openrouter"]`, so the running version is the new one.
b84 merged `site` into `profile` (one row: read model + wizard answers with `Province Id`/`City Id`/
… columns), deleted the kv writer entirely and redeployed as **v34** — the REST API reads every
sheet through GViz as a row table, so a kv tab was never readable from the site.
b85 added the `Key` identity column (`<site>:<route>`, `<site>:<section>:<n>`, `<site>:profile`) and
the API bootstrap now writes `SETTINGS.propertyIdentifier="Key"`; `setTier()` + `logBound()` live in
`Setup.js` (tier = developer metadata via `AppLoader.setEntitlement`, BOUND log = optional sheet row),
and `typeHeaders()` restores the authored note `type` that `CORE.createTable` drops. Deployed **v36**
(a plain `clasp push` failed on a backtick inside the bootstrap template literal — v35 shipped the old
content; v36 is the real one).
Open: live proof of `setTier`/BOUND/typed notes (needs a job), then logo upload and content→sections; `GET profile`
on a fresh copy, then one small job on the new template (its sheet is
`vars` + `_schema` only, on purpose); consent of the g70b API; landing-page structure — no
header/footer, `main#beranda` double-owns `/`, CSV→`products` — decisions in `mockup.md` §8.2.
AIO-GAS-CMS untouched (its head ≠ v2, their call).
→ `orchestrator/TASK.md` · `docs/generator/mockup.md` · `temp/audit.mjs`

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
