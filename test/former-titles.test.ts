import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  FORMER_TITLES,
  withoutFormerTitles,
} from "../src/domain/services/former-titles.ts";

const titles: { id: string; title: string; animated?: boolean; cast: unknown[] }[] =
  JSON.parse(
    readFileSync(
      new URL("../src/data/catalog/titles.json", import.meta.url),
      "utf8",
    ),
  );
const known = new Set(titles.map((title) => title.id));

describe("Shows split into seasons", () => {
  it("leads every former entry to seasons of the catalog", () => {
    for (const [former, seasons] of FORMER_TITLES) {
      assert.ok(!known.has(former), former);
      for (const season of seasons) assert.ok(known.has(season), season);
    }
  });

  it("keeps a watched show watched, each season once", () => {
    assert.deepEqual(
      withoutFormerTitles([
        "iron_man",
        "iron_man_serie",
        "iron_man_the_animated_series_season_2",
      ]),
      [
        "iron_man",
        "iron_man_the_animated_series_season_1",
        "iron_man_the_animated_series_season_2",
      ],
    );
  });

  it("has no entry for several seasons", () => {
    for (const { title } of titles)
      assert.doesNotMatch(title, /(saisons?|seasons?)\s*\d+\s*[-–—&]\s*\d+/i);
  });

  it("credits no cast in animation", () => {
    for (const { title, animated, cast } of titles)
      if (animated) assert.equal(cast.length, 0, title);
  });
});
