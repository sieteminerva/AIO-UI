/**
 * SETUP — the orchestrator's own Script Properties.
 *
 * Apps Script has no API for writing another project's properties, and `clasp` cannot
 * set them either, so the first configuration is a single editor run:
 *
 *   Apps Script editor → Run → `configure`
 *
 * Only missing keys are written; a key set by hand is never overwritten. Idempotent.
 */

/** The CMS template (TEST_AIO_GAS_CMS) every generated site is copied from. */
const TEMPLATE = {
  spreadsheetId: "11S9ofe9OQdvOGvhoIoRb1Xl2toQ33WqfBckTFXkubHE",
  scriptId: "1txRV52hlPHwki88g-arJqeBz0YQehPo4u1NUb9i-4iwmHOOW7eLHRmpa",
};

/**
 * Seeds `TEMPLATE_SHEET_ID` / `TEMPLATE_SCRIPT_ID` when absent.
 *
 * @returns {string} One line per key: `set` or `kept`.
 */
function configure() {
  const wanted = {
    TEMPLATE_SHEET_ID: TEMPLATE.spreadsheetId,
    TEMPLATE_SCRIPT_ID: TEMPLATE.scriptId,
  };

  const lines = Object.keys(wanted).map((key) => {
    if (PROPS.getProperty(key)) return `${key}: kept`;
    PROPS.setProperty(key, wanted[key]);
    return `${key}: set`;
  });

  return lines.join("\n");
}
