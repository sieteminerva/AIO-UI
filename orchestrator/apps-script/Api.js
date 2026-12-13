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
    // A site seeded before \`Key\` existed has no identity column, and the settings block
    // below then points at a column the sheet does not carry, so every read fails with
    // \`Identifier column "Key" not found in HEADERS\`. Add the column here, once and
    // idempotently: the values are exactly the ones \`cmsTables\` writes, so a later
    // regeneration upserts those rows instead of appending duplicates.
    var keyed = ensureKey(id);
    // The CMS snapshots the sheet list at initialize(), so a column written a line above is
    // invisible to it: getHeaderAttributes() would rebuild the SAME map, without Key, and
    // every read would keep failing. Re-initialize so it rescans the spreadsheet.
    if (keyed) lib = CRM.CORE.initialize(id, null, props);

    var signature = sheetSignature(id);
    var cached = props.getProperty("AIOSITE_HEADERS");
    var map = null;
    try {
      map = lib.app.getProperties().headers().get();
    } catch (error) {
      map = null;
    }
    var hasMap = !!map && typeof map === "object" && !Array.isArray(map);
    // A map that does not carry the identity column is worse than no map: the marker says
    // "already built", so nothing ever repairs it. The proof is a **row** table: \`profile\` is
    // kv, its columns are the fixed \`Field | Value | Id\`, and the identity it carries is a row.
    var lacksId = !hasEntry(map, "content", "Key");
    var stale = keyed || lacksId || (signature === null ? !cached : cached !== signature) || !hasMap;
    if (stale) {
      // Built from the header row itself, not from getHeaderAttributes(): that scan skips the
      // CMS's system sheets, and profile is one of them, so a rebuilt map would not carry the
      // table the site reads first. The site's read surface is exactly its own tabs, so the
      // bootstrap describes them all.
      var headers = buildHeaders(SpreadsheetApp.openById(id));
      // Through the CMS accessor: the same execution already cached the pre-warm map, and a raw
      // PropertiesService write would be invisible to the GET that follows.
      lib.app.getProperties().set("HEADERS", headers);
      if (signature !== null) props.setProperty("AIOSITE_HEADERS", signature);
    }

    var raw = props.getProperty("SETTINGS") || "{}";
    var settings = JSON.parse(raw);
    // Identity is Key, not UUID (b88): the generator leaves a UUID empty and lets the CMS fill
    // it, while Key is the deterministic "<site>:<route>" / "<site>:profile" every seeded row
    // carries. KV tables are read by layout, not by identifier, so \`profile\` is unaffected;
    // row tables have a real Key column, and \`buildHeaders()\` above never skips it.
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
   * Gives every row table the deterministic \`Key\` column.
   *
   * \`Key\` is the identity \`<consumer>SETTINGS.propertyIdentifier\` names, so a row table
   * without it cannot be read or upserted. A row's key is its existing \`UUID\`. A **kv** table
   * (\`profile\`) is skipped: its row 1 is the fixed \`Field | Value | Id\` header, so it has no
   * column to add and its \`Key\` is a labelled row, not a column.
   *
   * @param {string} spreadsheetId
   * @returns {boolean} true when a header or a cell was written, i.e. HEADERS must be rebuilt.
   */
  function ensureKey(spreadsheetId) {
    try {
      var book = SpreadsheetApp.openById(spreadsheetId);
      var profile = book.getSheetByName("profile");
      if (!profile || profile.getLastRow() < 2) return false;

      // \`profile\` is kv (b88): the label sits in column A and the value in column B.
      var slugRow = profile
        .getRange(2, 1, profile.getLastRow() - 1, 2)
        .getValues()
        .filter(function (row) {
          return String(row[0]).trim() === "Slug";
        })[0];
      var slug = slugRow ? String(slugRow[1] || "").trim() : "";
      if (!slug) return false;

      var changed = false;
      book.getSheets().forEach(function (sheet) {
        var name = sheet.getName();
        if (name.charAt(0) === "_") return; // the CMS's own store, never a site table
        var width = sheet.getLastColumn();
        if (!width) return;

        var head = sheet
          .getRange(1, 1, 1, width)
          .getValues()[0]
          .map(function (value) {
            return String(value).trim();
          });
        // A kv table keeps \`Field | Value | Id\`: no Key column, and its rows are fields.
        if (width === 3 && head[0] === "Field" && head[1] === "Value" && head[2] === "Id") return;
        var keyAt = head.indexOf("Key") + 1;
        if (!keyAt) {
          keyAt = width + 1;
          var header = sheet.getRange(1, keyAt);
          header.setValue("Key");
          header.setNote('{"title":"Key","type":"text"}');
          changed = true;
        }

        var rows = sheet.getLastRow() - 1;
        if (rows < 1) return;
        var uuidAt = head.indexOf("UUID") + 1;
        var data = sheet.getRange(2, 1, rows, sheet.getLastColumn()).getValues();
        var keys = data.map(function (values) {
          var held = values[keyAt - 1];
          if (held) return [held];
          var value = name === "profile" ? slug + ":profile" : uuidAt ? String(values[uuidAt - 1] || "") : "";
          if (value) changed = true;
          return [value];
        });
        sheet.getRange(2, keyAt, rows, 1).setValues(keys);
      });
      return changed;
    } catch (error) {
      console.error("[aio] bootstrap: key column skipped: " + ((error && error.message) || error));
      return false;
    }
  }

  /**   * Column number to its sheet letter (1 to A, 27 to AA).
   *
   * @param {number} index
   * @returns {string}
   */
  function columnLetter(index) {
    var letter = "";
    var n = index;
    while (n > 0) {
      var rem = (n - 1) % 26;
      letter = String.fromCharCode(65 + rem) + letter;
      n = Math.floor((n - 1) / 26);
    }
    return letter;
  }

  /**
   * The HEADERS map for every site table, read from the sheets themselves.
   *
    * Shape: an object keyed by sheet name, each value a list of { title, type, config }, where
    * config.cell is what the GViz builder translates back to a column letter. Tabs are the
    * site's own tables, so every one of them belongs here; only the CMS's underscore-prefixed
    * stores are left out.
   *
   * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} book
   * @returns {Object<string, Array<Object>>}
   */
  function buildHeaders(book) {
    var map = {};
    book.getSheets().forEach(function (sheet) {
      var name = sheet.getName();
      if (name.charAt(0) === "_") return;
      var width = sheet.getLastColumn();
      if (!width) return;
      var range = sheet.getRange(1, 1, 1, width);
      var titles = range.getValues()[0];
      var notes = range.getNotes()[0];
      map[name] = titles
        .map(function (value, index) {
          var title = String(value).trim();
          var type = "text";
          try {
            var note = JSON.parse(String(notes[index] || ""));
            if (note && note.type) type = String(note.type);
          } catch (error) {
            // An un-noted column is a plain text field.
          }
          return { title: title, type: type, config: { cell: columnLetter(index + 1) + "1", sheet: name } };
        })
        .filter(function (entry) {
          return entry.title !== "";
        });
    });
    return map;
  }

  /**    * Does a HEADERS map carry "title" for "sheetName"?
   *
   * @param {?Object} map
   * @param {string} sheetName
   * @param {string} title
   * @returns {boolean}
   */
  function hasEntry(map, sheetName, title) {
    var rows = map && map[sheetName];
    if (!rows || !rows.length) return false;
    return rows.some(function (entry) {
      return String((entry && entry.title) || "").toLowerCase() === title.toLowerCase();
    });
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

// ---- Repair: re-deploy an existing API project with the CURRENT bootstrap ----------

/**
 * The orchestrator's own record of a site's API project, keyed by spreadsheet id.
 *
 * `site` writes it and `repair` reads it: the Apps Script API cannot look a bound project
 * up by its container (`projects.get` takes the script id and nothing else), so the id has
 * to be remembered when the project is created.
 *
 * @param {string} spreadsheetId
 * @returns {string}
 */
function apiRecordKey(spreadsheetId) {
  return `AIOSITE_API_${spreadsheetId}`;
}

/**
 * @param {string} spreadsheetId
 * @param {{ scriptId: string, deploymentId: string, endpoint: string, apiKey: string }} api
 */
function rememberApi(spreadsheetId, api) {
  try {
    PropertiesService.getScriptProperties().setProperty(
      apiRecordKey(spreadsheetId),
      JSON.stringify({ scriptId: api.scriptId, deploymentId: api.deploymentId, endpoint: api.endpoint, apiKey: api.apiKey }),
    );
  } catch (error) {
    console.error(`[aio] rememberApi: ${messageOf(error)}`);
  }
}

/**
 * @param {string} spreadsheetId
 * @returns {{ scriptId: string, deploymentId: string, endpoint: string, apiKey: string } | null}
 */
function readApiRecord(spreadsheetId) {
  const raw = PropertiesService.getScriptProperties().getProperty(apiRecordKey(spreadsheetId));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error(`[aio] readApiRecord: ${messageOf(error)}`);
    return null;
  }
}

/**
 * Replaces a site's bootstrap with the current one and moves its deployment to the new
 * version. The site's sheets are untouched here — the bootstrap migrates them (adds the
 * `Key` column) during that first request, which is why a repair never needs a second
 * Sheet or a second project.
 *
 * @param {{ spreadsheetId: string, scriptId?: string, deploymentId?: string, apiKey?: string }} options
 * @returns {{ scriptId: string, deploymentId: string, versionNumber: number, endpoint: string }}
 */
function repairProject(options) {
  const spreadsheetId = String(options.spreadsheetId || "");
  if (!spreadsheetId) throw new Error("repair: spreadsheetId is required.");

  const record = readApiRecord(spreadsheetId) || {};
  const scriptId = String(options.scriptId || record.scriptId || "");
  const deploymentId = String(options.deploymentId || record.deploymentId || "");
  const apiKey = String(options.apiKey || record.apiKey || "");
  if (!scriptId || !deploymentId) {
    throw new Error("repair: no API project on record for this sheet; pass scriptId and deploymentId.");
  }

  const live = scriptApi("GET", `/projects/${scriptId}/content`).files || [];
  const bootstrap =
    live.find((file) => file.name === "Bootstrap") ||
    live.find((file) => String(file.source || "").includes("aioBootstrap"));
  if (!bootstrap) throw new Error("repair: the project carries no Bootstrap file.");

  const source = bootstrapSource(spreadsheetId, apiKey);
  const files = live.map((file) =>
    file === bootstrap
      ? { name: bootstrap.name, type: bootstrap.type || "SERVER_JS", source }
      : { name: file.name, type: file.type || "SERVER_JS", source: file.source },
  );

  scriptApi("PUT", `/projects/${scriptId}/content`, { files });
  const version = scriptApi("POST", `/projects/${scriptId}/versions`, {});
  const deployment = scriptApi("PUT", `/projects/${scriptId}/deployments/${deploymentId}`, {
    deploymentConfig: {
      scriptId,
      versionNumber: version.versionNumber,
      manifestFileName: manifestName(files),
      description: `aio repair v${version.versionNumber}`,
    },
  });

  const entry = (deployment.entryPoints || []).find((point) => point.webApp);
  const url = entry && (entry.webApp.url || entry.webApp.entryPointUrl);
  const endpoint = url ? String(url).replace(/\/dev$/, "/exec") : record.endpoint || "";
  const nextDeployment = deployment.deploymentId || deploymentId;

  rememberApi(spreadsheetId, { scriptId, deploymentId: nextDeployment, endpoint, apiKey });

  return { scriptId, deploymentId: nextDeployment, versionNumber: version.versionNumber, endpoint };
}

/**
 * `Code.js` route for `repair`.
 *
 * @param {{ sheetId?: string, spreadsheetId?: string, scriptId?: string, deploymentId?: string, apiKey?: string }} payload
 * @returns {{ scriptId: string, deploymentId: string, versionNumber: number, endpoint: string }}
 */
function repairAction(payload) {
  return repairProject({
    spreadsheetId: String(payload.sheetId || payload.spreadsheetId || ""),
    scriptId: payload.scriptId,
    deploymentId: payload.deploymentId,
    apiKey: payload.apiKey,
  });
}
