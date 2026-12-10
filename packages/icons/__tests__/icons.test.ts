import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The icon channel: `Icons.css` links, it does not inline.
 *
 * The sheet is published as its own package (`@aio-ui/icons/Icons.css`, and therefore its own
 * CDN path), so its relative `url("imgs/…")` is the whole contract — one missing sibling 404s
 * silently and the glyph simply never draws. These assertions are the only thing standing
 * between a renamed export and a blank icon in production.
 */
const DIR = join(process.cwd(), "packages/icons");
const sheet = readFileSync(join(DIR, "Icons.css"), "utf8");
const flags = readFileSync(join(DIR, "Flags.css"), "utf8");
const files = readdirSync(join(DIR, "imgs")).filter((name) => name.endsWith(".svg")).sort();
const flagFiles = readdirSync(join(DIR, "flags")).filter((name) => name.endsWith(".svg")).sort();

const linked = Object.keys(Object.fromEntries([...sheet.matchAll(/url\("imgs\/([\w-]+\.svg)"\)/g)].map((m) => [m[1], true]))).sort();
const flagLinks = Object.keys(Object.fromEntries([...flags.matchAll(/url\("flags\/([\w-]+\.svg)"\)/g)].map((m) => [m[1], true]))).sort();

describe("the icon channel links, and every link resolves", () => {
  it("never inlines a glyph", () => {
    expect(sheet).not.toMatch(/data:image/);
  });

  it("points every rule at a file that ships beside it", () => {
    expect(linked.length).toBeGreaterThan(100);
    expect(files.filter((name) => !linked.includes(name))).toEqual([]);
  });

  it("leaves no file unreferenced", () => {
    expect(linked.filter((name) => !files.includes(name))).toEqual([]);
  });

  it("gives every file the namespace an image document needs", () => {
    // A mask source is parsed as its own image document, not as markup in the page: without
    // `xmlns` the parser rejects it and the glyph draws nothing at all — two files shipped
    // that way and `hamburger` / `display list` were simply invisible.
    const broken = files.filter((name) => {
      const svg = readFileSync(join(DIR, "imgs", name), "utf8");
      return !svg.includes('xmlns="http://www.w3.org/2000/svg"');
    });

    expect(broken).toEqual([]);
  });

  it("paints every glyph opaque — a mask reads alpha, not colour", () => {
    // The `<i>` is painted with `background-color: currentColor` and the file is used as an
    // alpha mask, so a translucent stroke anywhere in the file comes out as a translucent
    // icon. Colour never matters; full alpha is the contract.
    const faint = files.filter((name) =>
      /rgba\(|opacity=|fill-opacity|stroke-opacity/.test(readFileSync(join(DIR, "imgs", name), "utf8")),
    );

    expect(faint).toEqual([]);
  });

  it("declares no behaviour of its own — the `<i>` base lives in `styles`", () => {
    // The channel is storage: links only. Size, ink, mask setup and the spinner's rotation
    // are global component styling in `@aio-ui/styles`, so a page that links that package
    // first has them, and this sheet stays one `url()` per glyph.
    expect(sheet).not.toMatch(/^i\.icon\s*\{/m);
    expect(sheet).not.toMatch(/@keyframes/);

    const base = readFileSync(join(process.cwd(), "packages/styles/src/components.css"), "utf8");
    expect(base).toMatch(/^i\.icon\s*\{/m);
    expect(base).toMatch(/mask-size: contain/);
    expect(base).toMatch(/@keyframes coreSpinLoop/);
  });

  it("keeps the flag channel on the same contract", () => {
    expect(flags).not.toMatch(/data:image/);
    expect(flagLinks.length).toBe(7);
    expect(flagLinks).toEqual(flagFiles);
  });

  it("is packaged and exported, which is what gives it a CDN path", () => {
    const manifest = JSON.parse(readFileSync(join(DIR, "package.json"), "utf8"));

    // jsDelivr serves the tarball contents: a folder left out of `files` never reaches it,
    // and a glyph left out of `files` is a 404 the sheet cannot see.
    expect(manifest.name).toBe("@aio-ui/icons");
    expect(manifest.files).toEqual(expect.arrayContaining(["Icons.css", "Flags.css", "imgs", "flags"]));
    expect(manifest.exports["./Icons.css"].default).toBe("./Icons.css");
    expect(manifest.exports["./Flags.css"].default).toBe("./Flags.css");
  });

  it("ships the declaration every stylesheet export points `types` at", () => {
    // A `types` condition naming a file the tarball does not carry is the same as no
    // declaration at all — the consumer keeps its `// @ts-ignore`. `v0.3.3` shipped that
    // way: `files` listed the two sheets and never the `*.css.d.ts` beside them.
    const manifest = JSON.parse(readFileSync(join(DIR, "package.json"), "utf8"));
    const entries: string[] = manifest.files;

    for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
      const declaration = (target as { types: string }).types.replace(/^\.\//, "");
      const shipped = entries.some(
        (entry) => entry === declaration || (entry === "*.css.d.ts" && !declaration.includes("/")),
      );

      expect(shipped, `${subpath} → ${declaration}`).toBe(true);
    }
  });

  it("left `@aio-ui/styles` completely — one package, one door", () => {
    // The split is only real if the old door is gone: an app that links `styles/index.css`
    // alone must not keep getting half the channel from an `@import`.
    const styles = JSON.parse(readFileSync(join(process.cwd(), "packages/styles/package.json"), "utf8"));
    expect(styles.exports["./icons.css"]).toBeUndefined();
    expect(styles.files).not.toContain("icons");

    const entry = readFileSync(join(process.cwd(), "packages/styles/src/index.css"), "utf8");
    expect(entry).not.toMatch(/icons\.css/);
    expect(entry).not.toMatch(/flags\.css/);
  });
});
