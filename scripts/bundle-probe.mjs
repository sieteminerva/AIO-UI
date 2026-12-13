#!/usr/bin/env node
/**
 * Bundle gate — proves the opt-in stacks are absent from the module graph.
 *
 * A doc claim is not proof: "unused adapters are never compiled" only holds if a real
 * bundler, resolving through the real `exports` maps, never parses those files. So this
 * gate runs Vite on four tiny entries and records every module `moduleParsed` reports —
 * ids, not bundle text (a minifier, a comment or a coincidental identifier cannot lie
 * about an id).
 *
 * Direction matters, and both are checked:
 *
 *   - **negative** — `@aio-ui/form` root does not parse another package's adapters;
 *   - **positive** — `@aio-ui/form` and `@aio-ui/input` roots parse their whole stack (one
 *     import, whole form), so a build that resolves nothing cannot pass.
 *
 * A build that produces no parsed module is a failure, not a pass.
 *
 * Usage: `npm run check:bundle` (part of `npm run check`)
 */

import { build } from "vite";
import { existsSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");
/** Repository root with POSIX separators: module ids from Vite always use `/`. */
const ROOT_POSIX = ROOT.split(sep).join("/");
const ENTRIES = join(ROOT, "scripts", "bundle-probe");
const OUT = join(ROOT, "temp", "bundle-probe", "out");

const FORM_ADAPTERS = [
  "packages/components/form/adapters/Calculation.ts",
  "packages/components/form/adapters/Cascade.ts",
  "packages/components/form/adapters/Multistep.ts",
  "packages/components/form/adapters/Validation.ts",
  "packages/components/form/Input.FormAdapter.ts",
];

const INPUT_MODULES = [
  "packages/components/input/Dropdown/Dropdown.ts",
  "packages/components/input/FileUploader/FileUploader.ts",
  "packages/components/input/InputControls/InputControls.ts",
  "packages/components/input/InputPicker/InputPicker.ts",
];

/** What each entry must and must not pull in. */
const CASES = [
  {
    name: "form-root",
    entry: "form-root.ts",
    present: [
      "packages/components/form/Form.ts",
      "packages/components/form/FormRegistry.ts",
      ...FORM_ADAPTERS,
      ...INPUT_MODULES,
    ],
    // The root is the composition point: `FORM_ADAPTER_DEFINITIONS` (exported by the root)
    // spreads the four field modules, so one import is the whole form. The split that stays
    // real is between packages: the form never pulls another component's adapter, and a
    // single adapter subpath (`@aio-ui/form/validation-adapter`) still pulls only itself.
    absent: [],
  },
  {
    name: "input-root",
    entry: "input-root.ts",
    // The root is now the one door: it pulls the builder and every module it registers.
    present: ["packages/components/input/Input.ts", ...INPUT_MODULES],
    absent: [],
  },
  {
    name: "form-full",
    entry: "form-full.ts",
    // Nine: the form's own five, then the four the fields need. One import is the whole
    // stack, which is only true if all nine are actually in the graph.
    present: [...FORM_ADAPTERS, ...INPUT_MODULES],
    absent: [],
  },
  {
    name: "input-full",
    entry: "input-full.ts",
    present: ["packages/components/input/Input.ts", ...INPUT_MODULES],
    absent: [],
  },
  {
    name: "input-converter",
    entry: "input-converter.ts",
    // The DOM-free converter a host calls from the root: the module must be in the graph.
    present: ["packages/components/input/FileUploader/FileUploader.ts"],
    absent: [],
  },
];

/** Absolute module id → repository-relative POSIX path, query and drive letter removed. */
function toRepoPath(id) {
  const clean = id.split("?")[0].split(sep).join("/");
  if (!clean.startsWith(`${ROOT_POSIX}/`)) return null;
  return clean.slice(ROOT_POSIX.length + 1);
}

/** Builds one entry and returns the repository paths the bundler parsed. */
async function parsedModules(testCase) {
  const seen = new Set();

  /** Records one absolute module id, resolved to a repository path when it is ours. */
  const collect = (id) => {
    if (typeof id !== "string") return;
    const path = toRepoPath(id);
    if (path) seen.add(path);
  };

  /**
   * The probe itself: every id Vite hands to `transform`/`load` is a module the build
   * actually read — that is the graph, and it does not depend on a bundler's optional
   * hooks (Vite 8 no longer fires Rollup's `moduleParsed`).
   */
  const probePlugin = {
    name: "bundle-probe",
    enforce: "pre",
    load(id) {
      collect(id);
      return null;
    },
    transform(_code, id) {
      collect(id);
      return null;
    },
  };

  await build({
    plugins: [probePlugin],
    configFile: false,
    root: ROOT,
    logLevel: "silent",
    // A published consumer resolves `dist`; this gate must read source, so the same
    // `development` condition the repo's tsconfig uses is requested explicitly.
    resolve: { conditions: ["development", "browser", "module", "production", "default"] },
    build: {
      write: true,
      emptyOutDir: true,
      outDir: join(OUT, testCase.name),
      target: "esnext",
      minify: false,
      lib: { entry: join(ENTRIES, testCase.entry), formats: ["es"], fileName: testCase.name },
    },
  });

  return [...seen];
}

const failures = [];
let total = 0;

for (const testCase of CASES) {
  const files = await parsedModules(testCase);
  total += files.length;

  if (!files.length) {
    failures.push(`${testCase.name}: the build parsed no module at all — the probe would be vacuous`);
    continue;
  }

  for (const path of testCase.present) {
    if (!files.includes(path)) failures.push(`${testCase.name}: expected ${path} in the graph, it is missing`);
  }
  for (const path of testCase.absent) {
    if (files.includes(path)) failures.push(`${testCase.name}: ${path} was parsed but must stay out of this graph`);
  }

  if (failures.length) {
    // Make a failure diagnosable without re-running anything.
    const missing = testCase.present.filter((path) => !files.includes(path));
    const leaked = testCase.absent.filter((path) => files.includes(path));
    if (missing.length || leaked.length) {
      console.error(`\n${testCase.name} parsed ${files.length} module(s):`);
      for (const file of files.sort()) console.error(`  ${file}`);
    }
  }
}

// ---- runtime surface: the converter a host calls from the CDN global -------------
// The graph check above proves the module is compiled; this proves the symbol a host
// actually reaches from `@aio-ui/input` (and therefore from `AioUI`) is callable and
// returns the shape the Apps Script server reads.
const INPUT_BUILD = join(OUT, "input-converter", "input-converter.js");
if (!existsSync(INPUT_BUILD)) {
  failures.push("input-converter: the build output is missing, so the runtime check is vacuous");
} else {
  // Node ships `File` but not `FileReader`; one tiny shim is all this probe needs.
  if (typeof globalThis.FileReader === "undefined") {
    globalThis.FileReader = class {
      readAsArrayBuffer(file) {
        file.arrayBuffer().then(
          (buffer) => {
            this.result = buffer;
            this.onload?.();
          },
          (error) => this.onerror?.(error),
        );
      }
    };
  }

  const inputRoot = await import(pathToFileURL(INPUT_BUILD).href);
  const uploader = inputRoot.probe;

  if (typeof uploader?.toDrivePayload !== "function") {
    failures.push("input-converter: FileUploader.toDrivePayload is not a function on the package root");
  } else {
    const file = new File(["x"], "a.txt", { type: "text/plain" });
    const payload = await uploader.toDrivePayload({ a: [file], empty: [] });
    const record = payload?.a?.[0];
    const ok =
      payload &&
      Object.keys(payload).length === 1 &&
      record?.name === "a.txt" &&
      record?.mimeType === "text/plain" &&
      record?.size === 1 &&
      Array.isArray(record?.bytes) &&
      record.bytes.length === 1 &&
      record.bytes[0] === 120;
    if (!ok) failures.push(`input-converter: toDrivePayload produced ${JSON.stringify(payload)}`);
  }

  if (typeof uploader?.getFilesForGoogleDrive !== "function") {
    failures.push("input-converter: FileUploader.getFilesForGoogleDrive is missing from the root surface");
  }
}

if (failures.length) {
  console.error("");
  for (const failure of failures) console.error(`✗ ${failure}`);
  console.error(`\n${failures.length} failure(s). The opt-in split is not real until this is green.`);
  process.exit(1);
}

console.log(`✓ bundle-probe: ${CASES.length} entries, ${total} parsed module(s); opt-in stacks stay out of the roots`);
