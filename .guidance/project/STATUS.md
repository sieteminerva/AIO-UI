# Logbook — the cards

> Orientation only: read the cards, report them, ask which card. Detail docs open only after the
> user picks (`AGENT_RULES.md` §13). Newest on top; one card = one line + one pointer.

- **Homepage transformer + read-back, g62 (2026-12-09, done)**: `emitRuntime` compiles
  `preset.homepage` into the blueprint-route page and hydrates it from `homepage_*`
  before the first render (`Published` filter, `Order` sort, seed fallback; builder
  variants carry `isRoot`); `plan()` registers those builders, preloads them, and
  refuses a blueprint route no page answers (`HOMEPAGE_ROUTE`). `siteAction` reads the
  seeded homepage tables back, `verify` accepts `sheets`, and `transfer` is the guarded
  last step. The wizard consent UI (checked list, `authorizeUrl`, “periksa ulang”,
  transfer button + landing prompt) lives in the gitignored `examples/rajutan` draft.
  Open: one live `site` run with `homepage_*` read-back, then the published-site edit
  proof (PLAN phases 4/7).
  → `orchestrator/PLAN.md`

- **Homepage intent, g61 (2026-12-08, done)**: `parseAiContent()` validates an optional
  `homepage` slice (`validateHomepageBlueprint` + `validateHomepageContent`) and `assemblePreset()`
  carries it into `preset.homepage`; `prompt.content.md` lists every section/variant/column in
  lockstep with the catalogue (test). Open: one live `siteAction` run that seeds **and reads back**
  `homepage_hero`/`homepage_faq` (PLAN phase 4 gate), then the frontend transformer (phase 5).
  → `orchestrator/PLAN.md`

- **Homepage content model, g60 (2026-12-08, done)**: `orchestrator/src/homepage.ts` +
  `cmsTables()`; a validated blueprint decides the section tables (`homepage_hero` singleton,
  `homepage_faq` collection with `UUID`/`Order`/`Published`), golden fixture
  `orchestrator/__test__/golden/warna/`. Open: AI intent + live read-back (PLAN phase 4), then the
  frontend transformer (phase 5).
  → `orchestrator/PLAN.md`

- **Action `site`, g59 (2026-12-08, done)**: live — `{sheet, endpoint, apiKey, authorizeUrl}`
  + `verify`; `HEADERS` self-heals (sheet-set signature **and** a map check) and the CMS keeps
  `uuid` / returns titles + `fields` (`AIO-GAS-CMS` 718b1b7). Open: the wizard still lacks the
  “periksa ulang” button (`verifyCms`), then `transfer`, then the landing-page prompt.
  → `docs/generator/apps-script-integration.md`

- **CMS contract, g58 (2026-12-08)**: `orchestrator/src/cms.ts` + `docs/generator/cms-content-schema.md`;
  write path (`cmsTables`/`profileCells`) and read path (`cmsRead`/`presetFromCms`) now match the CMS
  source. Open: seeding moves into g59.
  → `docs/generator/cms-content-schema.md`

## Map

| Need                      | File                                            |
| ------------------------- | ----------------------------------------------- |
| Framework queue + landed  | `.guidance/project/framework.md`                |
| Gallery / generator queue | `.guidance/project/gallery.md` · `generator.md` |
| Process rules             | `.guidance/AGENT_RULES.md`                      |
| Component + env rules     | `docs/framework/COMPONENT-CONVENTIONS.md`       |
| Release + publish ritual  | `docs/live-cdn-repo.md`                         |
| Live writers (lock)       | `.guidance/project/AGENTS.md`                   |

## Cross-project

- **`v0.3.2` is published** (2026-12-06): 39 packages, branch `releases` @ `5f6a7bc`, tag
  `v0.3.2`, mode B, 1.51 MB, `check:live` 7/7. Debuts `@aio-ui/diagram`; carries the header
  chrome pass and the form→message toast seam. `v0.3.1` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.2.md`
- **`v0.3.1` was published** (2026-12-03): 38 packages, branch `releases` @ `7080c88`, tag
  `v0.3.1`, mode B, 1.48 MB, `check:live` 7/7. Carries the code-block icon actions + footer
  brand/socials/nav/appearance. `v0.3.0` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.1.md`
- **`v0.3.0` was published** (2026-11-29): 38 packages, branch `releases` @ `0ba7b7a`, tag
  `v0.3.0`, mode B, 1.45 MB, `check:live` 7/7. `v0.2.9` stays as served (jsDelivr immutable).
  → `docs/releases/v0.3.0.md`
- Scratch is `temp/` (deletable whole); `releases/` is the branch worktree, not scratch.
