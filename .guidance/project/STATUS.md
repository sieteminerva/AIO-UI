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

→ `docs/releases/v0.3.4.md` · `1433f4c` · releases `7f5b4b7`

### g90 — gallery band extracted to the `ymgh` repository (2026-12-13)

`examples/gallery` moved to `@frontend-portfolio/ymgh` and installs `@aio-ui/*` from vendored
v0.3.3 tarballs (`file:` deps + matching `overrides`); root scripts now target the demo, docs and
routes follow. Dev renders 144 elements / 7 injected sheets on `#home` and 21 fields on `#form`;
`npm run verify` 1095 tests green. Open: `@aio-ui/animations` shipped without its `Animations.css`
(`files` now carries `*.css`; ymgh vendors a repacked tarball until v0.3.4).
Then **`examples/` was unwrapped**: the demo is `demo/` (workspaces `"demo"`, `typecheck:demo`,
bounds category `demo`, `?raw` and `../package.json` paths shortened one level); `vite.lazy-css.mjs`
sits at the root. Build green; dev renders 378 elements / 31 sheets on `#kitchen`.

→ `ymgh` repo `README.md` + `docs/status.md` · AIO-UI `4f6d76a`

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
Next: **b88e fixed the first live sheet** — the kv `profile` read over REST (library `ee0ec2c`:
`APIService.GET` answers a kv sheet as `{field,value,id}` rows instead of throwing
`Identifier column "UUID" not found`), the identity moved to `Key` (`SETTINGS.propertyIdentifier`,
`ensureKey` reads the kv slug row and skips kv tabs, UUID left for `createMandatoryProps`), the
logo now reaches the CMS upload service (`Site.js` takes `payload.logo`, wizard reads `input.files`
because `collectFormValues()` skips file inputs), and native tables fall back to
`spreadsheets:batchUpdate` over `UrlFetchApp` when the Sheets service is off (library `7d3feb4`)
— proving the copied template's `vars` table came from `makeCopy`, not from the manifest path.
`profile` is kv only; every other table is a native `<sheet>_Table`. Pushed (`clasp push` run by
the user); **deployment still @49, not re-versioned**.
Next: push + new version/deployment for the orchestrator, then **one clean `site` run** →
authorize → verify (expect `homepage_*` tabs as real Tables), then the b85 hooks, `content`→section
tables, transfer last, publish + one CMS edit proof. Open UX item: `#build` waits for the whole
`runJob` before navigating to `#result` (seconds with no feedback).
→ generator repo (`.guidance/project/docs/generator.md` there) · `/memories/session/g70-wizard.md`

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
