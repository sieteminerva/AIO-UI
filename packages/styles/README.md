# Styles (`@aio-ui/styles`)

The shared stylesheet layer: the `--app-*` token system, typography, the surfaces components
share, layout primitives, and the `<i>` icon behaviour. CSS only — there is no build script and no
JavaScript, so a host links it (or lets `ensureStylesheet` request it) and every component that
reads the tokens restyles itself.

The glyph store moved out in `0.3.3` — shapes live in [`@aio-ui/icons`](../icons/README.md), this
package keeps the `<i>` sizing/ink/mask rules they hang off.

<!-- install:begin -->
## Install

Version — `0.3.2` (tag `v0.3.2`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.3.2/aio-ui-styles-0.3.2.tgz

CDN (no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.3/css/packages/styles/src/index.css`
<!-- install:end -->

## Sheets

`index.css` imports the four sheets in presentation order — tokens first, then type, then shared
component surfaces, then layout:

| Sheet            | Contents                                                              |
| ---------------- | --------------------------------------------------------------------- |
| `variables.css`  | `:root` `--app-*` tokens: colour, spacing, radius, type scale, motion |
| `typography.css` | Base type, headings, measure                                          |
| `components.css` | Surfaces more than one component draws on (focus ring, scrollbar) and the `<i>` icon base |
| `layout.css`     | Section, container and spacing composition                            |

## Token rule

Component tokens are `--<component>-*` and must derive from an `--app-*` token:

```css
--input-text-color: var(--app-text-color);
```

Never extend a component sheet to change a colour — change the `--app-*` value it inherits. That
is what makes a theme a data change instead of a fork.

## Icons

The glyphs are their own package since `0.3.3`: `@aio-ui/icons` ships `Icons.css` and
`Flags.css`, each link-only (one `mask-image` per glyph). This package keeps the behaviour they
hang off — `i.icon` sizing, ink, mask setup and the spinner's rotation in `src/components.css`.

Link both, in this order:

```css
@import "@aio-ui/styles/index.css";
@import "@aio-ui/icons/Icons.css";
@import "@aio-ui/icons/Flags.css";
```

Usage, markup, how to add a glyph and the bundler note live in
[`packages/icons/README.md`](../icons/README.md). One mark per meaning: the close affordance is
`cross` (plain and circled), never a second `close` glyph.

## When to use it

- A host that builds its own page: link the sheet and read `--app-*` in its own CSS.
- A component: do not import this package. `ensureStylesheet` requests the sheet the component
  names, and the tokens are already on `:root`.
