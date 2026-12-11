# Generator — status (`orchestrator/**`)

Status: g64 complete (a generated app published on the fixed repo, one CMS title edit and
one new FAQ row proved after refresh). CMS alignment b80–b85 landed and deployed at **v36**
(properties are the source, `openrouter`, CMS-owned seeding, `site` merged into `profile`,
`Key` identity, `setTier`/`logBound`/`typeHeaders`); the live ladder for g70 is still half-run.
Gate: `npm run typecheck` clean, `npm test` 109
files / 1271 pass / 1 skip (last measured at g63; this batch touched no code).
Band rules: `orchestrator/AGENTS.md`. Why: `.guidance/plan-generator.md`.
Index: `STATUS.md`.

## Active (max 3)

| #   | Task                                                                | State      | Gate                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Action `site`: copy → seed → bound API project → deploy → read-back | landed g64 | unit: transformer renders/hydrates the slice (`homepage-render*.test.ts`); live: `site` read `site`/`content`/`homepage_*` back `ok` (g63); one published app answered a CMS title edit and a new FAQ row after refresh (g64, `golden/warna/cms-live.json`) |
| 2   | App → orchestrator wiring (`answersToBase` → `retry` → envelope)    | landed b55 | client `ask` hits `/exec`, result renders `data.preset`                                                                                                                                                                                                     |
| 2   | Stage C — sheet copy + generated app (`live` url)                   | landed b56 | one job returns a sheet url **and** a live url                                                                                                                                                                                                              |
| 3   | Stage C — repo create + deploy (`data.repo`, real hosting)          | landed b57 | `live` is a hosted url, not a `blob:`                                                                                                                                                                                                                       |

> `clasp push` is **not** a deploy: the Test deployment stays on the version it was created
> with. After every push run `clasp version "…"` then `clasp update-deployment <id>` (find the
> id with `clasp deployments`), or the live `/exec` keeps running old code — b56 pushed twice
> with no effect until b57 updated the deployment.
>
> Drift check (optional, read-only, **not a gate**): `node temp/audit.mjs` prints every
> orchestrator connection — orchestrator head hash vs newest version vs deployment, the template
> project + its sheet, and the CDN tag — and flags any mismatch. Run it when a fix "isn't there".
> `data[].endpoint` rides with per-site repos: it needs the deployment that hosting creates.
> The original gate named `gallery` **and `store`**; `store` is still one of the three missing
> reference apps, so browser gates run on `gallery` until that app exists. `store` was probed in
> b47 for the form preload race and renders 1 form / 2 fieldset / 7 input with a clean console.

## Next

- **b85 is deployed, not proved.** Next job proves `setTier()` (entitlement metadata on the
  copy), `logBound()` (one row in `BOUND_SPREADSHEET_ID`), and `typeHeaders()` (note `type`
  survives `createTable`). Then logo upload via `submitFormRecord` file array, then drop
  `content` for section tables. Detail: `orchestrator/TASK.md` §8 item 0.
- **Homepage slice — phase 6 client half landed; the live ladder is half-run** (PLAN): the
  wizard runs the whole loop. `examples/rajutan` `c8db6ef` renders one row per `cms.checked[]`,
  links `cms.authorizeUrl` on a `reason:"consent"` row, re-checks through `verifyCms(endpoint,
apiKey, homepageSheets)` (read-back only — no second Sheet, no second deployment), and only
  when every row is green offers `transferOwnership(cms.sheetId, contact-email)` →
  `action:"transfer"`. **First live job (g70):** one Sheet + one API project created
  (`uji-g70-rajutan`, 2 model calls, 4 pages, `status:"partial"`), both `site` and `content`
  answered `403 reason:"consent"` exactly as the new panel expects — then two blockers appeared:
  the owner must click Allow on `authorizeUrl`, and `buildApp` threw
  `Modul belum terbit di CDN: @aio-ui/icons/Icons.css, @aio-ui/icons/Flags.css,
@aio-ui/grid`. **Pin fixed (b71):** both names are `v0.3.3`, and because that tag is the flat
  layer (`cdn.json`, no `packages/`) while its `layout.json` still points there, `app.ts` now emits
  through `createFlatResolver`; two golden presets named 45 URLs, all `200`
  (`temp/probe-g70-flat.mjs`). Next live gate: rebuild `__g70` in the page → Allow → re-verify.
  Addresses + read key stay in gitignored `temp/g70-live.json`. Start cold at
  `orchestrator/TASK.md` §8.
  Evidence: `golden/warna/cms-readback.json` + `cms-live.json`.
- **Row keys must be header titles** — patched in **AIO-GAS-CMS** `b11cf7d` (`GvizService.paginate`:
  letter → header title before camelCase, guarded `formatParagraph`/`parseGvizDate` for numeric
  cells, `meta.totalItems` falls back to `getLastRow()-1`). Verified live: `?sheetName=content`
  returns `{uuid,order,route,title,body}` and `totalItems: 1`. Open: an older probe project still
  answers `a,b,c` for `site` because its `HEADERS` cache was frozen before the map existed — the
  bootstrap rebuilds once (`AIOSITE_HEADERS`), so a check should also fire when `site` is absent.
- **`authorizeUrl` in the `site` response** (next): every generated project needs the owner's
  consent once (`executeAs: USER_DEPLOYING`); the wizard should open it, not the operator.
  Today the read-back returns `checked[].status 403` until someone clicks Allow.
- **Wire the client to `site`**: `examples/rajutan` still calls `sheet` + `deploy`; it must call
  `site` first and put `data.apiKey` into `preset.data[].params.apiKey`.
- **Per-site repos + `data[].endpoint`** (next): b57 proved the fixed-repo mode; the product mode
  (one repo per site, named by the preset id) needs a token with **Administration: write**, and
  `data[].endpoint` needs the per-site CMS deployment that follows hosting.
- **Auth before any public URL** — `/exec` is still open (`CLIENT_TOKEN` unset, `sw.js` never
  registered). Decide Stage A (shared token) vs Stage C (Google `id_token`).
- **Tarball install probe**: verify `npm i <tarball>` from a clean folder (a bundler project) plus a
  Node ESM import, so the published tree is proven consumable.
- Regenerate `layout.json` inside the release workflow so the map cannot describe a moved package.
  Note: the repo's `layout.json` (37 packages) and the published `v0.2.4` tag's (39) are **different
  trees** — the app therefore reads `layout.json` from the CDN tag it points at (b56).
- **Not this band:** publishing the `releases` branch is the last item in the whole queue
  (STATUS card #3). Do not raise it until the orchestrator work is done or the owner asks.

## Landed

- **g64 (2026-12-09)** — **published-site edit proved** (PLAN phase 7): the WARNA homepage
  slice (`galleryPreset` + `preset.homepage` + `data[0]` = one live CMS endpoint) emitted at
  CDN `v0.3.2` and deployed through `action:"deploy"` to the fixed repo
  `sieteminerva/test_site_rajutan` → `https://sieteminerva.github.io/test_site_rajutan/`.
  Browser proof: the seed copy renders first (`h1` + 2 FAQ + theme `default`), then one
  `homepage_hero` title update **and** one `homepage_faq` create row appear after a refresh
  (3 FAQ rows), console clean, and the revert returns to the seed. No redeploy was needed
  for either edit. Evidence: `orchestrator/__test__/golden/warna/cms-live.json`. Found: live
  `delete` needs `data.uuid` (the CMS doc says `data.UUID` → 400), and jsDelivr can answer a
  transient 403 on a cold file for the first load (mirrors 200 seconds later). Probes:
  `temp/probe-g64-publish.mjs`, `temp/probe-g64-edit.mjs`.

- **g59 (2026-12-08)** — **action `site`**: `orchestrator/apps-script/Site.js` (`siteAction` →
  `normaliseTables` → `seedSite` → `writeTable`/`writeKv`/`registerTable` → `readBack`) and
  `Api.js` (`createApiProject`: `projects.create({parentId})` → clone `TEMPLATE_SCRIPT_ID`
  content with simple triggers renamed `api*` → append `Bootstrap` (writes `SETTINGS_KEY`,
  `IS_CONFIGURED`, `spreadsheetId`) → `updateContent` → `versions.create` → `deployments.create`).
  `Code.js` gains the `site` route and answers `partial` when a read-back row is not `ok`;
  `appsscript.json` gains `spreadsheets`, `script.projects`, `script.deployments`. Client sends
  `tables` (built by `cms.ts`), so the mapping stays single-source. Proof: `node --check` ×3,
  manifest JSON parsed, `tsc -p orchestrator/tsconfig.json` clean, `vitest run orchestrator`
  154 pass / 1 skip. Not proved: the live ladder and the bootstrap's property names.

- **g58 (2026-12-08)** — **CMS contract**: `orchestrator/src/cms.ts` (`cmsTables`, `profileCells`,
  `cmsRead`, `unwrapCms`, `presetFromCms`, `BODY_LIMIT`) writes the `site` + `content` tables and
  maps wizard answers onto the template's kv `profile` labels. Every shape is copied from
  `AIO-GAS-CMS/src-server`, not from its handbook: flat header note (`{title,type}`), `sheetName`
  query param, camelCase keys with empty cells omitted, `_schema` row registers a table.
  `docs/generator/cms-content-schema.md` is the prose contract; `docs/generator/apps-script-integration.md`
  was rewritten as authoritative (second bound API project ladder, the five actions, Script
  Properties, seeding order). Proof: `cms.test.ts` 12 pass, `tsc -p orchestrator/tsconfig.json`
  clean, `vitest run orchestrator` 154 pass / 1 skip, `npm run test` 1233 pass / 1 skip. Red at
  HEAD, not this batch: `check:api` (stale gitignored `packages/components/diagram/dist`) and
  `check:catalogue` (`router → utilities` edge).

- **batch 57 (2026-11-23)** — **publish to GitHub Pages**: `orchestrator/apps-script/Deploy.js`
  (`action:"deploy"`) commits `index.html` + `app.js` through the Contents API, enables Pages once
  and answers `{repo, live}`; `GITHUB_SITE_REPO` takes a full URL (`…/test_site_rajutan.git`) and
  enables a fixed-repo test mode that only needs Contents+Pages write. The client
  (`ask.deploySite`, `job.ts`) replaces the session `blob:` with the hosted url and fills
  `data.repo`. Proof: `https://sieteminerva.github.io/test_site_rajutan/` answered 200, served
  `app.js`, rendered `Kriya Nusantara` (fixture) and then `Kriya B57` (real job, 1 model call);
  `#/result` showed three assets — Live, Google Sheets, GitHub — plus 5 preset rows.

- **batch 56 (2026-11-23)** — Rajutan **generated app**: `src/lib/app.ts` (`plan → emitPlan →
emitRuntime`, layout read from the CDN tag, `app.js` inlined into a `blob:` document) and
  `runJob` now fills `data.live`; `ask.ts` gained `copySheet()` (`action:"sheet"`) and `runJob` fills
  `data.sheet`, reporting `status:"partial"` when a side effect fails. Proof: one real job returned
  sheet `uji-b56-live` **and** a live `blob:` url; the generated site booted from the CDN import map
  (home heading + hero + 3 sections) and routed `#portofolio` on click. Found and fixed: emitted
  content links by path (`/portofolio`) left the document (`#blocked`), so `runtime.ts` now maps
  those clicks to hashes. `AI.js` DeepSeek gained `max_tokens: 8192` and both providers
  `temperature: 0.2` (clasp pushed). **Correction:** the failures are **malformed JSON**
  (a stray `}` / trailing text right before `"notes"`), **not** truncation — the 8192 guess
  stands only as a guard, and 9 of 9 profile runs still failed after the push, so `/exec`
  may serve a pinned version rather than head. Engine 139 pass / 1 skip; app `tsc` +
  `vite build` clean; `npm run check` clean.
- **batch 55 (2026-11-23)** — Rajutan **client half** (`examples/rajutan`): `src/lib/{ask,prompt,job}.ts`
  run `answersToBase → retryAsync → assemblePreset` and build the `{status, meta, data}` envelope;
  the wizard submits the job (no more `mockBuildResult()`), `#/result` renders `data.preset` +
  `data.issues`. `retryAsync` added to the engine (same budget, verbatim issues; 139 tests). The app
  reaches the engine through an `@engine` alias, not a copy. Wizard `config.address` now points at
  the region endpoint with `useAdapter: "aio"`, so `[data-level]` loads and cascades. Proof: real
  `/exec` runs produced `tenun-lestari` (store, 5 routes) and `ruang-karya-sri` (profile, 4 routes);
  `#preset` 5 rows; provinces 34 → cities 7 after a pick; app `tsc` + `vite build` clean.

- **batch 53 (2026-11-23)** — Apps Script orchestrator entry (`orchestrator/apps-script/`):
  `doPost` routes `ask` (one model call; `AI_PROVIDER` = gemini|deepseek, keys in Script
  Properties) and `sheet` (`TEMPLATE_SHEET_ID` copy via Drive). `appsscript.json` trimmed to
  external_request + drive + userinfo.email; unused CRM library removed. Two API keys had been
  pasted into `AI.js` → restored to property lookups (keys must be rotated). Proof: `node --check`
  ×3 ok; `temp/probe-ai.mjs` reaches the missing-Property guard for both providers.

- **batch 51 (2026-11-23)** — Rajutan shell wiring (`examples/rajutan`, app commit `b51`):
  `src/content/nav.ts` keeps one `BAR` + `menuFor(route)` (home-only `#how/#features/#faq`,
  live entry `is-active`); `main.ts` folds `pages` + `componentRoutes` + the controller loop into
  one `iRoute[]` and registers `registerPage({ route, requires })`; `RajutanPage.attachMenu()`
  returns `menuFor(route)`; all seven page trees root at `.page`. Proof: app `tsc` clean,
  `vite build` ok, browser probe `.aio-shell` 1 / `nav.nav[data-position=top]` 1 / `#app` 1 /
  active entry = route; `#how` click scrolls 0 → 1270 with the hash still `#home`.

- **batch 50 (2026-11-23)** — Rajutan app migrated (`examples/rajutan`, own repo): `src/lib`
  deleted, `AioApp` wiring + registry manifests, `menu`/`accordion` builders, icons in
  `src/style.css`. Proof: app `tsc` clean, `vite build` ok, nav `.nav`/`data-position=top`,
  `.accordion` 5 details, all routes render.

- **b49 (2026-11-22)** — `orchestrator/src/retry.ts`: `retry(ask, max = 2)` calls the model through
  an injected `ask(issues)`, rejects with `parseAiContent()`, and re-asks with the issue list
  verbatim; `issueLines()` renders `CODE: detail (at where)`. Pure — the caller owns `fetch`/
  `UrlFetchApp`. 7 new tests → suite 135 pass / 1 skip, `tsc` clean.

- **b48 (2026-11-22)** — `orchestrator/src/answers.ts`: `modelFromWebType()` (§3 map, no guess),
  `validateAnswers()` (§8 gates 1–4 in order, dashed-case keys kept), `answersToBase()` (§5 base:
  slugged `id`, engine pin, theme/locale, `web-reason` tagline fallback, `data[]` only with an
  endpoint + sheets). `PresetAssembly.site.tagline` added so the fallback can travel; the AI
  tagline still wins. 17 new tests → suite 128 pass / 1 skip, `tsc` clean.

- **b47 (2026-11-22)** — `mount()` emits `isRoot: true` (opt out with `isRoot: false`); emitted app
  preloads the union of `pageDefinitions.requires` once before `render()` and names
  `export: "FormBuilder"`, closing the `[FormBuilder] No modules configured` race. Engine moved to
  `orchestrator/src/`, checks to `orchestrator/__test__/`, `layout.mjs`/`layout.json` at the root.
  Answers contract frozen in `orchestrator/TASK.md`. Gallery proof: `#masonry`
  is a `SECTION` with 3 children, 0 empty wrapper divs.
- **v0.2.4 surface (2026-11-22)** — `orchestrator/layout.json` regenerated to **37 packages**;
  the emitted import map uses one door per package (`@aio-ui/input/dropdown`, not
  `@aio-ui/input/modules`). `release.test.ts` reads the regenerated `releases/v0.2.4/` and passes
  (76 rows). Engine suite: 8 files / 108 passed / 1 skipped (live CDN smoke).
- **`v0.2.4` published (2026-11-21)** — mode B, 39 packages at the time, bundled pair at the
  branch root; the post-refactor tree is regenerated but **not published**.
- **v0.2.1 patch (2026-11-16)** — tag `v0.2.1` on the orphan `cdn` branch, 43 release assets, CDN
  base `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.2.1/`. Release order and the `gh`-absent
  workaround: `docs/live-cdn-repo.md`.
