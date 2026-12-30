import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseArgs,
  paths,
  readJson,
  requireCredentials,
  root,
  tmdb,
  writeJson,
} from "./lib/tmdb.mjs";

/**
 * Fills src/data/catalog/streaming.json: which big platforms stream each title,
 * country by country, and the page to open there.
 *
 * Availability: TMDB, whose data comes from JustWatch. Subscriptions and free
 * offers only, never rentals or purchases.
 * Links: Wikidata, then streaming-links.json for the pages it does not have.
 * HBO Max has one page per region: "{locale}" stands for it, as in "fr/fr".
 * The platforms' own sites are never read: their robots.txt forbids it.
 */

const streamingPath = resolve(root, "src/data/catalog/streaming.json");
const linksPath = resolve(root, "scripts/streaming-links.json");
const AGENT = { "User-Agent": "marvel-order-catalog/1.0" };
const AT_ONCE = 8;

// One platform goes by several TMDB providers: with or without ads, by region.
const PROVIDERS = {
  disney: [337],
  netflix: [8, 1796],
  prime: [9, 119, 2100],
  hbomax: [1899],
  apple: [350],
};

// Wikidata property → the page behind its value. The first one found wins.
const PAGES = {
  disney: {
    P13902: "https://www.disneyplus.com/browse/",
    P7596: "https://www.disneyplus.com/series/wp/",
    P7595: "https://www.disneyplus.com/movies/wd/",
  },
  netflix: { P1874: "https://www.netflix.com/title/" },
  prime: { P14462: "https://www.primevideo.com/detail/" },
  hbomax: {},
  apple: {
    P9586: "https://tv.apple.com/movie/",
    P9751: "https://tv.apple.com/show/",
  },
};

const { flags } = parseArgs(process.argv.slice(2));
const dryRun = flags.has("dry-run");
requireCredentials();

const today = new Date().toISOString().slice(0, 10);
const titles = readJson(paths.titles);
const byHand = readJson(linksPath);
const known = existsSync(streamingPath) ? readJson(streamingPath).titles : {};

for (const id of Object.keys(byHand)) {
  if (titles.some((title) => title.id === id)) continue;
  console.error(`streaming-links.json: no title with the id "${id}"`);
  process.exit(1);
}

const wanted = titles.filter(
  (title) =>
    title.imdbId &&
    title.releaseDate?.length === 10 &&
    title.releaseDate <= today,
);

/** "imdbId property" → value. */
async function wikidata(imdbIds) {
  const properties = Object.values(PAGES).flatMap(Object.keys);
  const query = `SELECT ?imdb ?p ?value WHERE {
    VALUES ?imdb { ${imdbIds.map((id) => `"${id}"`).join(" ")} } ?item wdt:P345 ?imdb.
    VALUES ?p { ${properties.map((p) => `wdt:${p}`).join(" ")} } ?item ?p ?value.
  }`;
  const response = await fetch("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { ...AGENT, Accept: "application/sparql-results+json" },
    body: new URLSearchParams({ query }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} on Wikidata`);
  const found = new Map();
  for (const { imdb, p, value } of (await response.json()).results.bindings)
    found.set(`${imdb.value} ${p.value.split("/").pop()}`, value.value);
  return found;
}

const once = new Map();
const cached = (path, params) => {
  const key = path + JSON.stringify(params ?? {});
  if (!once.has(key)) once.set(key, tmdb(path, params));
  return once.get(key);
};

const ids = await wikidata([...new Set(wanted.map((title) => title.imdbId))]);

function linkOf(title, platform) {
  const own = byHand[title.id]?.[platform];
  if (own) return own;
  for (const [property, base] of Object.entries(PAGES[platform])) {
    const value = ids.get(`${title.imdbId} ${property}`);
    if (value) return base + value;
  }
  return null;
}

// A season takes the availability of its show: season by season, TMDB misses
// most countries, and it never lists one the show itself does not have.
async function streamingOf(title) {
  const series = title.type === "series";
  const found = await cached(`/find/${title.imdbId}`, {
    external_source: "imdb_id",
  });
  const entry = (series ? found.tv_results : found.movie_results)[0];
  if (!entry) throw new Error("not on TMDB under its IMDb id");
  const page = `${series ? "tv" : "movie"}/${entry.id}`;
  const { results } = await cached(`/${page}/watch/providers`);

  const on = {};
  for (const [platform, providers] of Object.entries(PROVIDERS)) {
    const countries = Object.keys(results).filter((country) =>
      ["flatrate", "free", "ads"].some((kind) =>
        results[country][kind]?.some((offer) =>
          providers.includes(offer.provider_id),
        ),
      ),
    );
    if (countries.length === 0) continue;
    const url = linkOf(title, platform);
    on[platform] = { ...(url ? { url } : {}), in: countries.sort().join(" ") };
  }
  return { tmdb: page, on };
}

const fresh = new Map();
const notes = [];
const queue = [...wanted];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    while (queue.length > 0) {
      const title = queue.shift();
      try {
        fresh.set(title.id, await streamingOf(title));
      } catch (cause) {
        notes.push(`${title.id}: ${cause.message}, kept as it was`);
        if (known[title.id]) fresh.set(title.id, known[title.id]);
      }
    }
  }),
);

// Catalog order, so a refresh only shows what moved.
const merged = {};
for (const title of titles)
  if (fresh.has(title.id)) merged[title.id] = fresh.get(title.id);
if (!dryRun) writeJson(streamingPath, { fetched: today, titles: merged });

console.log(`${fresh.size} of ${wanted.length} released titles looked up\n`);
for (const platform of Object.keys(PROVIDERS)) {
  const there = Object.entries(merged).filter(([, { on }]) => on[platform]);
  const bare = there.filter(([, { on }]) => !on[platform].url);
  console.log(
    `${platform}: ${there.length} titles, without a direct link: ${bare.map(([id]) => id).join(", ") || "-"}`,
  );
}
if (notes.length)
  console.log(["\nworth a look:", ...notes.map((n) => `  ${n}`)].join("\n"));
if (dryRun) console.log("\n(--dry-run: nothing written)");
