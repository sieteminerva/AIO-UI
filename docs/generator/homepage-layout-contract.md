# Homepage Layout Contract

Status: initial contract, 2026-12-08.

This document defines how AI may vary homepage presentation while remaining within
the AIO-UI vocabulary. It is the presentation half of the homepage content
contract. CMS rows contain editable values; this contract contains layout and
bindings.

The product context is important: the owner is an ordinary UMKM, craft, or village
business user who edits familiar Google Sheets rather than HTML or a page builder.
Layout is generated and protected by the preset; content values are exposed through
small, recognisable section-specific tables.

## 1. Three separate concerns

```text
Content model  → tables, headers, and editable rows
Layout blueprint → section order, variants, builders, and slots
Theme          → color and visual tokens
```

The CMS never stores arbitrary DOM selectors as user-editable data. The layout
blueprint owns the mapping from semantic slots to AIO-UI nodes.

## 2. Layout vocabulary

The initial catalogue is intentionally small:

```text
hero:       centered, split, media-right
content:    text-only, image-left, image-right
collection: grid, list, carousel, accordion
cta:        banner, centered, split
```

Each variant declares its semantic slots. Example:

```json
{
  "id": "hero.split",
  "kind": "hero",
  "slots": ["eyebrow", "title", "description", "media", "actions"]
}
```

AI may choose a variant from this catalogue. It may not invent a package, builder,
CSS selector, or module outside the validated catalogue.

## 3. Presentation blueprint

The preset records the chosen composition:

```json
{
  "id": "home",
  "route": "/",
  "sections": [
    {
      "id": "hero",
      "variant": "hero.split",
      "source": {
        "table": "homepage:hero",
        "sheetName": "homepage_hero"
      },
      "slots": {
        "eyebrow": "Eyebrow",
        "title": "Title",
        "description": "Description",
        "media": "Image",
        "actions": { "label": "CTA Label", "url": "CTA URL" }
      }
    },
    {
      "id": "faq",
      "variant": "collection.accordion",
      "source": {
        "table": "homepage:faq",
        "sheetName": "homepage_faq",
        "filter": { "Published": true },
        "orderBy": "Order"
      },
      "slots": { "title": "Title", "description": "Description" }
    }
  ]
}
```

Slot values are semantic CMS column titles. They are not field types and do not
duplicate AIO-GAS-CMS header schema.

## 4. AIO-UI AST boundary

The blueprint is compiled into the existing AIO-UI page AST. A generated node may
carry a binding or data reference:

```json
{
  "tag": "h1",
  "class": "title",
  "bind": "Title"
}
```

```json
{
  "builder": "accordion",
  "dataRef": "homepage:faq",
  "filter": { "Section": "faq" }
}
```

The compiler, not the CMS user, resolves the binding into `content` before the
renderer mounts the page. A selector may exist inside a layout implementation, but
it is an implementation detail and is never the primary key of CMS content.

### 4.1 Implemented shape (2026-12-09)

The generated site compiles and hydrates in one pass, at page load, from
`preset.homepage` (`orchestrator/src/runtime.ts`, proven by
`__test__/homepage-render.test.ts`):

1. `compileHomepage()` builds the page AST from the blueprint and the **seed copy**,
   so the first paint never waits for the network. Section roots are real tags
   (`section#hero`, `div#faq`); collection roots carry the variant builder.
2. `homepageHydrate()` reads each section's own table
   (`GET ?sheetName=<sheetName>&limit=100&apiKey=…`), drops `Published === false`,
   sorts by `Order`, and replaces the bound values in place.
3. An empty table keeps the seed copy; a failed or unauthorised read keeps the seed
   copy and logs the source. The page always renders.
4. CMS rows arrive camelCased from the header titles (`CTA Label` → `ctaLabel`), so
   the hydrator maps a bound column title to its CMS key instead of assuming one
   spelling.
5. A compiled builder node carries `isRoot: true`; the renderer builds a component
   only for a node that asked to own its element.


## 5. Variation without template lock-in

Templates are layout grammar, not finished pages. Two presets may use different
section order, variants, collection builders, and themes while sharing the same
validated vocabulary. The AI composes a preset; the orchestrator validates it.

The first proof only needs `hero.split` and `collection.accordion`. More variants
must be added only after the content model and transformer gates are green.

## 6. Validation rules

The orchestrator must reject:

- unknown layout variant;
- unknown slot for a variant;
- source table not present in the generated content model;
- slot mapped to a missing CMS column;
- collection variant without an orderable source;
- builder not present in the AIO-UI catalogue.

The layout contract is proven when the same CMS rows render under two valid layout
variants without changing the rows themselves.

