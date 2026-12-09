# Icons (`@aio-ui/icons`)

The glyph store of the framework. Every glyph is a real `.svg` under `imgs/`, referenced by a
relative `mask-image`, so an icon takes the colour of the text around it and needs no font file, no
sprite and no build step. The sheet is ~14 kB whatever the set grows to: the browser fetches only
the glyphs a page actually draws.

Since `0.3.3` this is its own package — **CSS only, no builder, no JavaScript**. It was carved out
of `@aio-ui/styles` because the glyph files belong to the icons, not to the token layer: `styles`
keeps the `<i>` behaviour (`src/components.css`), this package keeps the shapes.

<!-- install:begin -->
## Install

Version — `0.3.3` (tag `v0.3.3`)

    npm install https://github.com/sieteminerva/AIO-UI/raw/releases/v0.3.3/aio-ui-icons-0.3.3.tgz

CDN (no build step) — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.3/css/packages/icons/Icons.css`
<!-- install:end -->

Two sheets ship here: `Icons.css` (the glyph names) and `Flags.css` (`i.icon.us.flag`, seven
flags). A page that shows flags links both:

```css
@import "@aio-ui/styles/index.css"; /* tokens + the `<i>` behaviour */
@import "@aio-ui/icons/Icons.css";
@import "@aio-ui/icons/Flags.css";
```

The paths inside each sheet are relative, so `imgs/` and `flags/` must sit beside the sheet
wherever it is served — the tarball, `<cdn>/css/packages/icons/`, and the bundled pair
(`<cdn>/aio-ui.css` + `<cdn>/imgs/`) all carry them. `scripts/build-parts.mjs` copies those
sidecars into the flat layer and `scripts/probe-parts.mjs` fails the build when a link has no file.

**Bundlers:** keep the SVGs out of the CSS. Vite inlines assets under 4 kB by default, which turns
the links back into base64 and gives up the whole win — set `assetsInlineLimit: 0` (or take the
files with `?url`). `scripts/build-bundle.mjs` does exactly that and fails when a glyph comes back
as a `data:` URI.

## Icons

A global icon system. This sheet is storage: one rule per glyph, each a `mask-image` pointing at a
file. The behaviour behind it — `i.icon` sizing, ink, the mask setup, the spinner's rotation — is
global component styling and lives in `@aio-ui/styles` (`src/components.css`), which a page must
load before this sheet. Link the token entry point first, then this package.

### Usage

The element is `<i class="icon name"></i>`. A multi-word name is written as spaced classes, because
the sheet selects on the class chain (`i.icon.user.list`):

```html
<i class="icon user"></i> <i class="icon user list"></i>
```

Ink follows `currentColor` — colour the parent, not the glyph. Size follows `--icon-size`
(default `1rem`); set the element's `width`/`height` or override the token to rescale. The glyph is
decorative, so pair it with `aria-hidden="true"` unless the surrounding text already says it.

### Markup

The smallest usable unit, ready to copy:

```html
<i class="icon user list" aria-hidden="true"></i>
```

### Add an icon

Drop the file in `imgs/`, then add one rule — the name is the file name, dots for spaces:

```css
i.icon.print.file,
i.print.file.icon {
  mask-image: url("imgs/print-file.svg");
  display: inline-block;
  color: currentColor;
}
```

`__tests__/icons.test.ts` in the package fails when a `url()` has no file, when a file is never
referenced, or when a rule goes back to a `data:` URI.

### Built with it

The builders already use these classes, so a component that needs an icon takes a name, not a URL.
Each of these packages declares `@aio-ui/icons` as an install edge, so `npm install` puts the
sheets on disk; the host links them once.

| Component           | How it uses the set                                        |
| ------------------- | ---------------------------------------------------------- |
| Article             | `icon arrow left`, `icon display list`                     |
| Form / FormMessages | `icon checkmark`, `icon arrow right`, `icon error`         |
| Header              | `config.icon` (the builder appends `icon`)                 |
| Menu                | `icon arrow right` for a branch                            |
| Input               | FileUploader, InputControls, InputPicker buttons           |
| Grid                | `icon cross`, `icon arrow left`, `icon arrow right`        |
| Message             | `notification icon`, `cross circle icon`                   |
| Table               | `icon: "edit"`, `"trash"`, `"plus square"`, `"arrow left"` |

### Sources

- sheet — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.3/css/packages/icons/Icons.css`
- flags — `.../css/packages/icons/Flags.css`
- glyphs — `.../css/packages/icons/imgs/<name>.svg`
- behaviour — `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v0.3.3/css/packages/styles/src/components.css`

The `@aio-ui/styles` README covers the token system and the four sheets that stayed there.
