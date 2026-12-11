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
