/**
 * Creates Marvel Order's feedback Google Form, with its answers sheet.
 *
 * 1. Open https://script.google.com → New project, paste this file, save.
 * 2. Run `createFeedbackForm` and accept the permissions (Forms + Sheets).
 * 3. Open View → Logs (or the execution log) and copy the `VITE_FEEDBACK_URL`
 *    line into Vercel's environment variables, then redeploy.
 *
 * The labels below must stay in sync with `FORM_KIND_LABEL` in
 * src/shared/lib/feedback.ts: the app pre-fills the form by sending these
 * exact strings.
 */

const KIND = {
  error: "Report a mistake",
  title: "Suggest a missing title",
  other: "Other",
};

function createFeedbackForm() {
  const form = FormApp.create("Marvel Order — Feedback");
  form
    .setDescription("A wrong date, a missing cast member, a missing title, an idea?")
    .setCollectEmail(false)
    .setProgressBar(false)
    .setConfirmationMessage("Thanks!");

  const kind = form
    .addMultipleChoiceItem()
    .setTitle("Feedback type")
    .setChoiceValues(Object.values(KIND))
    .setRequired(true);

  const entry = form
    .addTextItem()
    .setTitle("Title concerned")
    .setHelpText("Optional");

  form
    .addParagraphTextItem()
    .setTitle("Your message")
    .setHelpText(
      "For a mistake: what is wrong, and the right value if you know it (a source link helps).",
    )
    .setRequired(true);

  const sheet = SpreadsheetApp.create("Marvel Order — Feedback (answers)");
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  // A pre-filled link with markers, turned into the app's URL template.
  const prefilled = form
    .createResponse()
    .withItemResponse(kind.createResponse(KIND.other))
    .withItemResponse(entry.createResponse("__ENTRY__"))
    .toPrefilledUrl();

  const markers = { [KIND.other]: "{kind}", __ENTRY__: "{entry}" };
  const [base, query] = prefilled.split("?");
  const template =
    base +
    "?" +
    query
      .split("&")
      .map((pair) => {
        const [key, value = ""] = pair.split("=");
        const decoded = decodeURIComponent(value.replace(/\+/g, " "));
        return markers[decoded] ? key + "=" + markers[decoded] : pair;
      })
      .join("&");

  Logger.log("Form (edit):   " + form.getEditUrl());
  Logger.log("Form (public): " + form.getPublishedUrl());
  Logger.log("Answers sheet: " + sheet.getUrl());
  Logger.log("VITE_FEEDBACK_URL=" + template);
}
