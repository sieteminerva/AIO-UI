/**
 * The literals the elements route would change.
 *
 * Kept apart from the view so the toolkit's behaviour can be read (and changed) without the
 * placement code around it. Everything else — tab labels, tab config — is shared and lives in
 * `Base/config.ts`.
 */
import { PREVIEW_CONFIG } from "../Base/config";

/**
 * Config keys the toolkit leaves alone: identity and wiring, not behaviour.
 * They are still passed to the builder through `entry.config`; they are just not editable.
 */
export const TOOLKIT_SKIP = new Set([
  "id",
  "element",
  "namespace",
  "themeId",
  "selectors",
  "actions",
  "onReady",
  "onOpen",
  "onClose",
  "onNavigate",
]);

/** Config keys whose value is a closed set; a form `select` replaces the free text input. */
export const TOOLKIT_CHOICES: Record<string, string[]> = {
  appearance: ["default", "compact"],
  position: ["top", "bottom", "left", "right", "left sticky", "right sticky"],
  menuPosition: ["top", "bottom"],
  tabStyle: ["folder", "underline"],
  size: ["small", "medium", "large"],
  shape: ["round", "square"],
};

/** Tab appearance for this route: the kitchen uses the folder shape. */
export const KITCHEN_TAB = { appearance: "folder" };

/** Copy for the generated toolkit form. */
export const TOOLKIT_LABELS = {
  title: "Configure",
  description: "Ubah config — preview ikut diperbarui.",
};

/** How long the toolkit waits after the last edit before it rebuilds the stage. */
export const TOOLKIT_DEBOUNCE = PREVIEW_CONFIG.debounce;
