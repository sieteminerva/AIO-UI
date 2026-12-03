import { describe, expect, it } from "vitest";

import { installOf } from "../pages/Kitchen/Kitchen.model";
import { DEMO } from "../manifest";
import { AIO_VERSION } from "../version";

/**
 * The Usage tab prints install addresses, and the `.tgz` shape is a public contract:
 * `<releases>/download/v<version>/aio-ui-<package>-<version>.tgz`. The version comes from the
 * root `package.json` through Vite's `define`, so this test pins the *format* and reads the
 * same `AIO_VERSION` the page does — a release bump moves both.
 */
describe("install addresses", () => {
  const entry = DEMO.find((row) => row.name === "menu")!;
  const view = installOf(entry);

  it("points the .tgz at the tag-pinned release asset", () => {
    expect(view.version).toBe(AIO_VERSION);
    expect(view.tgz).toBe(
      `https://github.com/sieteminerva/AIO-UI/releases/download/v${AIO_VERSION}/aio-ui-menu-${AIO_VERSION}.tgz`,
    );
  });

  it("points the CDN at the component's dist entry and sheet", () => {
    expect(view.cdn).toBe(
      `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v${AIO_VERSION}/packages/components/menu/dist/index.js`,
    );
    expect(view.css).toBe(
      `https://cdn.jsdelivr.net/gh/sieteminerva/AIO-UI@v${AIO_VERSION}/packages/components/menu/dist/Menu.css`,
    );
  });

  it("keeps a hyphenated package name intact", () => {
    const fab = DEMO.find((row) => row.name === "fab-menu")!;
    expect(installOf(fab).tgz).toMatch(/aio-ui-fab-menu-[\d.]+\.tgz$/);
  });
});
