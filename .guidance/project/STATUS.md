# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = **one `### ` heading** (the runner
> `scripts/session.mjs` parses exactly those) + an optional `Open:` line + one pointer line.
> Never bullets, never a heading wrapped onto a second line.

### g70 — homepage slice: CMS alignment b80–b86 (2026-12-12)

b80–b85 landed and deployed at v36 (properties are the single source, `openrouter` is a third
provider, seeding goes through the CMS, `site` merged into `profile`, every table carries a
deterministic `Key`, `setTier`/`logBound`/`typeHeaders` written). b86 (2026-12-12) closed the live
defect chain: the bootstrap's `ensureKey()` adds the `Key` column (and its authored note) to a sheet
seeded before it existed, `buildHeaders()` describes every site tab instead of the CMS's filtered
scan, `repair` re-pushes the bootstrap + version + deployment into an **existing** API project (no
second Sheet, no second project), identity stays on `UUID` — same string as `Key` — and
`bootstrap.test.ts` (5 tests) runs the generated bootstrap against a fake spreadsheet, rejecting a
raw backtick that would silently ship the old content. Deployed **v42**.
Open: **b87 (2026-12-13) fixed the wiring the first live run exposed** — the wizard's `next` gate
mapped step ids from `item.id` while a builder node keeps it in `content.id`, `Site.js`
`normaliseTables` read a bare `headers`, and `createTable` was handed records instead of
positional rows (that is what `Parameter (…,null) … getRange` really said); the manifest now
declares the CMS library as `AIO_CMS`. Deployed **@49**. **b88 (2026-12-13) put `profile` back on
kv** — `cmsTables()` emits `options: { vertical: true }` with one `[value, id]` row per label, the
labels starting with the CMS manifest's own list (`Website Category`, `Street Name`, Province…
then the generator's read model), `Site.js` forwards the layout, skips the header-note pass,
re-seeds a kv tab with one labelled record and `ensureKvLabels()` appends the read-model rows a
manifest-shaped tab lacks; `profileFromCms()` folds the `{field,value,id}` REST rows back into the
record `presetFromCms()` reads, and `cmsRead('profile')` asks for every row. The library got its
missing `createTimestamp` fallback (`Session.getScriptTimeZone()`, AIO-GAS-CMS `427df25`) and is
pushed. Committed `aacae11` + the manifest-label alignment (`3c6bb80`); `npm run check` +
`npm run verify` (1309 tests) green, and the orchestrator is **deployed @49** on a fresh
deployment id (`AKfycbxna6PM…`, wizard `.env.local` repointed, bare GET answers
`{status:"success", ok:true}`).
Next: delete the three orphan `ronarajutan-com` spreadsheets, then **one clean `site` run** →
authorize → verify, then the b85 hooks, logo upload, `content`→section tables, transfer last,
publish + one CMS edit proof.
→ `orchestrator/TASK.md` §8 · `.guidance/project/generator.md` · `/memories/session/g70-wizard.md`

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
