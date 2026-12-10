# TASK — Editable homepage vertical slice

Status: phases 1–5 implemented and unit-proven 2026-12-09; the live CMS read-back
(phase 4 gate) and the published-site proof (phase 7) are open.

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

1. **Phase 4 gate — live read-back.** Submit one wizard job whose preset carries `homepage`
   (`assemblePreset()` copies it from the AI slice), then read
   `GET ?sheetName=homepage_hero&limit=1` and
   `GET ?sheetName=homepage_faq&sortBy=order&order=asc`. Record the rows in
   `orchestrator/__test__/golden/warna/cms-readback.json`. The code landed 2026-12-09:
   `Site.js` `siteAction` reads every seeded `homepage_*` table, and `verifyAction`
   accepts `sheets`. Only the live run is missing.
2. **Phase 7 — publish and prove.** Publish the generated app through the fixed repository
   and prove one CMS title edit plus one new collection row on the live URL.
3. **Phase 6 client half — landed** (`examples/rajutan` `c8db6ef`): `#/result` renders
   `cms.checked[]`, links `cms.authorizeUrl` on `reason:"consent"`, re-checks with
   `verifyCms(endpoint, apiKey, homepageSheets)` and offers `transferOwnership(sheetId,
   contact-email)` once every row is green (`src/content/result.ts`, `src/lib/ask.ts`).
   Proven in a browser with the transport stubbed: `verify` posts
   `sheets:["homepage_hero","homepage_faq"]` derived from `preset.homepage`, rows flip green,
   the transfer button names the wizard email, `transfer` posts `{sheetId, email}`, and the
   page then shows the landing-page step. **Open:** the same loop against a live deployment —
   it needs the owner to click Allow on `authorizeUrl`, and the first `site` call creates a
   real Sheet + API project, so ask before starting it.
