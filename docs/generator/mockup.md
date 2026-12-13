# Mockup — wizard input → AI content → generated site

Status: design mockup, 2026-12-10. Not a contract. It records **what exists today** (`[now]`)
and **where we want to go** (`[proposed]`), so the landing-page structure can be decided before
code is written.

Sources of truth this mockup summarises:
`examples/rajutan/src/content/wizard.ts` (form), `orchestrator/src/answers.ts` (server facts),
`orchestrator/src/prompt.content.md` (AI contract), `orchestrator/src/homepage.ts` (blueprint),
`orchestrator/src/cms.ts` (tables), `orchestrator/src/emit.ts` + `runtime.ts` (output files).

---

## 1. INPUT — the wizard form `[now]`

Field ids are the dashed-case keys the form submits; they reach `runJob(answers)` verbatim.

### 1.1 IntroSet

| id           | type     | required | meaning                                                                          |
| ------------ | -------- | -------- | -------------------------------------------------------------------------------- |
| `web-type`   | select   | yes      | blog · ecommerce · profile · news · portfolio · gallery → server derives `model` |
| `web-name`   | text     | yes      | domain-ish name → `id` (slugged) + `site.name`                                   |
| `web-reason` | textarea | yes      | the user's reason / hero headline → `site.tagline` + richest AI signal           |
| `web-author` | text     | yes      | owner/studio name (copy material only)                                           |

### 1.2 DetailSetShop

| id               | type            | required   | meaning                                                 |
| ---------------- | --------------- | ---------- | ------------------------------------------------------- |
| `detail-product` | file (CSV/JSON) | form-gated | rows of the catalogue: `uid,title,description,imageUrl` |

Today the parsed rows are **not** used by `runJob`: they sit in `answers` but the job never turns
them into `data[]`. `[proposed]` they become the `products` table.

### 1.3 ContactSet

| id                | type                  | meaning                        |
| ----------------- | --------------------- | ------------------------------ |
| `contact-email`   | email (required gate) | footer/contact copy, CMS owner |
| `contact-company` | text                  | company / studio legal name    |
| `contact-logo`    | file (image)          | brand mark                     |

### 1.4 AddressSet

| id                  | type               | meaning      |
| ------------------- | ------------------ | ------------ |
| `address-jalan`     | textarea           | street line  |
| `address-propinsi`  | select (cascading) | province     |
| `address-kota`      | select             | city/regency |
| `address-kecamatan` | select             | district     |
| `address-kelurahan` | select             | village      |
| `address-kodepos`   | text               | postal code  |

### 1.5 ConfirmationSet

| id             | type     | meaning                                                |
| -------------- | -------- | ------------------------------------------------------ |
| `confirmation` | checkbox | must be `true`, or `validateAnswers()` rejects the job |

---

## 2. INPUT → prompt `[now]`

`composePrompt()` (`examples/rajutan/src/lib/prompt.ts`) sends the engine template plus one
`INPUT` block. Only these keys exist; the model may not invent others:

```json
{
  "model": "gallery",
  "theme": "default",
  "locale": "id",
  "editableHomepage": true,
  "data": [{ "id": "homepage_hero", "sheet": "homepage_hero" }],
  "answers": {
    "confirmation": true,
    "web-type": "gallery",
    "web-name": "uji-g70b-rajutan.com",
    "web-reason": "Galeri rajutan tangan yang merayakan ketekunan …",
    "web-author": "Uji G70",
    "contact-email": "g70@example.com",
    "contact-company": "Uji G70 Studio",
    "address-jalan": "Jl. Rajut No. 7",
    "address-kota": "Bandung",
    "address-propinsi": "Jawa Barat"
  }
}
```

The client never sends `model`, `theme`, `id`, `engine` or an endpoint: those are server-owned
(`answersToBase()`), and the model's echo of `model`/`theme` is ignored.

---

## 3. OUTPUT — the AI JSON `[now]`

Shape: `iAiSiteContent` v1 (`orchestrator/src/ai.ts`). A real answer from the g70b job, trimmed:

```json
{
  "contentSchema": 1,
  "model": "gallery",
  "theme": "default",
  "site": {
    "tagline": "Rajutan tangan dari perajin desa, dibuat dengan ketekunan dan kehangatan.",
    "seo": {
      "title": "Uji G70 Rajutan",
      "description": "Galeri rajutan tangan karya perajin desa Bandung. …",
      "keywords": ["rajutan tangan", "galeri rajutan", "perajin desa"]
    }
  },
  "pages": [
    { "id": "home", "route": "/", "content": { "main#beranda": { "content": { "…": "…" } } } },
    { "id": "karya", "route": "/karya", "content": { "main#karya": { "content": { "…": "…" } } } },
    { "id": "karya-detail", "route": "/karya/:slug", "content": { "main#karya-detail": { "content": { "…": "…" } } } },
    { "id": "tentang", "route": "/tentang", "content": { "main#tentang": { "content": { "…": "…" } } } }
  ],
  "homepage": {
    "blueprint": {
      "id": "home",
      "route": "/",
      "sections": [
        {
          "id": "hero",
          "variant": "hero.split",
          "source": { "table": "homepage:hero", "sheetName": "homepage_hero" },
          "slots": {
            "eyebrow": "Eyebrow",
            "title": "Title",
            "description": "Description",
            "media": "Image",
            "actions": { "label": "CTA Label", "url": "CTA URL" }
          }
        },
        {
          "id": "about",
          "variant": "content.image-right",
          "source": { "table": "homepage:about", "sheetName": "homepage_about" },
          "slots": { "title": "Title", "description": "Description", "media": "Image" }
        },
        {
          "id": "benefits",
          "variant": "collection.grid",
          "source": {
            "table": "homepage:benefits",
            "sheetName": "homepage_benefits",
            "filter": { "Published": true },
            "orderBy": "Order"
          },
          "slots": { "title": "Title", "description": "Description", "media": "Image" }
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
        },
        {
          "id": "cta",
          "variant": "cta.banner",
          "source": { "table": "homepage:cta", "sheetName": "homepage_cta" },
          "slots": { "title": "Title", "description": "Description", "actions": { "label": "CTA Label", "url": "CTA URL" } }
        }
      ]
    },
    "content": {
      "hero": {
        "Eyebrow": "Rajutan Tangan Bandung",
        "Title": "Setiap Helai Membawa Cerita",
        "Description": "…",
        "Image": "…",
        "CTA Label": "Lihat Karya",
        "CTA URL": "/karya"
      },
      "about": { "Title": "Tentang Uji G70", "Description": "…", "Image": "…" },
      "benefits": [
        { "Title": "Dibuat Tangan", "Description": "…" },
        { "Title": "Perajin Desa", "Description": "…" },
        { "Title": "Bahan Alami", "Description": "…" }
      ],
      "faq": [{ "Title": "Berapa lama waktu pengerjaan?", "Description": "…" }],
      "cta": {
        "Title": "Ingin Memesan atau Berdiskusi?",
        "Description": "…",
        "CTA Label": "Hubungi Kami",
        "CTA URL": "/tentang#kontak"
      }
    }
  },
  "notes": ["Tahun berdiri tidak disebutkan; tidak dikarang."]
}
```

What the model **did not** write: `id`, `model`, `theme`, `locale`, `engine`, `data[]`,
`site.name`, `site.tagline`. Those come from `answersToBase()`.

### 3.1 Gap in today's output

1. **No chrome.** Neither `pages[].content` nor the blueprint carries a `header` or `footer`
   node, although `footer` is an allowed builder. Every generated site is a body without an
   identity bar or a footer.
2. **Two sources for `/`.** `pages[0].content` (`main#beranda`) and `homepage.blueprint` both own
   route `/`; the runtime compiles the blueprint, so `main#beranda` is dead weight (and dead
   tokens).
3. **Wizard address is write-only.** `address-*`, `contact-company`, `contact-logo` reach the
   `profile` sheet but never the rendered page.

---

## 4. OUTPUT — the preset `[now]`

`assemblePreset(ai, base)` merges server facts with AI content. Shape actually shipped:

```json
{
  "presetSchema": 1,
  "id": "uji-g70b-rajutan-com",
  "model": "gallery",
  "theme": "default",
  "engine": { "range": "^0.3.3", "resolved": "0.3.3" },
  "site": { "name": "uji-g70b-rajutan.com", "locale": "id", "tagline": "…", "seo": { "…": "…" } },
  "pages": [{ "id": "home", "route": "/", "content": { "…": "…" } }, "…"],
  "homepage": { "blueprint": { "…": "…" }, "content": { "…": "…" } },
  "data": [{ "id": "homepage_hero", "sheet": "homepage_hero", "endpoint": "…", "params": { "apiKey": "…" } }],
  "wizard": { "answers": { "…": "…" }, "generatedAt": "2026-12-10T…" }
}
```

---

## 5. OUTPUT — CMS tables written `[now]`

`cmsTables(preset)` (`orchestrator/src/cms.ts`), sent to the `site` action:

| table               | layout | columns                                                                                                                                                                                                                                                                                                                                                                                                                                    | rows             |
| ------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| `profile`           | kv     | labels: `UUID, Key, Website Category, Website Address, Website Hero Copywriting, Website Author, Email Address, Company Name, Logo, Street Name, Province, City, Kecamatan, Kelurahan, Postal Code` (the CMS manifest's own list), then the read model `Slug, Name, Tagline, Theme, Locale, Model, Preset Schema, Engine Range, Engine Resolved, Generated At, SEO Title, SEO Description, SEO Keywords` — one `[value, id]` row per label | one per label    |
| `content`           | table  | `UUID, Order, Route, Title, Body`                                                                                                                                                                                                                                                                                                                                                                                                          | one per page (4) |
| `homepage_hero`     | table  | `UUID, Order, Published, Eyebrow, Title, Description, Image, CTA Label, CTA URL`                                                                                                                                                                                                                                                                                                                                                           | 1                |
| `homepage_about`    | table  | `UUID, Order, Published, Title, Description, Image`                                                                                                                                                                                                                                                                                                                                                                                        | 1                |
| `homepage_benefits` | table  | `UUID, Order, Published, Title, Description, Image`                                                                                                                                                                                                                                                                                                                                                                                        | 3                |
| `homepage_faq`      | table  | `UUID, Order, Published, Title, Description`                                                                                                                                                                                                                                                                                                                                                                                               | 3                |
| `homepage_cta`      | table  | `UUID, Order, Published, Title, Description, CTA Label, CTA URL`                                                                                                                                                                                                                                                                                                                                                                           | 1                |

---

## 6. OUTPUT — built files `[now]`

`buildApp(preset)` → `emitPlan` + `emitRuntime` → two files, deployed together:

- `index.html` — title/meta, one `<link>` per sheet, `<script type="importmap">` with the flat
  specifiers at the pinned tag, `<div id="app">`, `<script src="./app.js">`.
- `app.js` — `PRESET` (inlined JSON), compiled homepage sections, `assets.modules` keyed by
  specifier (`() => import("<cdn>/<name>.js")`), `registry.register(word, …)`, hydration.

---

## 7. Who handles what

| Stage                   | Data                                                    | Owner                | Handler                                                                     |
| ----------------------- | ------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------- |
| gates                   | `confirmation`, `web-type`, `web-name`, `contact-email` | server               | `validateAnswers()` · `orchestrator/src/answers.ts`                         |
| `model`                 | from `web-type`                                         | server               | `modelFromWebType()`                                                        |
| `id`, `site.name`       | `web-name`                                              | server               | `slug()` in `answersToBase()`                                               |
| `site.tagline`          | `web-reason`                                            | server               | `answersToBase()`                                                           |
| `theme`, `locale`       | facts, default `default`/`id`                           | server               | `answersToBase(facts)`                                                      |
| `engine`                | release pin                                             | server               | `ENGINE` in `examples/rajutan/src/lib/job.ts`                               |
| prompt                  | INPUT block                                             | client               | `composePrompt()` · `lib/prompt.ts`                                         |
| model call + retry      | raw JSON text                                           | client → Apps Script | `retryAsync(ask(…))` · `lib/ask.ts`, `orchestrator/apps-script/`            |
| AI content              | seo, pages, homepage                                    | AI                   | `parseAiContent()` · `orchestrator/src/ai.ts`                               |
| page AST rules          | pages                                                   | server validation    | `validatePages()` · `parse.ts`                                              |
| blueprint + rows        | homepage                                                | server validation    | `validateHomepageBlueprint()` / `validateHomepageContent()` · `homepage.ts` |
| preset                  | merge                                                   | server               | `assemblePreset()` · `assemble.ts`                                          |
| tables                  | CMS headers/rows                                        | server               | `cmsTables()` / `homepageTables()` · `cms.ts`, `homepage.ts`                |
| CMS project             | copy, seed, deploy, read-back                           | Apps Script          | `siteAction()` · `orchestrator/apps-script/Site.js`                         |
| assets                  | plan, emit, runtime                                     | server               | `plan()`, `emitPlan()`, `createFlatResolver()`, `emitRuntime()`             |
| hosting                 | fixed repo                                              | Apps Script          | `deploySite()` (`action: "deploy"`)                                         |
| consent/verify/transfer | CMS rows                                                | client + CMS         | `verifyCms()`, `transferOwnership()` · `lib/ask.ts`, `content/result.ts`    |

---

## 8. Proposed — complete landing page

### 8.1 Chrome as server-compiled nodes `[proposed: A]`

A new `orchestrator/src/chrome.ts` derives two nodes per page from wizard answers − no AI, no
validation of selectors:

```text
header  ← site.name, contact-logo, site nav (from pages[].route/title), CTA
footer  ← site.name/tagline, contact-email, contact-company, address-*, nav, copyright year
```

They are injected into each page's content as first/last child of `main`, or emitted as separate
`header#site-header` / `footer#site-footer` builder nodes. Deterministic, testable, and it uses
`contact-*`/`address-*` that today go nowhere.

### 8.2 Open decisions

1. **Chrome A vs B.** A = compiled (above). B = `homepage_header` / `homepage_footer` CMS tables,
   editable by the owner, new variants + columns. Recommendation: A now, B when a real owner asks.
2. **`main#beranda`.** Drop `home` from the page recipe so the blueprint is the single source, or
   keep it as the no-JS fallback?
3. **Catalogue data.** Turn `detail-product` CSV into a `products` table and `data[]` entry so
   `/karya` renders from CMS (`product-card-grid`), not static cards.
4. **Blueprint extent.** Should the blueprint grow beyond `hero/about/stats/benefits/faq/cta`
   (e.g. `gallery`, `contact`), or do those stay ordinary AI pages?

### 8.3 Logging `[proposed]`

A dev-only stage log in `job.ts`:

```text
[job] answers→base  12ms  model=gallery id=uji-g70b-rajutan-com
[job] prompt        len=14,204  data=[7]
[job] model#1       28,410ms   chars=18,902
[job] parse         issues=0
[job] assemble      pages=4 sections=5
[job] cmsTables     7 tables / 12 rows
[job] site          endpoint=…  checked=7 (0 ok)
[job] buildApp      urls=14 missing=0
[job] deploy        live=https://…
[job] verify        7/7 ok
[job] transfer      owner=…
```

Stored in `window.__jobLog` so a run can be copied out; Apps Script side keeps `Executions`.
