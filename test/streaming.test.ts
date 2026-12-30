import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  countByPlatform,
  countryFrom,
  matchesPlatforms,
  offersIn,
  parsePlatforms,
  serializePlatforms,
  streamingCountries,
} from "../src/domain/services/platform-filter.ts";
import { offerUrl, watchPageUrl } from "../src/domain/services/external-links.ts";
import {
  isPlatform,
  type PlatformId,
  type StreamingOffer,
} from "../src/domain/entities/streaming.ts";
import type { Title } from "../src/domain/entities/title.ts";

const offer = (
  platform: PlatformId,
  countries: string,
  url: string | null = null,
): StreamingOffer => ({
  platform,
  url,
  countries: new Set(countries.split(" ")),
});

const title = (name: string, ...offers: StreamingOffer[]) =>
  ({ title: name, streaming: { tmdbPage: "movie/1", offers } }) as unknown as Title;

const BLADE = title("Blade", offer("hbomax", "FR"), offer("netflix", "BE"));
const VENOM = title("Venom", offer("prime", "FR"), offer("netflix", "FR"));
const UNRELEASED = { title: "Soon", streaming: null } as unknown as Title;

test("the platforms go through the URL and back, unknown ones dropped", () => {
  assert.equal(serializePlatforms(["netflix", "disney"]), "disney-netflix");
  assert.deepEqual(parsePlatforms("netflix-disney"), ["disney", "netflix"]);
  assert.deepEqual(parsePlatforms("netflix-nope"), ["netflix"]);
  assert.deepEqual(parsePlatforms(null), []);
});

test("a title counts only where the platform has it", () => {
  assert.equal(matchesPlatforms(BLADE, ["netflix"], "BE"), true);
  assert.equal(matchesPlatforms(BLADE, ["netflix"], "FR"), false);
  assert.equal(matchesPlatforms(BLADE, ["netflix", "hbomax"], "FR"), true);
});

test("no platform picked keeps everything; a pick drops what is not out", () => {
  assert.equal(matchesPlatforms(UNRELEASED, [], "FR"), true);
  assert.equal(matchesPlatforms(UNRELEASED, ["disney"], "FR"), false);
});

test("offers and counts follow the country", () => {
  assert.deepEqual(
    offersIn(VENOM, "FR").map((one) => one.platform),
    ["netflix", "prime"],
  );
  const list = [BLADE, VENOM, UNRELEASED];
  assert.deepEqual([...countByPlatform(list, "BE")], [["netflix", 1]]);
  assert.deepEqual(streamingCountries(list).sort(), ["BE", "FR"]);
});

test("the country is guessed from the browser's languages", () => {
  assert.equal(countryFrom(["fr"]), "FR");
  assert.equal(countryFrom(["fr-BE", "en"]), "BE");
  assert.equal(countryFrom(["not a tag", "en-GB"]), "GB");
  assert.equal(countryFrom([]), "US");
});

test("a link opens the title's page, else a search, else every option", () => {
  const show = title("Runaways — Season 2");
  const streaming = show.streaming!;
  const url = (one: StreamingOffer) => offerUrl(show, streaming, one, "FR");
  assert.equal(url(offer("disney", "FR", "https://d.example/1")), "https://d.example/1");
  assert.equal(
    url(offer("prime", "FR")),
    "https://www.primevideo.com/search?phrase=Runaways",
  );
  assert.equal(url(offer("disney", "FR")), watchPageUrl(streaming, "FR"));
  assert.equal(
    watchPageUrl(streaming, "FR"),
    "https://www.themoviedb.org/movie/1/watch?locale=FR",
  );
});

test("HBO Max links go to the pages of the country", () => {
  const page = offer("hbomax", "FR", "https://www.hbomax.com/{locale}/movie/1");
  const url = (country: string) =>
    offerUrl(BLADE, BLADE.streaming!, page, country);
  assert.equal(url("FR"), "https://www.hbomax.com/fr/fr/movie/1");
  assert.equal(url("BR"), "https://www.hbomax.com/br/pt/movie/1");
  assert.equal(url("MX"), "https://www.hbomax.com/mx/es/movie/1");
  assert.equal(url("BE"), "https://www.hbomax.com/be/en/movie/1");
  assert.equal(url("MC"), "https://www.hbomax.com/fr/fr/movie/1");
});

const read = (path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

const HOSTS: Record<PlatformId, string> = {
  disney: "www.disneyplus.com",
  netflix: "www.netflix.com",
  prime: "www.primevideo.com",
  hbomax: "www.hbomax.com",
  apple: "tv.apple.com",
};

test("streaming.json: known titles and platforms, links on the right site", () => {
  const { fetched, titles } = read("../src/data/catalog/streaming.json");
  const ids = new Set(
    read("../src/data/catalog/titles.json").map((one: { id: string }) => one.id),
  );
  assert.match(fetched, /^\d{4}-\d{2}-\d{2}$/);
  for (const [id, entry] of Object.entries<{
    tmdb: string;
    on: Record<string, { url?: string; in: string }>;
  }>(titles)) {
    assert.ok(ids.has(id), id);
    assert.match(entry.tmdb, /^(movie|tv)\/\d+$/);
    for (const [platform, { url, in: countries }] of Object.entries(entry.on)) {
      assert.ok(isPlatform(platform), `${id}: ${platform}`);
      assert.match(countries, /^[A-Z]{2}( [A-Z]{2})*$/, id);
      if (url) assert.equal(new URL(url).host, HOSTS[platform], id);
    }
  }
});
