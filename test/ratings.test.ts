import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  isOrderMode,
  scoreOrderOf,
  sortTitles,
} from "../src/domain/services/ordering.ts";
import {
  describeRating,
  formatCount,
  formatScore,
} from "../src/domain/services/rating-format.ts";
import { groupByScore } from "../src/features/timeline/lib/eras.ts";
import type { Rating } from "../src/domain/entities/rating.ts";
import type { Title } from "../src/domain/entities/title.ts";
import { proseScores, seasonTable } from "../scripts/lib/tomatometer.mjs";

const rating = (
  source: Rating["source"],
  score: number,
  count: number | null = 100,
): Rating => ({ source, score, count, url: "", readOn: "2026-12-28" });

const title = (id: string, critics: Rating | null, audience: Rating | null) =>
  ({
    id,
    title: id,
    franchise: { id },
    franchiseIndex: 1,
    releaseDate: null,
    ratings: { critics, audience },
  }) as unknown as Title;

const RT = "rotten-tomatoes";
const LIST = [
  title("unscored", null, null),
  title("mid", rating(RT, 82), rating("tmdb", 7.9)),
  title("few", rating(RT, 100, 15), rating("tmdb", 6)),
  title("many", rating(RT, 100, 23), null),
  title("low", rating(RT, 9), rating("tmdb", 8.4)),
];

test("the order comes from the URL, and only known ones pass", () => {
  assert.equal(isOrderMode("critics"), true);
  assert.equal(isOrderMode("audience"), true);
  assert.equal(isOrderMode("imdb"), false);
  assert.equal(isOrderMode(null), false);
  assert.equal(scoreOrderOf("release"), null);
  assert.equal(scoreOrderOf("critics"), "critics");
});

test("sortTitles by score: best first, more reviews break a tie, unscored last", () => {
  assert.deepEqual(
    sortTitles(LIST, "critics").map((one) => one.id),
    ["many", "few", "mid", "low", "unscored"],
  );
  assert.deepEqual(
    sortTitles(LIST, "audience").map((one) => one.id),
    ["low", "mid", "few", "many", "unscored"],
  );
});

test("groupByScore makes bands on the source's own scale and never numbers an unscored title", () => {
  const shape = (kind: "critics" | "audience") =>
    groupByScore(sortTitles(LIST, kind), kind).map((era) => [
      era.label,
      era.suffix,
      era.entries.map((entry) => entry.position),
    ]);
  assert.deepEqual(shape("critics"), [
    ["90%", "to 100%", [1, 2]],
    ["80%", "to 89%", [3]],
    ["0%", "to 9%", [4]],
    ["–", "No score", [null]],
  ]);
  assert.deepEqual(shape("audience"), [
    ["8.0", "to 8.9", [1]],
    ["7.0", "to 7.9", [2]],
    ["6.0", "to 6.9", [3]],
    ["–", "No score", [null, null]],
  ]);
});

test("a score is written on its source's scale, with the source named in words", () => {
  assert.equal(formatScore(rating(RT, 94)), "94%");
  assert.equal(formatScore(rating("tmdb", 7)), "7.0");
  assert.equal(formatCount(rating("tmdb", 7, 29574)), "29,574 votes");
  assert.equal(
    describeRating("Critics", rating(RT, 94, 278)),
    "Critics: 94% on Rotten Tomatoes, 278 reviews",
  );
  assert.equal(
    describeRating("Audience", rating("tmdb", 7.7, null)),
    "Audience: 7.7 out of 10 on TMDB",
  );
});

test("the score file holds only released titles, on the right scales", () => {
  const read = (name: string) =>
    JSON.parse(
      readFileSync(
        new URL(`../src/data/catalog/${name}.json`, import.meta.url),
        "utf8",
      ),
    );
  const released = new Map<string, string | null>(
    read("titles").map((one: { id: string; releaseDate: string | null }) => [
      one.id,
      one.releaseDate,
    ]),
  );
  for (const [id, entry] of Object.entries<Record<string, any>>(
    read("ratings"),
  )) {
    for (const [kind, one] of Object.entries(entry)) {
      const tomatoes = one.source === RT;
      assert.equal(tomatoes, kind === "critics", `${id} ${kind} source`);
      assert.ok(one.score >= 0 && one.score <= (tomatoes ? 100 : 10), id);
      assert.match(one.url, /^https:\/\//);
      // A title another change dropped is ignored by the app, so not an error.
      if (released.has(id))
        assert.ok((released.get(id) ?? "9999") <= one.fetched, `${id} is not out`);
    }
  }
});

test("seasonTable reads each season's score from the Wikipedia template", () => {
  const table = seasonTable(`{{Television critical response
| link1 = Loki season 1#Critical response | rotten_tomatoes1 = 92% (339 reviews)<ref name="a" />
<!-- | rotten_tomatoes3 = 50% (9 reviews) -->
| rotten_tomatoes2 = 81% (1,180 reviews) | metacritic2 = 65 (23 reviews)
}}`);
  assert.deepEqual(
    [...table],
    [
      [1, { score: 92, count: 339 }],
      [2, { score: 81, count: 1180 }],
    ],
  );
});

test("proseScores reads a stated score and the season it is about", () => {
  assert.deepEqual(
    proseScores(
      `The [[review aggregator]] website [[Rotten Tomatoes]] reported a 92% approval rating with an average rating of 7.75/10, based on 428 reviews.<ref>x</ref>`,
    ),
    [{ score: 92, count: 428, season: null }],
  );
  assert.deepEqual(
    proseScores(
      `For the second season, Rotten Tomatoes calculated that 98% of 43 critics reviews were positive.`,
    ),
    [{ score: 98, count: 43, season: 2 }],
  );
  // The season is only in the citation.
  assert.deepEqual(
    proseScores(
      `[[Rotten Tomatoes]] reported an 87% approval rating, based on 15 reviews. The consensus reads: "He is Groot."<ref>{{Cite Rotten Tomatoes |id=i_am_groot |type=tv |season=1}}</ref>`,
    ),
    [{ score: 87, count: 15, season: 1 }],
  );
  assert.deepEqual(proseScores(`{{RT prose|92|7.5|117|A ''dazzling'' blend.|ref=yes}}`), [
    { score: 92, count: 117, season: null },
  ]);
});

test("proseScores takes nothing from an unclear text", () => {
  // No number of its own: Metacritic's must not be taken for it.
  assert.deepEqual(
    proseScores(
      `On [[Rotten Tomatoes]], the film has an approval rating of {{RT data|score}} based on {{RT data|count}} reviews. The consensus reads: "Louder." On [[Metacritic]] it has 38% based on 30 critics.`,
    ),
    [],
  );
  // Only named inside a citation.
  assert.deepEqual(
    proseScores(
      `It fell by 60% in its second week.<ref>{{cite web|website=Rotten Tomatoes|title=80% based on 12 reviews}}</ref>`,
    ),
    [],
  );
});
