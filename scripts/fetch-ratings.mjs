import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  normalize,
  parseArgs,
  paths,
  readJson,
  requireCredentials,
  root,
  seasonOf,
  sleep,
  tmdb,
  writeJson,
} from "./lib/tmdb.mjs";
import { proseScores, seasonTable } from "./lib/tomatometer.mjs";

/**
 * Fills src/data/catalog/ratings.json.
 *
 * Critics: Rotten Tomatoes' Tomatometer, read from Wikidata (films) and English
 * Wikipedia (series). Never from rottentomatoes.com itself: its terms of use
 * forbid automated collection.
 * Audience: TMDB's user score.
 *
 * Everything is matched through the IMDb id, then checked against the year.
 */

const ratingsPath = resolve(root, "src/data/catalog/ratings.json");
const AGENT = { "User-Agent": "marvel-order-catalog/1.0" };
const PAUSE_MS = 1500;

// A handful of votes says nothing. A season's score is the mean of its
// episodes, so there the floor is on each episode, not on the total.
const MIN_VOTES = 50;
const MIN_VOTES_PER_EPISODE = 10;
// Rotten Tomatoes itself gives no Tomatometer under five reviews.
const MIN_REVIEWS = 5;

const { flags, positionals } = parseArgs(process.argv.slice(2));
const dryRun = flags.has("dry-run");
requireCredentials();

const today = new Date().toISOString().slice(0, 10);
const titles = readJson(paths.titles);
const known = existsSync(ratingsPath) ? readJson(ratingsPath) : {};

for (const id of positionals) {
  if (titles.some((title) => title.id === id)) continue;
  console.error(`No title with the id "${id}"`);
  process.exit(1);
}

const isOut = (title) =>
  title.releaseDate?.length === 10 && title.releaseDate <= today;
const wanted = titles.filter(
  (title) =>
    isOut(title) &&
    title.imdbId &&
    (positionals.length === 0 || positionals.includes(title.id)),
);

/** "The Animated Series - Saison 1 - 5" stands for the whole run. */
const isWholeRun = (title) => /Saisons?\s*1\s*-\s*\d+\s*$/i.test(title.title);

/** The one season an entry covers, or null when it is the show as a whole. */
function seasonFor(title) {
  if (title.type !== "series") return null;
  const named = seasonOf(title.title);
  if (named) return named;
  // "Daredevil: Born Again" next to "Daredevil: Born Again — Season 2" is season 1.
  const hasLaterSeasons = titles.some(
    (other) => other.imdbId === title.imdbId && seasonOf(other.title) > 1,
  );
  return hasLaterSeasons ? 1 : null;
}

async function getJson(url, options = {}, attempt = 1) {
  const response = await fetch(url, {
    ...options,
    headers: { ...AGENT, ...options.headers },
  });
  if (response.status === 429 && attempt < 5) {
    await sleep(1000 * (Number(response.headers.get("retry-after")) || 20));
    return getJson(url, options, attempt + 1);
  }
  if (!response.ok)
    throw new Error(`HTTP ${response.status} on ${new URL(url).host}`);
  return response.json();
}

async function sparql(query) {
  const data = await getJson("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { Accept: "application/sparql-results+json" },
    body: new URLSearchParams({ query }),
  });
  return data.results.bindings.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([name, { value }]) => [name, value]),
    ),
  );
}

/** imdbId → the Wikidata item: its RT page, Wikipedia article and Tomatometer. */
async function wikidata(imdbIds) {
  const found = new Map();
  const values = imdbIds.map((id) => `"${id}"`).join(" ");
  const of = (imdbId) => {
    if (!found.has(imdbId)) found.set(imdbId, { page: null, article: null, meters: [] });
    return found.get(imdbId);
  };

  for (const row of await sparql(`SELECT ?imdb ?page ?article WHERE {
      VALUES ?imdb { ${values} } ?item wdt:P345 ?imdb.
      OPTIONAL { ?item wdt:P1258 ?page }
      OPTIONAL { ?link schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?article }
    }`)) {
    const item = of(row.imdb);
    item.page ??= row.page ?? null;
    item.article ??= row.article ?? null;
  }
  await sleep(PAUSE_MS);

  // P444 review score, by Rotten Tomatoes (Q105584), as the Tomatometer (Q108403393).
  for (const row of await sparql(`SELECT ?imdb ?item ?score ?at ?count ?rank WHERE {
      VALUES ?imdb { ${values} } ?item wdt:P345 ?imdb; p:P444 ?review.
      ?review ps:P444 ?score; pq:P447 wd:Q105584; pq:P459 wd:Q108403393; wikibase:rank ?rank.
      OPTIONAL { ?review pq:P585 ?at } OPTIONAL { ?review pq:P7887 ?count }
    }`)) {
    const score = /^(\d{1,3})\s*%$/.exec(row.score);
    if (!score || row.rank.endsWith("DeprecatedRank")) continue;
    of(row.imdb).meters.push({
      score: Number(score[1]),
      count: row.count ? Number(row.count) : null,
      asOf: row.at?.slice(0, 10) ?? null,
      preferred: row.rank.endsWith("PreferredRank"),
      via: row.item.replace("http://www.wikidata.org/entity/", "https://www.wikidata.org/wiki/"),
    });
  }
  await sleep(PAUSE_MS);
  return found;
}

/** Article name → its wikitext, with redirects followed. */
async function wikipedia(names) {
  const text = new Map();
  for (let at = 0; at < names.length; at += 20) {
    const batch = names.slice(at, at + 20);
    const { query } = await getJson("https://en.wikipedia.org/w/api.php", {
      method: "POST",
      body: new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        redirects: "1",
        prop: "revisions",
        rvprop: "content",
        rvslots: "main",
        titles: batch.join("|"),
      }),
    });
    const moved = new Map(
      [...(query.normalized ?? []), ...(query.redirects ?? [])].map(
        ({ from, to }) => [from, to],
      ),
    );
    const pages = new Map(query.pages.map((page) => [page.title, page]));
    for (const name of batch) {
      let target = name;
      while (moved.has(target)) target = moved.get(target);
      const content = pages.get(target)?.revisions?.[0].slots.main.content;
      if (content) text.set(name, { name: target, content });
    }
    await sleep(PAUSE_MS);
  }
  return text;
}

const articleUrl = (name) =>
  `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replaceAll(" ", "_"))}`;
const seasonArticle = (article, season) =>
  `${article.replace(/ \([^)]*\)$/, "")} season ${season}`;

function criticsOf(title, item, articles, airedSeasons) {
  if (!item) return null;
  const season = seasonFor(title);
  let best = null;

  if (season === null) {
    const [meter] = item.meters.toSorted(
      (a, b) =>
        b.preferred - a.preferred || (b.asOf ?? "").localeCompare(a.asOf ?? ""),
    );
    if (meter) best = meter;
  }

  if (!best && item.article) {
    const show = articles.get(item.article);
    const own = season && articles.get(seasonArticle(item.article, season));
    const row = season && show && seasonTable(show.content).get(season);
    if (row) best = { ...row, via: articleUrl(show.name) };
    if (!best && own) {
      const line = proseScores(own.content).find(
        (score) => score.season === null || score.season === season,
      );
      if (line) best = { ...line, via: articleUrl(own.name) };
    }
    if (!best && show) {
      // Where a show has several seasons, a season's score has to name its own,
      // and a whole run never takes the score of one season.
      const line = proseScores(show.content).find((score) =>
        airedSeasons === 1
          ? (score.season ?? 1) === 1
          : score.season === season,
      );
      if (line) best = { ...line, via: articleUrl(show.name) };
    }
  }

  if (!best || (best.count !== null && best.count < MIN_REVIEWS)) return null;
  const page = item.page && `https://www.rottentomatoes.com/${item.page}`;
  return {
    source: "rotten-tomatoes",
    score: best.score,
    count: best.count,
    url: page
      ? season
        ? `${page}/s${String(season).padStart(2, "0")}`
        : page
      : best.via,
    via: best.via,
    ...(best.asOf ? { asOf: best.asOf } : {}),
    fetched: today,
  };
}

const once = new Map();
const cached = (path, params) => {
  const key = path + JSON.stringify(params ?? {});
  if (!once.has(key)) once.set(key, tmdb(path, params));
  return once.get(key);
};

/** The TMDB entry behind the IMDb id, or a reason not to trust it. */
async function audienceOf(title) {
  const found = await cached(`/find/${title.imdbId}`, {
    external_source: "imdb_id",
  });
  const series = title.type === "series";
  const entry = (series ? found.tv_results : found.movie_results)[0];
  if (!entry) return { problem: "not on TMDB under its IMDb id" };

  const warnings = [];
  const season = seasonFor(title);
  let date = entry.release_date ?? entry.first_air_date;
  let score = entry.vote_average;
  let votes = entry.vote_count;
  let floor = MIN_VOTES;
  let airedSeasons = null;
  let url = `https://www.themoviedb.org/${series ? "tv" : "movie"}/${entry.id}`;

  if (series) {
    const show = await cached(`/tv/${entry.id}`);
    airedSeasons = show.seasons.filter(
      (one) => one.season_number > 0 && one.air_date && one.air_date <= today,
    ).length;
    if (airedSeasons > 1 && !season && !isWholeRun(title))
      return { problem: `TMDB has ${airedSeasons} seasons, the title names none` };
  }

  if (season) {
    const detail = await cached(`/tv/${entry.id}/season/${season}`);
    date = detail.air_date;
    score = detail.vote_average;
    votes = detail.episodes.reduce((sum, episode) => sum + episode.vote_count, 0);
    floor = MIN_VOTES_PER_EPISODE * detail.episodes.length;
    url += `/season/${season}`;
    if (title.episodes && title.episodes !== detail.episodes.length)
      warnings.push(`${detail.episodes.length} episodes on TMDB, ${title.episodes} here`);
  }

  const years = Math.abs(Number(date?.slice(0, 4)) - Number(title.releaseDate.slice(0, 4)));
  if (!(years <= 1))
    return { problem: `year differs: ${date} on TMDB, ${title.releaseDate} here` };

  const name = normalize(entry.title ?? entry.name);
  if (!normalize(title.title).includes(name))
    warnings.push(`called "${entry.title ?? entry.name}" on TMDB`);

  if (votes < floor) return { warnings, airedSeasons, few: votes };
  return {
    warnings,
    airedSeasons,
    rating: {
      source: "tmdb",
      score: Math.round(score * 10) / 10,
      count: votes,
      url,
      fetched: today,
    },
  };
}

console.log(`${wanted.length} released titles to rate, of ${titles.length}\n`);

const items = await wikidata([...new Set(wanted.map((title) => title.imdbId))]);
const names = new Set();
for (const title of wanted) {
  const item = items.get(title.imdbId);
  if (!item?.article || (title.type !== "series" && item.meters.length > 0)) continue;
  names.add(item.article);
  const season = seasonFor(title);
  if (season) names.add(seasonArticle(item.article, season));
}
const articles = await wikipedia([...names]);

const ratings = {};
const notes = [];
for (const [index, title] of wanted.entries()) {
  const label = `${String(index + 1).padStart(3)}/${wanted.length} ${title.id}`;
  let audience;
  try {
    audience = await audienceOf(title);
  } catch (cause) {
    notes.push(`${title.id}: ${cause.message}, kept as it was`);
    if (known[title.id]) ratings[title.id] = known[title.id];
    continue;
  }
  for (const warning of audience.warnings ?? [])
    notes.push(`${title.id}: ${warning}`);
  if (audience.few !== undefined)
    notes.push(`${title.id}: only ${audience.few} audience votes, left out`);
  if (audience.problem) {
    // The IMDb id may be wrong, so the critics' score would be too.
    notes.push(`${title.id}: ${audience.problem}, no score taken`);
    continue;
  }

  const critics = criticsOf(
    title,
    items.get(title.imdbId),
    articles,
    audience.airedSeasons,
  );
  const entry = {
    ...(critics ? { critics } : {}),
    ...(audience.rating ? { audience: audience.rating } : {}),
  };
  if (Object.keys(entry).length > 0) ratings[title.id] = entry;
  // A score that was there and is gone is worth a look: an article may have changed.
  for (const kind of ["critics", "audience"])
    if (known[title.id]?.[kind] && !entry[kind])
      notes.push(`${title.id}: its ${kind} score is gone`);

  console.log(
    `${label}: critics ${critics ? `${critics.score}% (${critics.count ?? "?"})` : "none"}, ` +
      `audience ${audience.rating ? `${audience.rating.score}/10 (${audience.rating.count})` : "none"}`,
  );
}

// Catalog order, so a refresh only shows the scores that moved.
const merged = {};
for (const title of titles) {
  const refreshed = wanted.includes(title);
  const entry = refreshed ? ratings[title.id] : isOut(title) && known[title.id];
  if (entry) merged[title.id] = entry;
}
if (!dryRun) writeJson(ratingsPath, merged);

const out = titles.filter(isOut);
const missing = (kind) =>
  out.filter((title) => !merged[title.id]?.[kind]).map((title) => title.id);
console.log(
  [
    "",
    `critics: ${out.length - missing("critics").length} of ${out.length} released titles, none for ${missing("critics").join(", ") || "-"}`,
    `audience: ${out.length - missing("audience").length} of ${out.length} released titles, none for ${missing("audience").join(", ") || "-"}`,
    ...(notes.length ? ["\nworth a look:", ...notes.map((note) => `  ${note}`)] : []),
    dryRun ? "\n(--dry-run: nothing written)" : "",
  ].join("\n"),
);
