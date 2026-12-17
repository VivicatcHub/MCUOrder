/**
 * Where visitors send feedback.
 *
 * Set `VITE_FEEDBACK_URL` at build time to the Google Form link that
 * `scripts/feedback-form.gs` prints. It may carry `{kind}` and `{entry}`
 * markers, which are filled in so the form opens pre-filled. Without it, the
 * buttons open a pre-filled GitHub issue on the project, using the templates
 * in `.github/ISSUE_TEMPLATE/`.
 */

export type FeedbackKind = "error" | "title" | "other";

export const FEEDBACK_KINDS: FeedbackKind[] = ["error", "title", "other"];

export const FEEDBACK_LABEL: Record<FeedbackKind, string> = {
  error: "Report a mistake",
  title: "Suggest a missing title",
  other: "Other feedback",
};

const REPO = "https://github.com/VivicatcHub/MCUOrder";

const TEMPLATES: Record<FeedbackKind, string> = {
  error: "data-error.yml",
  title: "missing-title.yml",
  other: "feedback.yml",
};

/** The form's choice labels: keep in sync with scripts/feedback-form.gs. */
const FORM_KIND_LABEL: Record<FeedbackKind, string> = {
  error: "Report a mistake",
  title: "Suggest a missing title",
  other: "Other",
};

const FORM_URL: string | undefined = import.meta.env?.VITE_FEEDBACK_URL;

export interface FeedbackContext {
  /** The title the report is about, by display name. */
  entry?: string;
}

export function feedbackUrl(
  kind: FeedbackKind,
  context: FeedbackContext = {},
): string {
  if (FORM_URL) return formUrl(FORM_URL, kind, context);

  const params = new URLSearchParams({ template: TEMPLATES[kind] });
  if (context.entry) {
    params.set("entry", context.entry);
    params.set("title", `[${context.entry}] `);
  }
  return `${REPO}/issues/new?${params}`;
}

/** Fills the template's markers; a marker with nothing to say drops its parameter. */
export function formUrl(
  template: string,
  kind: FeedbackKind,
  context: FeedbackContext,
): string {
  const values: Record<string, string> = {
    kind: FORM_KIND_LABEL[kind],
    entry: context.entry ?? "",
  };
  const [base, query = ""] = template.split("?");
  const pairs = query
    .split("&")
    .filter(Boolean)
    .flatMap((pair) => {
      const match = pair.match(/^([^=]+)=\{(\w+)\}$/);
      if (!match) return [pair];
      const value = values[match[2]];
      return value ? [`${match[1]}=${encodeURIComponent(value)}`] : [];
    });
  return pairs.length ? `${base}?${pairs.join("&")}` : base;
}
