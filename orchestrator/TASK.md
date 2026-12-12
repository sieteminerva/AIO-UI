# TASK — Editable homepage vertical slice

Status: phases 1–5, 6 (client) and 7 are landed and unit-proven; the CMS alignment b80–b86
landed and is deployed (**v42**): properties are the single source, `openrouter` is a third
provider, seeding goes through the CMS itself, `site` merged into `profile`, every table carries
a deterministic `Key` column whose value is the CMS `UUID`, a sealed bootstrap migrates a
pre-`Key` sheet, `repair` re-deploys the bootstrap into an existing API project, and
`setTier()`/`logBound()`/`typeHeaders()` are written (still unproved live). Two older live sites
(g70, b79) have owner consent but a half-stale CMS HEADERS cache, so the next step is **one fresh
job**, not another repair — §8.

The goal remains one real WARNA landing page whose editable homepage content is stored in CMS
tables, not in one opaque `Body` field.

## 1. Current foundation

Already available:

- wizard answers are normalized by `answersToBase()`;
- AI content is parsed and assembled into an `iWebPreset`;
- `profileCells()` maps wizard answers to the CMS profile table;
- `cmsTables()` currently emits site/content tables;
- `siteAction()` copies, seeds, deploys, and reads back a CMS project;
- AIO-GAS-CMS derives form fields from header notes;
- static generated sites and fixed-repository GitHub Pages deployment are proven.

Do not replace the existing `profile` flow. Do not duplicate the CMS header compiler.

## 2. Required result

The next implementation must produce this chain:

```text
wizard answers
→ profile table
→ AI content model + layout blueprint
→ section-specific homepage headers and rows
→ CMS-generated editable forms
→ read-back rows
→ frontend transform
→ dynamic local page
→ GitHub Pages update
```

The first vertical slice only needs:

- one singleton section: `hero`;
- one collection section: `faq` or `benefits`;
- two valid layout variants: `hero.split` and `collection.accordion`;
- one theme variation.

Use section-specific tables in this slice: logical keys such as `homepage:hero` and
`homepage:faq`, with physical Sheets tabs `homepage_hero` and `homepage_faq`.
Google Sheets does not allow `:` in tab names.

## 3. Contract documents

Read and follow:

- `docs/generator/homepage-content-contract.md`;
- `docs/generator/homepage-layout-contract.md`;
- `docs/generator/GoogleSheets CMS/INPUT_CONFIGURATION.MD`;
- `docs/generator/GoogleSheets CMS/API.MD`;
- `orchestrator/AGENTS.md`.

These documents define the boundary. If implementation reveals a contradiction,
stop and update the contract before adding a second incompatible shape.

## 4. Non-goals

- Do not make `Body` the homepage editing surface.
- Do not add `fieldType` to orchestrator data.
- Do not let AI emit arbitrary CSS selectors or package names.
- Do not implement all four webapp models in this task.
- Do not make per-site GitHub repositories a prerequisite; fixed-repo mode is enough.
- Do not redesign the CMS form compiler.

## 5. Deliverables

### A. Content model

Add a validated generated content model with one table per homepage section. It must
emit CMS-compatible flat headers and rows, including stable UUID and, for collection
tables, order and published metadata. Header notes must contain authored `title` and
`type` only where needed; `id`, `name`, `sheet`, and `cell` remain CMS-derived.

### B. Layout blueprint

Add a small validated layout catalogue and a blueprint that maps semantic slots to
CMS column titles. The initial catalogue must include `hero.split` and
`collection.accordion`.

### C. AI contract

Extend or version the AI output so it can express content model and layout intent.
The server must validate and normalize this intent before calling `siteAction()`.
Unknown tables, fields, sections, variants, slots, and builders are fatal issues.

### D. CMS proof

Use the existing `siteAction()` path to create and seed the generated tables. Prove
read-back of the homepage rows and verify that the CMS exposes their header schema.

### E. Frontend proof

Implement the smallest transformer that resolves one singleton and one collection
from CMS rows into the existing AIO-UI page AST. Prove that a changed title and a
new collection row appear without changing the preset layout.

### F. Delivery proof

Connect the Rajutan client to `site`/`verify` as needed, then publish the generated
dynamic site through the existing fixed GitHub repository path. Prove one CMS edit
after publish.

## 6. Evidence required

Every completed phase must leave:

- unit tests for validation and normalization;
- one CMS read-back fixture or live probe;
- one browser/render proof for the frontend phase;
- the exact generated table names and row counts;
- the final endpoint/repository/live URL in the handoff, without secrets.

## 7. Stop conditions

Stop and ask before proceeding if:

- the CMS requires a schema shape different from the documented header contract;
- the generated content cannot be represented without putting JSON in the primary edit form;
- a layout needs an unregistered builder or arbitrary selector;
- a retry would create a second Sheet, API project, or deployment without an idempotency decision;
- authentication or owner consent blocks a meaningful proof.

## 8. Next (start cold here)

> Live state lives in the gitignored `temp/*.json` (`g70-live.json`, `b79-live.json`) and in
> `temp/check-live.mjs`. Never copy endpoint / key / sheet id into the repo.

**First action next session: one fresh `site` job.** Everything else is proved or is a legacy
dead end, so a new site is the clean path — not another repair:

- `site` copies the template, seeds `profile` + `content` + `homepage_*` through
  `AIO_CMS.CORE.createTable` / `submitFormRecord` (`Site.js`), and creates a **fresh** API project
  from the current bootstrap (`orchestrator/apps-script/Api.js`), remembering
  `{scriptId,deploymentId,endpoint,apiKey}` per sheet (`rememberApi`). A fresh project carries no
  stale HEADERS cache — the only thing still red on the two old sites.
- Then in order: the owner opens `authorizeUrl` once → `{action:"verify"}` → `GET profile` and one
  `homepage_*` answer 200 with rows (`temp/check-live.mjs` is the probe).
- Prove the b85 hooks on that same job: `setTier('<sheetId>','paid')` from the editor writes
  `entitlement` developer metadata, `BOUND_SPREADSHEET_ID` gains one row per job (`logBound`), and
  a fresh `homepage_*` tab carries `{"title":...,"type":...}` notes (`typeHeaders`).
- Still open after that: logo through `CORE.submitFormRecord`'s file array; dropping `content`
  for section tables (`presetFromCms` rebuilding pages from `homepage_*`); transfer last, to a
  real address; then publish through `sieteminerva/test_site_rajutan` and prove one CMS title
  edit plus one new collection row (`temp/probe-g64-publish.mjs`, `temp/probe-g64-edit.mjs`).

**Legacy — do not repair again** (`temp/g70-live.json`, `temp/b79-live.json`). Both have owner
consent. `repair` works (the b79 API project reached version 4) and `ensureKey()` migrates the
`Key` column, but every read still goes through the CMS document-cache HEADERS map, and on b79
that cache is half stale: `homepage_hero/about/cta` answer 200, `profile/content/faq` still name
`Key`. Identity is back on `UUID` (`Api.js`), whose value is the same string as `Key`, so a fresh
site reads clean. `bootstrap.test.ts` (5 tests) runs the generated bootstrap against a fake
spreadsheet and rejects a raw backtick inside the literal — that trap cost v38 and v40, where
`clasp version` snapshotted the OLD content and only `clasp push --force` reported the error.

**Result-page copy bug** (`examples/rajutan`, its own repo): an `error` envelope still renders the
hero "Situs Anda Berhasil Dirajut" with the HTTP 503 text as its paragraph
(`src/content/result.ts`, hero node authored). Fix when that page is next touched.
