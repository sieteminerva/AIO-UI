# CMS content schema — generated site ⇄ AIO-GAS-CMS

Status: **contract draft v1** (2026-12-08). Owner: Generator band (`orchestrator/**`).
Companion: [`apps-script-integration.md`](./apps-script-integration.md) (the mechanism),
`orchestrator/src/cms.ts` (the code that produces these shapes).

This file is the single source of truth for **what the orchestrator writes into a
generated site's spreadsheet**, and **what the generated site reads back**. Every shape
below is copied from the CMS code in `AIO-GAS-CMS`, not from its handbook.

---

## 1. Verified CMS facts (read from source, 2026-12-08)

| Fact                                                                                                                     | Where                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| The spreadsheet is the schema: row 1 headers + one JSON note per header cell                                             | `src-server/Services/DataService.js` `_readNote`      |
| A note is **flat**: `{ "title": "…", "type": "…" }`. Legacy `{content, config}` is merged on read                        | `_readNote`, `_authoredNote`                          |
| A vertical table (`layout: "kv"`) reads A = label, B = value, C = id                                                     | `DataService._readKv` / `_upsertKv`                   |
| `_schema` (hidden) records `[sheetName, layout, tableName, JSON(document)]` per table                                    | `SetupService._recordSchema`                          |
| GET query parameter is **`sheetName`** (not `sheet`)                                                                     | `APIService.parsePathInfo`                            |
| GET success body = `{ success, message, data, fields, meta }`; `statusCode` only appears on errors                       | `GvizService.paginate`, `APIService.createResponse`   |
| Record keys are the **camelCase** of the header title; **empty cells are omitted**                                       | `GvizService.paginate`                                |
| GET honours `page`, `limit` (default 10), `sortBy`, `order`, `lang`, `category` (only that filter), `apiKey`, `callback` | `GvizService.paginate`, `APIService._validateRequest` |
| `apiKey` is enforced when the deployment has one set (401 otherwise)                                                     | `APIService._validateRequest`                         |
| POST is table-row only (create / `action:"update"` / `action:"delete"`); kv writes go through `submitFormRecord` (RPC)   | `APIService.POST`, `CORE.submitFormRecord`            |

Consequence: the **site reads normal tables**, and the CMS UI keeps editing the
**kv profile**. The orchestrator writes both.

---

## 2. Tables written by the orchestrator

Three logical tables. The template ships `vars` + `_schema`; its `_schema` already
lists `profile` as a `kv` table, but the `profile` tab itself may be absent. Every table
is created through `CORE.createTable` (header row + notes + `_schema` row), and the old
`site` table is gone — its values now live in `profile`. A normal table is created as a
**native Sheets table** (`options: { nativeTable: true, tableName: "<sheet>_Table" }`, added
by `Site.js` `normaliseTables`) so the owner gets filters and row expansion; `profile` stays
vertical-only.

### 2.1 `profile` — kv, one row per field

The owner edits a labelled form, not a wide row: `options: { vertical: true }` selects
`TableBuilderService._renderKV`, which writes `Field | Value | Id` plus one row per label in
`cms.ts` `PROFILE_FIELDS` order.

The REST read still answers a **row table** (every GET goes through GViz), so `profile`
comes back as `{ field, value, id }` rows. `profileFromCms()` folds them into the record
`presetFromCms()` expects — an address level keeps `value` = display name, `id` = wiring id —
and the read asks `?sheetName=profile&limit=100` (`limit=1` would answer the `UUID` row alone).

| Label                                                      | Column B (value)                     | Column C (id)       |
| ---------------------------------------------------------- | ------------------------------------ | ------------------- |
| UUID / Key                                                 | `preset.id` / `<site>:profile`       | —                   |
| Website Category                                           | `web-type`                           | —                   |
| Website Address                                            | `preset.id` (the site's own address) | —                   |
| Website Hero Copywriting                                   | `web-reason`                         | —                   |
| Website Author                                             | `web-author`                         | —                   |
| Email Address / Company Name / Logo                        | wizard contact answers               | —                   |
| Street Name                                                | `address-jalan`                      | —                   |
| Province                                                   | `address-propinsiName`               | `address-propinsi`  |
| City                                                       | `address-kotaName`                   | `address-kota`      |
| Kecamatan                                                  | `address-kecamatanName`              | `address-kecamatan` |
| Kelurahan                                                  | `address-kelurahanName`              | `address-kelurahan` |
| Postal Code                                                | `address-kodepos`                    | —                   |
| Slug / Name / Tagline / Theme / Locale / Model             | read model                           | —                   |
| Preset Schema, Engine Range, Engine Resolved, Generated At | read model                           | —                   |
| SEO Title, SEO Description, SEO Keywords                   | `preset.site.seo`                    | —                   |

Rules:

- The first block is the **CMS manifest's own** label list (`manifest.js`
  `SYSTEM_SHEETS[profile]`, minus `timestamp`), so the owner-facing form is the one the
  template ships; the read model follows it. A template-shipped `profile` tab only has the
  first block, so `Site.js` `ensureKvLabels()` **appends** the read-model rows (empty value
  and id) before the upsert — the kv twin of `ensureKey()` on the one-row layout.
- Keys are the **field labels**; `DataService._readKv` exposes a level as `<key>` = id and
  `<key>Name` = display name, which is why `Site.js` re-seeds with `province: 11` +
  `provinceName: "DKI Jakarta"`. `profileFromCms()` keeps the same split (`province` /
  `provinceId`).
- `timestamp` is the CMS's own mandatory row; it appends it (and `uuid` when absent).

### 2.2 `content` — one row per page

| Header      | Note `type` | camelCase key | Source                                   |
| ----------- | ----------- | ------------- | ---------------------------------------- |
| UUID        | text        | `uuid`        | `<site>:<route>` (CMS row identifier)    |
| Key         | text        | `key`         | `<site>:<route>` — the upsert key        |
| Order       | number      | `order`       | page index (1-based)                     |
| Route       | text        | `route`       | `preset.pages[i].route`                  |
| Title       | text        | `title`       | `pages[i].seo.title` (fallback: page id) |
| Description | textarea    | `description` | `pages[i].seo.description`               |
| Body        | textarea    | `body`        | `JSON.stringify(pages[i].content)`       |

The site fetches `?sheetName=content&sortBy=order&order=asc&limit=100` and rebuilds
`preset.pages` in `order` order.

**Cell limit:** a Google Sheets cell holds 50 000 characters. `cms.ts` refuses a
`body` longer than `BODY_LIMIT` (45 000) and reports an `INVALID_SHAPE` issue naming the
page and its size; the page then has to be split or the model asked for shorter copy.
Never truncate silently.

### 2.4 `homepage_*` — one editable table per homepage section

A preset with a `homepage` slice (`orchestrator/src/homepage.ts`) adds one table per
section, so the owner edits `homepage_hero` / `homepage_faq` instead of one opaque
`Body` cell. The logical key and the physical tab name both travel in the manifest
(`homepage-content-contract.md` §3, §8):

| Logical key         | `sheetName`         | Kind       |
| ------------------- | ------------------- | ---------- |
| `homepage:hero`     | `homepage_hero`     | singleton  |
| `homepage:about`    | `homepage_about`    | singleton  |
| `homepage:stats`    | `homepage_stats`    | collection |
| `homepage:benefits` | `homepage_benefits` | collection |
| `homepage:faq`      | `homepage_faq`      | collection |
| `homepage:cta`      | `homepage_cta`      | singleton  |

`homepageSheetName()` is the only normalisation (`:` and any other non-alphanumeric
run → `_`); callers read the manifest rather than rebuilding the name.

Headers are the section's system metadata plus the columns the chosen variant binds.
Only bound columns are generated, so a variant change changes the form:

| Kind       | System headers (note `type`)                            | Authored headers (examples)                                        |
| ---------- | ------------------------------------------------------- | ------------------------------------------------------------------ |
| singleton  | `UUID` (text)                                           | `Eyebrow`, `Title`, `Description`, `Image`, `CTA Label`, `CTA URL` |
| collection | `UUID` (text), `Order` (number), `Published` (checkbox) | `Title`, `Description`, `Image`, `Value`                           |

Rows carry orchestrator-owned metadata: `UUID` = `<siteId>-<section>-<nnn>`,
`Order` = 1-based row index, `Published` = `true` unless the intent says otherwise.
Every header note is still flat `{ title, type }`; `id`/`name`/`sheet`/`cell` stay
CMS-derived. An unknown section, variant, slot, column, or duplicate header blocks
the whole write — `cmsTables()` then reports the issues and seeds nothing new.

---

## 3. Header notes the orchestrator writes

Flat JSON, exactly what `_readNote` accepts:

```json
{ "title": "SEO Description", "type": "textarea" }
```

`TableBuilder`-compatible header objects (`{ content, config }`) are also accepted, but
flat is shorter and is what the CMS rewrites notes into. Do not invent keys: the
reader derives `id`, `name`, `sheet`, `cell` itself and strips authored copies.

A table is only "registered" when the hidden `_schema` row exists:

```json
["content", "table", "content", "{\"sheet\":\"content\",\"layout\":\"table\",\"tableName\":\"content\",\"headers\":[…]}"]
```

---

## 4. Read path used by the generated site

```
GET {exec}?sheetName=content&sortBy=order&order=asc&limit=100&apiKey=…
    → { success, message, data: [ { order, route, title, description, body } ], fields, meta }
GET {exec}?sheetName=profile&limit=1&apiKey=…
    → { success, message, data: [ { slug, name, … } ], fields, meta }
```

- `sheetName` **must** be the parameter; `sheet` is silently ignored and the server
  answers `400 "Sheet name is required."`.
- Records omit empty cells: read with defaults (`row.title ?? route`).
- `apiKey` is a **public read key** (it ships in the browser). It stops crawlers, not
  attackers; rotate it when it leaks. It goes into `preset.data[].params.apiKey`.
  Lifecycle (generated at SETUP, bootstrapped by the API project, entitlement stage):
  see [`apps-script-integration.md`](./apps-script-integration.md) §4b.
- The site never writes back: forms POST to `?sheetName=<table>` with
  `{ formData }` (create) or `{ action: "update" | "delete", … }`. Measured live
  (2026-12-09): create and update work; **delete reads `data.uuid`** — the CMS API doc's
  `data.UUID` answers `400 "Missing UUID for deletion."`

---

## 5. Adapter contract (`presetFromCms`)

The inverse of §2, so a site (or a regeneration job) can rebuild `iWebPreset`:

```ts
presetFromCms({ site, content, profile? }): { preset, issues }
```

- `site` row → `id`, `engine`, `model`, `theme`, `site.{name,locale,tagline,seo}`.
- `content` rows sorted by `order` → `pages[]`; `body` parsed as JSON (invalid JSON is
  an `INVALID_SHAPE` issue, never a thrown error).
- `profile` is optional: it only fills missing public fields (`email`, `company`,
  `address`, `logo`) and never overwrites AI copy.

---

## 6. Status

- Shapes above are implemented in `orchestrator/src/cms.ts` (pure, tested).
- The homepage section tables of §2.4 are implemented in `orchestrator/src/homepage.ts`
  and appended by `cmsTables()`; the deterministic fixture is
  `orchestrator/__test__/golden/warna/` (blueprint + AI intent in, `content-model.json`
  out). The AI slice is part of the contract (`parseAiContent()` validates it,
  `assemblePreset()` copies it to `preset.homepage`). **Proven live** (2026-12-09): the
  seeded tables read back `ok`, and one published app answered its seed copy, then one
  CMS title edit and one new `homepage_faq` row after a refresh
  (`orchestrator/__test__/golden/warna/cms-live.json`, `PLAN.md` phases 5–7).
- Seeding a copy (`site` + `content` + `profile`) is the `site` action in
  `orchestrator/apps-script/` — see the integration doc §4.
- The deployment ladder is **proven** (2026-12-08): `projects.create({parentId})` works even
  though the container already has a bound project; the API gets its own project, pushed
  without `onOpen`.
