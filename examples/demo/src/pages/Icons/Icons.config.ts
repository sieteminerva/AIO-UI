/**
 * The literals the icons route would change.
 */
/** The one README this page renders: the icon channel owns its own documentation. */
export const README_PKG = "icons";

/** The copy action is a label here, not copy behaviour: the block copies its own code. */
export const COPY_ACTION = [{ type: "copy" as const, onClick: () => undefined }];

/** Tab appearance for this route: the icons catalogue uses the folder shape. */
export const ICONS_TAB = { appearance: "folder" };

/** Copy that is not derived from the sheet or its README. */
export const ICONS_LABELS = {
  eyebrow: "Styles · icon set",
  title: "Icons",
  missingReadme: "README styles tidak ditemukan.",
};
