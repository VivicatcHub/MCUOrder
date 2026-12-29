import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePartialDate } from "../src/domain/entities/partial-date.ts";
import {
  isAbandoned,
  statusOf,
  type ReleaseStatus,
  type Title,
} from "../src/domain/entities/title.ts";
import {
  DEFAULT_RELEASE,
  isReleaseFilter,
  matchesRelease,
  RELEASE_STATUSES,
  stageOf,
} from "../src/domain/services/release-filter.ts";
import { matchesRoadTo } from "../src/domain/services/road-to-filter.ts";
import {
  nextToWatch,
  watchProgress,
} from "../src/domain/services/watch-progress.ts";

const title = (
  id: string,
  release: string | null,
  status: ReleaseStatus | null = null,
) =>
  ({
    id,
    status,
    releaseDate: release ? parsePartialDate(release) : null,
  }) as unknown as Title;

const out = title("out", "2008-05-02");
const planned = title("planned", "2999", "planned");
const announced = title("announced", null, "announced");
const abandoned = title("abandoned", null, "abandoned");
const bare = title("bare", null);
const all = [out, planned, announced, abandoned, bare];

const ids = (titles: readonly Title[]) => titles.map((entry) => entry.id);

test("statusOf: none once out, unknown when the catalog says nothing", () => {
  assert.deepEqual(
    all.map((entry) => statusOf(entry)),
    [null, "planned", "announced", "abandoned", "unknown"],
  );
  // The date alone turns a planned title into a released one.
  const dated = title("dated", "2027-06-18", "planned");
  assert.equal(statusOf(dated, parsePartialDate("2027-06-17")), "planned");
  assert.equal(statusOf(dated, parsePartialDate("2027-06-18")), null);
  // A year or a month alone is not a release until it is over.
  const vague = title("vague", "2027", "planned");
  assert.equal(statusOf(vague, parsePartialDate("2027-01-01")), "planned");
  assert.equal(statusOf(vague, parsePartialDate("2028-01-01")), null);
  const october = title("october", "2027-10", "planned");
  assert.equal(statusOf(october, parsePartialDate("2027-10-31")), "planned");
  assert.equal(statusOf(october, parsePartialDate("2027-11-01")), null);
  assert.equal(isAbandoned(title("stale", "2008", "abandoned")), false);
});

test("matchesRelease filters by stage or by one status", () => {
  const kept = (filter: Parameters<typeof matchesRelease>[1]) =>
    ids(all.filter((entry) => matchesRelease(entry, filter)));
  assert.deepEqual(kept("all"), ids(all));
  assert.deepEqual(kept("released"), ["out"]);
  assert.deepEqual(kept("upcoming"), [
    "planned",
    "announced",
    "abandoned",
    "bare",
  ]);
  for (const status of ["planned", "announced", "abandoned"] as const)
    assert.deepEqual(kept(status), [status]);
  assert.deepEqual(kept("unknown"), ["bare"]);
});

test("the list opens on the titles that are out", () => {
  assert.deepEqual(
    ids(all.filter((entry) => matchesRelease(entry, DEFAULT_RELEASE))),
    ["out"],
  );
});

test("a status is a valid value of ?release= and belongs to Not out", () => {
  assert.ok(RELEASE_STATUSES.every(isReleaseFilter));
  assert.equal(isReleaseFilter("cancelled"), false);
  assert.equal(stageOf("abandoned"), "upcoming");
  assert.equal(stageOf("released"), "released");
});

test("an abandoned title is never counted, offered next or on a road", () => {
  const seen = new Set(["out", "abandoned"]);
  const isWatched = (id: string) => seen.has(id);
  assert.deepEqual(watchProgress(all, isWatched), { seen: 1, total: 4 });
  assert.equal(nextToWatch([out, abandoned, announced], isWatched), 2);
  assert.equal(nextToWatch([abandoned], () => false), -1);
  // Newest first, the list opens on titles nobody can watch yet.
  assert.equal(nextToWatch([announced, abandoned, out], () => false), 2);

  const road = new Set(ids(all));
  assert.equal(matchesRoadTo(abandoned, road), false);
  assert.equal(matchesRoadTo(planned, road), true);
  assert.equal(matchesRoadTo(abandoned, null), true);
});

test("every title that is not out has a status and a source in the catalog", () => {
  const catalog = JSON.parse(
    readFileSync(
      new URL("../src/data/catalog/titles.json", import.meta.url),
      "utf8",
    ),
  ) as {
    id: string;
    releaseDate?: string | null;
    status?: ReleaseStatus;
    statusSource?: string;
  }[];
  const waiting = catalog.filter(
    (entry) =>
      statusOf(title(entry.id, entry.releaseDate ?? null)) !== null,
  );
  for (const entry of waiting) {
    assert.ok(
      entry.status && RELEASE_STATUSES.includes(entry.status),
      `${entry.id} has no valid status`,
    );
    assert.match(entry.statusSource ?? "", /^https:\/\//, entry.id);
    // Planned means a date or at least a year; the others have none.
    assert.equal(
      entry.status === "planned",
      Boolean(entry.releaseDate),
      `${entry.id} is ${entry.status} with date ${entry.releaseDate ?? "none"}`,
    );
  }
});
