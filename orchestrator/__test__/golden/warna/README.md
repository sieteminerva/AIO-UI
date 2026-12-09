# WARNA golden fixture

Shared language between the orchestrator, AIO-GAS-CMS and the Rajutan client
(`docs/integrations/README.md` §12). Every file here is deterministic and contains no
endpoint, key or token.

| File                  | Direction | Content                                                                 |
| --------------------- | --------- | ----------------------------------------------------------------------- |
| `layout-blueprint.json` | input   | The AI/editor blueprint: `homepage:hero` + `homepage:faq`, two variants |
| `ai-output.json`      | input     | The homepage copy slice the AI authored, keyed by section id            |
| `content-model.json`  | output    | `homepageTables()` result: normalised blueprint, manifest and CMS tables |

`orchestrator/__test__/homepage.test.ts` regenerates the output and compares it
byte-for-byte, so a contract drift fails the test instead of the live site.

Still missing (not proven by this fixture): `cms-readback.json` (needs a live
`siteAction` run). The render proof now lives in
`orchestrator/__test__/homepage-render.test.ts`, which compiles this fixture and
asserts that a changed CMS title and a new collection row reach the page AST.
