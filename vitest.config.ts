import { defineConfig } from "vitest/config";

/**
 * Dedicated Vitest configuration.
 *
 * Package imports resolve through npm workspace links, so no alias map is
 * needed here.
 */
export default defineConfig({
  test: {
    // `examples/` is included because the demo owns the README parser and the README contract test.
    include: ["packages/**/*.test.ts", "examples/**/*.test.ts"],
    // Generated copies (extracted tarballs, smoke sites, release artefacts) may
    // contain the packages' own test files; they are not part of this suite.
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      // The `releases` worktree holds unpacked copies of the packages, tests included.
      "releases/**",
      // Local scratch; anything generated here is not part of the suite.
      "temp/**",
    ],
    environment: "node",
  },
});
