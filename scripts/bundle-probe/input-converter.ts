/**
 * `@aio-ui/input` — the file-map converter through the package root.
 *
 * `toDrivePayload` is what a host's `config.files` policy calls, and the CDN build reaches it
 * through the `AioUI` global. This entry proves the symbol survives the root barrel; the graph
 * case proves the uploader module it lives in is really the one compiled.
 */
import { FileUploader } from "@aio-ui/input";

export const probe = FileUploader;
