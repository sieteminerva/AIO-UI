TASK: Expose a DOM-free file→Drive payload converter on the public @aio-ui/input surface (and CDN bundle).

CONTEXT

- `@aio-ui/form` defaults `config.files` to "ignore"; a host opts in with a policy
  `files: (files, form) => …` where `files` is `Record<string, File[]>` (raw uploader map).
- `FileUploader.getFilesForGoogleDrive(formId)` already converts files to the GAS payload
  `{ name, mimeType, size, bytes: number[] }`, but it is a `static` on a class that is NOT
  exported from `@aio-ui/input`'s public surface. Hosts using the CDN global (`AioUI`) cannot
  reach it, and importing the subpath `@aio-ui/input/file-uploader` forces `node_modules`
  into GAS builds. Result: every host re-implements the converter.
- Other input adapters (dropdown, controls) work because they are reachable through the public
  `INPUT_MODULE_DEFINITIONS` array. The file adapter mounts fine too; only the converter helper
  is missing from the public surface.

GOAL

1. Add a pure, DOM-free converter that accepts the raw map the form policy already receives.
2. Make it reachable through the package root AND the CDN global (`AioUI`).
3. Keep `getFilesForGoogleDrive(formId)` working exactly as before.

CHANGES

A. packages/input/FileUploader/FileUploader.ts

- Add:
  static toDrivePayload(
  files: Record<string, File[]>
  ): Promise<Record<string, Array<{ name: string; mimeType: string; size: number; bytes: number[] }>>
  - Pure: no `document`, no `formId`, no side effects.
  - Skip empty arrays; keep FileReader.readAsArrayBuffer + Uint8Array (bytes as number[]).
  - Same output shape the server expects: `{ name, mimeType, size, bytes }`.
- Refactor existing:
  static async getFilesForGoogleDrive(formId?: string | null) {
  return FileUploader.toDrivePayload(FileUploader.getFiles(formId));
  }
  - Behaviour and shape unchanged (backward compatible).

B. packages/input/FileUploader/FileUploader.ts (adapter parity)

- Add to `FileUploaderInputModule`:
  public getFilesForGoogleDrive(formId: string) {
  return FileUploader.getFilesForGoogleDrive(formId);
  }
  - Mirrors the existing `getFiles(formId)` capability so a host that only holds the
    definition from `INPUT_MODULE_DEFINITIONS` can reach the converter.
- (Optional) widen `iInputAdapter` in InputModuleTypes.ts with the optional method.

C. packages/input/index.ts

- Export the new surface (curated, no `export *`):
  export { FileUploader, FILE_UPLOADER_STYLESHEET, fileUploaderInputModule } from "./FileUploader/FileUploader";
- If you prefer not to expose the class, export a named function instead:
  export const toDrivePayload = FileUploader.toDrivePayload;
  Either is acceptable; the requirement is "a host can import it from the package root".

D. CDN bundle (aio-ui.min.js entry)

- Ensure the new export is re-exported onto the `AioUI` global, e.g. `AioUI.FileUploader`
  (or `AioUI.toDrivePayload`). Do not rely on tree-shaking to keep it; add it to the entry's
  re-export list if the bundle curates symbols.

E. scripts/bundle-probe.mjs

- Add assertions:
  - `AioUI.FileUploader.toDrivePayload` (or `AioUI.toDrivePayload`) is a function.
  - Calling it with `{ a: [new File(["x"], "a.txt", { type: "text/plain" })] }` resolves to
    `{ a: [{ name: "a.txt", mimeType: "text/plain", size: 1, bytes: [120] }] }`.
  - `getFilesForGoogleDrive` still delegates (grep or call-through).

CONSTRAINTS

- `toDrivePayload` must remain usable in a host's `config.files` policy:
  files: (files) => FileUploader.toDrivePayload(files)
  No `document`, no `getElementById`, no `form.id`.
- Keep `bytes` as a plain `number[]` (server does `Utilities.newBlob(bytes, mimeType, name)`).
- No behaviour change to uploader mounting/validation; this is additive.
- Keep the public export surface curated; don't switch to `export *`.

ACCEPTANCE

- Package build + `scripts/bundle-probe.mjs` pass.
- A consumer importing from `@aio-ui/input` (root) can call `FileUploader.toDrivePayload(filesMap)`.
- In the built `aio-ui.min.js`, `AioUI.FileUploader.toDrivePayload` is a function.
- Existing form/input tests still pass; `getFilesForGoogleDrive` output unchanged.

DELIVERABLE

- Code changes above + a short release note: "input: export `FileUploader.toDrivePayload(files)`
  (pure File-map → {name,mimeType,size,bytes}); `getFilesForGoogleDrive` now delegates; adapter
  gains `getFilesForGoogleDrive(formId)`; exposed on `AioUI`."
