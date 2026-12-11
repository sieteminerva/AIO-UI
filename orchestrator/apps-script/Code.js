/**
 * ORCHESTRATOR — the Apps Script web app the wizard calls.
 *
 * One endpoint, five things a browser cannot do itself:
 *   action: "ask"    → one model call (Gemini or DeepSeek) → the raw JSON text
 *   action: "sheet"  → duplicate TEMPLATE_SPREADSHEET_ID for this generated site
 *   action: "site"   → copy + seed `profile`/`site`/`content` + bound API project + read-back
 *   action: "verify" → read-back only, for after the owner opens `authorizeUrl`
 *   action: "transfer" → move the site's spreadsheet to the client's Drive
 *   action: "deploy" → publish the two emitted files to GitHub Pages
 *
 * The pure chain (answersToBase → retry → assemblePreset → cmsTables) stays on the
 * client; this server owns the secrets and the Drive/Sheets custody.
 *
 * Contract: orchestrator/TASK.md §2 and §7, docs/generator/apps-script-integration.md §3.
 * Deploy:   docs/generator/GoogleSheets CMS/DEPLOYMENT.MD (Web App, execute as me).
 *
 * Request bodies are sent with `Content-Type: text/plain` on purpose: Apps Script
 * cannot answer a CORS preflight, so the browser must make a "simple request".
 */

const PROPS = PropertiesService.getScriptProperties();

/**
 * Runs the OAuth consent for every scope this project uses. Apps Script grants scopes
 * per user, so adding `spreadsheets` / `script.projects` / `script.deployments` to the
 * manifest only takes effect after the owner authorises once from the editor —
 * the deployment keeps answering `Anda tidak memiliki izin…` until then.
 *
 * Run this from the Apps Script editor (Run → `authorize`) after a manifest change.
 */
function authorize() {
  const id = PROPS.getProperty("TEMPLATE_SPREADSHEET_ID");
  if (id) {
    DriveApp.getFileById(id).getName();
    SpreadsheetApp.openById(id).getName();
  }
  const token = ScriptApp.getOAuthToken();

  // What the token really carries — the deployment's 403s come from here, not from the
  // manifest. `tokeninfo` needs only `external_request`, so it always answers.
  let scopes = "unreadable";
  try {
    const info = UrlFetchApp.fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${token}`, {
      muteHttpExceptions: true,
    });
    scopes = String(JSON.parse(info.getContentText()).scope || "");
  } catch (error) {
    scopes = `tokeninfo failed: ${messageOf(error)}`;
  }

  console.log(`scopes: ${scopes}`);
  return `authorized\n${scopes}`;
}

function doGet() {
  return reply({
    status: "success",
    data: { ok: true, providers: availableProviders() },
  });
}

function doPost(e) {
  let payload;
  try {
    payload = parseBody(e);
  } catch (error) {
    return reply({ status: "error", data: { message: messageOf(error) } });
  }

  if (!authorized(payload)) {
    return reply({ status: "error", data: { message: "Unauthorized." } });
  }

  try {
    switch (payload.action) {
      case "ask":
        return reply({ status: "success", data: ask(payload) });
      case "sheet":
        return reply({ status: "success", data: copyTemplate(payload) });
      case "site": {
        const data = siteAction(payload);
        const ok = data.checked.every((row) => row.ok);
        return reply({ status: ok ? "success" : "partial", data: data });
      }
      case "verify": {
        const data = verifyAction(payload);
        const ok = data.checked.every((row) => row.ok);
        return reply({ status: ok ? "success" : "partial", data: data });
      }
      case "transfer":
        return reply({ status: "success", data: transferAction(payload) });
      case "repair":
        return reply({ status: "success", data: repairAction(payload) });
      case "deploy":
        return reply({ status: "success", data: deploySite(payload) });
      default:
        return reply({
          status: "error",
          data: { message: `Unknown action ${JSON.stringify(payload.action)}.` },
        });
    }
  } catch (error) {
    return reply({ status: "error", data: { message: messageOf(error) } });
  }
}

function parseBody(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) throw new Error("Empty request body.");
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Request body must be a JSON object.");
  }
  return parsed;
}

/**
 * Optional shared token. It also ships in the client bundle, so it stops a crawler,
 * not an attacker; real identity arrives with the Google `idToken` (§2).
 */
function authorized(payload) {
  const expected = PROPS.getProperty("CLIENT_TOKEN");
  if (!expected) return true;
  return payload.token === expected;
}

/** Every response uses the same `{ status, meta?, data }` wrapper the wizard expects. */
function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function messageOf(error) {
  return String((error && error.message) || error);
}
