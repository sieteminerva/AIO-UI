# WARNA golden fixture

Shared language between the orchestrator, AIO-GAS-CMS and the Rajutan client
(`docs/integrations/README.md` §12). Every file here is deterministic and contains no
endpoint, key or token.

| File                  | Direction | Content                                                                 |
| --------------------- | --------- | ----------------------------------------------------------------------- |
| `layout-blueprint.json` | input   | The AI/editor blueprint: `homepage:hero` + `homepage:faq`, two variants |
| `ai-output.json`      | input     | The homepage copy slice the AI authored, keyed by section id            |
| `content-model.json`  | output    | `homepageTables()` result: normalised blueprint, manifest and CMS tables |
| `cms-readback.json`   | evidence  | One live `siteAction` run + `verify`: `checked[]` and what each table answered |
| `cms-live.json`       | evidence  | One generated app published on the fixed repo: the seed render, one CMS edit (title + new FAQ row) after refresh, and the revert |

`orchestrator/__test__/homepage.test.ts` regenerates the output and compares it
byte-for-byte, so a contract drift fails the test instead of the live site.

`cms-readback.json` is evidence, not a compared golden: it records that the seeded
`homepage_hero`/`homepage_faq` tables read back `ok`, and that the singleton answers its
own label row as `data[0]` (the collection does not). `homepage-render.test.ts` locks the
reader rule that follows from it: a record whose every cell repeats its column title is
dropped, never bound as content. The render proof lives in `homepage-render.test.ts`,
which compiles this fixture and asserts that a changed CMS title and a new collection row
reach the page AST.

`cms-live.json` closes the other half: the same slice published as a real app on
`sieteminerva/test_site_rajutan` answers its seed copy first, then one CMS title edit and
one new `homepage_faq` row after a refresh, with a clean console and a clean revert.
