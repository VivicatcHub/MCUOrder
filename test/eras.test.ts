import { test } from "node:test";
import assert from "node:assert/strict";
import { groupByYear } from "../src/features/timeline/lib/eras.ts";
import type { Title } from "../src/domain/entities/title.ts";

const date = (year: number) => ({ raw: String(year), year, month: null, day: null, precision: "year" as const, sortKey: year });

const title = (id: string, release: number | null, lore: number | null) =>
  ({
    id,
    title: id,
    releaseDate: release === null ? null : date(release),
    loreStart: lore === null ? null : date(lore),
  }) as unknown as Title;

test("groupByYear keeps runs of the same release year together, in order", () => {
  const eras = groupByYear(
    [title("a", 2008, 1943), title("b", 2008, 2010), title("c", 2010, 2011), title("d", null, null)],
    "release",
  );
  assert.deepEqual(
    eras.map((era) => [era.label, era.entries.map((entry) => [entry.title.id, entry.position])]),
    [
      ["2008", [["a", 1], ["b", 2]]],
      ["2010", [["c", 3]]],
      ["TBA", [["d", 4]]],
    ],
  );
});

test("groupByYear marks years before the common era and never merges a repeated year", () => {
  const eras = groupByYear(
    [title("x", 2021, -5000), title("y", 2017, 2017), title("z", 2019, -5000)],
    "chronological",
  );
  assert.deepEqual(
    eras.map((era) => [era.label, era.suffix, era.entries.length]),
    [
      ["5000", "BC", 1],
      ["2017", null, 1],
      ["5000", "BC", 1],
    ],
  );
});
