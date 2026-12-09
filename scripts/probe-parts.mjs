#!/usr/bin/env node
/**
 * PROBE — every `url()` a staged sheet names must exist in the staged tree.
 *
 * `cdn.json` lists what the layer publishes, and `createFlatResolver()` only ever asks for
 * those URLs — so a sheet that links a sibling file (`url("imgs/user.svg")`) can 404 on every
 * glyph while both the emitter probe and `cdn.json` stay green. This is the missing half:
 * it reads the sheets the layer wrote and resolves each link against the tree itself.
 *
 * Also reports links that are not relative, because a CDN path is unknown at build time:
 * `/imgs/x.svg` resolves only on a domain root.
 *
 * Usage: node scripts/probe-parts.mjs [--out temp/parts] [--quiet]
 */
import { existsSync, readFileSync } from "node:fs";
import { join, posix, relative, resolve } from "node:path";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const valueOf = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
// `resolve`, not `join`: an absolute `--out` (publish-cdn passes one) must not be appended
// to the cwd — `join` produced `…/AIO-UI/C:/…/releases/.stage/cdn`.
const OUT = resolve(ROOT, valueOf("--out") ?? join("temp", "parts"));
const quiet = args.includes("--quiet");

const manifestPath = join(OUT, "cdn.json");
if (!existsSync(manifestPath)) {
  console.error(`[probe-parts] no cdn.json at ${relative(ROOT, OUT).replace(/\\/g, "/")} — build the layer first`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const sheets = Object.keys(manifest.files ?? {}).filter((rel) => rel.endsWith(".css"));
const assets = Object.values(manifest.packages ?? {}).flatMap((record) => record.assets ?? []);

const URL_LINK = /url\(\s*(["']?)([^"')]+)\1\s*\)/g;
const missing = [];
const rooted = [];
let links = 0;

for (const sheet of sheets) {
  const text = readFileSync(join(OUT, sheet), "utf8");
  for (const match of text.matchAll(URL_LINK)) {
    const link = match[2].trim();
    if (!link || link.startsWith("#") || /^(?:data:|blob:)/i.test(link)) continue;
    if (link.startsWith("/") || /^[a-z]+:/i.test(link)) {
      rooted.push(`${sheet} → ${link}`);
      continue;
    }
    links += 1;
    const target = posix.normalize(posix.join(posix.dirname(sheet), link.split(/[?#]/)[0]));
    if (!existsSync(join(OUT, target))) missing.push(`${sheet} → ${link}`);
  }
}

const absentAssets = assets.filter((rel) => !existsSync(join(OUT, rel)));

if (!quiet) {
  console.log(
    `[probe-parts] ${sheets.length} sheet(s) · ${links} linked file(s) · ${assets.length} asset(s) recorded`,
  );
}

const problems = [
  ...missing.map((line) => `missing target: ${line}`),
  ...absentAssets.map((rel) => `recorded asset absent: ${rel}`),
  ...rooted.map((line) => `link is not relative: ${line}`),
];

if (problems.length) {
  console.error(`[probe-parts] FAIL — ${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 20)) console.error(`  - ${problem}`);
  if (problems.length > 20) console.error(`  … ${problems.length - 20} more`);
  process.exit(1);
}

console.log(`[probe-parts] ok — every linked file resolves beside its sheet`);
