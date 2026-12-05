# TASK — release the next version with `@aio-ui/diagram`

**Status:** not started — queued 2026-12-06 at pre-compact. Nothing in this file has been
executed; the tree below it is what exists today.
**Band:** Framework (`packages/**`) + Tooling (`scripts/**`).
**Why:** `@aio-ui/diagram` is a component package in the workspace (sequence / flowchart / gantt
renderers plus the Markdown fence delegation) that no tag has ever shipped. The next release is
the one that introduces it.

## 1. Start here

1. `npm run session` (`scripts/session.mjs start`) and the logbook card that points here.
2. Read `docs/live-cdn-repo.md` §4 (prerequisites) and §5 (procedure). It is the ritual; this
   file only records what is specific to *this* release.

## 2. What must be true before Step 1 of the ritual

The tree committed on 2026-12-06 is **not fully green** — that is the first job, not the release:

- `npx vitest run` → **13 failed / 1208 passed / 1 skipped**, in three files:
  - `orchestrator/__test__/release.test.ts` — the layout map and the `releases/` worktree do not
    know `@aio-ui/diagram` yet (7 failures).
  - `packages/components/header/__tests__/Header.test.ts` — sheet assertions still describe the
    pre-rewrite `Header.css` (5 failures).
  - `packages/components/__tests__/colour-literals.test.ts` — a colour literal outside the §4
    allowlist, introduced by that same header/tab/code-block pass (1 failure).
- Resolve them by **fixing the tests or the sheets, whichever is actually wrong** — a release
  gate cannot be talked past (`npm run verify:pkgs`).

## 3. The package has to be visible everywhere a release reads

| Reader                                        | What it needs                                          | Command / edit                                        |
| --------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------- |
| `orchestrator/layout.json`                    | a `@aio-ui/diagram` row (dir, entry, stylesRoot)       | `node orchestrator/layout.mjs --out orchestrator/layout.json` |
| `releases/registry.json` + `releases/layout.json` | produced by the release, never hand-edited         | `node scripts/release.mjs --version <tag> --apply`    |
| `docs/framework/catalogue.json`               | the README entry (kind, tier, payload)                 | `node scripts/catalogue.mjs --apply`                  |
| `docs/framework/api-map.json`                 | the curated surface of the new package                 | `node scripts/api.mjs --write` (needs a real tty)     |
| every package README                          | the `install` block for the new tag                     | `node scripts/release-doc.mjs --readme` (see §5)      |

`scripts/update-version` semantics: one **tag**, one version per package; a package whose source
changed without a bump is reported (`--strict` refuses). Confirm the plan with
`npm run version:report` before writing anything.

## 4. Version decision (confirm with the owner before `--apply`)

A new component package is a **minor** release: the tag should be `v0.4.0` (the last published is
`v0.3.1`), and the whole family is bumped by the release flow as it has been since v0.2.6
(`docs/releases/v0.2.9.md` is the worked example of a family bump). Do not decide this alone —
the owner may prefer a patch tag with the package versioned independently.

## 5. Proof to collect (report them, not "looks right")

- `npm run verify:pkgs` → exact pass / skip counts.
- `npx vitest run orchestrator/__test__/release.test.ts` → all pass (the diagram row is real).
- tarball count and total size; `sha256sum -c releases/v<tag>/checksums.txt` → N/N OK.
- `npm run check:live` → N/N `200`, including one glyph from `bundle.imgs` **and** the new
  package's tarball.
- One browser number from the published CDN: the diagram mounts and reports its own size
  (`builder.inspect()` or a measured rect), not just "no console error".

## 6. Open items handed over from 2026-12-06

- `Message.css` is now nested under one `.toast` root (house style) and `Form` owns `.loading`
  through `detail.complete()` with a 30 s fallback timer — if the release note needs a
  behaviour-change section, those two lines belong in it.
- `scripts/build-bundle.mjs` now lists `icons/flags.css`; the bundle's `imgs/` must carry the
  seven flag glyphs in the published tree. Verify it in §5's `check:live` step rather than
  trusting this file.
- `npm run build:bundle`'s JS half failed on 2026-12-06 with `@aio-ui/diagram` unresolved from
  `packages/components/markdown/Markdown.ts`. If it still fails, the release cannot produce the
  bundled pair — fix the edge first (workspace link or the import), it is not cosmetic.
