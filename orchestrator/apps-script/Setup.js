/**
 * SETUP — the orchestrator's Script Properties.
 *
 * No id is declared in this file on purpose. Every value lives in Script Properties
 * (Apps Script has no API for writing another project's properties, and `clasp`
 * cannot set them either), so the properties are the single source:
 *
 *   Project Settings → Script Properties, or
 *   PropertiesService.getScriptProperties().getProperty("KEY"), or
 *   the AIO_CMS property accessor once that library is attached.
 *
 *   TEMPLATE_SPREADSHEET_ID  required — the CMS template every site is copied from
 *   TEMPLATE_SCRIPT_ID       required — its bound project, cloned into the site's API project
 *   AI_PROVIDER              model choice (`gemini` | `deepseek` | `openrouter`), else the default
 *   GEMINI_API_KEY / DEEPSEEK_API_KEY / OPEN_ROUTER_API_KEY   only for the provider in use
 *   GITHUB_TOKEN / GITHUB_SITE_REPO / GITHUB_OWNER   Pages deploy
 *   BOUND_SPREADSHEET_ID     optional — the sheet every created site is logged to
 *   SHEET_FOLDER_ID          optional — folder that receives every copy
 *   CLIENT_TOKEN             optional — shared gate; unset = open
 *
 * Run `checkProperties()` from the editor after a deploy: it reports, it never writes.
 */

/** Every key this app reads; `true` means a job cannot run without it. */
const PROPERTY_KEYS = {
  TEMPLATE_SPREADSHEET_ID: true,
  TEMPLATE_SCRIPT_ID: true,
  AI_PROVIDER: false,
  GEMINI_API_KEY: false,
  DEEPSEEK_API_KEY: false,
  OPEN_ROUTER_API_KEY: false,
  GITHUB_TOKEN: false,
  GITHUB_SITE_REPO: false,
  GITHUB_OWNER: false,
  BOUND_SPREADSHEET_ID: false,
  SHEET_FOLDER_ID: false,
  CLIENT_TOKEN: false,
};

/**
 * Lists every property this app knows about and whether it is set.
 *
 * @returns {string} One `key: set | MISSING (required)` line per key.
 */
function checkProperties() {
  return Object.keys(PROPERTY_KEYS)
    .map((key) => {
      const set = PROPS.getProperty(key);
      if (set) return `${key}: set`;
      return `${key}: ${PROPERTY_KEYS[key] ? "MISSING (required)" : "missing (optional)"}`;
    })
    .join("\n");
}

/**
 * Tiers the CMS gate understands. `full` enables every module; the rest list theirs.
 * Mirrors the decision table: admin = full, paid = translation only, free = none.
 */
const TIERS = {
  admin: { type: "full", modules: [] },
  paid: { type: "paid", modules: ["translation"] },
  free: { type: "none", modules: [] },
};

/**
 * Writes the entitlement of a site spreadsheet (developer metadata, never a sheet cell).
 *
 * Run from the editor after a job, or from another function: `setTier('11S9…', 'paid')`.
 * The CMS reads `entitlement` from the file's own metadata (`AppLoader.setEntitlement`),
 * so the write goes through the library instead of hand-shaped JSON.
 *
 * @param {string} sheetId - The site spreadsheet id.
 * @param {"admin"|"paid"|"free"} tier
 * @param {string} [expiresAt] - ISO date; empty means no expiry.
 * @returns {Object} The payload written.
 */
function setTier(sheetId, tier, expiresAt) {
  const id = String(sheetId || "").trim();
  if (!/^[A-Za-z0-9_-]{20,}$/.test(id)) throw new Error("`sheetId` must be a Drive file id.");

  const name = String(tier || "")
    .trim()
    .toLowerCase();
  const grant = TIERS[name];
  if (!grant) throw new Error(`Unknown tier ${JSON.stringify(tier)}; expected admin, paid or free.`);

  const lib = AIO_CMS.CORE.initialize(id, ScriptApp.getOAuthToken(), PROPS);
  return lib.app.setEntitlement({
    type: grant.type,
    modules: grant.modules,
    issuer: "rajutan-orchestrator",
    expiresAt: String(expiresAt || ""),
  });
}

/**
 * Appends one row to the BOUND log (`BOUND_SPREADSHEET_ID`), creating the header once.
 *
 * The log is the owner's own list of generated sites; a missing or unreadable log never
 * fails the job that produced the site, so every error is swallowed and returned as null.
 *
 * @param {{ email?: string, site?: string, sheetId?: string, endpoint?: string }} details
 * @returns {Array<string>|null} The row written, or null when logging is off/broken.
 */
function logBound(details) {
  const id = PROPS.getProperty("BOUND_SPREADSHEET_ID");
  if (!id) return null;
  try {
    const sheet = SpreadsheetApp.openById(id).getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Email", "Site", "Sheet", "Endpoint"]);
    }
    const row = [
      new Date().toISOString(),
      String((details && details.email) || ""),
      String((details && details.site) || ""),
      String((details && details.sheetId) || ""),
      String((details && details.endpoint) || ""),
    ];
    sheet.appendRow(row);
    return row;
  } catch (error) {
    console.warn(`[aio] bound log skipped: ${(error && error.message) || error}`);
    return null;
  }
}
