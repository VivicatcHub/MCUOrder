import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  XMAS_GROUPS,
  XMAS_LIST,
  inXmasGroup,
  isXmasGroup,
  type XmasGroup,
} from "../src/features/xmas-list/xmas-list.ts";

const root = new URL("../", import.meta.url);
const read = (name: string) =>
  JSON.parse(
    readFileSync(new URL(`src/data/catalog/${name}.json`, root), "utf8"),
  );
const characters = new Set(read("characters").map((c: { id: string }) => c.id));
const actors = new Set(read("actors").map((a: { id: string }) => a.id));
const portraits = new Set(
  read("character-images").map((p: { characterId: string }) => p.characterId),
);

describe("Victor's Xmas list", () => {
  it("holds the 89 names once each, six of them crossed out", () => {
    assert.equal(XMAS_LIST.length, 89);
    assert.equal(new Set(XMAS_LIST.map((e) => e.written)).size, 89);
    assert.deepEqual(
      XMAS_LIST.filter((e) => e.crossed).map((e) => e.written),
      ["Thor", "Scott L.", "Loki", "Scott S.", "Hank", "Kurt"],
    );
  });

  it("points at characters, actors and pictures that exist", () => {
    for (const entry of XMAS_LIST) {
      if (entry.characterId)
        assert.ok(characters.has(entry.characterId), entry.characterId);
      if (entry.actorId) assert.ok(actors.has(entry.actorId), entry.actorId);
      if (entry.image)
        assert.ok(existsSync(new URL(`public${entry.image}`, root)), entry.image);
      if (entry.written !== "Er…")
        assert.ok(
          entry.image || entry.actorId || portraits.has(entry.characterId!),
          `${entry.written} has no picture`,
        );
    }
  });

  it("has someone in every group", () => {
    for (const group of Object.keys(XMAS_GROUPS) as XmasGroup[])
      assert.ok(XMAS_LIST.some(inXmasGroup(group)), group);
    assert.equal(XMAS_LIST.filter(inXmasGroup(null)).length, 89);
    assert.equal(isXmasGroup("toString"), false);
  });
});
