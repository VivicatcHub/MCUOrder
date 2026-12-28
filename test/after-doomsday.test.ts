import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  ACCOUNTS,
  PLACES,
  PROFILE_PICTURE,
  inPlace,
  isPlace,
  type Place,
} from "../src/features/after-doomsday/accounts.ts";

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

describe("After Doomsday accounts", () => {
  it("sorts each account under one place, none left empty", () => {
    assert.equal(new Set(ACCOUNTS.map((a) => a.handle)).size, ACCOUNTS.length);
    assert.deepEqual(
      (Object.keys(PLACES) as Place[]).map(
        (place) => ACCOUNTS.filter(inPlace(place)).length,
      ),
      [13, 2, 1, 9],
    );
    assert.equal(isPlace("toString"), false);
  });

  it("shows one, two or four faces that all have a picture", () => {
    for (const { handle, faces } of ACCOUNTS) {
      assert.ok([1, 2, 4].includes(faces.length), handle);
      for (const face of faces) {
        assert.ok(characters.has(face.characterId), face.characterId);
        assert.ok(
          face.actorId
            ? actors.has(face.actorId)
            : portraits.has(face.characterId),
          `${face.characterId} has no picture`,
        );
      }
    }
    for (const picture of Object.values(PROFILE_PICTURE))
      if (picture)
        assert.ok(existsSync(new URL(`public${picture}`, root)), picture);
  });
});
