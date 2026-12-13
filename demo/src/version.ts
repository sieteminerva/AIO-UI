/**
 * The release the demo is running beside.
 *
 * `vite.config.ts` reads the root `package.json` and defines `__AIO_VERSION__` at build/dev
 * time, so the release pipeline (`scripts/version.mjs` → root version) is the one variable.
 * The `typeof` guard keeps Vitest (which does not run the Vite config) from throwing: a test
 * that imports the view-model simply sees the fallback.
 */
declare const __AIO_VERSION__: string;

export const AIO_VERSION = typeof __AIO_VERSION__ === "string" ? __AIO_VERSION__ : "0.0.0";
