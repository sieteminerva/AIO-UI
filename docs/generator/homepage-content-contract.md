# Homepage Content Contract

Status: initial contract, 2026-12-08.

This document defines how wizard answers and AI-generated homepage content become
editable Google Sheets data. It is the contract between the orchestrator and
AIO-GAS-CMS. It does not define the AIO-UI renderer; that belongs to the layout
contract.

## 0. Product background and user promise

The generated site targets people who are not web developers: local UMKM owners,
craft workers, village businesses, and regional creators. The wizard should turn a
short business story into a professional site, while Google Sheets remains the
familiar control panel for everyday edits on a phone or low-cost computer.

The homepage is therefore not a frozen AI output. A user must be able to open a
recognisable section table and change a title, description, image, CTA, FAQ, or
collection item without editing JSON, CSS selectors, HTML, or a deployment.

The value proposition is:

```text
AI creates the first professional presentation.
Google Sheets keeps the owner in control of the content.
AIO-UI preserves the layout, responsiveness, and visual quality.
```

This is why a single editable `Body` column is insufficient even if it is technically
able to store the complete page AST.

## 1. Ownership

| Data | Owner | CMS representation |
| --- | --- | --- |
| Wizard answers | orchestrator | `profile` key/value table |
| Site metadata | orchestrator | `site` one-row table |
| Homepage editable copy | orchestrator + CMS | one generated table per section |
| Homepage collections | orchestrator + CMS | the section's own generated table |
| Business entities | model contract | dedicated tables such as `products` |
| Layout and bindings | orchestrator preset | not user-editable CMS rows |

The homepage must not be editable through one JSON `Body` field. A serialized page
document may be retained as a snapshot or recovery artifact, but it is not the
primary editing surface.

## 2. CMS schema source of truth

The orchestrator sends authored flat header definitions. A header has the same shape
accepted by AIO-GAS-CMS:

```json
{ "title": "Description", "type": "textarea", "required": true }
```

The orchestrator must not invent `fieldType`, `id`, `name`, `sheet`, or `cell`.
AIO-GAS-CMS derives identifiers and runtime metadata from the header note, as
specified by `docs/generator/GoogleSheets CMS/INPUT_CONFIGURATION.MD`.

## 3. Generated tables

The first landing-page slice uses one physical table per homepage section. This is
deliberate: a non-technical owner should see `homepage_hero` and `homepage_faq`,
not a large generic table containing unrelated columns.

Each section has a logical key and a physical Google Sheets tab name:

| Logical key | Physical `sheetName` | Purpose |
| --- | --- | --- |
| `homepage:hero` | `homepage_hero` | one hero record |
| `homepage:about` | `homepage_about` | one about record |
| `homepage:stats` | `homepage_stats` | one or more stats |
| `homepage:benefits` | `homepage_benefits` | repeated benefits |
| `homepage:faq` | `homepage_faq` | repeated questions |
| `homepage:cta` | `homepage_cta` | one CTA record |

The colon is allowed in the logical key but must not be sent to Google Sheets as a
tab name: Sheets rejects `:` in sheet names. The normalisation rule is deterministic
and reversible through the table manifest: `homepage:hero` → `homepage_hero`.

### 3.1 Singleton section table

`homepage_hero` contains one row and only fields needed by the selected hero variant:

```text
UUID, Title, Description, Eyebrow, Image, CTA Label, CTA URL
```

`homepage_about` and `homepage_cta` follow the same one-row pattern.

### 3.2 Collection section table

`homepage_faq`, `homepage_benefits`, and `homepage_stats` contain one row per item:

```text
UUID, Order, Published, Title, Description, Image, Value
```

Only fields required by the section's selected variant are generated. `Order`,
`Published`, and `UUID` are system metadata and may be hidden from the ordinary CMS
form with the documented `skipped` header configuration.

## 4. Section relation

`Section` is a semantic relation, not a CSS selector and not a builder name.
Initial values are controlled by a named range such as `HomepageSectionRange`:

```text
hero, about, stats, benefits, faq, cta
```

The value is stable across layout changes. A section may change from `grid` to
`carousel` without changing the content row identity.

## 5. Row examples

Singleton content:

```json
{
  "UUID": "home-hero-001",
  "Eyebrow": "Private Trip Keluarga",
  "Title": "Liburan laut yang tenang dan privat.",
  "Description": "Kami menyusun perjalanan keluarga...",
  "Image": "https://example.test/hero.jpg",
  "CTA Label": "Pesan Sekarang",
  "CTA URL": "#contact"
}
```

Collection content:

```json
{
  "UUID": "home-faq-001",
  "Order": 1,
  "Published": true,
  "Title": "Apakah bisa reschedule?",
  "Description": "Ya, jika operasional dibatalkan karena cuaca..."
}
```

## 6. Orchestrator responsibilities

The orchestrator must:

1. validate the AI content model against the allowed layout vocabulary;
2. normalize table and field names;
3. add stable UUID, order, and published values;
4. emit CMS-compatible headers and rows;
5. reject unknown sections, fields, or duplicate header names;
6. pass the resulting tables to the existing `siteAction` flow;
7. verify that the seeded rows can be read back through the CMS endpoint.

The orchestrator must not generate CSS selectors as user data and must not duplicate
the CMS input schema compiler.

## 7. Minimum proof

The contract is proven when one generated site can:

1. store wizard answers in `profile`;
2. create the section-specific homepage tables from AI output;
3. show CMS-generated forms for their headers;
4. read the seeded rows back with their section and order;
5. update a section title and add one collection row without changing the preset.

## 8. Section manifest

The generated preset carries the table manifest that connects logical sections to
physical CMS tables:

```json
{
  "id": "homepage:faq",
  "sheetName": "homepage_faq",
  "kind": "collection",
  "variant": "collection.accordion",
  "columns": ["UUID", "Order", "Published", "Title", "Description"]
}
```

This manifest is the contract used by the later frontend transformer. It prevents
the frontend from guessing sheet names and makes section-specific tables explicit.

