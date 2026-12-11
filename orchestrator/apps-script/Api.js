/**
 * API PROJECT — the second bound project that serves a site's CMS reads.
 *
 * The copy keeps the template's own bound project (that is what builds the spreadsheet
 * menu); this file adds one more bound project that runs only `doGet`/`doPost`, so the
 * generated site has an `/exec` of its own. Verified ladder (probe, 2026-12-08):
 *
 *   projects.create({ parentId })        → 200 even when the container already has a script
 *   projects.updateContent(scriptId)     → replace the default files with the template's
 *   projects.versions.create(scriptId)   → versionNumber
 *   projects.deployments.create(...)     → /exec
 *
 * Two edits to the cloned sources, and nothing else:
 *   1. simple-trigger names are prefixed `api*` (otherwise the copy builds a second sheet
 *      menu every time the spreadsheet opens);
 *   2. `Bootstrap` is appended: it writes the Script Properties the CMS expects
 *      (`SETTINGS_KEY`, `IS_CONFIGURED`, `spreadsheetId`, `scriptId`, `deploymentUrl`)
 *      on the first request, because a project created through the API cannot be given
 *      properties from outside. See the integration doc §4b.
 *
 * Script Properties: TEMPLATE_SCRIPT_ID (readable/clonable template project).
 */

const SCRIPT_API = "https://script.googleapis.com/v1";

/** Names Apps Script treats as simple triggers on a bound script. */
const SIMPLE_TRIGGERS = ["onOpen", "onEdit", "onInstall", "onChange"];

/**
 * One Apps Script REST call. Throws the API message on failure, truncated to 400 chars
 * so the wizard's error box stays readable.
 *
 * @param {"GET"|"POST"|"PUT"} method
 * @param {string} path - Starts with `/`.
 * @param {Object=} body
 * @returns {any}
 */
function scriptApi(method, path, body) {
  const response = UrlFetchApp.fetch(`${SCRIPT_API}${path}`, {
    method,
    contentType: "application/json",
    headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` },
    ...(body ? { payload: JSON.stringify(body) } : {}),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  const text = response.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error(`Apps Script API ${method} ${path} → HTTP ${code}: ${text.slice(0, 400)}`);
  }
  return text ? JSON.parse(text) : null;
}

/**
 * Creates, fills and deploys the API project.
 *
 * @param {{ parentId: string, spreadsheetId: string, title: string, apiKey?: string }} options
 * @returns {{ scriptId: string, apiKey: string, versionNumber: number, deploymentId: string, endpoint: string }}
 */
function createApiProject(options) {
  const templateScriptId = PROPS.getProperty("TEMPLATE_SCRIPT_ID");
  if (!templateScriptId) throw new Error("Missing Script Property TEMPLATE_SCRIPT_ID.");

  const apiKey = options.apiKey || generateApiKey();
  const project = scriptApi("POST", "/projects", {
    title: `${options.title}-api`,
    parentId: options.parentId,
  });

  const scriptId = project.scriptId;
  if (!scriptId) throw new Error("projects.create returned no scriptId.");

  const template = scriptApi("GET", `/projects/${templateScriptId}/content`);
  const files = template.files
    .map((file) => cloneSource(file, options.spreadsheetId))
    .filter((file) => file.name !== "Bootstrap");
  files.push({
    name: "Bootstrap",
    type: "SERVER_JS",
    source: bootstrapSource(options.spreadsheetId, apiKey),
  });

  scriptApi("PUT", `/projects/${scriptId}/content`, { files });

  const version = scriptApi("POST", `/projects/${scriptId}/versions`, {});
  const deployment = scriptApi("POST", `/projects/${scriptId}/deployments`, {
    versionNumber: version.versionNumber,
    manifestFileName: manifestName(files),
    description: `${options.title} API`,
  });

  const entry = (deployment.entryPoints || []).find((point) => point.webApp);
  if (!entry) throw new Error("The deployment has no web app entry point; check the cloned manifest's `webapp` block.");

  // v1 names the field `url`; `entryPointUrl` is the /dev variant used elsewhere.
  const url = entry.webApp.url || entry.webApp.entryPointUrl;
  if (!url) throw new Error("The web app entry point has no URL; is the manifest's `webapp` block present?");

  return {
    scriptId,
    apiKey,
    versionNumber: version.versionNumber,
    deploymentId: deployment.deploymentId,
    endpoint: String(url).replace(/\/dev$/, "/exec"),
  };
}

/**
 * One file from the template, adapted for a web-app-only copy.
 *
 * Two edits, both deterministic:
 * 1. simple-trigger identifiers are prefixed `api*` (the copy must not build a second
 *    spreadsheet menu next to the template project's own);
 * 2. the consumer's `CRM.CORE.initialize(_spreadsheetId(), …)` gets the id baked in —
 *    `_spreadsheetId()` resolves the *active* spreadsheet, which does not exist in a
 *    web-app request, and the CMS then throws `spreadsheetId is required`.
 *
 * @param {{name: string, type: string, source: string}} file
 * @param {string} spreadsheetId
 * @returns {{name: string, type: string, source: string}}
 */
function cloneSource(file, spreadsheetId) {
  if (file.type === "JSON") return { name: file.name, type: file.type, source: webAppManifest(file.source) };
  if (file.type !== "SERVER_JS") return { name: file.name, type: file.type, source: file.source };

  let source = file.source;
  SIMPLE_TRIGGERS.forEach((name) => {
    const renamed = `api${name.charAt(0).toUpperCase()}${name.slice(1)}`;
    source = source.replace(new RegExp(`\\b${name}\\b`, "g"), renamed);
  });

  // `CRM.CORE.initialize(_spreadsheetId(), …)` — a web app has no active spreadsheet.
  source = source.replace(/(CRM\.CORE\.initialize\()\s*_spreadsheetId\(\s*\)/, `$1 ${JSON.stringify(spreadsheetId)}`);

  return { name: file.name, type: file.type, source };
}

/** The JSON file the deployment must point at (usually `appsscript`). */
function manifestName(files) {
  const manifest = files.find((file) => file.type === "JSON");
  if (!manifest) throw new Error("The template content has no JSON manifest file.");
  return manifest.name;
}

/**
 * The template's manifest is a CMS project, not a public web app: force the `webapp`
 * block so the deployment answers anonymous GETs. Everything else is kept verbatim,
 * including `dependencies.libraries` and `oauthScopes`.
 *
 * @param {string} source - The template's `appsscript` JSON as text.
 * @returns {string}
 */
function webAppManifest(source) {
  let manifest;
  try {
    manifest = JSON.parse(source);
  } catch (error) {
    throw new Error(`The template manifest is not valid JSON: ${messageOf(error)}`);
  }

  manifest.webapp = { executeAs: "USER_DEPLOYING", access: "ANYONE_ANONYMOUS" };
  return JSON.stringify(manifest, null, 2);
}

/** `CMS` + 16 lowercase/hex characters, the same shape the CMS's own generator uses. */
function generateApiKey() {
  const random = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  return `CMS${random}`;
}

/**
 * The bootstrap file's source.
 *
 * The CMS is the base (its own repo, shipped as the `CRM` library), so the orchestrator
 * does not re-implement it — it only puts the project into the state the CMS expects:
 *
 *   CRM.CORE.initialize(id)      → the library rebinds to this spreadsheet
 *   setupService.execute()       → the CMS's own setup writes `SETTINGS`
 *                                  (`manifest.js` `STORAGE.APP_SETTINGS_KEY`) and
 *                                  `IS_CONFIGURED`, creates `vars` and the upload folder
 *   SETTINGS.apiKey = <ours>     → the read key the generated site ships
 *
 * It runs at load time on every request, so both calls are guarded; a failure is logged
 * and swallowed — the orchestrator's read-back is what reports a broken site.
 *
 * Placeholders are replaced with `split/join`, so a key can never be read as a regex.
 *
 * @param {string} spreadsheetId
 * @param {string} apiKey
 * @returns {string}
 */
function bootstrapSource(spreadsheetId, apiKey) {
  return BOOTSTRAP_SOURCE.split("__SPREADSHEET_ID__").join(spreadsheetId).split("__API_KEY__").join(apiKey);
}

const BOOTSTRAP_SOURCE = `/**
 * BOOTSTRAP — written by the AIO-UI orchestrator (orchestrator/apps-script/Api.js).
 * Puts this bound copy into the state the CMS library expects, then enforces the key.
 */
(function aioBootstrap() {
  try {
    var props = PropertiesService.getScriptProperties();
    var id = "__SPREADSHEET_ID__";

    var lib = CRM.CORE.initialize(id, null, props);

    if (props.getProperty("IS_CONFIGURED") !== "true") {
      lib.setupService.execute();
    }

    // SetupService pre-warms HEADERS with getHeaderAttributes defaults, which mark
    // uuid/timestamp as skipped; the GViz builder then rejects a table whose identifier
    // is UUID. Rebuild with no skips and lift the cell into config, the shape
    // GvizQueryBuilder reads (config.cell) — a flat cache maps every column to "".
    //
    // The cache is only as good as the sheet set it was built from: a table seeded after
    // that (the 'site'/'content' tables the orchestrator writes) is missing from it and
    // GViz answers with 'a,b,c' keys. The marker is therefore the sheet names, not "1" —
    // any add, rename or delete rebuilds exactly once.
    //
    // The map itself lives in the document cache, which is a CACHE: it expires (6 h) and
    // can be evicted. A marker alone would then say "already built" over an empty cache,
    // and the CMS's own fallback rebuilds with uuid/timestamp skipped — GViz then fails
    // with "Identifier column UUID not found in HEADERS". So the marker is necessary,
    // the map is the proof.
    var signature = sheetSignature(id);
    var cached = props.getProperty("AIOSITE_HEADERS");
    var map = null;
    try {
      map = lib.app.getProperties().headers().get();
    } catch (error) {
      map = null;
    }
    var hasMap = !!map && typeof map === "object" && !Array.isArray(map);
    var stale = (signature === null ? !cached : cached !== signature) || !hasMap;
    if (stale) {
      var headers = lib.dataService.getHeaderAttributes([], []);
      Object.keys(headers).forEach(function (name) {
        headers[name] = (headers[name] || []).map(function (entry) {
          if (!entry.config) entry.config = { cell: entry.cell, sheet: entry.sheet };
          return entry;
        });
      });
      // Through the CMS accessor: the same execution already cached the pre-warm map,
      // and a raw PropertiesService write would be invisible to the GET that follows.
      lib.app.getProperties().set("HEADERS", headers);
      if (signature !== null) props.setProperty("AIOSITE_HEADERS", signature);
    }

    var raw = props.getProperty("SETTINGS") || "{}";
    var settings = JSON.parse(raw);
    // The site tables carry a deterministic Key column (site:route), so this deployment
    // upserts on it instead of the CMS-generated UUID. Same value today, different owner
    // of it: a regeneration can now rewrite a row in place.
    if (settings.propertyIdentifier !== "Key" || settings.apiKey !== "__API_KEY__") {
      settings.propertyIdentifier = "Key";
      settings.apiKey = "__API_KEY__";
      settings.spreadsheetId = id;
      lib.app.getProperties().set("SETTINGS", settings);
    }
  } catch (error) {
    console.error("[aio] bootstrap: " + ((error && error.message) || error));
  }

  /**
   * The sheet set as one comparable string. A Sheets metadata read (no cell values), so
   * it stays cheap next to the header scan it guards.
   *
   * @param {string} spreadsheetId
   * @returns {string|null} null when the spreadsheet cannot be opened (no scope),
   *   which falls back to "rebuild only when the marker is absent".
   */
  function sheetSignature(spreadsheetId) {
    try {
      return SpreadsheetApp.openById(spreadsheetId)
        .getSheets()
        .map(function (sheet) {
          return sheet.getName();
        })
        .sort()
        .join("|");
    } catch (error) {
      console.error("[aio] bootstrap: sheet list unreadable: " + ((error && error.message) || error));
      return null;
    }
  }
})();
`;
