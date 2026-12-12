# TASK — Editable homepage vertical slice

Status: phases 1–5, 6 (client) and 7 are landed and unit-proven; the CMS alignment
b80–b85 landed (properties are the single source, `openrouter` is a third provider,
seeding goes through the CMS itself, `site` merged into `profile`, deterministic `Key`
columns, `setTier()`/`logBound()`/`typeHeaders()` written and deployed **v36**). The
live ladder is still half-run — a real wizard job created one Sheet + one API project
(g70) and stopped on two blockers: the owner's consent on `authorizeUrl`, and a
**stale CDN pin** that stopped the emitted app from building at all (`v0.2.4` predates
`@aio-ui/grid` and `@aio-ui/icons`).

This task continues the landed wizard, AI, CMS seeding, and GitHub Pages work. The
goal is one real WARNA landing page whose editable homepage content is stored in
CMS tables, not in one opaque `Body` field.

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

> Live state of the g70 run lives in the gitignored `temp/g70-live.json` (endpoint, read key,
> Sheet id, the exact error). Never copy those into the repo.

0. **Prove the b85 hooks on the next job** (`orchestrator/apps-script/Setup.js:setTier`,
   `:logBound`, `Site.js:typeHeaders`). They are deployed at **v36** but nothing has run them:
   `setTier('<sheetId>', 'paid')` from the editor must put `entitlement` developer metadata on
   the copy, `BOUND_SPREADSHEET_ID` must gain one row per job, and a fresh `homepage_*` tab must
   carry `{"title":…,"type":…}` notes (checkbox stays a checkbox in the CMS form). Then the
   two contract steps still open: logo through `CORE.submitFormRecord` file array, and dropping
   `content` for section tables (`presetFromCms` rebuilds pages from `homepage_*`).
1. ~~Bump the CDN pin~~ **done (b71).** Both pins name `v0.3.3` — but a bump was not enough:
   `v0.3.3` is the **flat** layer (one module per specifier at the tag root, sheets under
   `css/packages/…`), and its `layout.json` still describes the retired `packages/…` tree. So
   `app.ts` now fetches the tag's `cdn.json` and emits through `createFlatResolver`. Proof:
   `temp/probe-g70-flat.mjs` — gallery 14 + store 31 URLs, all `200`, `missing: none`.
   Move to `v0.3.4` once released (releases rule: never force-move a tag).
2. **Prove the rebuild without a second Sheet.** The g70 preset is still in the page
   (`globalThis.__g70`); call `buildApp(__g70.data.preset)` and check `files` — no Drive/API
   side effect. Then a _new_ job is only needed if the preset itself must be regenerated.
3. **Consent: granted. Verify: red until the API project is repaired.** Measured 2026-12-12 with
   `temp/probe-g70-verify.mjs`: `GET ?sheetName=profile&limit=1&apiKey=…` answers HTTP 200 with
   `{"statusCode":500,"success":false,"message":"Failed to retrieve data: Identifier column
"UUID" not found in HEADERS for sheet profile."}`, and the same URL **without** the key answers
   `401 Unauthorized` — so the key is enforced and the owner's grant already exists.
   **Landed (b86, `dd81795`, deployed as v37):** the bootstrap now migrates a sheet seeded before
   `Key` existed — `ensureKey()` appends the column (with its `{"title":"Key","type":"text"}` note),
   fills `<slug>:profile` on the profile row and the existing UUID elsewhere, forces a HEADERS
   rebuild — and `repair` re-deploys that bootstrap into the **existing** project
   (`versions.create` + `deployments.update`), so no second Sheet and no second project.
   Proof: `orchestrator/__test__/bootstrap.test.ts` (3 tests) runs the generated bootstrap against
   a fake spreadsheet; `npx vitest run orchestrator` → 199 pass / 1 skip.
   **Next:** POST `{action:"repair", sheetId:"<g70 sheet id>", scriptId:"<API project id>",
   apiKey:"<g70 key>"}` to the orchestrator `/exec` (deployment @37), then re-run
   `temp/probe-g70-verify.mjs` until the profile row answers. The `scriptId` is the one value not in
   `temp/g70-live.json` — copy it from the API project's editor URL. Alternative: one fresh job,
   which creates a second Sheet on purpose.
   Only then re-run the panel's `Periksa ulang` (it posts `verify`, read-back only).
3a. **b86b–b86d (2026-12-12): repair runs, reads still red — one cause left.** `repair` works
   live (`versionNumber 4` on the b79 project) and the cloned project carries the new bootstrap
   (`ensureKey`, `buildHeaders`, `hasEntry`). But `GET` still answers
   `Identifier column "Key" not found in HEADERS for sheet profile`. The map is written through
   `lib.app.getProperties().set("HEADERS", …)` (document cache + that lib's memory), and the CMS's
   own request path reads **its own** cache — and its rebuild scans with `getHeaderAttributes()`,
   which skips the CMS's *system* sheets, `profile` among them (the template manifest lists it).
   Next: patch the cloned manifest in `createApiProject`/`repairProject` so `profile` is not a
   system sheet for a site copy, then repair again — the `lacksKey` branch will force the rebuild.
   Guard already in place: `bootstrap.test.ts` (5 tests) runs the generated bootstrap against a
   fake spreadsheet and fails on any raw backtick inside the literal (that trap cost v38 and v40:
   `clasp version` snapshots the OLD content and only `clasp push --force` reports the error).
4. **Homepage tables were not seeded in g70** — the AI slice carried no `homepage`, so
   `preset.homepage.blueprint.sections` was `[]` and `homepageSheets` was empty. Phase 4's
   gate (read `homepage_hero` / `homepage_faq`) still needs a job whose content includes the
   slice; check `prompt.content.md` + `assemblePreset()` copy that part through.
5. **Transfer last, to a real address.** `transfer` moves Drive ownership for good — do not
   fire it with a placeholder email. Ask the owner for the target address first.
6. **Phase 7 — publish and prove.** After 1–3 are green: deploy through the fixed repository
   (`sieteminerva/test_site_rajutan`), then prove one CMS title edit plus one new collection
   row on the live URL (probes `temp/probe-g64-publish.mjs`, `temp/probe-g64-edit.mjs`).
7. **Result-page copy bug found during the live run.** An `error` envelope still renders the
   hero "Situs Anda Berhasil Dirajut 🎉" with the HTTP 503 text as its paragraph
   (`examples/rajutan/src/content/result.ts` hero node is authored, not state-driven). Fix
   when the page is next touched.
8. **Phase 6 client half — landed** (`examples/rajutan` `c8db6ef`): `#/result` renders
   `cms.checked[]`, links `cms.authorizeUrl` on `reason:"consent"`, re-checks with
   `verifyCms(endpoint, apiKey, homepageSheets)` and offers `transferOwnership(sheetId,
contact-email)` once every row is green (`src/content/result.ts`, `src/lib/ask.ts`).
   Proven in a browser with the transport stubbed: `verify` posts
   `sheets:["homepage_hero","homepage_faq"]` derived from `preset.homepage`, rows flip green,
   the transfer button names the wizard email, `transfer` posts `{sheetId, email}`, and the
   page then shows the landing-page step.
