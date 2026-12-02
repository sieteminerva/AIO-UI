# Footer (`@aio-ui/footer`)

A page footer: an auto-fitted grid of brand / contact / navigation columns, an optional row of
social icon links, then a copyright line separated by a hairline. The column count is not
configured — `auto-fit` fits as many ~14rem columns as the width allows and wraps the rest.
`appearance` (`default` · `simple` · `formal` · `details`) changes the layout without changing the
payload.

**The builder is an element factory.** It assembles the markup below, and `Footer.css` only
targets those classes and tokens. The CSS therefore behaves like a plain CSS library: the same
nesting and class names written by hand are styled identically. Customise it by overriding a
selector, or retheme it without touching markup by redeclaring a `--app-*` token on an ancestor
(or one `--footer-*` token for this component only).

<!-- install:begin -->

## Install

Version — `0.3.0` (tag `v0.3.0`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.3.0/aio-ui-footer-0.3.0.tgz

CDN (ES module, no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.0/packages/components/footer/dist/index.js`
Stylesheet — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.0/packages/components/footer/dist/Footer.css`

<!-- install:end -->

## Payload

```ts
{
  logo: "/brand.svg",
  title: "AIO",
  description: "Automating Input Output",
  contacts: [{ icon: "inbox", value: "halo@aio.dev" }],
  navigations: {
    Product: [{ label: "Docs", href: "#docs" }],
  },
  socials: [{ icon: "github logo", label: "GitHub", href: "https://github.com/aio" }],
  copyright: "© {year} {company}",
}
```

A footer without `columns[]` falls back to the flat shape (`logo`, `title`, `description`,
`contacts`), so a single brand column needs no array of one. `columns[]` entries may carry
`logo`, `title`, `description` and `contacts`; anything absent is not rendered.

`navigations` is a directory — `{ "Group name": links[] }` — and each group becomes one extra
link column titled after its key. `socials` is one icon-link row (`icon`, `label` used as
`aria-label`, `href`/`value`). `copyright` accepts `{year}` and `{company}` placeholders;
`company` is the flat fallback for the company name.

## Config

| Option         | Default      | Meaning                                                 |
| -------------- | ------------ | ------------------------------------------------------- |
| `useInfo`      | `true`       | Render the column rows                                  |
| `useCopyright` | `true`       | Render the bottom row                                   |
| `appearance`   | `"default"`  | `default` · `simple` · `formal` · `details` (see below) |
| `selectors`    | see defaults | Per-key tag/class override                              |
| `themeId`      | `"default"`  | Passed through to the theme                             |

`appearance` is written as `data-appearance` on the root and decides **which blocks render** as
well as the layout — matching four reference formats:

| Appearance | Shows                                                                | Layout                |
| ---------- | -------------------------------------------------------------------- | --------------------- |
| `simple`   | socials, horizontal nav, copyright                                   | centred               |
| `default`  | company + tagline, socials, copyright + nav in the bottom bar        | centred               |
| `formal`   | logo, navigation groups, contacts, socials, copyright                | left-aligned, divided |
| `details`  | everything: brand (logo/title/description/contacts), groups, socials | full directory        |

## Nodes

| Key                            | Default tag | Class / note    |
| ------------------------------ | ----------- | --------------- | --- | ------------------- | ----- | ------------ |
| `@footer`                      | `footer`    | `footer`        |     | `@footer>brand`     | `div` | `brand`      |
| `@footer>brand>header`         | `h2`        | `header`        |
| `@footer>brand>desc`           | `p`         | `desc`          |     | `@footer>row`       | `div` | `row`        |
| `@footer>row>column`           | `div`       | `column`        |
| `@footer>row>column>logo`      | `img`       | `logo`          |
| `@footer>row>column>header`    | `h2`        | `header`        |
| `@footer>row>column>desc`      | `p`         | `desc`          |
| `@footer>row>column>list`      | `ul`        | `unstyled-list` |
| `@footer>row>column>list>item` | `li`        | `item`          |
| `@footer>socials`              | `div`       | `socials`       |
| `@footer>socials>item`         | `a`         | `social`        |     | `@footer>nav`       | `nav` | `nav`        |
| `@footer>nav>item`             | `a`         | `nav-link`      |     | `@footer>copyright` | `div` | `row bottom` |

### Structure

Optional parts are not appended, so a column may hold only a logo, only actions, or any mix.

```html
<footer class="footer" data-appearance="default">
  <div class="row">
    <div class="column">
      <img class="logo" src="/brand.svg" alt="AIO" />
      <h2 class="header">Product</h2>
      <p class="desc">Built for teams</p>
      <ul class="unstyled-list">
        <li class="item"><a href="#docs">Docs</a></li>
      </ul>
    </div>
  </div>
  <div class="socials">
    <a class="social" href="https://github.com/aio" aria-label="GitHub"><i class="github logo icon"></i></a>
  </div>
  <div class="row bottom">
    <p>© 2026 AIO</p>
  </div>
</footer>
```

## Tokens

Declared once on `:root, [data-theme]` in `Footer.css`, each deriving from an app token with a
literal fallback. Redeclare a `--footer-*` token on an ancestor to retheme this component alone.

| Token                    | Derives from                     | Used for                       |
| ------------------------ | -------------------------------- | ------------------------------ |
| `--footer-gap`           | `--app-gap`                      | Row and column gaps            |
| `--footer-margin-top`    | `--app-margin-layout`            | Space above the footer         |
| `--footer-background`    | `--app-surface-background-color` | Footer surface                 |
| `--footer-text-color`    | `--app-text-color`               | Base text colour               |
| `--footer-border-color`  | `--app-border-color`             | Frame and copyright hairline   |
| `--footer-radius`        | `--app-component-border-radius`  | Frame corner radius            |
| `--footer-heading-color` | `--app-text-heading-color`       | Column headers                 |
| `--footer-muted-color`   | `--app-text-accent-color`        | Descriptions, links, copyright |
| `--footer-accent-color`  | `--app-primary-color`            | Link hover / focus             |

## Wiring checklist

1. Add `"footer"` to `iBuilderRegistry` in `packages/core/src/types/registry.ts`.
2. Add a loader for `@aio-ui/footer/Footer` to the host's asset map.
3. Add a `stylesheet` loader for `@aio-ui/footer/Footer.css`.
4. List it in the host's route plan: `registerModule(components, [{ route, components: ["footer"] }])`.
