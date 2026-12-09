#!/usr/bin/env node
/**
 * CDN PUBLISHER — put the built packages behind the version tag.
 *
 * jsDelivr serves repository files, but `dist/` is gitignored on `main`, so a
 * tag on `main` 404s for every import-map URL. This script rebuilds the tag
 * content from the release tarballs (exactly what consumers install) on the
 * orphan `releases` branch:
 *
 *   <repo>/packages/components/form/dist/Form.js
 *   <repo>/packages/styles/src/index.css
 *   <repo>/registry.json  layout.json  checksums.txt
 *   <repo>/README.md
 *   <repo>/v<version>/*.tgz            (written by release.mjs, kept as they are)
 *
 * Both publishers share one checkout — `<repo>/releases`, the worktree created by
 * scripts/releases-worktree.mjs — so a tarball, its registry entry and the unpacked
 * file jsDelivr serves are never in two different places.
 *
 * The README is rendered from `templates/cdn/README.md.tpl` with the version, the tag and a
 * package table generated from registry.json, so the published branch documents itself.
 *
 * It then moves the version tag onto that commit. `registry.base` keeps pointing at
 * `@v<version>/`.
 *
 * ## Flat layer (default since 2026-12-10)
 *
 * The tag carries the **flat layer** built by `scripts/build-parts.mjs` — `accordion.js`,
 * `input/dropdown.js`, `css/packages/**`, `cdn.json` — and not the 39 unpacked package
 * directories. `@aio-ui/input/dropdown` is served at `<base>/input/dropdown.js`, so the
 * URL is derived from the specifier and a generated site needs no import map.
 *
 * Why: the old tree also carried every past release's `v<version>/` folder (12 of them,
 * 46 MB), which pushed the whole tag past jsDelivr's 50 MB package limit; an uncached
 * file then answered 403. Two rules keep that from returning:
 *   - **retention** — only the newest `--keep` (default 3) `v<version>/` archives stay;
 *   - **guard** — the staged tree is measured and the publish stops above 40 MB.
 * Tags are immutable, so this applies to the next tag onward.
 *
 * `--with-packages` restores the old behaviour for a one-off comparison.
 *
 * Usage:
 *   node scripts/publish-cdn.mjs                 # dry run: assemble the tree
 *   node scripts/publish-cdn.mjs --apply         # commit, tag, push
 *   node scripts/publish-cdn.mjs --apply --remote origin --branch releases
 *   node scripts/publish-cdn.mjs --with-packages # legacy: unpack the tarballs
 */
import { execSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { commitWorktree, ensureWorktree, pushBranch } from "./releases-worktree.mjs";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const valueOf = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};

const apply = flag("--apply");
const remote = valueOf("--remote") ?? "origin";
const branch = valueOf("--branch") ?? "releases";
const withPackages = flag("--with-packages");
const keep = Number(valueOf("--keep") ?? 3);
/** jsDelivr refuses a package above 50 MB; 40 leaves room for a release's own growth. */
const LIMIT = 40 * 1024 * 1024;
const version = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
const releaseDir = join(ROOT, "releases", `v${version}`);
// Staging lives inside the worktree so the unpacked tree is inspectable; the branch
// ignores `/.stage/`, so it never ships.
const treeDir = join(ROOT, "releases", ".stage", "cdn");
const tag = `v${version}`;

if (!existsSync(join(releaseDir, "registry.json"))) {
  console.error(`[cdn] no artefacts at ${relative(ROOT, releaseDir)}. Run release.mjs --apply first.`);
  process.exit(1);
}

const registry = JSON.parse(readFileSync(join(releaseDir, "registry.json"), "utf8"));

// ---- 1. Assemble the tree from the tarballs --------------------------------
rmSync(treeDir, { recursive: true, force: true });
if (!withPackages) {
  // The flat layer: one file per specifier, sheets under `css/`, `cdn.json` beside them.
  execSync(`node scripts/build-parts.mjs --out "${treeDir.replace(/\\/g, "/")}"`, { cwd: ROOT, stdio: "inherit" });
  // A sheet may link files beside it (`url("imgs/x.svg")`); those 404 invisibly on the CDN,
  // so the staged tree is audited before it can be committed.
  execSync(`node scripts/probe-parts.mjs --out "${treeDir.replace(/\\/g, "/")}"`, { cwd: ROOT, stdio: "inherit" });
}
for (const [name, entry] of Object.entries(registry.packages)) {
  if (!withPackages) break;
  const tarball = join(releaseDir, entry.tarball.split("/").pop());
  const target = join(treeDir, entry.dir);
  mkdirSync(target, { recursive: true });
  // Windows `tar` treats `C:\...` as a remote host, so pass repo-relative paths.
  const fromRoot = (path) => relative(ROOT, path).replace(/\\/g, "/");
  // A bundled tarball carries its closure under `node_modules/`. Those files are
  // duplicates of sibling packages already in this tree (and on Windows their nested
  // paths blow the 260-character limit), so they are never unpacked here.
  execSync(`tar -xzf "${fromRoot(tarball)}" -C "${fromRoot(target)}" --strip-components=1 --exclude=package/node_modules`, {
    cwd: ROOT,
    stdio: "pipe",
  });
  if (!existsSync(join(target, "package.json"))) {
    console.error(`[cdn] ${name}: tarball did not unpack into ${entry.dir}`);
    process.exit(1);
  }
  if (existsSync(join(target, "node_modules"))) {
    console.error(`[cdn] ${name}: a bundled node_modules/ reached the cdn tree; refusing to publish`);
    process.exit(1);
  }
}
// The bundled pair sits next to the tarballs; jsDelivr serves it from the branch root.
const bundleFiles = registry.bundle?.files ?? [];
// The bundled sheet links its glyphs, so `imgs/` sits at the branch root beside `aio-ui.css`.
const bundleImgs = registry.bundle?.imgs?.folder;
for (const file of [...bundleFiles, "registry.json", "layout.json", "checksums.txt"]) {
  copyFileSync(join(releaseDir, file), join(treeDir, file));
}
if (bundleImgs) cpSync(join(releaseDir, bundleImgs), join(treeDir, bundleImgs), { recursive: true });

// ---- 1b. Render the branch README from the template + registry -------------
const README_TEMPLATE = join(ROOT, "templates", "cdn", "README.md.tpl");

/** One markdown row per package: name, directory, root entry, release asset. */
function packageRow([name, entry]) {
  const root = entry.subpaths?.["."];
  const asset = entry.tarball.split("/").pop();
  return `| \`${name}\` | \`${entry.dir}\` | ${root ? `\`${root}\`` : "— (CSS only)"} | \`${asset}\` |`;
}

function renderReadme() {
  const tokens = {
    __VERSION__: version,
    __TAG__: tag,
    __REPOSITORY__: registry.repository,
    __PACKAGE_COUNT__: String(Object.keys(registry.packages).length),
    __GENERATED_AT__: String(registry.generatedAt ?? "").slice(0, 10),
    __PACKAGE_TABLE__: Object.entries(registry.packages).map(packageRow).join("\n"),
  };
  const template = readFileSync(README_TEMPLATE, "utf8");
  return template.replace(/__[A-Z_]+__/g, (token) => tokens[token] ?? token);
}

writeFileSync(join(treeDir, "README.md"), renderReadme());
console.log(`[cdn] assembled ${Object.keys(registry.packages).length} packages for ${tag} (${withPackages ? "packages tree" : "flat layer"})`);

// ---- 1c. Retention + size guard ------------------------------------------
/** `v0.3.2` → `[0,3,2]`; anything else sorts last. */
function versionKey(name) {
  const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(name);
  return match ? match.slice(1).map(Number) : null;
}

/** The `v<version>/` archives kept beside the tree, newest first. */
function retained(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && versionKey(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => versionKey(right).join(".").localeCompare(versionKey(left).join("."), undefined, { numeric: true }));
}

function treeBytes(root) {
  let total = 0;
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    total += statSync(join(entry.parentPath ?? entry.path, entry.name)).size;
  }
  return total;
}

const retainedArchives = retained(join(ROOT, "releases"));
console.log(
  `[cdn] archives in releases/: ${retainedArchives.length ? retainedArchives.join(", ") : "none"} — keeping ${keep}`,
);

if (!apply) {
  console.log(`[cdn] dry run — tree at ${relative(ROOT, treeDir)}; pass --apply to commit and push`);
  process.exit(0);
}

// ---- 2. Commit on the orphan `releases` branch -----------------------------
const worktree = ensureWorktree({ root: ROOT, branch, remote });

// Replace everything the tree owns, but never the `v<version>/` archives: they are
// release history and a published URL is a contract. Retention below decides how many
// of those stay; a wipe would delete all of them.
for (const entry of readdirSync(worktree, { withFileTypes: true })) {
  if (entry.name === ".git" || entry.name === ".stage") continue;
  if (entry.isDirectory() && versionKey(entry.name)) continue;
  rmSync(join(worktree, entry.name), { recursive: true, force: true });
}

// Retention: only the newest `keep` archives travel with the next commit. The older
// ones stay reachable through their own tags; they just stop being re-added to a tree
// that jsDelivr must keep under 50 MB.
const archives = retained(worktree);
for (const stale of archives.slice(keep)) {
  rmSync(join(worktree, stale), { recursive: true, force: true });
  console.log(`[cdn] pruned ${stale} (keeping ${keep} archive(s))`);
}

// Node's own recursive copy: no `cp` in cmd.exe.
cpSync(treeDir, worktree, { recursive: true });
writeFileSync(join(worktree, ".gitignore"), "/.stage/\n", "utf8");

// ---- 3. Size guard --------------------------------------------------------
const published = treeBytes(treeDir) + retained(worktree).reduce((sum, name) => sum + treeBytes(join(worktree, name)), 0);
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
console.log(`[cdn] staged tree ${mb(published)} (limit ${mb(LIMIT)})`);
if (published > LIMIT) {
  console.error(`[cdn] FAIL — the tag would exceed the 40 MB guard; prune archives or shrink the layer first.`);
  process.exit(1);
}

commitWorktree(worktree, `releases: ${tag}`);
pushBranch(worktree, { branch, remote, tag });

rmSync(treeDir, { recursive: true, force: true });
console.log(`[cdn] pushed ${branch} branch + ${tag} to ${remote}`);
console.log(`[cdn] verify: https://cdn.jsdelivr.net/gh/<owner>/<repo>@${tag}/cdn.json`);
