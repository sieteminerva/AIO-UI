# Integration Spine — AIO ecosystem

Status: working integration map, 2026-12-08.

This document is the navigation point for work that crosses repositories. It exists
because the parts of the ecosystem already work in isolation, while the remaining
risk is the contract between them. An agent working across repositories must read
the relevant boundary here before editing code.

## 1. Product goal

The first complete product proof is one professional, dynamic WARNA landing page.
It is generated from a Rajutan wizard, editable by a non-technical UMKM, craft, or
village-business owner through Google Sheets and a guided admin editor, and published
to a static public site.

The owner must be able to:

- describe the business once in the wizard;
- receive a professional AI-generated first version;
- edit homepage copy, images, FAQ, benefits, or products without editing JSON,
  HTML, CSS, or selectors;
- use Google Sheets as a familiar data control panel;
- use `/admin` for safer visual/layout editing;
- see changes on the public site after publish or refresh.

The target is not a frozen AI-generated page. The generated page is the starting
point; editable content is the product value.

## 2. Repository map

| Repository / area         | Responsibility                                                                                | Must not own                                        |
| ------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `AIO-WARNA` (.guidance/)  | agent workflow, scope, claims, handoffs, navigation                                           | product content contracts                           |
| `AIO-UI/orchestrator`     | wizard-to-AI assembly, content model, layout blueprint, CMS seeding, deployment orchestration | CMS field compiler or arbitrary visual editor logic |
| `AIO-GAS-CMS`             | Sheets schema, derived input fields, forms/dialogs, REST API, row CRUD                        | AI layout decisions                                 |
| `AIO-UI/examples/rajutan` | wizard, `/admin` editor, preview, client-side CMS integration                                 | server secrets and CMS schema derivation            |
| `AIO-UI/packages`         | renderer, builders, forms, themes, runtime contracts                                          | site-specific content and generated tables          |
| `AIO-KIT`                 | scaffolding, samples, reusable generation utilities                                           | live site ownership and CMS runtime state           |

`orchestrator/` is currently inside the AIO-UI multiproject repository. That does
not make it a framework package: it remains a server-side generator boundary and
must keep its engine pure where `orchestrator/AGENTS.md` requires purity.

## 3. Golden path

```text
Rajutan wizard
  → answers contract
  → orchestrator validates and prompts AI
  → AI returns content intent + layout intent
  → orchestrator normalizes content model + layout blueprint
  → profile + section tables are seeded in AIO-GAS-CMS
  → CMS endpoint is created and read back
  → generated site/admin receives endpoint and manifest
  → AIO-UI transformer resolves CMS rows into page AST
  → public site renders dynamic content
  → admin edits draft content/layout
  → publish updates the live site
```

The current work is complete only when one vertical slice passes this path. More
models, more builders, and more layout variants are not substitutes for this proof.

## 4. Three data planes

Do not mix these planes in one opaque object or one user-facing table.

### 4.1 Content plane

Values the owner edits:

```text
profile
homepage_hero
homepage_about
homepage_stats
homepage_benefits
homepage_faq
homepage_cta
products
services
```

The CMS owns the header schema and form generation. The orchestrator supplies
authored flat headers and initial rows. The user sees meaningful fields such as
Title, Description, Image, Question, and Answer.

### 4.2 Presentation plane

How content is arranged:

```text
page order
section identity
layout variant
semantic slots
builder choice
theme
visibility
```

This belongs to the validated preset/layout blueprint and the Rajutan editor. It is
not a free-form CSS selector field in a CMS row.

### 4.3 Operations plane

How the system is connected:

```text
job id
sheet id
script project id
deployment id
endpoint
api key
repo
live URL
authorization state
publish state
```

The orchestrator owns this metadata. Secrets must never enter fixtures, logs, or
handoffs.

## 5. Canonical contracts

Read the contract documents in this order:

1. `docs/generator/homepage-content-contract.md` — editable content and section tables;
2. `docs/generator/homepage-layout-contract.md` — variants, slots, and bindings;
3. `docs/generator/GoogleSheets CMS/INPUT_CONFIGURATION.MD` — header notes and fields;
4. `docs/generator/GoogleSheets CMS/API.MD` — REST and write surface;
5. `orchestrator/TASK.md` — required vertical slice;
6. `orchestrator/PLAN.md` — executable phases and gates.

The following are single-source rules:

- AIO-GAS-CMS owns header compilation: no duplicate `fieldType`, `id`, `name`,
  `sheet`, or `cell` contract in the orchestrator.
- The orchestrator owns the AI-to-content-model and AI-to-layout normalization.
- The preset owns presentation and binding, not editable row values.
- The frontend transformer consumes the manifest and CMS rows; it does not guess
  sheet names or infer layout from arbitrary rows.
- A `Body` JSON document may be a snapshot or fallback, never the primary homepage
  editing surface.

## 6. Section table naming

The logical key is semantic and may use a colon:

```text
homepage:hero
homepage:faq
```

The physical Google Sheets tab name must be normalized because `:` is not valid in
Sheet names:

```text
homepage:hero → homepage_hero
homepage:faq  → homepage_faq
```

The generated manifest carries both values. Any code that receives a logical key
must use the manifest rather than reconstructing the physical name independently.

## 7. Initial vertical slice

Keep the first proof deliberately small:

```text
Content:
  homepage_hero       one row
  homepage_faq        multiple rows

Presentation:
  hero.split
  collection.accordion

Operations:
  one generated CMS endpoint
  one fixed GitHub repository

Proof:
  edit hero title
  add FAQ row
  observe both changes on the rendered site
```

After this is proven, add benefits, carousel, theme variants, product tables, and
additional models one boundary at a time.

## 8. Boundary ownership matrix

| Boundary              | Producer            | Consumer                    | Artifact              | Proof                 |
| --------------------- | ------------------- | --------------------------- | --------------------- | --------------------- |
| Wizard → orchestrator | Rajutan             | `answersToBase` / validator | answers payload       | validation fixture    |
| Answers → profile     | orchestrator        | AIO-GAS-CMS                 | `profile` rows        | profile read-back     |
| AI → content model    | AI + orchestrator   | CMS seeder                  | table manifest + rows | deterministic fixture |
| AI → layout           | AI + orchestrator   | AIO-UI transformer          | layout blueprint      | validation tests      |
| Headers → form        | AIO-GAS-CMS         | CMS dialog/editor           | compiled input schema | form/render proof     |
| CMS rows → page       | CMS API             | Rajutan/AIO-UI              | transformed page AST  | browser proof         |
| Page → public site    | orchestrator/client | GitHub Pages                | generated files       | live URL              |
| Admin → publish       | Rajutan             | orchestrator/CMS            | draft/published state | update proof          |

Every boundary needs an explicit artifact. A function existing in code is not proof
that the boundary is integrated.

## 9. Admin and Sheets editing surfaces

Google Sheets remains the familiar data surface and source of record for content.
The `/admin` application is the safe visual surface for homepage structure, layout,
preview, theme, and guided section forms.

```text
Sheets:
  fast content edits, products, rows, familiar mobile workflow

/admin:
  section navigation, layout variants, ordering, preview, theme, publish
```

If `/admin` is hosted on GitHub Pages, it is a static AIO-UI app that calls Apps
Script endpoints. It is not Apps Script SSR. True Apps Script SSR would be served
by an Apps Script `doGet` URL. Both surfaces may share the same backend contract.

Homepage layout must support draft and published states before it is exposed as a
user-facing editing feature. A bad layout change must not immediately destroy the
public page.

## 10. Agent execution rules

An agent working across repositories must:

1. name the boundary it owns;
2. read this document and the boundary contract before editing;
3. declare the repositories and files in scope;
4. avoid changing another boundary merely because it is convenient;
5. use a fixture or contract test before a live probe when possible;
6. report what is implemented versus only documented;
7. leave the next agent one concrete continuation task.

Cross-repository work is allowed when one boundary requires coordinated changes. It
must still have one owner, one contract, and one proof. Do not assign an agent the
entire ecosystem without a boundary and gate.

## 11. Progress vocabulary

Track each boundary using these states instead of one vague `done` flag:

```text
designed
implemented
unit-proven
CMS-proven
browser-proven
live-proven
```

Example:

```text
Homepage content model
  designed       ✓
  implemented    -
  unit-proven    -
  CMS-proven     -
  browser-proven -
  live-proven    -
```

## 12. Golden fixture

Create one named fixture for the first WARNA site. It should contain:

```text
answers.json
ai-output.json
content-model.json
layout-blueprint.json
cms-tables.json
cms-readback.json
expected-render.md
```

The fixture is the shared language between agents and repositories. If a contract
changes, update the fixture or record the reason. A live endpoint, API key, or token
must never be committed to it.

## 13. Agent handoff format

Every phase handoff must use:

```text
SCOPE → boundary and repositories
READ → contracts and files inspected
CHANGED → files and behavior changed
CONTRACT → input/output shape established
PROVED → tests, fixture, read-back, or browser measurement
NOT DONE → deliberately unfinished work
RISKS → assumptions or external state
NEXT → one concrete task for the next agent
```

`NEXT` must not be a broad phrase such as “continue integration”. It must name one
boundary and one proof, for example:

```text
NEXT → implement homepage_hero table generation in orchestrator/src/cms.ts and
prove the emitted headers/row with a deterministic fixture.
```

## 14. Current next action

Start with the orchestrator-to-CMS boundary, not the frontend transformer:

1. finalize `homepage_hero` and `homepage_faq` header/row fixtures;
2. add logical-to-physical section table normalization;
3. seed and read back those tables through `siteAction`;
4. only then implement the AIO-UI/Rajutan transformer.

This ordering closes the current gap without requiring the owner to hold every
repository's internal details in memory.
