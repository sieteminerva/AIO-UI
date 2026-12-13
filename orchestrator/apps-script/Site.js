/**
 * SITE — one generated site, end to end: copy → seed → API project → read back.
 *
 * The client sends the tables it built with the pure engine (`cmsTables()` and
 * `profileCells()` in `orchestrator/src/cms.ts`), so the mapping has exactly one
 * source of truth and this file only writes what it is given.
 *
 * Input (`payload`):
 *   name     folder/app title, slugged by `safeName()`
 *   email    optional; written to the BOUND log when `BOUND_SPREADSHEET_ID` is set
 *   tables   [{ sheetName, headers?, rows, options? }]
 *            every table is created through the CMS itself
 *            (`AIO_CMS.CORE.createTable`), which writes row 1, the header notes and the
 *            `_schema` record; a re-seed upserts rows with `submitFormRecord`.
 *            `options: { vertical: true }` is the kv layout: `headers` are field labels and
 *            each body row is `[value, id?]` (the `profile` table).
 *            A normal table defaults to `options: { nativeTable: true, tableName: "<sheet>_Table" }`
 *            (applied in `normaliseTables`), so the owner gets a real Sheets table — filters,
 *            row expansion — instead of a bare grid. kv stays vertical-only.
 *
 * Output (`data`): `{ sheet, endpoint, apiKey, scriptId, deploymentId, authorizeUrl, tables,
 * checked }` where `checked` is the read-back of `profile`, `content` and every seeded
 * `homepage_*` table through the new `/exec`, and `authorizeUrl` is that same `/exec` — the
 * one click an owner must make before Google lets the deployment run (see `readBack`'s
 * `reason: "consent"`).
 *
 * `transferAction` is the last, optional step: it moves the spreadsheet to the client's
 * Drive account once the seed and the read-back are proven (`docs/generator/
 * apps-script-integration.md` §5).
 *
 * Script Properties (read in this file): TEMPLATE_SPREADSHEET_ID, SHEET_FOLDER_ID,
 * TEMPLATE_SCRIPT_ID. See `docs/generator/apps-script-integration.md` §4.
 */

/**
 * Runs every step in contract order. A failure after the copy keeps the copy and the
 * tables: `Code.js` answers `status:"partial"` with whatever this returned so far.
 *
 * @param {{ name?: string, tables?: Array<Object>, logo?: Array<Object> }} payload
 * @returns {{ sheet: Object, endpoint: string, apiKey: string, scriptId: string,
 *             deploymentId: string, authorizeUrl: string, tables: Array<Object>,
 *             checked: Array<Object>, logged: Array<string>|null }}
 */
function siteAction(payload) {
  const tables = normaliseTables(payload.tables);
  const name = safeName(payload.name || `rajutan-site-${Date.now()}`);

  const copied = copyTemplate({ name });
  const sheet = copied.sheet;

  const spreadsheet = SpreadsheetApp.openById(sheet.id);
  const written = seedSite(spreadsheet, tables, payload.logo);

  const api = createApiProject({
    parentId: sheet.id,
    spreadsheetId: sheet.id,
    title: name,
  });
  // Remember the project, so `repair` can find it later: the Apps Script API cannot look
  // a bound project up by its container, and the wizard only keeps what the browser holds.
  rememberApi(sheet.id, api);

  // The owner's own list of generated sites (`BOUND_SPREADSHEET_ID`, optional). Never
  // fails the job: `logBound` swallows its own errors.
  const logged = logBound({
    email: String(payload.email || ""),
    site: name,
    sheetId: sheet.id,
    endpoint: api.endpoint,
  });

  return {
    sheet: sheet,
    endpoint: api.endpoint,
    apiKey: api.apiKey,
    scriptId: api.scriptId,
    deploymentId: api.deploymentId,
    // A fresh project has never seen its owner: Google answers an anonymous GET with a
    // permission page until that account opens the deployment once. There is no headless
    // way to grant it, so the wizard gets a URL to open — pointed at a real read, so the
    // page answers `{"success":true,…}` (or 403 while consent is still missing) instead
    // of the CMS's `Sheet name is required.` for a bare `/exec`.
    authorizeUrl: siteReadUrl(api.endpoint, api.apiKey),
    tables: written,
    // The homepage tables are proof of the editable slice, so they are read in the
    // same run as `profile`/`content`; the blueprint decided their names, not this file.
    checked: readBack(api.endpoint, api.apiKey, written.map((table) => table.sheetName).filter(isHomepageSheet)),
    logged: logged,
  };
}

/** The generated editable section tables (`homepage_hero`, `homepage_faq`, …). */
function isHomepageSheet(sheetName) {
  return /^homepage_[A-Za-z0-9_]+$/.test(String(sheetName || ""));
}

/** The one-row `profile` read, as a clickable URL: the cheapest proof that a CMS is alive. */
function siteReadUrl(endpoint, apiKey) {
  // `profile` is kv: one REST row per field, so a `limit=1` proof would show the UUID alone.
  return `${endpoint}?sheetName=profile&limit=100&apiKey=${encodeURIComponent(apiKey)}`;
}

/**
 * Re-checks an existing deployment without copying, seeding or deploying anything.
 *
 * The wizard calls this after the owner opens `authorizeUrl`: the API project is only
 * authorised by a browser consent, and the first read-back cannot see the result.
 *
 * @param {{ endpoint?: string, apiKey?: string, sheets?: Array<string> }} payload
 * @returns {{ endpoint: string, authorizeUrl: string, checked: Array<Object> }}
 */
function verifyAction(payload) {
  const endpoint = String(payload.endpoint || "").trim();
  const apiKey = String(payload.apiKey || "");
  // Only a deployment of this product's own shape; never an arbitrary URL fetch.
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    throw new Error("`endpoint` must be an Apps Script /exec URL.");
  }

  // The wizard re-checks the homepage tables it seeded; names are sanitised by
  // `readBack`, so a hostile list cannot become a URL.
  const sheets = Array.isArray(payload.sheets) ? payload.sheets.filter(isHomepageSheet) : [];

  return { endpoint: endpoint, authorizeUrl: siteReadUrl(endpoint, apiKey), checked: readBack(endpoint, apiKey, sheets) };
}

/**
 * Hands the client's spreadsheet to the client's own Drive account.
 *
 * Last step on purpose (contract §5): never before the seed and the read-back,
 * because a transferred file can no longer be re-seeded by this deployment's
 * account. The wizard may call it once per site; a second call for the same file
 * answers the current owner instead of adding a permission twice.
 *
 * @param {{ sheetId?: string, email?: string }} payload
 * @returns {{ file: string, owner: string, transferred: boolean }}
 */
function transferAction(payload) {
  const sheetId = String(payload.sheetId || "").trim();
  const email = String(payload.email || "").trim();

  if (!/^[A-Za-z0-9_-]{20,}$/.test(sheetId)) throw new Error("`sheetId` must be a Drive file id.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("`email` must be a valid address.");

  const file = DriveApp.getFileById(sheetId);
  const owner = file.getOwner() ? String(file.getOwner().getEmail() || "") : "";
  if (owner.toLowerCase() === email.toLowerCase()) {
    return { file: file.getName(), owner: owner, transferred: false };
  }

  const me = String(Session.getEffectiveUser().getEmail() || "");
  if (owner && me && owner.toLowerCase() !== me.toLowerCase()) {
    throw new Error(
      `The executing account (${me}) is not the owner (${owner}); Drive ownership can only move from the owner.`,
    );
  }

  const url =
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(sheetId)}/permissions` +
    "?transferOwnership=true&sendNotificationEmail=true&supportsAllDrives=true";
  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
    payload: JSON.stringify({ role: "owner", type: "user", emailAddress: email }),
    muteHttpExceptions: true,
  });

  const status = response.getResponseCode();
  const text = response.getContentText();
  if (status < 200 || status >= 300) {
    throw new Error(`Drive refused the transfer (${status}): ${String(text).slice(0, 200)}`);
  }

  return { file: file.getName(), owner: email, transferred: true };
}

/**
 * Validates the tables the client sent. Empty `rows` are legal (a table may be created
 * before it has content); a missing header list is not.
 *
 * @param {unknown} input
 * @returns {Array<{ sheetName: string, headers: Array<{title: string, type: string}>,
 *                   rows: CmsRow[], options?: { vertical?: boolean } }>}
 */
function normaliseTables(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error("`tables` must be a non-empty array.");
  }

  return input.map((table, index) => {
    const where = `tables[${index}]`;
    const sheetName = String((table && table.sheetName) || "").trim();
    if (!sheetName) throw new Error(`${where}.sheetName is required.`);

    // Every reader below is the table's own field: a bare `headers` here resolves to
    // nothing (Apps Script has no outer binding) and the whole `site` action dies with
    // `headers is not defined` after the copy and the seed have already run.
    const cells = Array.isArray(table.headers) ? table.headers : [];
    const rows = Array.isArray(table.rows) ? table.rows : [];
    // Layout passthrough, allow-listed: the CMS treats a kv table differently end to end
    // (`_renderKV` for the seed, `_readKv` for the form), and nothing else is forwarded.
    const vertical = !!(table.options && table.options.vertical === true);

    return {
      sheetName: sheetName,
      headers: cells.map((header, column) => {
        if (typeof header === "string" && header.trim()) return { title: header.trim(), type: "text" };
        if (header && typeof header.title === "string" && header.title.trim()) {
          return { title: header.title.trim(), type: String(header.type || "text") };
        }
        throw new Error(`${where}.headers[${column}] must be a title or { title, type }.`);
      }),
      rows: rows,
      ...(vertical ? { options: { vertical: true } } : { options: { nativeTable: true, tableName: sheetName + "_Table" } }),
    };
  });
}

/**
 * Writes every table into the copy.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {Array<Object>} tables - Normalised, from `normaliseTables()`.
 * @param {Array<Object>} [logo] - Uploader files (`{ name, mimeType, bytes }`) for the `logo` row.
 * @returns {Array<{ sheetName: string, rows: number }>}
 */
function seedSite(spreadsheet, tables, logo) {
  // One CMS binding per spreadsheet. `CORE.initialize()` builds a fresh AppLoader, so the
  // same execution can re-initialize for another copy (the library keeps no global id).
  AIO_CMS.CORE.initialize(spreadsheet.getId(), ScriptApp.getOAuthToken(), PROPS);

  return tables.map((table) => {
    writeTable(spreadsheet, table, logo);
    return { sheetName: table.sheetName, rows: table.rows.length };
  });
}

/**
 * Creates the table through the CMS (`CORE.createTable`) and lets it write the header row,
 * the `_schema` record and (for a fresh tab) the body rows.
 *
 * `createTable` takes a `TableBuilderService` schema, and that builder renders the body with
 * one `getRange(row, 1, rows, body[0].length)` call — so the body must be **positional rows**,
 * not records. Handing it `[{ Title: "…" }]` makes `body[0].length` undefined and the whole
 * `site` job dies with `Parameter (number,number,number,null) … getRange`.
 *
 * An existing tab is never touched by `createTable`, so a re-seed upserts each row through
 * `CORE.submitFormRecord` instead — that path *does* take a record, and mandatory props
 * (UUID, Timestamp, Email Address) come from `DataService` and are on by default. A kv
 * table takes that same upsert path with **one** record for the whole table: each kv row is
 * one label, so the pairs only line up (`Province` + id, `Province Name` + value) together.
 *
 * @param {Object} table - Normalised table.
 * @param {Array<Object>} [logo] - Uploader files for the `profile` logo row (`{ name, mimeType, bytes }`).
 */
function writeTable(spreadsheet, table, logo) {
  const titles = table.headers.map((cell) => cell.title);
  const vertical = !!(table.options && table.options.vertical === true);
  if (vertical) ensureKvLabels(spreadsheet, table);

  // A cell write takes values only: an uploader file (`{ name, mimeType, bytes }`) is not a
  // cell, so it is left for the record upsert, which the CMS turns into a Drive URL.
  const rows = table.rows.map((row) =>
    table.headers.map((_cell, index) => {
      const value = Array.isArray(row) ? row[index] : "";
      if (Array.isArray(value)) return "";
      return value == null ? "" : value;
    }),
  );
  const created = AIO_CMS.CORE.createTable({
    sheetName: table.sheetName,
    headers: titles,
    body: rows,
    ...(table.options ? { options: table.options } : { nativeTable: true, tableName: table.sheetName + "_Table" }),
  });
  if (created.created && !vertical) {
    // `createTable` writes `{ title }` notes only; the authored `type` is restored here.
    // A kv sheet's row 1 is the fixed `Field/Value/Id` header, so there is nothing to restore.
    typeHeaders(spreadsheet.getSheetByName(table.sheetName), table.headers);
    return;
  }
  if (vertical) {
    // Always (re)write the pairs: this is the only path that lets the CMS upload a file value,
    // and it is what fills the `UUID` row the CMS owns.
    const record = kvRecord(table.headers, table.rows);
    if (table.sheetName === "profile" && Array.isArray(logo) && logo.length) record.logo = logo;
    AIO_CMS.CORE.submitFormRecord(table.sheetName, record);
    return;
  }
  table.rows.forEach((row) => AIO_CMS.CORE.submitFormRecord(table.sheetName, toRecord(table.headers, row)));
}

/**
 * Adds the label rows a kv tab does not have yet, so the upsert below can reach them.
 *
 * `createTable` never touches an existing tab and `DataService._upsertKv` only writes the rows
 * whose label it finds. A template-shipped `profile` tab is seeded from the CMS's own
 * `SYSTEM_SHEETS[profile]` list, which does not carry the generator's read model (`Slug`,
 * `Theme`, …) — so those rows are appended here, the kv twin of `ensureKey()` on the one-row
 * layout. Nothing that already exists is touched: a new row starts with an empty value and id.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {{ sheetName: string, headers: Array<{ title: string }> }} table
 */
function ensureKvLabels(spreadsheet, table) {
  const sheet = spreadsheet.getSheetByName(table.sheetName);
  // A fresh copy has no such tab (or only the fixed header row): `createTable` will build it.
  if (!sheet || typeof sheet.getLastRow !== "function" || sheet.getLastRow() < 2) return;

  const lastRow = sheet.getLastRow();
  const labels = sheet
    .getRange(2, 1, lastRow - 1, 1)
    .getValues()
    .map((row) => String((row && row[0]) || "").trim());
  const missing = table.headers.map((header) => header.title).filter((title) => labels.indexOf(title) === -1);

  if (!missing.length) return;
  sheet.getRange(lastRow + 1, 1, missing.length, 3).setValues(missing.map((label) => [label, "", ""]));
}

/**
 * Turns the kv body into the one record `submitFormRecord` upserts.
 *
 * Each body row is `[value, id?]` for its header's label. A level sends both halves, because
 * `DataService._upsertKv` recognises a pair by the id already sitting in column C: the id
 * arrives under the field's own name and the display name under `<key>Name`.
 *
 * @param {Array<{ title: string }>} headers
 * @param {Array<Array<unknown>>} rows
 * @returns {Object<string, unknown>}
 */
function kvRecord(headers, rows) {
  const record = {};
  headers.forEach((header, index) => {
    const row = Array.isArray(rows[index]) ? rows[index] : [];
    const key = camelKey(header.title);
    const value = row[0] == null ? "" : row[0];
    const id = row[1];
    if (id === undefined || id === null || id === "") {
      record[key] = value;
      return;
    }
    record[key] = id;
    record[`${key}Name`] = value;
  });
  return record;
}

/**
 * The CMS's own camelCase (`textTransform(value).toCamelCase()` in `src-server/Utils.js`).
 *
 * @param {string} label
 * @returns {string}
 */
function camelKey(label) {
  return String(label || "")
    .trim()
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map((word, index) => (index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join("");
}

/**
 * Restores the authored note `type` on a freshly created table.
 *
 * `createTable` writes `{ "title": … }` only, so every column would come back as text in
 * the CMS form (a checkbox stayed a string, a textarea a single line). One `setNotes`
 * call over row 1 puts the engine's own notes back — the shape `cms.ts` declares.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {Array<{ title: string, type?: string }>} headers
 */
function typeHeaders(sheet, headers) {
  if (!sheet || !headers.length) return;
  const notes = headers.map((cell) => JSON.stringify({ title: cell.title, type: cell.type || "text" }));
  sheet.getRange(1, 1, 1, notes.length).setNotes([notes]);
}

/**
 * Turns one positional row into the object `submitFormRecord` expects.
 *
 * @param {Array<{ title: string }>} headers
 * @param {Array<unknown>} row
 * @returns {Object<string, unknown>}
 */
function toRecord(headers, row) {
  const record = {};
  headers.forEach((header, index) => {
    const value = Array.isArray(row) ? row[index] : "";
    record[header.title] = value == null ? "" : value;
  });
  return record;
}

/**
 * Reads both tables through the new deployment so a broken seed is reported in the same
 * job, not discovered by the generated site later.
 *
 * `reason` names the failure so the wizard can act on it:
 * - `""`       — read fine;
 * - `"consent"` — the deployment answered Google's sign-in page: the owner has never
 *                 authorised this project, and opening `authorizeUrl` fixes it;
 * - `"html"`   — an HTML answer that is not a sign-in page (wrong deployment, 404);
 * - `"cms"`    — JSON, but the CMS refused or returned no row;
 * - `"transport"` — the fetch itself threw.
 *
 * @param {string} endpoint - The `/exec` URL.
 * @param {string} apiKey - Key the bootstrap wrote into the API project's SETTINGS.
 * @param {Array<string>} [extraSheets] - Generated section tables (`homepage_hero`, …).
 * @returns {Array<{ sheetName: string, ok: boolean, status: number, rows: number, message: string, reason: string }>}
 */
function readBack(endpoint, apiKey, extraSheets) {
  const targets = [
    // `profile` is kv: every field is its own REST row, so the read asks for all of them.
    { sheetName: "profile", query: "sheetName=profile&limit=100" },
    { sheetName: "content", query: "sheetName=content&sortBy=order&order=asc&limit=100" },
  ];
  (Array.isArray(extraSheets) ? extraSheets : []).forEach((sheetName) => {
    if (!/^homepage_[A-Za-z0-9_]+$/.test(sheetName)) return;
    // No `sortBy`: a singleton table has no `Order` column, and the check only
    // proves the seeded rows are readable.
    targets.push({ sheetName: sheetName, query: `sheetName=${sheetName}&limit=100` });
  });

  return targets.map((target) => {
    const url = `${endpoint}?${target.query}&apiKey=${encodeURIComponent(apiKey)}`;
    let status = 0;
    let text = "";
    try {
      const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
      status = response.getResponseCode();
      text = response.getContentText();
    } catch (error) {
      return { sheetName: target.sheetName, ok: false, status, rows: 0, message: messageOf(error), reason: "transport" };
    }

    let body = null;
    try {
      body = JSON.parse(text);
    } catch (error) {
      body = null;
    }

    if (!body || typeof body !== "object") {
      // A fresh API project has never seen its owner: Google answers 401/403 with a
      // permission page (or redirects to the account chooser) until that account opens
      // the deployment once. There is no headless equivalent, so this is the one case
      // the wizard can fix from the browser.
      const consent = status === 401 || status === 403 || /accounts\.google\.com|servicelogin/i.test(text);
      return {
        sheetName: target.sheetName,
        ok: false,
        status,
        rows: 0,
        message: consent
          ? "The API project is not authorised yet; open `authorizeUrl` once, then verify."
          : "The deployment answered HTML, not JSON — is this an /exec of a web app?",
        reason: consent ? "consent" : "html",
      };
    }

    const rows = Array.isArray(body.data) ? body.data.length : 0;
    const ok = status === 200 && body.success !== false && rows > 0;
    return {
      sheetName: target.sheetName,
      ok,
      status,
      rows,
      message: body.message ? String(body.message) : ok ? "" : "No row returned.",
      reason: ok ? "" : "cms",
    };
  });
}
