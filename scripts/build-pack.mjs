#!/usr/bin/env node
/**
 * Publish preparation for the workspace packages.
 *
 * Turns every package under `packages/**` into something a consumer can install:
 *
 * - a `tsconfig.build.json` that emits JS + `.d.ts` into `dist/`, mirroring the source
 *   tree — mirroring is mandatory because each `exports` subpath names one file, so a
 *   bundler would flatten the tree and break `@aio-ui/<pkg>/<Subpath>`;
 * - `exports` rewritten to *conditions* instead of replaced:
 *   `development` → source (Vite dev keeps reading `.ts` ⇒ HMR), `types` → `dist/*.d.ts`,
 *   `default` → `dist/*.js`. CSS entries are left alone: they are shipped as files, not
 *   compiled, and `files` already includes `*.css`;
 * - `build` + `prepublishOnly` scripts and `dist` added to `files`.
 *
 * `tsc` and not tsup/rollup, for the same reason: one file in, one file out, plus types.
 *
 * Usage:
 *   node scripts/build-pack.mjs            # report what would change
 *   node scripts/build-pack.mjs --apply    # write the changes
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APPLY = process.argv.includes("--apply");
const GROUPS = ["packages", "packages/components", "packages/modules", "packages/themes", "packages/kits"];

/** Every directory that carries a `package.json`, skipping the examples. */
function packageDirs() {
  const dirs = [];
  for (const group of GROUPS) {
    const base = join(ROOT, group);
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = join(base, entry.name);
      if (existsSync(join(dir, "package.json"))) dirs.push(dir);
    }
  }
  return dirs;
}

/** Reads a package manifest. */
function readManifest(dir) {
  return JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
}

/** The source path of an `exports` value, whatever shape it is in. */
function sourcePathOf(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return value.development ?? value.default ?? null;
  return null;
}

/**
 * Where the package's sources live relative to the package root.
 *
 * @returns `"src"` for packages that keep sources in `src/`, `"."` for flat ones,
 * `null` when the package ships no TypeScript at all.
 * @summary It decides `rootDir` *and* how an `exports` target maps into `dist/`:
 * `./src/helper.ts` → `helper.js`, `./Input.ts` → `Input.js`.
 */
function sourceRoot(manifest) {
  const targets = Object.values(manifest.exports ?? {})
    .map(sourcePathOf)
    .filter(Boolean);
  const tsTargets = targets.filter((value) => value.endsWith(".ts"));
  if (!tsTargets.length) return null;
  return tsTargets.every((value) => value.startsWith("./src/")) ? "src" : ".";
}

/**
 * Builds an `exports` map for a package that has none.
 *
 * @param dir - Package directory.
 * @returns Subpath → source file, covering root-level modules and stylesheets.
 * @summary Most components are *flat*: they were resolved by file name, so they never
 * needed a map. A published package does need one — without `exports` the consumer gets an
 * `ERR_PACKAGE_PATH_NOT_EXPORTED` — so the map is derived from the files that are actually
 * there instead of being invented.
 */
function synthesiseExports(dir) {
  const map = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (entry.name === "package.json" || entry.name.startsWith("tsconfig")) continue;
    const ts = /^(.+)\.ts$/.exec(entry.name);
    if (ts) {
      map[`./${ts[1]}`] = `./${entry.name}`;
      if (ts[1] === "index") map["."] = `./${entry.name}`;
      continue;
    }
    if (/\.css$/.test(entry.name)) map[`./${entry.name}`] = `./${entry.name}`;
  }
  return map;
}

/** Turns `./src/helper.ts` (root `src`) into `helper.js`, `./Input.ts` into `Input.js`. */
function distTarget(packagePath, root) {
  const relative = packagePath.replace(/^\.\//, "");
  const stripped = root === "src" ? relative.replace(/^src\//, "") : relative;
  const base = stripped.replace(/\.tsx?$/, "");
  return { types: `./dist/${base}.d.ts`, default: `./dist/${base}.js` };
}

/** The file an `exports` value points at, whatever shape it is in. */
function fileOf(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return value.default ?? null;
  return null;
}

/** Whether an `exports` value names a stylesheet. */
function isStylesheet(value) {
  const file = fileOf(value);
  return typeof file === "string" && file.endsWith(".css");
}

/** Conditional form of one `exports` value. */
function conditional(packagePath, root) {
  const path = typeof packagePath === "string" ? packagePath : fileOf(packagePath);
  if (typeof path !== "string" || !path.endsWith(".ts")) return packagePath; // CSS and friends ship as files
  const { types, default: js } = distTarget(path, root);

  // Already prepared: keep it, so re-running is a no-op.
  return { development: path, types, default: js };
}

/**
 * Writes the declaration file that answers one stylesheet subpath.
 *
 * @param dir - Package root.
 * @param cssPath - Exported path of the sheet, as written in `exports` (`./X.css`).
 * @returns Whether the file had to be (re)written.
 * @summary A consumer's TypeScript refuses `import "@aio-ui/accordion/Accordion.css"` with
 * TS2882 ("Cannot find module or type declarations for side-effect import") unless the
 * package answers that specifier with a declaration. The sibling `X.css.d.ts` is that
 * answer: the `exports` object names it under `types`, so no ambient `declare module "*.css"`
 * is needed in the consumer at all — and it cannot leak into a program that never imports it.
 */
function ensureCssDeclaration(dir, cssPath) {
  const sheet = join(dir, cssPath.replace(/^\.\//, ""));
  const declaration = `${sheet}.d.ts`;
  const content = `/**
 * \`${posix.basename(cssPath)}\` — a stylesheet: import it for its side effect.
 *
 * Generated by \`scripts/build-pack.mjs\`. The package's \`exports\` map points its \`types\`
 * condition here, which is what lets a consumer's TypeScript accept
 * \`import "${cssPath}";\` without an ambient \`*.css\` declaration of its own.
 */
export {};
`;
  if (existsSync(declaration) && readFileSync(declaration, "utf8") === content) return false;
  if (!APPLY) return true;
  writeFileSync(declaration, content);
  return true;
}

/**
 * Whether `files` already ships one file.
 *
 * Only the shapes the packages actually write are understood: an exact path, a directory
 * (its contents ride along) or one `*.<ext>` glob.
 */
function shipsFile(files, relative) {
  return files.some((entry) => {
    const value = String(entry).replace(/^\.?\//, "");
    if (value === relative) return true;
    if (value.startsWith("*.")) return !relative.includes("/") && relative.endsWith(value.slice(1));
    if (value.includes("*")) return false;
    return relative.startsWith(`${value.replace(/\/$/, "")}/`);
  });
}

/**
 * Rewrites every stylesheet `exports` entry to name its declaration, and keeps that
 * declaration inside `files`.
 *
 * @param manifest - Package manifest, mutated in place.
 * @param dir - Package root.
 * @returns One entry per subpath that needed a declaration or a conditional form.
 * @summary Runs before the TS pass, because a stylesheet entry is already a finished
 * `{ types, default }` object and must not be mistaken for a half-prepared TypeScript one.
 * A declaration left out of `files` never reaches the tarball, and the consumer's
 * TypeScript then answers the subpath with TS2882 — the exact error the `types` condition
 * exists to prevent (`@aio-ui/icons` shipped that way).
 */
function prepareCssExports(manifest, dir) {
  const changes = [];
  const next = {};
  const declarations = [];

  for (const [subpath, value] of Object.entries(manifest.exports ?? {})) {
    if (!isStylesheet(value)) {
      next[subpath] = value;
      continue;
    }
    const file = fileOf(value);
    const rewritten = typeof value !== "object";
    if (ensureCssDeclaration(dir, file) || rewritten) changes.push(`${subpath}: css→conditional`);
    // `./X.css` → `X.css.d.ts`: the path `files` has to cover.
    declarations.push(`${file.replace(/^\.\//, "")}.d.ts`);
    next[subpath] = { types: `${file}.d.ts`, default: file };
  }

  manifest.exports = next;

  // One root glob covers every root-level sheet; a nested declaration is named exactly,
  // because a glob never reaches into a folder.
  const files = manifest.files ?? [];
  const missing = [...new Set(declarations.filter((declaration) => !shipsFile(files, declaration)))];
  if (missing.length) {
    const added = [...new Set(missing.map((declaration) => (declaration.includes("/") ? declaration : "*.css.d.ts")))];
    manifest.files = [...files, ...added.filter((entry) => !files.includes(entry))];
    changes.push(`files+${added.join(",")}`);
  }

  return changes;
}

/** Whether an `exports` value is already conditional. */
function isConditional(value) {
  return value && typeof value === "object" && "development" in value;
}

/** The build config for one package. */
function buildConfig(root, extendsPath, name) {
  return {
    "//": "Generated by scripts/build-pack.mjs — one file in, one file out, plus types.",
    extends: extendsPath,
    compilerOptions: {
      noEmit: false,
      // Only meaningful for no-emit builds; must be off to emit.
      allowImportingTsExtensions: false,
      declaration: true,
      declarationMap: true,
      sourceMap: true,
      outDir: "./dist",
      rootDir: root === "src" ? "./src" : ".",
      // A package that is part of a type-level cycle (`message` → `form` → `message`) would
      // otherwise resolve its own name through `exports` → `dist/*.d.ts` and then treat that
      // output as an input (TS5055). Pointing the package at itself keeps the cycle on
      // sources. The bare specifier is mapped too: now that consumers import the curated
      // root barrel, the cycle comes back through `@aio-ui/<name>`, not just a subpath.
      paths: {
        [name]: [root === "src" ? "./src/index.ts" : "./index.ts"],
        [`${name}/*`]: [root === "src" ? "./src/*" : "./*"],
      },
      // `types` is intentionally inherited from the base config: `vite/client` is what
      // declares `import.meta.env` and `*.css` side-effect imports, and dropping it made
      // those two fail as soon as the package was compiled for real.
    },
    include: root === "src" ? ["src"] : ["**/*.ts"],
    // `dist/**` and not `dist`: the emitted `.d.ts` must never be treated as an input, or
    // tsc refuses with TS5055 ("would overwrite input file") on the second build.
    exclude: ["dist/**", "**/__tests__/**", "node_modules"],
  };
}

/** Path to the shared config, as seen from one package (`../` or `../../`). */
function extendsBaseFrom(dir) {
  const depth = posix.relative(pathToPosix(ROOT), pathToPosix(dir)).split("/").length;
  return `${"../".repeat(depth)}tsconfig.base.json`;
}

/** Windows paths to POSIX so `exports`-style logic can be reused on both. */
function pathToPosix(value) {
  return value.split("\\").join("/");
}

const report = [];

for (const dir of packageDirs()) {
  const manifest = readManifest(dir);
  const name = manifest.name;

  // A flat component has no map to rewrite; derive one from its files first.
  if (!manifest.exports || !Object.keys(manifest.exports).length) {
    manifest.exports = synthesiseExports(dir);
  }

  // Every stylesheet the package ships must be reachable: hosts import them by specifier
  // (`@aio-ui/article/Article.css`), and a missing export is a hard resolution error.
  const added = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".css")) continue;
    const key = `./${entry.name}`;
    if (manifest.exports[key] === undefined) added.push(key);
  }
  for (const key of added) manifest.exports[key] = key;

  // A stylesheet entry becomes `{ types, default }`: the declaration is what a consumer's
  // TypeScript reads, the sheet is still what the runtime gets.
  const cssChanges = prepareCssExports(manifest, dir);

  const root = sourceRoot(manifest);

  if (!root) {
    // A CSS-only package (`@aio-ui/styles`) has nothing to compile, but its sheets still
    // need the same declarations — otherwise every consumer of `@aio-ui/styles` repeats
    // the ambient `declare module "*.css"` this package exists to avoid.
    report.push(`${name}: skip (no TypeScript export)${cssChanges.length ? ", css declarations" : ""}`);
    if (APPLY) writeFileSync(join(dir, "package.json"), JSON.stringify(manifest, null, 2) + "\n");
    continue;
  }

  const changes = [];
  const nextExports = {};
  let rewrote = false;

  for (const [subpath, value] of Object.entries(manifest.exports ?? {})) {
    if (isConditional(value) || isStylesheet(value)) {
      nextExports[subpath] = value;
      continue;
    }
    const prepared = conditional(value, root);
    if (typeof prepared === "object") rewrote = true;
    nextExports[subpath] = prepared;
  }

  if (rewrote) changes.push("exports→conditional");
  if (cssChanges.length) changes.push("css→conditional");

  const nextFiles = new Set(manifest.files ?? []);
  if (!nextFiles.has("dist")) {
    // `dist` first: it is the runtime path, the sources ride along for debugging.
    manifest.files = ["dist", ...nextFiles];
    changes.push("files+dist");
  }

  const scripts = manifest.scripts ?? {};
  if (scripts.build !== "tsc -p tsconfig.build.json") changes.push("scripts.build");
  if (scripts.prepublishOnly !== "npm run build") changes.push("prepublishOnly");

  const configPath = join(dir, "tsconfig.build.json");
  if (!existsSync(configPath)) changes.push("tsconfig.build.json");

  report.push(changes.length ? `${name}: ${changes.join(", ")}` : `${name}: ok`);

  if (!APPLY) continue;

  manifest.exports = nextExports;
  manifest.scripts = {
    ...scripts,
    build: "tsc -p tsconfig.build.json",
    prepublishOnly: "npm run build",
  };
  // The config is always rewritten: it is generated, and a stale one is worse than none.
  writeFileSync(join(dir, "package.json"), JSON.stringify(manifest, null, 2) + "\n");
  writeFileSync(configPath, JSON.stringify(buildConfig(root, extendsBaseFrom(dir), name), null, 2) + "\n");
}

console.log(report.join("\n"));
console.log(APPLY ? "\napplied" : "\ndry run — pass --apply to write");

if (process.argv.includes("--build")) buildInOrder();

/**
 * Copies every stylesheet into `dist`, mirroring its path.
 *
 * @param dir - Package root.
 * @summary Some modules import their own sheet (`Animations.ts` does), and the emitted
 * JS keeps that relative specifier — without the copy, the built package would reference a
 * file that only exists in the source tree.
 */
/**
 * Rewrites relative specifiers in emitted JS so they name the file they mean.
 *
 * `tsc` copies a specifier verbatim, and the sources are written for a bundler
 * (`moduleResolution: bundler`), so `export { X } from "./X"` is emitted as `"./X"` with no
 * extension. A bundler resolves that; **Node and the browser do not** — Node fails with
 * `ERR_MODULE_NOT_FOUND`, and an import map does no extension guessing at all, so every
 * `@aio-ui/*` URL pointed at a barrel that imports another file would 404 in the browser.
 * That is the whole build-free story, so the build has to fix it.
 *
 * Only the emitted JS is touched: sources stay bundler-friendly, and `.d.ts` keeps its
 * extensionless specifiers (TypeScript resolves those itself).
 */
function emitRelativeExtensions(distRoot) {
  if (!existsSync(distRoot)) return;

  const SPECIFIER = /(from\s*|import\s*\(\s*)(["'])(\.\.?\/[^"']+)\2/g;
  // A stylesheet import is a bundler instruction; a browser will reject `text/css` as a
  // module. CSS ships as files and hosts link it (see `BASE_STYLES` + the plan's per-
  // component `styles`), so the published JS must not import it.
  const CSS_SIDE_EFFECT = /^\s*import\s+["'][^"']+\.css["'];?\s*$/gm;

  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.endsWith(".js")) continue;

      const before = readFileSync(full, "utf8");
      const after = before.replace(CSS_SIDE_EFFECT, "").replace(SPECIFIER, (whole, lead, quote, target) => {
        // Already a real file extension — leave it alone. A dotted basename
        // (`Input.FormAdapter`) is NOT an extension; testing for "a dot" here
        // silently skipped every module whose name contains a period.
        if (/\.(?:[cm]?js|json|css)$/i.test(target)) return whole;
        // The emitted file is always the `.js` next to the source: verify, then point at it.
        const candidate = join(dirname(full), `${target}.js`);
        if (existsSync(candidate)) return `${lead}${quote}${target}.js${quote}`;
        // A folder import (`./Registry` for `Registry/index.ts`) has to name the file too:
        // Node refuses directory imports, and a browser import map cannot infer `index.js`.
        const folder = join(dirname(full), target, "index.js");
        return existsSync(folder) ? `${lead}${quote}${target}/index.js${quote}` : whole;
      });

      if (after !== before) writeFileSync(full, after);
    }
  };

  walk(distRoot);
}

function copyStylesheets(dir) {
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.name === "dist" || entry.name === "node_modules") continue;
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!entry.name.endsWith(".css")) continue;
      const relative = full.slice(dir.length + 1);
      const target = join(dir, "dist", relative);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(full, target);
    }
  };
  walk(dir);
}

/**
 * Builds every package, dependencies first.
 *
 * @summary Order is not cosmetic here: a package's `exports` point at `dist/*.d.ts`, so a
 * dependent cannot typecheck until its dependency has emitted. `npm run build --workspaces`
 * does not order by peer (which is what the internal edges are now), so the sort is done
 * here — alphabetical-first was enough to fail `form` before `message`.
 */
function buildInOrder() {
  const packages = packageDirs()
    .map((dir) => {
      const manifest = readManifest(dir);
      const local = [...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.peerDependencies ?? {})].filter(
        (dep) => dep.startsWith("@aio-ui/"),
      );
      return { dir, name: manifest.name, local, hasBuild: Boolean(manifest.scripts?.build) };
    })
    .filter((entry) => entry.hasBuild);

  const byName = new Map(packages.map((entry) => [entry.name, entry]));
  const ordered = [];
  const visiting = new Set();

  const visit = (entry) => {
    if (ordered.includes(entry) || visiting.has(entry.name)) return;
    visiting.add(entry.name);
    for (const dep of entry.local) {
      const target = byName.get(dep);
      if (target) visit(target);
    }
    visiting.delete(entry.name);
    ordered.push(entry);
  };

  for (const entry of packages) visit(entry);

  const compile = (entry) => {
    copyStylesheets(entry.dir);
    const result = spawnSync(
      process.execPath,
      [join(ROOT, "node_modules", "typescript", "bin", "tsc"), "-p", "tsconfig.build.json"],
      {
        cwd: entry.dir,
        encoding: "utf8",
        shell: false,
      },
    );
    if (result.status !== 0) return (result.stdout || "") + (result.stderr || "");
    emitRelativeExtensions(join(entry.dir, "dist"));
    return null;
  };

  const failures = new Map();
  for (const entry of ordered) {
    const error = compile(entry);
    if (error) failures.set(entry.name, { entry, error });
  }

  // `form` and `message` are a declared type-level cycle, so the topological sort has to
  // break the loop somewhere and one of the two may compile before the other has emitted
  // `dist`. One retry costs nothing and is honest about the cycle, instead of pretending
  // the order is acyclic.
  if (failures.size) {
    for (const [name, { entry }] of [...failures]) {
      const error = compile(entry);
      if (!error) failures.delete(name);
    }
  }

  let failed = 0;
  for (const { entry, error } of failures.values()) {
    failed += 1;
    console.log(`\nFAIL ${entry.name}\n${error}`);
  }

  console.log(failed ? `\n${failed} package(s) failed` : `\nbuilt ${ordered.length} package(s)`);
  if (failed) process.exitCode = 1;
}
