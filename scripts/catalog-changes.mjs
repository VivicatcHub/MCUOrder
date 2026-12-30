import { resolve } from "node:path";
import {
  normalize,
  parseArgs,
  paths,
  readJson,
  requireCredentials,
  root,
  seasonOf,
  tmdb,
} from "./lib/tmdb.mjs";

/**
 * Lists what may have changed since the catalog was last touched, against
 * TMDB: titles it lacks, then the dates, facts and casts of the titles that are
 * not out or came out lately. Writes nothing: TMDB is a lead here, not a proof.
 *
 *   npm run catalog:changes [-- --days 365] [-- <title-id>…]
 */

const AT_ONCE = 8;
// Marvel Studios, Marvel Animation, Marvel Television, Marvel Entertainment.
const COMPANIES = "420|13252|38679|7505";
// "marvel cinematic universe", twice on TMDB: finds what has no company yet.
const KEYWORDS = "180547|391379";
const SHOWN = 12;
// Around the titles, never titles of their own.
const EXTRAS = /official podcast|the making of/i;

const { flags, options, positionals } = parseArgs(process.argv.slice(2), [
  "days",
]);
requireCredentials();

const DAY = 24 * 60 * 60 * 1000;
const days = Number(options.get("days") ?? 365);
const iso = (time) => new Date(time).toISOString().slice(0, 10);
const today = iso(Date.now());
const since = iso(Date.now() - days * DAY);

const titles = readJson(paths.titles);
const actors = new Map(readJson(paths.actors).map((one) => [one.id, one]));
const characters = new Map(
  readJson(paths.characters).map((one) => [one.id, one.name]),
);
// "movie/123" → why it stays out of the catalog.
const leftOut = readJson(resolve(root, "scripts/left-out.json"));

for (const id of positionals)
  if (!titles.some((title) => title.id === id)) {
    console.error(`No title with the id "${id}"`);
    process.exit(1);
  }

const isOut = (title) =>
  title.releaseDate?.length === 10 && title.releaseDate <= today;
const watched = titles.filter((title) =>
  positionals.length > 0
    ? positionals.includes(title.id)
    : !isOut(title) || title.releaseDate >= since,
);

async function each(items, work) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (queue.length > 0) await work(queue.shift());
    }),
  );
}

const once = new Map();
const cached = (path, params) => {
  const key = path + JSON.stringify(params ?? {});
  if (!once.has(key)) once.set(key, tmdb(path, params));
  return once.get(key);
};

/** The TMDB page of a title, "movie/36657", or null. */
async function pageOf(title) {
  const series = title.type === "series";
  if (title.imdbId) {
    const found = await cached(`/find/${title.imdbId}`, {
      external_source: "imdb_id",
    });
    const show = found.tv_results?.[0];
    const movie = found.movie_results?.[0];
    if (series ? show : movie)
      return series ? `tv/${show.id}` : `movie/${movie.id}`;
  }
  return title.tmdbId ? `${series ? "tv" : "movie"}/${title.tmdbId}` : null;
}

/** The season an entry stands for: its number, or 1 beside a "Season 2". */
function seasonFor(title) {
  const named = seasonOf(title.title);
  if (named || title.type !== "series") return named;
  const later = titles.some(
    (other) =>
      other.imdbId === title.imdbId && (seasonOf(other.title) ?? 0) > 1,
  );
  return later ? 1 : null;
}

const pages = new Map();
const failed = [];
// Every title, not only the watched ones: this is how a TMDB entry is known.
await each(titles, async (title) => {
  try {
    pages.set(title.id, await pageOf(title));
  } catch (cause) {
    failed.push(`${title.id}: ${cause.message}`);
  }
});

// --- What the catalog lacks

const missing = [];
const inCatalog = new Set(pages.values());

const lists = [];
for (const kind of ["movie", "tv"])
  for (const filter of [
    { with_companies: COMPANIES },
    { with_keywords: KEYWORDS },
  ])
    lists.push({ kind, filter });

if (positionals.length === 0) {
  const seen = new Set();
  await each(lists, async ({ kind, filter }) => {
    for (let page = 1, last = 1; page <= last; page += 1) {
      const found = await tmdb(`/discover/${kind}`, { ...filter, page });
      last = Math.min(found.total_pages, 20);
      for (const one of found.results) {
        const key = `${kind}/${one.id}`;
        const date = one.release_date || one.first_air_date || null;
        if (seen.has(key) || inCatalog.has(key) || leftOut[key]) continue;
        seen.add(key);
        if (EXTRAS.test(one.title ?? one.name)) continue;
        if (date && date < since) continue;
        missing.push(
          `${date ?? "no date"}  ${one.title ?? one.name}  https://www.themoviedb.org/${key}`,
        );
      }
    }
  });

  // New seasons of the shows that are already there.
  const shows = new Map();
  for (const title of titles) {
    const page = pages.get(title.id);
    if (title.type !== "series" || !page) continue;
    shows.set(page, [...(shows.get(page) ?? []), title]);
  }
  await each(shows, async ([page, entries]) => {
    try {
      const show = await cached(`/${page}`);
      const have = new Set(entries.map((entry) => seasonFor(entry) ?? 1));
      for (const season of show.seasons ?? []) {
        if (season.season_number === 0 || have.has(season.season_number))
          continue;
        if (leftOut[`${page}/season/${season.season_number}`]) continue;
        missing.push(
          `${season.air_date ?? "no date"}  ${show.name}, season ${season.season_number}  https://www.themoviedb.org/${page}/season/${season.season_number}`,
        );
      }
    } catch (cause) {
      failed.push(`${page}: ${cause.message}`);
    }
  });
}

// --- What differs in the titles that still move

/** The day it opens in the United States, which the catalog mostly follows. */
async function usDate(page) {
  const { results } = await cached(`/${page}/release_dates`);
  const dates = (
    results.find((one) => one.iso_3166_1 === "US")?.release_dates ?? []
  )
    .filter((one) => one.type >= 2)
    .map((one) => one.release_date.slice(0, 10));
  return dates.sort()[0] ?? null;
}

async function factsOf(title, page) {
  const record = await cached(`/${page}`);
  if (title.type !== "series") {
    const { cast } = await cached(`/${page}/credits`);
    return {
      dates: [record.release_date, await usDate(page)],
      runtime: record.runtime || null,
      episodes: null,
      name: record.title,
      poster: record.poster_path,
      status: record.status,
      cast: cast.map((one) => ({ ...one, part: one.character })),
    };
  }

  const season = seasonFor(title);
  let detail = null;
  try {
    detail = season && (await cached(`/${page}/season/${season}`));
  } catch (cause) {
    if (cause.status !== 404) throw cause;
    return null;
  }
  const base = season ? `/${page}/season/${season}` : `/${page}`;
  const { cast } = await cached(`${base}/aggregate_credits`);
  const runtimes = (detail?.episodes ?? [])
    .map((one) => one.runtime)
    .filter(Boolean);
  return {
    dates: [detail ? detail.air_date : record.first_air_date],
    runtime: runtimes.length
      ? Math.round(runtimes.reduce((a, b) => a + b, 0) / runtimes.length)
      : null,
    // Before a show starts, TMDB counts the one or two episodes it knows of.
    episodes: isOut(title)
      ? detail?.episodes?.length || record.number_of_episodes || null
      : null,
    name: record.name,
    poster: detail ? detail.poster_path : record.poster_path,
    status: record.status,
    cast: cast.map((one) => ({
      ...one,
      part: one.roles.map((role) => role.character).join(" / "),
    })),
  };
}

const notShown = /\bvoice\b|\bdouble\b|stunt|\bself\b|\breader$|puppeteer/i;

function compareCast(title, cast) {
  const credited = title.cast.map((credit) => ({
    ...credit,
    actor: actors.get(credit.actorId),
  }));
  const ids = new Set(credited.map(({ actor }) => actor?.tmdbId));
  const names = new Set(
    credited.map(({ actor }) => actor && normalize(actor.name)),
  );
  const fresh = cast.filter(
    (one) =>
      !ids.has(one.id) &&
      !names.has(normalize(one.name)) &&
      !notShown.test(one.part),
  );
  // catalog:prune removes whoever has no photo: only count them.
  const listed = fresh
    .filter((one) => one.profile_path)
    .map((one) => `${one.name} as ${one.part || "?"}`);
  const faceless = fresh.length - listed.length;

  const there = new Set(cast.map((one) => one.id));
  const thereNames = new Set(cast.map((one) => normalize(one.name)));
  const gone = credited
    .filter(
      ({ actor }) =>
        actor && !there.has(actor.tmdbId) && !thereNames.has(normalize(actor.name)),
    )
    .map(
      ({ actor, characterId }) => `${actor.name} as ${characters.get(characterId)}`,
    );
  return { listed, faceless, gone };
}

const some = (list) =>
  list.slice(0, SHOWN).join("; ") +
  (list.length > SHOWN ? `; … and ${list.length - SHOWN} more` : "");

const report = new Map();
await each(watched, async (title) => {
  const lines = [];
  report.set(title.id, lines);
  const out = isOut(title);

  if (out && title.status) lines.push("is out: drop status, statusNote, statusSource");
  if (out && !title.synopsis) lines.push("is out, no synopsis");
  if (out && !title.loreStart) lines.push("is out, no loreStart: by hand, never a guess");
  if (!title.imdbId) lines.push("no IMDb id");
  if (out && !title.poster) lines.push("is out, no poster");

  const page = pages.get(title.id);
  if (!page) {
    lines.push("not found on TMDB");
    return;
  }
  try {
    const facts = await factsOf(title, page);
    if (!facts) {
      lines.push("TMDB does not have this season yet");
      return;
    }
    const dates = facts.dates.filter(Boolean);
    const known = title.releaseDate ?? "none";
    // "2027-03" is not wrong next to "2027-03-04", only less precise.
    if (dates.length > 0 && !dates.includes(known))
      lines.push(`date ${known} here, ${[...new Set(dates)].join(" or ")} on TMDB`);
    if (facts.runtime && facts.runtime !== title.runtimeMinutes)
      lines.push(`runtime ${title.runtimeMinutes ?? "none"} here, ${facts.runtime} on TMDB`);
    if (facts.episodes && facts.episodes !== title.episodes)
      lines.push(`episodes ${title.episodes ?? "none"} here, ${facts.episodes} on TMDB`);
    if (!title.poster && facts.poster)
      lines.push(`poster on TMDB: https://image.tmdb.org/t/p/w500${facts.poster}`);
    if (!normalize(title.title).includes(normalize(facts.name)))
      lines.push(`called "${facts.name}" on TMDB`);
    if (!out && /cancel/i.test(facts.status)) lines.push(`"${facts.status}" on TMDB`);

    // Voice casts are left out of the catalog on purpose.
    if (!title.animated) {
      const { listed, faceless, gone } = compareCast(title, facts.cast);
      if (listed.length) lines.push(`cast only on TMDB (${listed.length}): ${some(listed)}`);
      if (faceless) lines.push(`${faceless} more on TMDB without a photo`);
      if (gone.length) lines.push(`cast only here (${gone.length}): ${some(gone)}`);
    }
    lines.push(`https://www.themoviedb.org/${page}`);
  } catch (cause) {
    failed.push(`${title.id}: ${cause.message}`);
  }
});

if (flags.has("json")) {
  console.log(
    JSON.stringify({ today, missing, changes: Object.fromEntries(report), failed }, null, 2),
  );
} else {
  const print = (heading, lines) =>
    console.log([`\n## ${heading}`, ...(lines.length ? lines : ["nothing"])].join("\n"));
  console.log(`${today}, titles out since ${since} or not out: ${watched.length}`);
  if (positionals.length === 0)
    print("On TMDB, not in the catalog", missing.sort().map((line) => `- ${line}`));
  for (const [heading, test] of [
    ["Out lately", isOut],
    ["Not out", (title) => !isOut(title)],
  ])
    print(
      heading,
      watched
        .filter(test)
        .flatMap((title) => [
          `- ${title.id} (${[title.status, title.releaseDate ?? "no date"].filter(Boolean).join(", ")})`,
          ...report.get(title.id).map((line) => `    ${line}`),
        ]),
    );
  if (failed.length) print("Not checked", failed.map((line) => `- ${line}`));
}
if (failed.length) process.exitCode = 1;
