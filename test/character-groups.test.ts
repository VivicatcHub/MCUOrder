import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import {
  CHARACTER_GROUPS,
  isCharacterGroup,
  type CharacterGroup,
  type CharacterGroupIndex,
} from "../src/domain/entities/character-group.ts";
import type { Title } from "../src/domain/entities/title.ts";
import { castByGroup, groupTagsOf } from "../src/domain/services/cast-groups.ts";
import { XMAS_LIST } from "../src/features/xmas-list/xmas-list.ts";

type Tags = Record<string, CharacterGroup[]>;
interface TitleJson {
  id: string;
  cast: { characterId: string }[];
}

const root = new URL("../src/data/catalog/", import.meta.url);
const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`${name}.json`, root), "utf8"));

const data: { everywhere: Tags; perTitle: Record<string, Tags> } =
  read("character-groups");
const index: CharacterGroupIndex = {
  everywhere: new Map(Object.entries(data.everywhere)),
  perTitle: new Map(
    Object.entries(data.perTitle).map(([id, tags]) => [
      id,
      new Map(Object.entries(tags)),
    ]),
  ),
};

const titleOf = ({ id, cast }: TitleJson) =>
  ({
    id,
    characters: [...new Set(cast.map((credit) => credit.characterId))],
  }) as unknown as Title;
const titles = (read("titles") as TitleJson[]).map(titleOf);
const title = (id: string) => titles.find((each) => each.id === id)!;
const groupsIn = (id: string) =>
  Object.fromEntries(
    castByGroup(title(id), index).map((g) => [g.group, g.characterIds]),
  );

describe("Character groups, the data", () => {
  it("only uses groups that exist, one to three each, never twice", () => {
    for (const tags of [data.everywhere, ...Object.values(data.perTitle)])
      for (const [id, groups] of Object.entries(tags)) {
        assert.ok(groups.length >= 1 && groups.length <= 3, id);
        assert.ok(groups.every(isCharacterGroup), `${id}: ${groups}`);
        assert.equal(new Set(groups).size, groups.length, id);
      }
    assert.equal(isCharacterGroup("toString"), false);
  });

  it("leaves extras out: no entry already means that", () => {
    for (const [id, groups] of Object.entries(data.everywhere))
      assert.ok(!groups.includes("extras"), id);
  });

  it("only tags characters of the catalog, in titles they are in", () => {
    const known = new Set(titles.flatMap((each) => each.characters));
    for (const id of Object.keys(data.everywhere)) assert.ok(known.has(id), id);
    for (const [id, tags] of Object.entries(data.perTitle))
      for (const character of Object.keys(tags))
        assert.ok(title(id)?.characters.includes(character), `${id}: ${character}`);
  });

  it("gives every other group someone", () => {
    const used = new Set(Object.values(data.everywhere).flat());
    for (const group of Object.keys(CHARACTER_GROUPS) as CharacterGroup[])
      assert.ok(group === "extras" || used.has(group), group);
  });

  it("puts the whole cast of every title in a group, each once", () => {
    for (const each of titles) {
      const placed = castByGroup(each, index).flatMap((g) => g.characterIds);
      assert.deepEqual([...placed].sort(), [...each.characters].sort(), each.id);
    }
  });

  it("never calls the three leads of a title extras", () => {
    // Nameless parts in shorts with a handful of people.
    const nameless = ["robber", "clerk", "tech_nerd"];
    for (const each of titles)
      for (const id of each.characters.slice(0, 3))
        assert.ok(
          nameless.includes(id) ||
            groupTagsOf(index, each.id, id)[0] !== "extras",
          `${each.id}: ${id} needs a group in character-groups.json`,
        );
  });

  it("agrees with Victor's list", () => {
    for (const { written, characterId, groups } of XMAS_LIST) {
      if (!characterId) continue;
      const tags = data.everywhere[characterId] ?? [];
      assert.equal(tags[0], groups[0], written);
      for (const group of groups)
        assert.ok(group !== "unknown" && tags.includes(group), written);
    }
  });
});

describe("A cast by group", () => {
  const small = (characters: string[]) =>
    ({ id: "t", characters }) as unknown as Title;
  const tags = (
    everywhere: Tags,
    perTitle: Record<string, Tags> = {},
  ): CharacterGroupIndex => ({
    everywhere: new Map(Object.entries(everywhere)),
    perTitle: new Map(
      Object.entries(perTitle).map(([id, t]) => [
        id,
        new Map(Object.entries(t)),
      ]),
    ),
  });

  it("starts with the lead's group and ends with civilians, then extras", () => {
    const groups = castByGroup(
      small(["hero", "foe", "cook", "aunt", "thug", "friend"]),
      tags({
        hero: ["avengers"],
        friend: ["avengers"],
        aunt: ["civilians"],
        foe: ["villains"],
        thug: ["villains"],
      }),
    );
    assert.deepEqual(groups, [
      { group: "avengers", characterIds: ["hero", "friend"] },
      { group: "villains", characterIds: ["foe", "thug"] },
      { group: "civilians", characterIds: ["aunt"] },
      { group: "extras", characterIds: ["cook"] },
    ]);
  });

  it("uses the second group of someone who would stand alone in the first", () => {
    const index = tags({
      rhodes: ["avengers", "government"],
      general: ["government"],
      vision: ["avengers"],
    });
    assert.deepEqual(
      castByGroup(small(["rhodes", "general"]), index).map((g) => g.group),
      ["government"],
    );
    assert.deepEqual(
      castByGroup(small(["rhodes", "general", "vision"]), index)[0],
      { group: "avengers", characterIds: ["rhodes", "vision"] },
    );
    assert.equal(castByGroup(small(["rhodes"]), index)[0].group, "avengers");
  });

  it("lets a title overrule the tags", () => {
    const index = tags(
      { gordon: ["civilians"] },
      { t: { gordon: ["inhumans"] } },
    );
    assert.equal(castByGroup(small(["gordon"]), index)[0].group, "inhumans");
  });

  it("follows the character from film to film", () => {
    assert.ok(groupsIn("thor").asgard.includes("thor"));
    assert.ok(groupsIn("the_avengers").avengers.includes("thor"));
    assert.ok(groupsIn("spider_man_no_way_home")["spider-verse"].includes("peter_parker"));
    assert.ok(groupsIn("avengers_endgame").avengers.includes("peter_parker"));
    assert.ok(groupsIn("x_men").brotherhood.includes("raven_darkholme"));
    assert.ok(groupsIn("x_men_first_class")["x-men"].includes("raven_darkholme"));
  });
});
