import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { lensForFollowed } from "../src/features/cast/preview-lens.ts";

interface Credit {
  characterId: string;
  actorId: string;
}
const read = (name: string) =>
  JSON.parse(
    readFileSync(
      new URL(`../src/data/catalog/${name}.json`, import.meta.url),
      "utf8",
    ),
  );
const characters: { id: string; name: string }[] = read("characters");
const titles: { id: string; cast: Credit[] }[] = read("titles");
// A lord Hydra never names, not Lord Manzini as a boy.
const SOMEONE_ELSE = new Set(["Younger Lord"]);
// Anyone without a group is an extra: a "Young Thug" is no younger "Thug".
const known = new Set(Object.keys(read("character-groups").everywhere));
const nameOf = new Map(characters.map(({ id, name }) => [id, name]));

describe("Who plays whom", () => {
  it("always calls Stan Lee Stan Lee, once per title", () => {
    for (const { id, cast } of titles) {
      const his = cast.filter(
        (credit) =>
          credit.actorId === "stan_lee" || credit.characterId === "stan_lee",
      );
      assert.ok(his.length <= 1, id);
      for (const credit of his)
        assert.deepEqual(credit, {
          characterId: "stan_lee",
          actorId: "stan_lee",
        });
    }
  });

  it("credits nobody the film does not show: doubles, readers, crew", () => {
    for (const { id, cast } of titles)
      for (const { characterId } of cast)
        assert.doesNotMatch(
          nameOf.get(characterId)!,
          /\b(double|reader|reference|stunt coordinator|stunt rigger)$/i,
          id,
        );
  });

  it("credits a younger or older self as the character", () => {
    const age =
      /^(young adult|younger|young|teenage|teen|toddler|little|older|old|\d+[- ]year[- ]old) (.+)$/i;
    const words = (name: string) =>
      name.toLowerCase().split(/[^\p{L}\p{N}']+/u);

    for (const { id, cast } of titles) {
      const ids = [...new Set(cast.map((credit) => credit.characterId))];
      const names = ids.map((each) => nameOf.get(each)!);
      const parts = ids
        .filter((each) => known.has(each))
        .map((each) => nameOf.get(each)!);
      for (const name of names) {
        const self = age.exec(name)?.[2];
        if (!self || SOMEONE_ELSE.has(name)) continue;
        const double = parts.find(
          (other) =>
            other !== name &&
            !age.test(other) &&
            words(self).every((word) => words(other).includes(word)),
        );
        assert.equal(double, undefined, `${id}: "${name}"`);
      }
    }
  });
});

describe("The lens of the preview", () => {
  it("shows the side the filter does not name", () => {
    const lens = (characterId: string | null, actorId: string | null) =>
      lensForFollowed({ characterId, actorId });
    assert.equal(lens("thor", null), "actor");
    assert.equal(lens(null, "chris_hemsworth"), "character");
    assert.equal(lens("thor", "chris_hemsworth"), null);
    assert.equal(lens(null, null), null);
  });
});
