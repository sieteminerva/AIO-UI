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
    .map(cloneSource)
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

  return {
    scriptId,
    apiKey,
    versionNumber: version.versionNumber,
    deploymentId: deployment.deploymentId,
    endpoint: String(entry.webApp.entryPointUrl).replace(/\/dev$/, "/exec"),
  };
}

/** A file from the template, with simple-trigger identifiers renamed to `api*`. */
function cloneSource(file) {
  if (file.type !== "SERVER_JS") return { name: file.name, type: file.type, source: file.source };

  let source = file.source;
  SIMPLE_TRIGGERS.forEach((name) => {
    const renamed = `api${name.charAt(0).toUpperCase()}${name.slice(1)}`;
    source = source.replace(new RegExp(`\\b${name}\\b`, "g"), renamed);
  });
  return { name: file.name, type: file.type, source };
}

/** The JSON file the deployment must point at (usually `appsscript`). */
function manifestName(files) {
  const manifest = files.find((file) => file.type === "JSON");
  if (!manifest) throw new Error("The template content has no JSON manifest file.");
  return manifest.name;
}

/** `CMS` + 16 lowercase/hex characters, the same shape the CMS's own generator uses. */
function generateApiKey() {
  const random = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
  return `CMS${random}`;
}

/**
 * The bootstrap file's source. It runs at load time (every request) but returns
 * immediately once `AIOSITE_BOOTSTRAP` is set; a failure is swallowed because a read
 * must never 500 over a property write — the orchestrator's read-back reports it instead.
 *
 * Placeholders are replaced with `split/join`, so a key can never be read as a regex.
 *
 * @param {string} spreadsheetId
 * @param {string} apiKey
 * @returns {string}
 */
function bootstrapSource(spreadsheetId, apiKey) {
  return BOOTSTRAP_SOURCE.split("__SPREADSHEET_ID__")
    .join(spreadsheetId)
    .split("__API_KEY__")
    .join(apiKey);
}

const BOOTSTRAP_SOURCE = `/**
 * BOOTSTRAP — written by the AIO-UI orchestrator (orchestrator/apps-script/Api.js).
 * Gives this API project the Script Properties the CMS expects. Runs once.
 */
(function aioApiBootstrap() {
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty("AIOSITE_BOOTSTRAP") === "1") return;

    var settings = {
      apiKey: "__API_KEY__",
      spreadsheetId: "__SPREADSHEET_ID__",
      appsScriptId: ScriptApp.getScriptId(),
      deploymentUrl: (ScriptApp.getService() && ScriptApp.getService().getUrl()) || ""
    };

    props.setProperties({
      SETTINGS_KEY: JSON.stringify(settings),
      IS_CONFIGURED: "true",
      spreadsheetId: settings.spreadsheetId,
      scriptId: settings.appsScriptId,
      deploymentUrl: settings.deploymentUrl,
      AIOSITE_BOOTSTRAP: "1"
    }, false);
  } catch (error) {
    console.warn("aioApiBootstrap skipped: " + error);
  }
})();
`;
