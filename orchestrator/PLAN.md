# Plan — editable homepage vertical slice

Status: execution plan, 2026-12-08.

The plan is deliberately sequential. Do not start frontend transformation before the
orchestrator-to-CMS content contract is proven.

Progress (2026-12-09): phases 1–3 done and unit-proven (`homepage.test.ts` + the golden
fixture); phase 4 closed by the live read-back (g63, `cms-readback.json`); phase 5
implemented and unit-proven (`homepage-render.test.ts` runs the transformer the emitted
`app.js` ships); phase 7 proven end to end (g64: one published app, one CMS title edit and
one new FAQ row after a refresh, clean console — `cms-live.json`). Phase 6 is the open
one: the wizard still calls `sheet` + `deploy` instead of `site`, `authorizeUrl` and
`verify`.

## Phase 1 — Freeze catalogue and contracts

Read:

- `docs/generator/homepage-content-contract.md`;
- `docs/generator/homepage-layout-contract.md`;
- AIO-GAS-CMS input/API contracts.

Define:

- `hero`, `faq`, and `benefits` section vocabulary;
- section-specific tables: `homepage_hero`, `homepage_faq`, and `homepage_benefits`;
- `hero.split` and `collection.accordion` variants;
- slot-to-column binding rules.

Gate: examples validate without touching Apps Script or the browser.

## Phase 2 — Implement generated content model

Likely scope:

- `orchestrator/src/types.ts`;
- new content-model module under `orchestrator/src/`;
- `orchestrator/src/cms.ts`;
- `orchestrator/__test__/`.

Implement:

- flat CMS header definitions;
- logical section keys and physical sheet-name normalisation;
- initial rows from AI content;
- stable UUID/order/published values;
- duplicate and unknown field checks;
- conversion to the existing `siteAction` `tables` payload.

Gate:

```text
content intent → valid tables → deterministic JSON fixture
```

## Phase 3 — Implement layout blueprint validation

Likely scope:

- new layout catalogue module under `orchestrator/src/`;
- `types.ts` issue vocabulary;
- `plan.ts` only where capability derivation needs the blueprint;
- layout tests.

Implement:

- variant catalogue;
- section source declarations;
- slot bindings;
- validation against generated table headers and AIO-UI builders.

Gate: a valid blueprint passes; unknown variant, slot, table, or column fails before
side effects.

## Phase 4 — Wire AI output and CMS seeding

Likely scope:

- `orchestrator/src/ai.ts`;
- prompt content;
- `answers.ts`/assembly path;
- `orchestrator/src/cms.ts` tests;
- existing Apps Script `Site.js` only if the payload contract requires it.

Implement:

- AI output version or compatible extension;
- normalization before `siteAction()`;
- profile plus generated homepage tables in one site request;
- read-back of `homepage_hero` and `homepage_faq`/`homepage_benefits`.

Gate: one real or recorded CMS run returns the seeded rows and their headers.

## Phase 5 — Implement frontend transformer

This phase belongs primarily to the Rajutan/AIO-UI client, not pure orchestrator
engine code.

Implement only:

1. singleton `homepage:hero` / `homepage_hero` lookup;
2. collection `homepage:faq` / `homepage_faq` or benefits lookup;
3. order/published filtering;
4. binding into the existing page AST;
5. loading, empty, and failed-source behavior.

Gate: changing one CMS title and adding one collection row changes the rendered page
without changing the blueprint.

## Phase 6 — Connect wizard and verification flow

Update the client to use the new `site` action and its `authorizeUrl`/`verify` loop.
Do not create a second site during verification. Preserve the existing profile answer
mapping and pass the returned endpoint/API key into the generated data source.

Gate: one wizard submission has one Sheet, one API project, one deployment, and a
successful verify result.

## Phase 7 — Publish and prove update

Use the existing fixed-repository deployment. Publish the generated app and prove:

1. the initial dynamic content is visible;
2. a CMS title edit is visible after refresh;
3. a new FAQ/benefit row is visible;
4. the selected theme renders correctly;
5. browser console has no new error.

Gate: live URL plus read-back evidence and generated artifact list.

## Handoff format

Every agent ending a phase reports:

```text
DONE → phase and files changed
PROVED → tests, fixtures, read-back, or browser measurement
BLOCKED → exact missing authority or external state
NEXT → one concrete phase to continue
```

The next agent must read this plan and the two homepage contracts before acting.
