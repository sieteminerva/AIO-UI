/**
 * PARTS — the flat CDN layer, built as a mirror of the specifier graph.
 *
 * The rule (`docs/live-cdn-repo.md` §2.0): a specifier's published module is its
 * own name with the scope stripped.
 *
 *   @aio-ui/accordion                → accordion.js
 *   @aio-ui/input/dropdown           → input/dropdown.js
 *   @aio-ui/form/multistep-adapter   → form/multistep-adapter.js
 *
 * Every specifier in the repo is therefore derivable, which is what removes the
 * import map: an app needs one base string, not 85 entries.
 *
 * Sheets keep their directory depth (`css/<group>/<package>/<File>.css`) because a
 * parent component `@import`s its child's sheet by a relative path
 * (`../code-block/CodeBlock.css`); flattening them would 404 that link.
 *
 * Shared code must land in ONE chunk per package, or two imports of `@aio-ui/core`
 * would create two `ComponentRegistry` instances. `manualChunks` keys the chunk by the
 * package, and every package is also an entry, so the entry and the shared chunk merge
 * instead of duplicating.
 *
 * Output: `<out>/*.js`, `<out>/<pkg>/<sub>.js`, `<out>/css/**`, `<out>/cdn.json`.
 *
 * Usage: node scripts/build-parts.mjs [--out <dir>]
 */
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCOPE = "@aio-ui/";
const GROUPS = [
  "packages",
  "packages/components",
  "packages/modules",
  "packages/themes",
  "packages/kits",
  "packages/utilities",
  "packages/styles",
];
const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const OUT = outIndex >= 0 ? resolve(ROOT, args[outIndex + 1]) : join(ROOT, "temp", "parts");
const MINIFY = !args.includes("--no-minify");
const WORK = join(ROOT, "temp", "parts-work");
const slash = (path) => path.replace(/\\/g, "/");

/** Every publishable package directory, once. */
function dirs() {
  const found = new Set();
  for (const group of GROUPS) {
    const base = join(ROOT, group);
    if (!existsSync(base)) continue;
    if (existsSync(join(base, "package.json"))) found.add(base);
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      const dir = join(base, entry.name);
      if (entry.isDirectory() && existsSync(join(dir, "package.json"))) found.add(dir);
    }
  }
  return [...found].sort();
}

/** `@aio-ui/x/y` → `x/y`; the published module name and directory. */
const flatName = (specifier) => specifier.replace(SCOPE, "");

/**
 * Entry modules of one package: the root plus every non-CSS subpath.
 *
 * A subpath may point at `.ts` (the `development` condition) or at a built `.js`; the
 * `development` target is preferred because this layer is built from source.
 */
function entriesOf(dir) {
  const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const name = manifest.name;
  const out = [];
  const pick = (target) => {
    if (!target || typeof target !== "object") return null;
    const candidate = target.development ?? target.default ?? target.import ?? null;
    return typeof candidate === "string" ? join(dir, candidate) : null;
  };

  const rootTarget = pick(manifest.exports?.["."]) ?? (existsSync(join(dir, "index.ts")) ? join(dir, "index.ts") : null);
  if (rootTarget && existsSync(rootTarget)) out.push({ name: flatName(name), file: rootTarget });

  for (const [key, target] of Object.entries(manifest.exports ?? {})) {
    if (key === "." || key.endsWith(".css")) continue;
    const file = pick(target);
    if (file && existsSync(file)) out.push({ name: flatName(name) + key.slice(1), file });
  }
  return { name, manifest, entries: out };
}

/** `@aio-ui/x/y` for a source file, used to key the shared chunk per package. */
function ownerOf(id) {
  const path = slash(id);
  const match = /\/packages\/(?:components|modules|themes|kits|utilities|styles)\/([^/]+)\//.exec(path);
  if (match) return match[1];
  const direct = /\/packages\/([^/]+)\//.exec(path);
  return direct ? direct[1] : null;
}

const packages = dirs().map(entriesOf);
const entryMap = {};
for (const pkg of packages) for (const entry of pkg.entries) entryMap[entry.name] = entry.file;

/** Package directory name → published flat name (`cyberpunk` → `theme-cyberpunk`). */
const dirName = (dir) =>
  slash(relative(join(ROOT, "packages"), dir))
    .split("/")
    .pop();
const flatByDir = {};
for (const dir of dirs())
  flatByDir[dirName(dir)] = flatName(JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name);

// ---- 1. Entry stubs -----------------------------------------------------
rmSync(WORK, { recursive: true, force: true });
const entryFiles = {};
for (const [name, file] of Object.entries(entryMap)) {
  const stub = join(WORK, `${name}.ts`);
  mkdirSync(dirname(stub), { recursive: true });
  writeFileSync(stub, `export * from ${JSON.stringify(slash(file))};\n`, "utf8");
  entryFiles[name] = stub;
}
console.log(`[parts] ${packages.length} package(s) → ${Object.keys(entryFiles).length} entry module(s)`);

// ---- 2. Build the chunks ------------------------------------------------
const { build } = await import("vite");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

await build({
  logLevel: "silent",
  configFile: false,
  root: WORK,
  build: {
    outDir: OUT,
    emptyOutDir: false,
    minify: MINIFY,
    sourcemap: false,
    target: "es2020",
    lib: {
      entry: entryFiles,
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      output: {
        // No `manualChunks`: the bundler's own sharing keeps exactly one copy of every
        // module (two copies of `@aio-ui/core` would mean two registries), and entries stay
        // one file each. Shared code lands in `chunks/`, fetched once and cached for every
        // component the page later loads.
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});

// A `pkg-<dir>` chunk name is an internal detail; report only what the app imports.
const chunks = readdirSync(OUT, { recursive: true })
  .map((entry) => String(entry))
  .filter((entry) => entry.endsWith(".js"))
  .map(slash)
  .sort();
console.log(`[parts] wrote ${chunks.length} JS file(s) to ${slash(relative(ROOT, OUT))}`);

// Rule 2: a chunk resolves its neighbours by relative path. A bare `@aio-ui/` import
// surviving into the CDN would need an import map — the exact thing this layer removes.
//
// The source text is stripped of comments first, and the bridge between `import` and its
// string never crosses a statement boundary (`;`, quote or paren). Without both, `--no-minify`
// reported every doc comment that merely *mentions* a specifier (`path: "@aio-ui/input/dropdown"`)
// as a surviving bare import.
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const BARE =
  /(?:^|[;\s])import\s+[^;"'()]*?\bfrom\s*["']@aio-ui\/|(?:^|[;\s])import\s*["']@aio-ui\/|import\s*\(\s*["']@aio-ui\//;
const bare = chunks.filter((rel) => BARE.test(stripComments(readFileSync(join(OUT, rel), "utf8"))));
if (bare.length) {
  console.error(`[parts] FAIL — bare imports survived in ${bare.join(", ")}`);
  process.exit(1);
}

// ---- 3. Sheets keep their depth ----------------------------------------
// A sheet may link files beside it (`url("imgs/x.svg")`). The layer is built from source
// packages, so those sidecars travel with the sheet at the same relative depth; without
// them the published sheet is a list of 404s that no JS check would notice.
const SIDECAR = new Set([".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".woff", ".woff2", ".ttf", ".otf"]);

function copySheets() {
  const copied = [];
  for (const pkg of packages) {
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(path);
          continue;
        }
        const ext = extname(entry.name).toLowerCase();
        const sheet = ext === ".css";
        if (!sheet && !SIDECAR.has(ext)) continue;
        const rel = slash(relative(join(ROOT, "packages"), path));
        const target = join(OUT, "css", "packages", rel);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(path, target);
        copied.push({ pkg: pkg.name, rel: `css/packages/${rel}`, sheet });
      }
    };
    walk(pkg.dir ?? "");
  }
  return copied;
}

// `entriesOf` keeps the directory on the package record through this closure.
for (const [index, dir] of dirs().entries()) packages[index].dir = dir;
const copied = copySheets();
const sheets = copied.filter((entry) => entry.sheet).map((entry) => entry.rel);
const assets = copied.filter((entry) => !entry.sheet);
console.log(`[parts] copied ${sheets.length} stylesheet(s) and ${assets.length} asset(s) under css/packages/`);

// ---- 4. cdn.json — metadata, never routing -----------------------------
const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const fileRecord = (rel) => {
  const abs = join(OUT, rel);
  return { bytes: readFileSync(abs).length, sha256: sha256(abs) };
};

const manifest = {
  version: JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version,
  generatedAt: new Date().toISOString(),
  rule: '<specifier minus "@aio-ui/">.js, sheets under css/packages/<group>/<package>/<File>.css',
  packages: {},
  files: {},
};

for (const pkg of packages) {
  const record = { entries: {}, sheets: [], assets: [], deps: [] };
  for (const entry of pkg.entries) {
    const rel = `${entry.name}.js`;
    while (!existsSync(join(OUT, rel))) break;
    record.entries[entry.name] = rel;
  }
  for (const [key, target] of Object.entries(pkg.manifest.exports ?? {})) {
    if (!key.endsWith(".css")) continue;
    const file = typeof target === "object" ? target.default : target;
    if (typeof file !== "string") continue;
    const rel = `css/packages/${slash(relative(join(ROOT, "packages"), join(pkg.dir, file)))}`;
    if (existsSync(join(OUT, rel))) record.sheets.push(rel);
  }
  const deps = { ...(pkg.manifest.dependencies ?? {}), ...(pkg.manifest.peerDependencies ?? {}) };
  record.deps = Object.keys(deps).filter((name) => name.startsWith(SCOPE));
  record.assets = assets.filter((asset) => asset.pkg === pkg.name).map((asset) => asset.rel);
  manifest.packages[pkg.name] = record;
}

for (const rel of chunks) manifest.files[rel] = fileRecord(rel);
for (const rel of sheets) manifest.files[rel] = fileRecord(rel);
for (const asset of assets) manifest.files[asset.rel] = fileRecord(asset.rel);

writeFileSync(join(OUT, "cdn.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
const bytes = Object.values(manifest.files).reduce((sum, file) => sum + file.bytes, 0);
console.log(
  `[parts] cdn.json: ${Object.keys(manifest.packages).length} packages, ${Object.keys(manifest.files).length} files, ${(bytes / 1024 / 1024).toFixed(2)} MB`,
);
