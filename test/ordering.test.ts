import { test } from "node:test";
import assert from "node:assert/strict";
import {
  defaultDirectionOf,
  isOrderDirection,
  sortTitles,
} from "../src/domain/services/ordering.ts";
import { parseOptionalDate } from "../src/domain/entities/partial-date.ts";
import type { Title } from "../src/domain/entities/title.ts";

const title = (
  id: string,
  release: string | null,
  lore: string | null,
  score: number | null,
  index = 1,
) =>
  ({
    id,
    title: id,
    franchise: { id: "saga" },
    franchiseIndex: index,
    releaseDate: parseOptionalDate(release),
    loreStart: parseOptionalDate(lore),
    loreEnd: null,
    ratings: {
      critics: score === null ? null : { score, count: 100 },
      audience: null,
    },
  }) as unknown as Title;

const LIST = [
  title("undated", null, null, null, 5),
  title("first", "2008", "2010", 94, 1),
  title("second", "2011", "1943", 80, 2),
  title("twin", "2011", "1943", 80, 3),
  title("unrated", "2027", "-5000", null, 4),
];
const ids = (list: readonly Title[]) => list.map((one) => one.id);

test("only the two directions pass from the URL", () => {
  assert.equal(isOrderDirection("ascending"), true);
  assert.equal(isOrderDirection("descending"), true);
  assert.equal(isOrderDirection("up"), false);
  assert.equal(isOrderDirection(null), false);
});

test("releases start latest first, the story at its beginning, scores best first", () => {
  assert.equal(defaultDirectionOf("release"), "descending");
  assert.equal(defaultDirectionOf("chronological"), "ascending");
  assert.equal(defaultDirectionOf("critics"), "descending");
  assert.equal(defaultDirectionOf("audience"), "descending");
  assert.deepEqual(
    ids(sortTitles(LIST, "release")),
    ids(sortTitles(LIST, "release", "descending")),
  );
});

test("a turned order is the exact reverse, with the unknown still last", () => {
  const release = ["first", "second", "twin", "unrated"];
  assert.deepEqual(ids(sortTitles(LIST, "release", "ascending")), [
    ...release,
    "undated",
  ]);
  assert.deepEqual(ids(sortTitles(LIST, "release", "descending")), [
    ...[...release].reverse(),
    "undated",
  ]);
  assert.deepEqual(ids(sortTitles(LIST, "chronological", "descending")), [
    "first",
    "twin",
    "second",
    "unrated",
    "undated",
  ]);
  assert.deepEqual(ids(sortTitles(LIST, "critics", "ascending")), [
    "twin",
    "second",
    "first",
    "unrated",
    "undated",
  ]);
});
