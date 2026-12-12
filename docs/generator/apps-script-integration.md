# Apps Script integration — the actual mechanism

Status: **authoritative** (2026-12-08, verified against code and live endpoints).
Owner: Generator band. Schema shapes live in
[`cms-content-schema.md`](./cms-content-schema.md); the engine lives in `orchestrator/src/`.

This file replaces the earlier blueprint. That blueprint described an intended SaaS flow;
this one describes **what exists and what is actually possible**, so nobody has to
re-derive it from scratch.

---

## 1. The three parties

```
wizard (examples/rajutan)  ──POST──▶  orchestrator Web App (orchestrator/apps-script)
        │                                     │  ask      → Gemini/DeepSeek
        │                                     │  sheet    → Drive copy of the CMS template
        │                                     │  site     → seed profile + site + content, deploy
        │                                     │  deploy   → GitHub Pages
        ▼                                     ▼
 generated site (static, CDN import map)   site spreadsheet (AIO-GAS-CMS data)
        │                                     ▲
        └──── GET {exec}?sheetName=… ─────────┘
```

- **Orchestrator** holds the only secrets (provider key, GitHub token, Apps Script API
  access) and the only code that can copy Drive files.
- **The site** is static; it reads CMS tables over HTTP with a public read key.
- **The spreadsheet** is the CMS: row 1 + header notes are the schema, `profile` is a kv
  table edited through the spreadsheet menu.

---

## 2. Verified constraints (do not re-litigate)

| Constraint                                                                                                             | Evidence                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Apps Script API resolves **only a `scriptId`**; a spreadsheet id is not a key                                          | `GET /v1/projects/<sheetId>` → `400 Invalid script key` (probe, 2026-12-08)                              |
| A Drive copy of the template **carries its bound script** (user-confirmed); that copy's `scriptId` is not discoverable | copy behaviour + no container→script lookup exists                                                       |
| **A container can hold a second bound project created through the API**                                                | `projects.create({ parentId })` on the template (which already has one) → **200** with a new `scriptId`  |
| The full deployment ladder works on a project the API owns                                                             | `updateContent(template files)` → `versions.create` → `deployments.create` → `/exec` (probe, 2026-12-08) |
| Probe projects cannot be deleted through Drive (`403`, `drive.file`)                                                   | delete attempt after the ladder probe; remove them in the Apps Script dashboard instead                  |
| The template script's content is readable and clonable                                                                 | `projects.getContent(1txRV52…)` → `manifest`, `Code`, `appsscript`                                       |
| The template manifest pins libraries loosely                                                                           | `CRM` + `Translation`, `version:"0"`, `developmentMode:true` — decide per release                        |
| Deployment must exist for `/exec`; copying does not copy deployments                                                   | `deployments.list` shows only the template's own (`v2` + draft)                                          |
| The CMS API requires `apiKey` once one is set                                                                          | live `/exec` → `401 Unauthorized` without it                                                             |
| GET parameter is `sheetName`; success has no `statusCode`                                                              | `APIService.parsePathInfo`, `GvizService.paginate`                                                       |

**Chosen path (verified):** the copy keeps the template's bound script for the CMS menu,
and the orchestrator creates a **second bound project for the API only**:

```
DriveApp.makeCopy(template)                       → copy (template's bound script = CMS menu)
SpreadsheetApp.openById(copy)                     → seed profile / site / content
projects.create({ title, parentId: copy })        → scriptId  (200 even when one exists)
projects.updateContent(scriptId, API consumer)    → doGet/doPost only, no onOpen/onEdit
projects.versions.create(scriptId)                → versionNumber
projects.deployments.create(scriptId, version)    → /exec URL
```

Why a _second_ project and not the copied one: its `scriptId` is unknowable, and the API
project can be pushed with exactly the code we want. Push it **without `onOpen`** — the
template project already builds the sheet menu, and two simple triggers on one container
would fight. `Api.js` clones the template's files and renames every simple-trigger
identifier (`onOpen`, `onEdit`, `onInstall`, `onChange`) to `api<Name>`, which is the only
edit applied to cloned sources. The API project still needs the CMS library, so its
manifest is cloned too (same `dependencies.libraries`).

No spreadsheet rebuild fallback is needed: the ladder above is proven.

---

## 3. Orchestrator actions (contract)

Every response is the wizard's envelope: `{ status, meta?, data }` (`Code.js reply()`).
Bodies are sent as `text/plain` so Apps Script answers without a CORS preflight.

| `action`   | In                              | Out (`data`)                                                                         |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| `ask`      | `{ prompt, provider? }`         | `{ text }` — one model call                                                          |
| `sheet`    | `{ name }`                      | `{ sheet: { id, url, title } }`                                                      |
| `site`     | `{ name, tables }`              | `{ sheet, endpoint, apiKey, scriptId, deploymentId, authorizeUrl, tables, checked }` |
| `verify`   | `{ endpoint, apiKey, sheets? }` | `{ endpoint, authorizeUrl, checked }` — read-back only, nothing copied or deployed   |
| `deploy`   | `{ name, files }`               | `{ repo, live }` — GitHub Pages                                                      |
| `transfer` | `{ sheetId, email }`            | `{ file, owner, transferred }` — Drive ownership hand-off                            |

`tables` is built on the client by the pure engine, so the mapping has one source of
truth (`orchestrator/src/cms.ts`):

```js
site: {
  name: "tenun-lestari",
  tables: [
    { sheetName: "profile", headers: [{ title: "UUID", type: "text" }, …], rows: [[…]] },
    { sheetName: "content", headers: [{ title: "Order", type: "number" }, …], rows: [[1, "/", …]] },
  ],
}
```

`checked` is the read-back: one row per table read through the new `/exec`
(`{ sheetName, ok, status, rows, message, reason }`). `site` reads `profile` and `content`
plus every generated `homepage_*` table it seeded; `verify` re-checks the names the
wizard sends in `sheets` (sanitised server-side, `homepage_<section>` only). Any
`ok: false` turns the answer into `status:"partial"` — the copy, the tables and the
deployment stay, because they are already useful.

`reason` is the why, and it decides what the wizard does next:

| `reason`      | Meaning                                                            | Wizard's move                                    |
| ------------- | ------------------------------------------------------------------ | ------------------------------------------------ |
| `""`          | The row came back; nothing to do.                                  | —                                                |
| `"consent"`   | Google answered 401/403 with a permission page: this project has   | Open `authorizeUrl` once (the owner's account),  |
|               | never been opened by its owner.                                    | then call `verify`.                              |
| `"html"`      | A non-JSON 2xx: wrong URL, or not a web app.                       | Report it; nothing to click.                     |
| `"cms"`       | The CMS answered JSON but no usable row (`success:false`, 0 rows). | Report `message`; the sheet exists but is empty. |
| `"transport"` | `UrlFetchApp` threw (DNS, timeout).                                | Retry `verify`.                                  |

**Consent is the one step no server can do.** A project created through the API has
never seen its owner, so its first anonymous GET is a permission page — there is no
headless grant. The owner is the **account the orchestrator runs as**
(`USER_DEPLOYING`, the one `clasp` is authorised with), _not_ the client and not
necessarily the account signed into the browser: any other account is told “You need
access”. `site` therefore always returns `authorizeUrl` (the deployment's own
`/exec`); the operator opens it once as that account and calls `verify`, which repeats
the read-back without copying, seeding or deploying anything. Proven live 2026-12-08:
`site` → `partial` with `reason:"consent"`, `verify` → the same 403 permission page.
The success leg needs the owner account in a browser; a session signed into another
Google account is refused, which is the check above, not a bug.

Ordering is fixed: **site first** (the published site needs `endpoint`), then `deploy`,
then `transfer` last. A later step that fails answers `status:"partial"` and keeps the
earlier artefacts — never roll back a working sheet.

Script Properties:

| Key                                                                        | Meaning                                                           |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `TEMPLATE_SPREADSHEET_ID`                                                  | `11S9ofe9OQdvOGvhoIoRb1Xl2toQ33WqfBckTFXkubHE` (TEST_AIO_GAS_CMS) |
| `TEMPLATE_SCRIPT_ID`                                                       | `1txRV52hlPHwki88g-arJqeBz0YQehPo4u1NUb9i-4iwmHOOW7eLHRmpa`       |
| `TEMPLATE_API_KEY`                                                         | read key of the template CMS deployment (used for verification)   |
| `GITHUB_TOKEN`, `GITHUB_SITE_REPO`, `GITHUB_OWNER`                         | Pages deploy (`Deploy.js`)                                        |
| `AI_PROVIDER`, `GEMINI_API_KEY`, `DEEPSEEK_API_KEY`, `OPEN_ROUTER_API_KEY` | model call (`AI.js`) — one key per provider in use                |
| `CLIENT_TOKEN`                                                             | optional shared gate; unset = open                                |

Every seeded table carries `UUID` **and** `Key`; the API project's bootstrap writes
`SETTINGS.propertyIdentifier = "Key"`, so a re-seed upserts on the deterministic
`<site>:<route>` / `<site>:<section>:<n>` / `<site>:profile` value instead of the CMS row id.
`typeHeaders()` (in `Site.js`) then restores the authored note `type` on row 1, because
`CORE.createTable` writes `{ "title": … }` only and every column would otherwise come back
as text in the CMS form.

OAuth scopes the orchestrator must request (one re-consent):
`script.projects`, `script.deployments` for the API above; `spreadsheets` for seeding;
`drive` is already present for the copy and the ownership transfer.

---

## 4. Seeding a copy

`orchestrator/apps-script/Site.js` (`siteAction`) runs these steps in this order.

1. `DriveApp.getFileById(TEMPLATE_SPREADSHEET_ID).makeCopy(name, folder?)` (`Sheet.js` → `copyTemplate`).
2. Open the copy with `SpreadsheetApp.openById(copyId)` (the orchestrator owns it at
   this point, so no sharing dance is needed).
3. **Every table, `profile` included**, is created through the CMS itself
   (`AIO_CMS.CORE.createTable`): the CMS writes row 1, the flat JSON note on each header
   cell, and the `_schema` row. A re-seed of an existing tab goes through
   `CORE.submitFormRecord` (upsert by `propertyIdentifier`), which is what makes the seed
   idempotent. There is no hand-written header path.
   `profile` is **kv** (`options: { vertical: true }`, b88): the CMS renders it with
   `_renderKV` as `Field | Value | Id`, one row per label, and a re-seed sends one labelled
   record for the whole table. Its labels start with the CMS manifest's own list, so a
   template-shipped `profile` tab keeps the owner form it already has; `ensureKvLabels()`
   appends the generator's read-model rows (`Slug`, `Theme`, …) before the upsert, because
   `_upsertKv` only writes a label that exists.
4. Create the API project (`Api.js` → `createApiProject`), which also deploys it.
5. Read back `?sheetName=profile&limit=100` (kv = one row per field) and
   `?sheetName=content&sortBy=order&limit=100` with the key the bootstrap wrote, and report
   the result in `data.checked`.

Products are **not** the orchestrator's job. CSV or manual entry lands in the product
sheet; the generator only guarantees the table exists and the contract matches.

---

## 4b. `apiKey` lifecycle (verified in `AppLoader.js`)

- `AppLoader._defaultSettings()` **generates** `apiKey` and records `deploymentUrl`,
  `appsScriptId`, `spreadsheetId`, `driveFolderId`. It only runs inside
  `SetupService.execute()` — i.e. when the CMS **SETUP** menu item is clicked.
- A fresh copy therefore has **no** `SETTINGS` and no key: its API is **open** until SETUP
  runs. After SETUP the key is generated and every request without it gets `401`.
- The API project the orchestrator creates does **not** share the copy project's Script
  Properties. Its bootstrap should write `SETTINGS` itself (same shape), including
  `IS_CONFIGURED="true"` so the client's SETUP never regenerates the key behind the
  site's back, plus `spreadsheetId` and a generated `apiKey`. `deploymentUrl` /
  `appsScriptId` come from `ScriptApp.getService().getUrl()` / `getScriptId()`.
- `apiKey` ships in the browser (`preset.data[].params.apiKey`): it is a rotatable
  read gate, not a secret.
- Entitlement is a separate, developer-metadata record written only by the installer
  (`setEntitlement`). A copy carries no entitlement, so paid modules stay off until the
  install stage writes one — that stage owns both the entitlement and the key.

### 4c. The `HEADERS` map (verified live 2026-12-08)

Three things had to be true before a generated site could read its own tables; the first
two live in `AIO-GAS-CMS`, the third in the bootstrap:

1. **The identifier column must survive the rebuild.** `SetupService` pre-warms `HEADERS`
   with the default skip list (`uuid`, `timestamp`). A skipped header is never given
   `config.cell`, and `GvizQueryBuilder` maps titles to letters through exactly that
   field — so after the 6 h cache expired the API answered `Identifier column "UUID" not
found in HEADERS`. Fixed in the CMS (`APIService._getHeaders` → `getHeaderAttributes([], [])`).
2. **GViz must read the schema it was given.** `_validateRequest` passes
   `headers[sheetName]` — an **array** — while `paginate` indexed it again by name, so the
   letter→title map was always empty and rows came back as `a,b,c` with no `fields`.
   Fixed in the CMS (`GvizService.paginate` accepts both shapes).
3. **A marker is not proof.** The map lives in the document cache, which expires and can
   be evicted. `AIOSITE_HEADERS` now records the **sheet set** (`_schema|vars|profile|site|…`)
   _and_ the bootstrap checks the map is actually there, so a stale marker over an empty
   cache rebuilds instead of trusting itself. Cost: one Sheets metadata read per request,
   next to the header scan it guards.

Live proof after the fix: `verify` → `profile` and `content` both `ok:true`;
`GET /exec?sheetName=profile&limit=1` → rows 2, keys
`uuid,slug,name,model,generatedAt`, `fields` 5, stable across three requests.

---

## 5. Deployment and ownership

- The deployment runs as **`USER_DEPLOYING`** (the agency account) and is
  `ANYONE_ANONYMOUS` — anonymous visitors must be able to read.
- Transfer (`PATCH` Drive permissions, role `owner`, `transferOwnership=true`) moves the
  spreadsheet to the client; Google also hands a **bound** script to the container owner.
  The `/exec` deployment keeps running under the account that created it until it is
  redeployed. Therefore:
  - transfer is the **last** step and optional per job;
  - the client gets a documented, one-click `Deploy → Manage deployments → New version`
    if they want the web app to run under their own account;
  - the agency must keep edit access while it hosts the endpoint — removing it kills
    `/exec`. Full "self-detach" is only possible after the client redeploys.
- Never transfer before the seed **and** the read-back proof.

---

## 6. Identity and the dev draft

- Target contract: `idToken` (Google Identity Services) travels with the wizard request;
  the orchestrator verifies it server-side and uses that identity for custody
  (`orchestrator/TASK.md` §2). Not implemented yet.
- The dev draft lives in `examples/rajutan/public/sw.js`: the service worker is the
  session's single source of truth for the token (`SET_TOKEN` / `GET_TOKEN` /
  `CLEAR_TOKEN`), with `sessionStorage` as a tab-scoped backup. Until GIS is wired the
  wizard runs without a token and the orchestrator accepts it (`CLIENT_TOKEN` unset).
- The same worker is where a later stage adds the request header once the orchestrator
  verifies tokens.

---

## 7. What the generated site reads

See [`cms-content-schema.md`](./cms-content-schema.md) §4. Short version:

```
GET {exec}?sheetName=profile&limit=1&apiKey=…
GET {exec}?sheetName=content&sortBy=order&order=asc&limit=100&apiKey=…
```

- `sheetName`, never `sheet`.
- Success = `{ success, message, data, fields, meta }`; empty cells are absent.
- The public read key ships in the browser; treat it as rotatable, not secret.
- Writes (forms) go to `POST {exec}?sheetName=<table>` with `{ formData }`.

---

## 8. Open items — next batch, in order

Landed 2026-12-09 (unit-proven, live run still open):

1. **Wizard consent step** (`examples/rajutan`). `src/content/result.ts` lists
   `cms.checked[]`, links `cms.authorizeUrl` when a row says `reason:"consent"`, and the
   “periksa ulang” button calls `verifyCms(endpoint, apiKey, sheets)` — no new Sheet, no
   new deployment; all `ok` flips the envelope to `success`.
2. **`transfer`** — `Site.js` `transferAction()` posts a Drive v3 owner permission
   (`transferOwnership=true`, `sendNotificationEmail=true`) and refuses unless the
   executing account is the current owner. The result page offers it only when every
   read-back row is green.
3. **Landing-page prompt** — shown in the result page after a successful transfer: edit
   the hero title or add a FAQ row in Sheets, reload the site.

Landed 2026-12-09 (live, deployment @30): one real `site` job whose `checked` includes
`homepage_hero`/`homepage_faq` with `ok:true`; recorded as
`orchestrator/__test__/golden/warna/cms-readback.json`. The run also surfaced a **CMS defect** —
the singleton table answered its own label row as `data[0]` (`meta.totalItems` still counted only
the seeded row) and, once the header row was inside GViz's row space, every `offset` was off by
one. Fixed in **AIO-GAS-CMS** `b5e5eab` (`_dropHeaderRecords`) + `7763f7f` (`headers=1`) and
re-proved live on a site cloned from the re-pushed template. `emitRuntime` keeps its own guard —
a record whose every cell repeats its column title is never bound — because an API project cloned
before that fix still answers the echo. Re-run the evidence with `node temp/probe-g63-homepage.mjs`
(writes a site) or `node temp/probe-g63-render.mjs`.

Still open: a published site where one CMS title edit and one new collection row appear
after refresh (PLAN phases 6–7).

Deferred, not on the path: `idToken` verification and its wizard UI (GIS).

Re-check an existing site without a new copy:

```
POST {orchestrator}  { "action": "verify", "endpoint": "<exec>", "apiKey": "<key>" }
→ { status, data: { endpoint, authorizeUrl, checked } }
```

`HEADERS` keeps its signature per project; a manual `SETUP` run on an authorised site
rewrites the map with skips, but the next request's bootstrap rebuild sees the stale set
and repairs it — `verify` is the cheap way to confirm.

---

# Archive — the earlier blueprint (superseded)

> Everything below predates the verified mechanism above. Some snippets are wrong
> (`?sheet=`, missing `apiKey`, a placeholder Gemini URL). Do not copy them; they are
> kept only as the design history.

---

```text
       [Client Browser Request / Webhook]
                       │
                       ▼
             [Orchestrator GATE]
        (Akun Utama / Master Logging)
                       │
        ┌──────────────┼──────────────┐  ➔ (Pilih Runner secara Round-Robin
        ▼              ▼              ▼     atau berdasarkan sisa kuota log)
   [Runner 1]     [Runner 2]     [Runner 3]
  (Akun Gmail 1) (Akun Gmail 2) (Akun Gmail 3)
        │              │              │
        └──────────────┬──────────────┘
                       ▼
         [Eksekusi Copy / Gemini / Git]

```

```json
{
  "hero_eyebrow": "Private Trip Keluarga • Kepulauan Seribu",
  "hero_title": "Liburan laut yang tenang dan privat.",
  "hero_desc": "Kami menyusun perjalanan keluarga ke pulau impian dengan itinerary yang jelas...",
  "stats_section_title": "Keunggulan perusahaan",
  "about_title": "Operator lokal resmi yang menggabungkan kenyamanan.",
  "about_desc": "Kami merancang setiap trip dengan memperhatikan kebutuhan keluarga..."
}
```

## 1. Duplikasi File Google Sheets via Spreadsheet ID

Untuk menyalin (_copy_) file Google Sheets secara mandiri tanpa perlu membukanya secara aktif di layar, gunakan kombinasi `DriveApp` dan `Spreadsheet ID`.

### Kode Apps Script (Siap Pakai)

```javascript
function salinSpreadsheetViaId() {
  const fileId = "MASUKKAN_SPREADSHEET_ID_DI_SINI"; // Ambil dari URL file asal
  const folderId = "MASUKKAN_FOLDER_ID_DI_SINI"; // Opsional: ID Folder tujuan di Drive

  // 1. Akses file asal berdasarkan ID
  const fileAsal = DriveApp.getFileById(fileId);
  const namaFileBaru = "Salinan Otomatis - " + fileAsal.getName();

  // 2. Proses penyalinan (bisa langsung diarahkan ke folder spesifik)
  let fileBaru;
  if (folderId) {
    const folderTujuan = DriveApp.getFolderById(folderId);
    fileBaru = fileAsal.makeCopy(namaFileBaru, folderTujuan);
  } else {
    fileBaru = fileAsal.makeCopy(namaFileBaru); // Masuk ke root My Drive
  }

  Logger.log("File sukses disalin! URL: " + fileBaru.getUrl());
}
```

---

## 2. Arsitektur Integrasi Gemini API di Apps Script

Google Apps Script **tidak memiliki namespace bawaan** (seperti `GeminiApp`). Komunikasi wajib dilakukan via REST API menggunakan `UrlFetchApp.fetch()`.

### Mengapa menggunakan `UrlFetchApp`?

- **Fleksibilitas Versi**: Memudahkan pergantian model (misal dari `gemini-1.5` ke `gemini-2.5-flash`) secara instan.
- **Isolasi Infrastruktur**: Memisahkan logika internal Google Workspace dengan otentikasi Google Cloud Platform (API Key).

---

## 3. Web API Endpoint untuk Menerima Payload Client

Apps Script diubah menjadi Web App (API Endpoint) menggunakan fungsi native `doPost(e)`. Skrip ini menerima payload dari client, meneruskannya ke Gemini API, dan mengembalikan respons JSON.

### Kode Struktur Class & API Endpoint (`Code.gs`)

```javascript
const GEMINI_API_KEY = "MASUKKAN_API_KEY_GEMINI_ANDA";
// Endpoint resmi menggunakan model terbaru gemini-2.5-flash
const GEMINI_URL = `https://googleapis.com{GEMINI_API_KEY}`;

function doPost(e) {
  try {
    // 1. Ambil payload JSON dari client
    const clientPayload = JSON.parse(e.postData.contents);
    const userPrompt = clientPayload.prompt;

    if (!userPrompt) {
      return buildJsonResponse({ status: "error", message: "Missing 'prompt'" }, 400);
    }

    // 2. Susun payload standar sesuai dokumentasi Gemini API
    const geminiPayload = {
      contents: [{ parts: [{ text: userPrompt }] }],
    };

    // 3. Tembak ke Gemini API
    const options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(geminiPayload),
      muteHttpExceptions: true,
    };

    const response = UrlFetchApp.fetch(GEMINI_URL, options);
    const responseData = JSON.parse(response.getContentText());
    const aiText = responseData.candidates?.[0]?.content?.parts?.[0]?.text || "Gagal memproses teks.";

    // 4. Return respon ke client
    return buildJsonResponse({ status: "success", result: aiText });
  } catch (error) {
    return buildJsonResponse({ status: "error", message: error.toString() }, 500);
  }
}

// Helper untuk standarisasi output JSON di GAS
function buildJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
```

---

## 4. Trik Sentralisasi Templat via Google AI Studio + Drive

REST API Gemini tidak mendukung pemanggilan langsung ID Prompt dari Google AI Studio. Namun, karena **setiap prompt yang di-save di Google AI Studio otomatis tersimpan sebagai file di Google Drive (Folder: `AI_Studio`)**, kita bisa menggunakannya sebagai CMS Templat Dinamis.

### Mekanisme Kerja:

1. Simpan templat kontrak di UI **Google AI Studio**, klik **Save**.
2. Buka **Google Drive**, temukan file tersebut di folder `AI_Studio`, lalu salin **File ID**-nya.
3. Apps Script membaca isi file mentah dari Drive secara _real-time_ sebelum digabungkan dengan data client.

### Kode Implementasi Otomatis (Multi-Templat Tanpa Hardcode)

```javascript
class GeminiContractGenerator {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.url = `https://googleapis.com{this.apiKey}`;
  }

  // Mengambil teks blueprint dari Google Drive secara real-time
  _readTemplateFromDrive(fileId) {
    const file = DriveApp.getFileById(fileId);
    return file.getBlob().getDataAsString();
  }

  generate(templateFileId, clientData) {
    const rawTemplate = this._readTemplateFromDrive(templateFileId);

    // Sistem instruksi mengunci perilaku AI agar patuh hukum dan kaku (tidak berhalusinasi)
    const systemInstruction =
      "Anda adalah pengacara korporat Indonesia. Buatkan kontrak resmi berdasarkan variabel data klien. WAJIB ikuti struktur template yang disediakan secara presisi.";

    const userPrompt = `
      Berikut data variabel klien (Format JSON):
      ${JSON.stringify(clientData)}
      
      Gunakan struktur template di bawah ini:
      ${rawTemplate}
    `;

    const payload = {
      contents: [{ parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
      generationConfig: {
        temperature: 0.2, // Nilai rendah agar AI patuh pada template dan tidak mengarang bebas
      },
    };

    const options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    };

    const response = UrlFetchApp.fetch(this.url, options);
    const json = JSON.parse(response.getContentText());

    return json.candidates?.[0]?.content?.parts?.[0]?.text || "Gagal mengenerasi kontrak.";
  }
}
```

### Langkah Penting Deployment Apps Script sebagai Web API:

1. Klik **Deploy** > **New Deployment**.
2. Pilih jenis **Web App**.
3. Atur _Execute as_: **Me** (Akun Google Anda).
4. Atur _Who has access_: **Anyone** (Siapa saja, agar API bisa ditembak oleh client luar tanpa login Google).
5. Klik Deploy dan gunakan URL berakhiran `/exec`.

### Workflow

1. Saya Punya private apps script cms app dengan spreadsheedId = `some-id`,
   App ini terhubung langsung dengan apps script library saya dimana itu `engine auto generated CMS`
   spreadsheet file ini adalah target yang akan di duplicate setiap pembuatan cms baru.
2. Saya setup Client side app berisi form untuk user isi profil cms nya, hosted somewhere
   lalu ketika user submit harus diauthenticate via google auth dulu. kalau ada login baru beri access.
   tapi saya disini tidak mau memanage user, bisa kah via login with google?
3. apa sebaiknya saya buat 1 apps script endpoint lagi yang mengorchestrate semuanya,
   atau cukup dari target spreadheet x apps script library itu saja? untuk:
   - menerima request client
   - forward ke gemini
   - copy target spreadsheet. lalu post gemini generated content ke sheet tersebut
   - terima response dari target spreadsheet, lalu proses logging sedikit, dan kirim response jadi ke klien
4. Client mengenerate layout tampilan sesuai response server

# Alur Proses Arsitektur SaaS CMS Otomatis (Vertikal Flow)

Dokumen ini menjelaskan urutan langkah pembuatan akun CMS secara runtut dari atas ke bawah, mulai dari interaksi awal pengguna di halaman web hingga pemutusan hak akses server demi privasi data.

---

## 1. Diagram Alur Vertikal (Flowchart)

```text
       [ START: Pengguna Membuka Aplikasi Klien ]
                           │
                           ▼
          ┌──────────────────────────────────┐
          │     1. Login Akun via Google     │
          │  (Google Identity Services / GIS)│
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │  2. Google Mengembalikan Token   │
          │         Kredensial (JWT)         │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 3. Pengguna Isi Form Profil CMS  │
          │   & Kirim Payload + JWT ke API   │
          └──────────────────────────────────┘
                           │
                           ▼
         [ PROSES SERVER: Orkestrator Berjalan ]
                           │
                           ▼
          ┌──────────────────────────────────┐
          │  4. Validasi Token (OIDC) ke     │
          │         Google Tokeninfo         │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │   5. Ambil Templat AI Studio     │
          │      & Kirim ke Gemini API       │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │  6. Terima Konten Hasil Generasi │
          │            dari Gemini           │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 7. Duplikat Spreadsheet Master   │
          │      ke Drive Server Pusat       │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │  8. Suntik Profil & Teks Gemini  │
          │     ke Sheet Baru (Tab Config)   │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 9. Deploy Otomatis via Script API│
          │   (Menghasilkan Web App /exec)   │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 10. Transfer Kepemilikan Utama   │
          │     File Spreadsheet ke Klien    │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 11. Self-Detach: Hapus Akses     │
          │    Server Pusat dari File Klien  │
          └──────────────────────────────────┘
                           │
                           ▼
          ┌──────────────────────────────────┐
          │ 12. Kirim Response URL Web API   │
          │        (/exec) ke Klien          │
          └──────────────────────────────────┘
                           │
                           ▼
        [ END-PREVIEW: Klien Render Layout ]
                           │
                           ▼
 [ TRANSAKSI MASA DEPAN: CMS Engine Klien langsung ]
 [  menembak URL /exec Mandiri (Kuota Terpisah)    ]
```

---

## 2. Penjelasan Detail Setiap Tahapan Alur

### Tahap 1 & 2: Autentikasi Klien di Sisi Depan

Pengguna yang ingin membuat CMS diwajibkan melakukan masuk (_login_) menggunakan akun Google mereka melalui pustaka resmi Google Identity Services (GIS). Setelah berhasil, Google akan mengembalikan token enkripsi berbasis JWT (`id_token`) yang valid.

### Tahap 3 & 4: Submit Data & Proteksi Keamanan Backend

Pengguna mengisi form profil usaha mereka (Nama Brand, Deskripsi, dsb.). Ketika tombol _submit_ ditekan, aplikasi klien mengirimkan data form beserta `id_token` ke Apps Script Orkestrator Pusat. Orkestrator langsung memvalidasi token tersebut ke server Google API untuk memastikan identitas email pengguna tersebut 100% asli dan bukan hasil manipulasi.

### Tahap 5 & 6: Pembuatan Konten dengan Kunci Sistem Kaku

Orkestrator mengambil berkas templat perintah (_prompt template_) dari Google Drive (yang sebelumnya telah Anda rancang dan simpan di Google AI Studio). Data profil dari pengguna digabungkan ke dalam templat tersebut, lalu ditembak ke **Gemini 2.5 Flash API** dengan konfigurasi suhu rendah (`temperature: 0.2`) agar AI patuh pada format hukum/kontrak dan tidak mengarang teks bebas.

### Tahap 7 & 8: Duplikasi Basis Data & Penyuntikan Teks

File spreadsheet master (yang berisi pustaka _Engine Auto Generated CMS_ Anda) digandakan ke dalam Google Drive milik **akun Orkestrator (Operator)** terlebih dahulu. Mengapa di Drive Anda? Agar token internal Anda memiliki wewenang penuh untuk menulis data profil dan menyuntikkan hasil teks dari Gemini ke dalam sel tabel konfigurasi sheet baru tersebut tanpa terbentur masalah hak akses.

### Tahap 9: Automated Deployment (Menyalakan REST API Klien)

Karena file spreadsheet hasil duplikasi secara bawaan memiliki status Web App (`/exec`) yang mati, Orkestrator memanggil **Google Apps Script API** di balik layar. Skrip ini secara otomatis membuat versi proyek baru (_create version_) dan menerbitkannya sebagai Aplikasi Web operasional (_create deployment_) dengan hak akses `ANYONE` (Siapa saja). URL `/exec` unik untuk klien tersebut pun resmi tercipta.

### Tahap 10 & 11: Transfer Ownership & Self-Detach (Privasi Total)

Demi mematuhi aturan privasi data dan mencegah kuota server pusat Anda jebol di kemudian hari, langkah krusial ini dilakukan:

1. **Transfer Owner**: Email klien ditambahkan sebagai editor, lalu diangkat menjadi pemilik utama (_Owner_) file spreadsheet tersebut. File resmi berpindah ke Drive klien.
2. **Self-Detach**: Akun Orkestrator Anda menghapus dirinya sendiri dari daftar akses file tersebut (`removeEditor`). Hubungan server Anda dan file klien terputus total. Anda tidak bisa lagi mengintip data mereka, dan hal ini membebaskan Anda dari tuduhan manipulasi/penyadapan data (_data interception_).

### Tahap 12 & Masa Depan: Eksekusi Mandiri Tanpa Perantara

Orkestrator mengirimkan respons akhir berisi URL `/exec` baru tersebut kepada aplikasi klien untuk dirender menjadi visualisasi dasbor CMS. Untuk transaksi data atau perubahan konten di masa mendatang, CMS Engine klien akan langsung mengirimkan data **langsung ke URL /exec mandiri tersebut** tanpa lewat server pusat Anda lagi. Seluruh beban trafik dan kuota harian (`UrlFetchApp`) akan dibebankan secara adil pada akun masing-masing klien.

# Blueprint Kode Lengkap SaaS CMS: End-to-End Automation

Dokumen ini berisi seluruh implementasi fungsi teknis untuk sistem pembuatan CMS otomatis. Salin kode di bawah ini ke lingkungan kerja Anda masing-masing.

---

## 1. SISI KLIEN: Form & Google Authentication (`index.html`)

Masukkan Client ID dari Google Cloud Console pada atribut `data-client_id`.

```html
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CMS Auto-Generator Form</title>
    <script src="https://google.com" async defer></script>
    <style>
      body {
        font-family: sans-serif;
        max-width: 500px;
        margin: 50px auto;
        padding: 20px;
        border: 1px solid #ccc;
        border-radius: 8px;
      }
      .hidden {
        display: none;
      }
      .form-group {
        margin-bottom: 15px;
      }
      label {
        display: block;
        margin-bottom: 5px;
        font-weight: bold;
      }
      input,
      textarea {
        width: 100%;
        padding: 8px;
        box-sizing: border-box;
      }
      button {
        background-color: #007bff;
        color: white;
        border: none;
        padding: 10px 15px;
        cursor: pointer;
        border-radius: 4px;
      }
      button:disabled {
        background-color: #cccccc;
      }
      #statusMessage {
        margin-top: 15px;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <h2>Pembuatan Akun CMS Baru</h2>
    <hr />

    <!-- Login Section -->
    <div id="loginSection">
      <p>Silakan masuk menggunakan akun Google Anda untuk melanjutkan pengisian form.</p>
      <div
        id="g_id_onload"
        data-client_id="MASUKKAN_CLIENT_ID_://googleusercontent.com"
        data-callback="handleCredentialResponse"
        data-auto_prompt="false"
      ></div>
      <div class="g_id_signin" data-type="standard" data-size="large" data-theme="outline"></div>
    </div>

    <!-- Form Section (Hidden by Default) -->
    <div id="formSection" class="hidden">
      <p>Selamat datang, <span id="userEmail" style="color: green;"></span>!</p>
      <form id="cmsForm">
        <div class="form-group">
          <label for="namaUsaha">Nama Usaha / Brand</label>
          <input type="text" id="namaUsaha" required placeholder="Contoh: Kopi Sedap Malam" />
        </div>
        <div class="form-group">
          <label for="deskripsiUsaha">Deskripsi Singkat Proyek / Bisnis</label>
          <textarea id="deskripsiUsaha" rows="4" required placeholder="Jelaskan produk Anda..."></textarea>
        </div>
        <button type="submit" id="submitBtn">Generate CMS & Konten</button>
      </form>
    </div>

    <div id="statusMessage"></div>
    <div id="previewSection" class="hidden">
      <h3>Hasil Layout Preview CMS</h3>
      <div id="layoutPreview" style="background: #f4f4f4; padding: 15px; border-left: 5px solid #007bff;"></div>
    </div>

    <script>
      let googleIdToken = "";
      const APPS_SCRIPT_URL = "https://google.com";

      function handleCredentialResponse(response) {
        googleIdToken = response.credential;
        const payload = JSON.parse(atob(googleIdToken.split(".")));
        document.getElementById("userEmail").innerText = payload.email;
        document.getElementById("loginSection").classList.add("hidden");
        document.getElementById("formSection").classList.remove("hidden");
      }

      document.getElementById("cmsForm").addEventListener("submit", async function (e) {
        e.preventDefault();
        const submitBtn = document.getElementById("submitBtn");
        const statusMessage = document.getElementById("statusMessage");

        const profileData = {
          nama_usaha: document.getElementById("namaUsaha").value,
          deskripsi: document.getElementById("deskripsiUsaha").value,
        };

        submitBtn.disabled = true;
        statusMessage.innerText = "Memproses Autentikasi, Gemini AI, & Duplikasi...";
        statusMessage.style.color = "orange";

        try {
          const response = await fetch(APPS_SCRIPT_URL, {
            method: "POST",
            mode: "cors",
            headers: { "Content-Type": "text/plain" },
            body: JSON.stringify({ id_token: googleIdToken, profile: profileData }),
          });

          const result = await response.json();

          if (result.status === "success") {
            statusMessage.innerText = "Sukses! Akun CMS Anda telah siap sepenuhnya.";
            statusMessage.style.color = "green";
            document.getElementById("previewSection").classList.remove("hidden");
            document.getElementById("layoutPreview").innerHTML = `
            <p><strong>Nama Brand:</strong> ${result.rendered_data.title}</p>
            <p><strong>URL REST API Baru:</strong> <a href="${result.web_app_url}" target="_blank">Link Endpoint /exec</a></p>
            <p><strong>Konten Awal:</strong> ${result.rendered_data.content}</p>
          `;
          } else {
            statusMessage.innerText = "Gagal: " + result.message;
            statusMessage.style.color = "red";
            submitBtn.disabled = false;
          }
        } catch (error) {
          statusMessage.innerText = "Error: " + error.toString();
          statusMessage.style.color = "red";
          submitBtn.disabled = false;
        }
      });
    </script>
  </body>
</html>
```

---

## 2. SISI BACKEND: Orkestrator Pusat (`Code.gs`)

Pastikan **Drive API v2/v3 Advanced Service** sudah diaktifkan di tab "Layanan" kiri editor Apps Script Anda.

```javascript
const GEMINI_API_KEY = "MASUKKAN_API_KEY_GEMINI_ANDA";
const SPREADSHEET_MASTER_ID = "MASUKKAN_SPREADSHEET_MASTER_ID_CMS";
const STUDIO_TEMPLATE_DRIVE_ID = "MASUKKAN_ID_FILE_PROMPT_STUDIO_DI_DRIVE";

/**
 * Endpoint Utama API HTTP POST
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const idToken = payload.id_token;
    const clientProfile = payload.profile;

    // 1. FASING AUTH: Verifikasi token JWT ke Google
    const googleUser = getGoogleUserProfile(idToken);
    if (!googleUser) {
      return buildJsonResponse({ status: "error", message: "Unauthorized: Token Google Tidak Valid" });
    }
    const emailKlien = googleUser.email;

    // 2. FASING AI: Generate konten menggunakan Gemini 2.5 Flash
    const generatedContent = generateCmsContentViaGemini(STUDIO_TEMPLATE_DRIVE_ID, clientProfile);

    // 3. FASING KLONING: Copy master ke Drive Operator terlebih dahulu
    const masterFile = DriveApp.getFileById(SPREADSHEET_MASTER_ID);
    const salinanFile = masterFile.makeCopy(`CMS - ${clientProfile.nama_usaha}`);
    const spreadsheetBaruId = salinanFile.getId();

    // 4. SUNTIK DATA: Tulis data profile & hasil AI ke Sheet baru
    const ss = SpreadsheetApp.openById(spreadsheetBaruId);
    const configSheet = ss.getSheetByName("Config") || ss.getSheets()[0];
    configSheet.getRange("B1").setValue(clientProfile.nama_usaha);
    configSheet.getRange("B2").setValue(generatedContent);

    // 5. FASING DEPLOYMENT: Nyalakan REST API (/exec) pada file baru secara otomatis
    // Catatan teknis: bound-script ID pada duplikasi spreadsheet bernilai identik dengan File ID-nya
    const scriptId = spreadsheetBaruId;
    const urlWebApiKlien = jalankanAutomatedDeploy(scriptId);

    // Tulis balik URL Web App ke dalam sheet miliknya sendiri
    configSheet.getRange("B3").setValue(urlWebApiKlien);

    // 6. FASING PRIVASI (SELF-DETACH): Hibahkan kepemilikan lalu cabut akses Anda
    salinanFile.addEditor(emailKlien);
    salinanFile.setOwner(emailKlien); // Memindahkan kepemilikan penuh ke klien

    const emailSaya = Session.getActiveUser().getEmail();
    salinanFile.removeEditor(emailSaya); // Hubungan server pusat terputus permanen dari file ini

    // 7. RESPONS BALIKAN KE KLIEN
    return buildJsonResponse({
      status: "success",
      web_app_url: urlWebApiKlien,
      rendered_data: {
        title: clientProfile.nama_usaha,
        content: generatedContent,
      },
    });
  } catch (error) {
    return buildJsonResponse({ status: "error", message: error.toString() });
  }
}

/**
 * Fungsi Pembantu: Verifikasi Token OIDC Google
 */
function getGoogleUserProfile(token) {
  if (!token) return null;
  try {
    const url = `https://googleapis.com{token}`;
    const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    return response.getResponseCode() === 200 ? JSON.parse(response.getContentText()) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Fungsi Pembantu: Kontak API Gemini dengan Kunci Sistem Kaku
 */
function generateCmsContentViaGemini(templateId, profileData) {
  const rawTemplate = DriveApp.getFileById(templateId).getBlob().getDataAsString();
  const url = `https://googleapis.com{GEMINI_API_KEY}`;

  const systemInstruction =
    "Anda adalah CMS Content Builder profesional. Isi kerangka template yang diberikan berdasarkan profil user secara presisi tanpa teks narasi tambahan di luar struktur.";
  const userPrompt = `Profile: ${JSON.stringify(profileData)}. Struktur Template:\n${rawTemplate}`;

  const payload = {
    contents: [{ parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: { temperature: 0.2 }, // Kaku agar patuh struktur template
  };

  const res = UrlFetchApp.fetch(url, {
    method: "POST",
    contentType: "application/json",
    payload: JSON.stringify(payload),
  });

  const json = JSON.parse(res.getContentText());
  return json.candidates[0].content.parts[0].text;
}

/**
 * Fungsi Pembantu: Menghubungi Google Apps Script API untuk Programmatic Web App Deploy
 */
function jalankanAutomatedDeploy(scriptId) {
  const oAuthToken = ScriptApp.getOAuthToken();
  const headers = {
    Authorization: `Bearer ${oAuthToken}`,
    "Content-Type": "application/json",
  };

  // Langkah A: Buat Snapshot Versi Proyek Baru
  const urlCreateVersion = `https://googleapis.com{scriptId}/versions`;
  const resVersion = UrlFetchApp.fetch(urlCreateVersion, {
    method: "POST",
    headers: headers,
    payload: JSON.stringify({ description: "SaaS Auto Deployment" }),
    muteHttpExceptions: true,
  });
  const nomorVersiBaru = JSON.parse(resVersion.getContentText()).versionNumber;
  if (!nomorVersiBaru) throw new Error("Gagal membuat versi script baru: " + resVersion.getContentText());
  // Langkah B: Aktivasi Deployment Aplikasi Web
  const urlCreateDeploy = `https://googleapis.com{scriptId}/deployments`;
  const deployPayload = {
    versionNumber: nomorVersiBaru,
    manifestFileName: "appsscript",
    description: "Production Web App API Klien",
  };
  const resDeploy = UrlFetchApp.fetch(urlCreateDeploy, {
    method: "POST",
    headers: headers,
    payload: JSON.stringify(deployPayload),
    muteHttpExceptions: true,
  });
  const dataDeploy = JSON.parse(resDeploy.getContentText());
  if (dataDeploy.entryPoints && dataDeploy.entryPoints.length > 0) {
    return dataDeploy.entryPoints[0].webApp.url;
    // Mengembalikan link /exec untuk CMS Engine Klien
  } else {
    throw new Error("Gagal mengaktifkan Web App Deployment: " + resDeploy.getContentText());
  }
}

function buildJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
```

## 3. MANIFEST CONFIG: Otorisasi Cakupan Skrip (`appsscript.json`)

Buka berkas manifes internal Anda dan pastikan properti oauthScopes berikut telah didaftarkan lengkap.

```json
{
  "timeZone": "Asia/Jakarta",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": ["https://googleapis.com", "https://googleapis.com", "https://googleapis.com", "https://googleapis.com"]
}
```

````js
const systemInstruction =
  "Anda adalah database engineer pengubah cerita UMKM menjadi skema komparasi data. " +
  "WAJIB kembalikan output dalam format JSON murni yang mematuhi skema konstruktor TableBuilderService. " +
  "Dilarang memberikan kata pengantar, dilarang memberikan tanda kutip markdown ```json. " +
  "Pastikan kolom harga menggunakan tipe data angka (number) tanpa format titik/koma, " +
  "dan wajib sertakan kolom formula dinamis 'Estimasi_Omzet' dengan rumus '={{Harga_Jual}}\*{{Stok}}'.";
````
