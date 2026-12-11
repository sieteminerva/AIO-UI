/**
 * SITE — one generated site, end to end: copy → seed → API project → read back.
 *
 * The client sends the tables it built with the pure engine (`cmsTables()` and
 * `profileCells()` in `orchestrator/src/cms.ts`), so the mapping has exactly one
 * source of truth and this file only writes what it is given.
 *
 * Input (`payload`):
 *   name     folder/app title, slugged by `safeName()`
 *   tables   [{ sheetName, layout?, headers?, rows }]
 *            layout "table" (default): row 1 = headers + one flat JSON note per cell,
 *            `_schema` row appended; layout "kv": A = label, B = value, C = id, and the
 *            sheet's own header row is left alone (the template already has it).
 *
 * Output (`data`): `{ sheet, endpoint, apiKey, scriptId, deploymentId, authorizeUrl, tables,
 * checked }` where `checked` is the read-back of `site`, `content` and every seeded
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

/** The hidden sheet `SetupService` uses to make `createTable` idempotent. */
const SCHEMA_SHEET = "_schema";

/**
 * Runs every step in contract order. A failure after the copy keeps the copy and the
 * tables: `Code.js` answers `status:"partial"` with whatever this returned so far.
 *
 * @param {{ name?: string, tables?: Array<Object> }} payload
 * @returns {{ sheet: Object, endpoint: string, apiKey: string, scriptId: string,
 *             deploymentId: string, authorizeUrl: string, tables: Array<Object>,
 *             checked: Array<Object> }}
 */
function siteAction(payload) {
  const tables = normaliseTables(payload.tables);
  const name = safeName(payload.name || `rajutan-site-${Date.now()}`);

  const copied = copyTemplate({ name });
  const sheet = copied.sheet;

  const spreadsheet = SpreadsheetApp.openById(sheet.id);
  const written = seedSite(spreadsheet, tables);

  const api = createApiProject({
    parentId: sheet.id,
    spreadsheetId: sheet.id,
    title: name,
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
    // same run as `site`/`content`; the blueprint decided their names, not this file.
    checked: readBack(api.endpoint, api.apiKey, written.map((table) => table.sheetName).filter(isHomepageSheet)),
  };
}

/** The generated editable section tables (`homepage_hero`, `homepage_faq`, …). */
function isHomepageSheet(sheetName) {
  return /^homepage_[A-Za-z0-9_]+$/.test(String(sheetName || ""));
}

/** The one-row `site` read, as a clickable URL: the cheapest proof that a CMS is alive. */
function siteReadUrl(endpoint, apiKey) {
  return `${endpoint}?sheetName=site&limit=1&apiKey=${encodeURIComponent(apiKey)}`;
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
 * @returns {Array<{ sheetName: string, layout: string, headers: Array<{title: string, type: string}>, rows: CmsRow[] }>}
 */
function normaliseTables(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new Error("`tables` must be a non-empty array.");
  }

  return input.map((table, index) => {
    const where = `tables[${index}]`;
    const sheetName = String((table && table.sheetName) || "").trim();
    if (!sheetName) throw new Error(`${where}.sheetName is required.`);

    const layout = table.layout === "kv" ? "kv" : "table";
    const rows = Array.isArray(table.rows) ? table.rows : [];
    if (layout === "kv") return { sheetName, layout, headers: [], rows };

    const headers = Array.isArray(table.headers) ? table.headers : [];
    if (headers.length === 0) throw new Error(`${where}.headers must be a non-empty array.`);

    return {
      sheetName,
      layout,
      headers: headers.map((header, column) => {
        if (typeof header === "string" && header.trim()) return { title: header.trim(), type: "text" };
        if (header && typeof header.title === "string" && header.title.trim()) {
          return { title: header.title.trim(), type: String(header.type || "text") };
        }
        throw new Error(`${where}.headers[${column}] must be a title or { title, type }.`);
      }),
      rows,
    };
  });
}

/**
 * Writes every table into the copy.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {Array<Object>} tables - Normalised, from `normaliseTables()`.
 * @returns {Array<{ sheetName: string, layout: string, rows: number }>}
 */
function seedSite(spreadsheet, tables) {
  return tables.map((table) => {
    if (table.layout === "kv") writeKv(spreadsheet, table);
    else writeTable(spreadsheet, table);
    return { sheetName: table.sheetName, layout: table.layout, rows: table.rows.length };
  });
}

/**
 * Creates (or reuses) a normal table: header row with one flat JSON note per cell, the
 * body rows, and the `_schema` registration that makes a later `createTable` a no-op.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {Object} table - Normalised table.
 */
function writeTable(spreadsheet, table) {
  const sheet = spreadsheet.getSheetByName(table.sheetName) || spreadsheet.insertSheet(table.sheetName);
  const width = table.headers.length;

  const header = sheet.getRange(1, 1, 1, width);
  header.setValues([table.headers.map((cell) => cell.title)]);
  // A note is flat JSON; the reader derives `id`, `name`, `sheet` and `cell` itself.
  header.setNotes([table.headers.map((cell) => JSON.stringify({ title: cell.title, type: cell.type }))]);
  header.setFontWeight("bold");

  clearBody(sheet, width);
  if (table.rows.length) {
    sheet.getRange(2, 1, table.rows.length, width).setValues(table.rows.map((row) => padRow(row, width)));
  }

  registerTable(spreadsheet, table);
}

/**
 * Writes the template's kv table (`profile`): label in A, value in B, address id in C.
 *
 * The schema template may ship without the tab — the wizard is what fills it — so a
 * missing sheet is created with the CMS's own kv header. `DataService._readKv` reads
 * from row 2 onward (A label, B value, C id), so the header is never data.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {Object} table - Normalised kv table.
 */
function writeKv(spreadsheet, table) {
  const sheet = spreadsheet.getSheetByName(table.sheetName) || createKvSheet(spreadsheet, table.sheetName);

  clearBody(sheet, 3);
  if (!table.rows.length) return;

  const rows = table.rows.map((row) => [
    row[0] == null ? "" : row[0],
    row[1] == null ? "" : row[1],
    row[2] == null ? "" : row[2],
  ]);
  sheet.getRange(2, 1, rows.length, 3).setValues(rows);
}

/**
 * Creates a vertical kv sheet shaped exactly like `TableBuilderService._renderKV`:
 * `Field | Value | Id` in row 1, bold, frozen.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @param {string} sheetName
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 */
function createKvSheet(spreadsheet, sheetName) {
  const sheet = spreadsheet.insertSheet(sheetName);
  const header = sheet.getRange(1, 1, 1, 3);
  header.setValues([["Field", "Value", "Id"]]);
  header.setFontWeight("bold");
  sheet.setFrozenRows(1);
  return sheet;
}

/** Clears everything under row 1 across the sheet's current width. */
function clearBody(sheet, width) {
  const rows = sheet.getMaxRows();
  if (rows < 2) return;
  sheet.getRange(2, 1, rows - 1, Math.max(width, sheet.getMaxColumns())).clearContent();
}

/** Rows may be shorter than the header list; Google Sheets wants the exact width. */
function padRow(row, width) {
  const cells = Array.isArray(row) ? row.slice(0, width) : [];
  while (cells.length < width) cells.push("");
  return cells;
}

/** Appends the `_schema` row once per sheet; an existing row is left untouched. */
function registerTable(spreadsheet, table) {
  const sheet = spreadsheet.getSheetByName(SCHEMA_SHEET) || spreadsheet.insertSheet(SCHEMA_SHEET);
  const titles = table.headers.map((cell) => cell.title);
  const seen = sheet.getLastRow() > 0 ? sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues() : [];
  if (seen.some((row) => String(row[0]) === table.sheetName)) return;

  const document = { sheet: table.sheetName, layout: "table", tableName: table.sheetName, headers: titles };
  sheet.appendRow([table.sheetName, "table", table.sheetName, JSON.stringify(document)]);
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
    { sheetName: "site", query: "sheetName=site&limit=1" },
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
