# TASK — colour tokens

**Status:** T1–T5 **done** (b86–b94, shipped in `v0.2.6`). The open items are the **T3 taste pass**
(owner reviews colours), a **demo-page touch-up** (some components do not display correctly —
`#menu`, `#message`, …), and a picker-upward re-check when a tab is visible. This doc lives here (in
the folder that owns the token root) so the colour contract and its remaining work travel with
`packages/styles`.
**Owner direction:** the agent executes the stages; the owner then reviews each component and
points at the colour it wants changed. Do not wait for per-component approval to start the root.

## The contract (decided)

1. **One root shape.** `packages/styles/src/variables.css` is ONE `:root` of `light-dark(light,
dark)` pairs + `color-scheme: light dark`, plus a small dark branch for the three NON-colour
   tokens (`--app-page-background` gradient, `--app-shadow-soft`, `--app-shadow-elevated`) that
   `light-dark()` cannot hold. Pins: `[data-mode="light"] { color-scheme: light }`,
   `[data-mode="dark"] { color-scheme: dark }`. This is the format the generator already exports
   (`ColorThemeEngine.toCssText`) — one shape for one contract.
2. **Two brand strengths.** `--app-primary-color` / `--app-accent-color` are FILL colours.
   `--app-primary-ui` / `--app-accent-ui` are STROKE colours (borders, focus rings, icons) and
   clear WCAG 1.4.11 (3:1) on a surface. Components use `-ui` for any 1px line or glyph.
3. **Text is not decoration.** Body ink keeps a 4.5:1 floor; the generator caps the brand mix
   (`MAX_TEXT_MIX = 25`). A component must never paint body text with a fill token.
4. **No raw colour literal in a component sheet.** A chip/highlight derives from the ink it sits
   behind (`color-mix(text N%, transparent)`) so it is a visible step off ANY page. Allowed
   exceptions, marked with a comment: media overlays (modal backdrop, lightbox), data-URI masks,
   and the code-block paper/ink pair (14.7:1, deliberately theme-independent).
5. **Mode follows one attribute.** A theme package must set `data-mode` (and `color-scheme`) in
   `activate()`, or components that still have a dark block never flip.

## Next (cold start)

1. **T3 taste pass** — the palettes compile and flip, but the _taste_ is not settled; the owner
   reviews each component and points at the colour to change (Article/Table/Message first).
2. **Verify when a tab is visible**: the native picker's upward seam (`data-placement` from the
   real picker height) was only proved with the page backgrounded — re-check by opening a
   `<select>` near the viewport bottom.
3. **Demo-page touch-up, in the same pass as the taste verdict.** A palette can flip correctly and
   the page still read broken, because the host — not the tokens — is what lays a component out.
   Some components do not display correctly on the demo routes today; `#menu` and `#message` are
   the two the owner named, and the rest of the routes get audited while the pass runs. Fix the
   demo side there (route container, spacing, a sheet that never loaded), so "this component looks
   wrong" is never answered with a token change when the cause is the page.
   Nothing here is measured yet — each item closes with a screenshot or a computed-style number,
   the same proof the token rows use.

## Gate policy for this task

CSS-only edits: **no `npm run verify`** — the dev server (HMR) + a quoted measured number is the
proof. TypeScript under `examples/`: `npx tsc --noEmit -p examples/demo/tsconfig.json`. A batch
that touches a package TypeScript file, an `exports` map, or a README still runs `npm run check`.

## Landed

T1–T5 (b86–b94, `v0.2.6`): one `light-dark()` root, mode-neutral input tokens, popup as one sheet
with the control, Article/Table/Message/Tab/Carousel palettes on `--app-*`, mode-pinning theme
packages, and `colour-literals.test.ts`. Commits per batch: `git log --grep '^b8[6-9]\|^b9[0-4]'`.
