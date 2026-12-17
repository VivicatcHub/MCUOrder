import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { feedbackUrl, formUrl } from "../src/shared/lib/feedback.ts";

const TEMPLATE =
  "https://docs.google.com/forms/d/e/X/viewform?usp=pp_url&entry.1={kind}&entry.2={entry}";

describe("formUrl", () => {
  it("pre-fills the type and the title", () => {
    const url = new URL(
      formUrl(TEMPLATE, "error", { entry: "Avengers: Doomsday" }),
    );
    assert.equal(url.searchParams.get("usp"), "pp_url");
    assert.equal(url.searchParams.get("entry.1"), "Report a mistake");
    assert.equal(url.searchParams.get("entry.2"), "Avengers: Doomsday");
  });

  it("drops an empty title", () => {
    const url = new URL(formUrl(TEMPLATE, "other", {}));
    assert.equal(url.searchParams.get("entry.1"), "Other");
    assert.equal(url.searchParams.has("entry.2"), false);
  });

  it("leaves a plain link alone", () => {
    assert.equal(
      formUrl("https://forms.gle/abc", "title", {}),
      "https://forms.gle/abc",
    );
  });
});

describe("feedbackUrl without a form", () => {
  it("opens the matching GitHub issue template", () => {
    const url = new URL(feedbackUrl("title"));
    assert.equal(url.pathname, "/VivicatcHub/MCUOrder/issues/new");
    assert.equal(url.searchParams.get("template"), "missing-title.yml");
    assert.equal(url.searchParams.has("entry"), false);
  });

  it("pre-fills the title concerned", () => {
    const url = new URL(feedbackUrl("error", { entry: "Vision Quest" }));
    assert.equal(url.searchParams.get("template"), "data-error.yml");
    assert.equal(url.searchParams.get("entry"), "Vision Quest");
    assert.equal(url.searchParams.get("title"), "[Vision Quest] ");
  });
});
