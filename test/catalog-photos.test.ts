import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

const root = new URL("../", import.meta.url);
const readJson = (path: string) =>
  JSON.parse(readFileSync(new URL(path, root), "utf8"));
const read = (name: string) => readJson(`src/data/catalog/${name}.json`);

interface Credit {
  characterId: string;
  actorId: string;
}
const actors: { id: string; photo?: string | null }[] = read("actors");
const actorIds = new Set(actors.map((actor) => actor.id));
const characterIds = new Set(
  read("characters").map((character: { id: string }) => character.id),
);
const credits: Credit[] = read("titles").flatMap(
  (title: { cast: Credit[] }) => title.cast,
);
const keep: { actorId: string; reason: string }[] = readJson(
  "scripts/prune-keep.json",
);

// When one of these fails after a change to the catalog: npm run catalog:prune
describe("catalog after the prune", () => {
  it("has a photo of every actor but the ones kept on purpose", () => {
    const kept = new Set(keep.map((entry) => entry.actorId));
    assert.deepEqual(
      actors.filter((a) => !a.photo && !kept.has(a.id)).map((a) => a.id),
      [],
    );
    assert.ok(keep.every((entry) => entry.reason));
  });

  it("credits every actor, and only known people", () => {
    const credited = new Set(credits.map((credit) => credit.actorId));
    assert.deepEqual(
      [...actorIds].filter((id) => !credited.has(id)),
      [],
    );
    for (const { characterId, actorId } of credits) {
      assert.ok(characterIds.has(characterId), characterId);
      assert.ok(actorIds.has(actorId), actorId);
    }
  });

  it("leaves nothing that points at someone removed", () => {
    for (const { subject, id } of read("billing-overrides"))
      assert.ok((subject === "actor" ? actorIds : characterIds).has(id), id);
    for (const { characterId, image } of read("character-images")) {
      assert.ok(characterIds.has(characterId), characterId);
      assert.ok(existsSync(new URL(`public${image}`, root)), image);
    }
    const aliases = readJson("scripts/catalog-aliases.json").characters;
    for (const id of Object.values(aliases))
      assert.ok(characterIds.has(id as string), String(id));
  });
});
