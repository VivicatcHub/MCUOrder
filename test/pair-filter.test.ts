import { test } from "node:test";
import assert from "node:assert/strict";
import {
  featuresPair,
  pairKey,
  pairTallies,
} from "../src/domain/services/pair-filter.ts";
import type { Title } from "../src/domain/entities/title.ts";

const title = (
  id: string,
  cast: [character: string, actor: string | null][],
) =>
  ({
    id,
    characters: [...new Set(cast.map(([character]) => character))],
    cast: cast.map(([characterId, actorId]) => ({ characterId, actorId })),
  }) as unknown as Title;

const avengers = title("avengers", [
  ["steve_rogers", "chris_evans"],
  ["thor", "chris_hemsworth"],
]);
const fantasticFour = title("fantastic_four", [
  ["johnny_storm", "chris_evans"],
]);
const doomsday = title("doomsday", [
  ["thor", "chris_hemsworth"],
  ["johnny_storm", "joseph_quinn"],
]);

test("featuresPair keeps only titles crediting that actor in that part", () => {
  const titles = [avengers, fantasticFour, doomsday];
  assert.deepEqual(
    titles
      .filter((t) => featuresPair(t, "johnny_storm", "chris_evans"))
      .map((t) => t.id),
    ["fantastic_four"],
  );
  assert.deepEqual(
    titles
      .filter((t) => featuresPair(t, "johnny_storm", "joseph_quinn"))
      .map((t) => t.id),
    ["doomsday"],
  );
});

test("featuresPair lets every title through unless both halves are set", () => {
  assert.equal(featuresPair(avengers, "johnny_storm", null), true);
  assert.equal(featuresPair(avengers, null, "joseph_quinn"), true);
  assert.equal(featuresPair(avengers, null, null), true);
});

test("pairTallies counts titles per pair and lead billing", () => {
  const tallies = new Map(
    pairTallies([avengers, fantasticFour, doomsday], 1).map((tally) => [
      pairKey(tally.characterId, tally.actorId),
      [tally.count, tally.lead],
    ]),
  );
  assert.deepEqual(tallies.get("thor:chris_hemsworth"), [2, 1]);
  assert.deepEqual(tallies.get("steve_rogers:chris_evans"), [1, 1]);
  assert.deepEqual(tallies.get("johnny_storm:chris_evans"), [1, 1]);
  assert.equal(tallies.size, 4);
});

test("pairTallies skips uncredited parts", () => {
  assert.deepEqual(pairTallies([title("x", [["groot", null]])], 6), []);
});
