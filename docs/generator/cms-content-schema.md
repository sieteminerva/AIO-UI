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

Three logical tables. `profile` already exists in the template; `site` and `content`
are seeded by the orchestrator on the copy (header row + notes + `_schema` row), which
is the same thing `CORE.createTable` would do.

### 2.1 `site` — one row, the public read model

Rendered values a static landing page needs, so the site never reads the kv sheet.

| Header          | Note `type` | camelCase key    | Source                                 |
| --------------- | ----------- | ---------------- | -------------------------------------- |
| Slug            | text        | `slug`           | `preset.id`                            |
| Name            | text        | `name`           | `preset.site.name`                     |
| Tagline         | textarea    | `tagline`        | `preset.site.tagline`                  |
| Theme           | text        | `theme`          | `preset.theme`                         |
| Locale          | text        | `locale`         | `preset.site.locale`                   |
| Model           | text        | `model`          | `preset.model`                         |
| Preset Schema   | number      | `presetSchema`   | `1`                                    |
| Engine Range    | text        | `engineRange`    | `preset.engine.range`                  |
| Engine Resolved | text        | `engineResolved` | `preset.engine.resolved`               |
| Generated At    | text        | `generatedAt`    | `preset.wizard.generatedAt`            |
| SEO Title       | text        | `seoTitle`       | `preset.site.seo.title`                |
| SEO Description | textarea    | `seoDescription` | `preset.site.seo.description`          |
| SEO Keywords    | text        | `seoKeywords`    | `preset.site.seo.keywords.join(", ")`  |
| Email           | text        | `email`          | `contact-email`                        |
| Company         | text        | `company`        | `contact-company`                      |
| Address         | textarea    | `address`        | street + city + province, comma-joined |
| Logo            | url         | `logo`           | `contact-logo` (Drive URL, optional)   |

One row only. The site fetches `?sheetName=site&limit=1`.

### 2.2 `content` — one row per page

| Header      | Note `type` | camelCase key | Source                                   |
| ----------- | ----------- | ------------- | ---------------------------------------- |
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

### 2.3 `profile` — kv, edited by the CMS UI (already in the template)

Header labels are the manifest's own (`AIO-GAS-CMS/src-server/manifest.js`,
`SYSTEM_SHEETS[profile]`). The orchestrator writes rows `[label, value, id?]`.

| Wizard id           | Profile label            | Column B (value)                       | Column C (id)   |
| ------------------- | ------------------------ | -------------------------------------- | --------------- |
| `web-type`          | Website Category         | raw answer (`ecommerce`, `gallery`, …) | —               |
| `web-name`          | Website Address          | raw answer                             | —               |
| `web-reason`        | Website Hero Copywriting | raw answer                             | —               |
| `web-author`        | Website Author           | raw answer                             | —               |
| `contact-email`     | Email Address            | raw answer                             | —               |
| `contact-company`   | Company Name             | raw answer                             | —               |
| `contact-logo`      | Logo                     | Drive URL after upload                 | —               |
| `address-jalan`     | Street Name              | raw answer                             | —               |
| `address-propinsi`  | Province                 | province **name**                      | province **id** |
| `address-kota`      | City                     | city name                              | city id         |
| `address-kecamatan` | Kecamatan                | name                                   | id              |
| `address-kelurahan` | Kelurahan                | name                                   | id              |
| `address-kodepos`   | Postal Code              | raw answer                             | —               |

Rules:

- Keys are the **header labels**, never the wizard ids (`web-type` does not match
  `Website Category` after camelCase normalisation).
- Address levels keep the id in column C; `_readKv` then exposes `<key>` = id and
  `<key>Name` = display name.
- `uuid` / `timestamp` are the CMS's to fill; leave them alone.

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
GET {exec}?sheetName=site&limit=1&apiKey=…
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
  `{ formData }` (create) or `{ action: "update" | "delete", … }`.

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
- Seeding a copy (`site` + `content` + `profile`) is the `site` action in
  `orchestrator/apps-script/` — see the integration doc §4.
- The deployment ladder is **proven** (2026-12-08): `projects.create({parentId})` works even
  though the container already has a bound project; the API gets its own project, pushed
  without `onOpen`.
