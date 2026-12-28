import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Removes the actors without a photo, but for the ones in prune-keep.json, and
// any actor without a credit, then the characters who lost their last actor.
// Edits the text of the files, so that a diff shows removals only.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const inRoot = (path) => resolve(root, path);
const catalog = (name) => inRoot(`src/data/catalog/${name}.json`);

const paths = {
  titles: catalog("titles"),
  actors: catalog("actors"),
  characters: catalog("characters"),
  overrides: catalog("billing-overrides"),
  images: catalog("character-images"),
  groups: catalog("character-groups"),
  aliases: inRoot("scripts/catalog-aliases.json"),
};
// Pages that name characters and actors by id.
const PAGES = [
  "src/features/xmas-list/xmas-list.ts",
  "src/features/after-doomsday/accounts.ts",
];

const dryRun = process.argv.includes("--dry-run");

const raw = Object.fromEntries(
  Object.entries(paths).map(([name, path]) => [
    name,
    readFileSync(path, "utf8"),
  ]),
);
const data = Object.fromEntries(
  Object.entries(raw).map(([name, text]) => [name, JSON.parse(text)]),
);
const keep = JSON.parse(
  readFileSync(inRoot("scripts/prune-keep.json"), "utf8"),
);

// --- What goes

const named = PAGES.filter((page) => existsSync(inRoot(page))).map((page) => ({
  page,
  ids: new Set(
    [
      ...readFileSync(inRoot(page), "utf8").matchAll(/(["'`])([a-z0-9_]+)\1/g),
    ].map((match) => match[2]),
  ),
}));

const actorById = new Map(data.actors.map((actor) => [actor.id, actor]));
const kept = new Set(keep.map((entry) => entry.actorId));
const goes = (credit) => {
  const actor = actorById.get(credit.actorId);
  return actor !== undefined && !actor.photo && !kept.has(actor.id);
};
const stays = (credit) => !goes(credit);

const creditsBefore = data.titles.flatMap((title) => title.cast);
const creditsAfter = creditsBefore.filter(stays);
const castBefore = new Set(creditsBefore.map((credit) => credit.characterId));
const castAfter = new Set(creditsAfter.map((credit) => credit.characterId));

const credited = new Set(creditsAfter.map((credit) => credit.actorId));
const goneActors = new Set(
  data.actors
    .map((actor) => actor.id)
    .filter(
      (id) =>
        goes({ actorId: id }) ||
        (!credited.has(id) && !named.some(({ ids }) => ids.has(id))),
    ),
);
const goneCharacters = new Set(
  [...castBefore].filter((characterId) => !castAfter.has(characterId)),
);
const actorStays = (id) => actorById.has(id) && !goneActors.has(id);
const characterIds = new Set(data.characters.map((character) => character.id));
const characterStays = (id) => characterIds.has(id) && !goneCharacters.has(id);

const imageStays = (portrait) => characterStays(portrait.characterId);
const overrideStays = (override) =>
  override.subject === "actor"
    ? actorStays(override.id)
    : characterStays(override.id);

// --- What must not go

const problems = [];

for (const { page, ids } of named) {
  for (const id of ids) {
    if (goneCharacters.has(id)) problems.push(`${page} shows character "${id}"`);
    if (goneActors.has(id)) problems.push(`${page} shows actor "${id}"`);
  }
}

for (const title of data.titles)
  if (!title.animated && title.cast.length > 0 && !title.cast.some(stays))
    problems.push(`"${title.id}" would be left without a cast`);

if (problems.length > 0) {
  console.error(
    "Nothing written. Add an actor to scripts/prune-keep.json, or find a photo:\n" +
      problems.map((problem) => `  ${problem}`).join("\n"),
  );
  process.exit(1);
}

// --- Editing the text

const eolOf = (text) => (text.includes("\r\n") ? "\r\n" : "\n");

/** Drops the entries of a list written one per line, or as indented blocks. */
function filterLines(lines, indent, test) {
  const pad = " ".repeat(indent);
  const entries = [];
  for (const line of lines) {
    const opens = line.startsWith(pad) && !/^[\s}\]]/.test(line.slice(indent));
    if (opens) entries.push([line]);
    else entries.at(-1).push(line);
  }

  const left = entries
    .map((entry) => entry.join("\n").replace(/,$/, ""))
    .filter((entry) => test(entry));
  return left.flatMap((entry, index) =>
    (index < left.length - 1 ? `${entry},` : entry).split("\n"),
  );
}

function filterList(text, test) {
  const eol = eolOf(text);
  const lines = text.split(eol);
  const end = lines.lastIndexOf("]");
  return [
    lines[0],
    ...filterLines(lines.slice(1, end), 2, (entry) => test(JSON.parse(entry))),
    ...lines.slice(end),
  ].join(eol);
}

function filterCasts(text, test) {
  const eol = eolOf(text);
  const lines = text.split(eol);
  const out = [];
  const testText = (entry) => test(JSON.parse(entry));

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const inline = /^( {4}"cast": \[)(\{.*\})(\],?)$/.exec(line);
    if (inline) {
      const left = inline[2]
        .split(/(?<=\}), (?=\{)/)
        .filter(testText)
        .join(", ");
      out.push(inline[1] + left + inline[3]);
      continue;
    }

    out.push(line);
    if (line !== '    "cast": [') continue;

    const end = lines.findIndex((l, at) => at > index && /^ {4}\],?$/.test(l));
    out.push(...filterLines(lines.slice(index + 1, end), 6, testText));
    index = end - 1;
  }

  return out.join(eol);
}

function filterAliases(text, test) {
  const eol = eolOf(text);
  const lines = text.split(eol);
  const start = lines.indexOf('  "characters": {') + 1;
  const end = lines.findIndex((l, at) => at >= start && /^ {2}\},?$/.test(l));
  if (start === 0) return text;
  return [
    ...lines.slice(0, start),
    ...filterLines(lines.slice(start, end), 4, (entry) =>
      test(Object.values(JSON.parse(`{${entry}}`))[0]),
    ),
    ...lines.slice(end),
  ].join(eol);
}

/** Groups of the characters left; a title's own ones only for its own cast. */
function filterGroups({ everywhere, perTitle }) {
  const only = (tags, test) =>
    Object.fromEntries(Object.entries(tags).filter(([id]) => test(id)));
  const casts = new Map(
    data.titles.map((title) => [
      title.id,
      new Set(title.cast.filter(stays).map((credit) => credit.characterId)),
    ]),
  );
  return {
    everywhere: only(everywhere, characterStays),
    perTitle: Object.fromEntries(
      Object.entries(perTitle)
        .map(([id, tags]) => [id, only(tags, (c) => casts.get(id)?.has(c))])
        .filter(([, tags]) => Object.keys(tags).length > 0),
    ),
  };
}

/** The file as it is kept: one character per line. */
function groupsText({ everywhere, perTitle }, eol) {
  const block = (tags, pad) => {
    const lines = Object.entries(tags).map(
      ([id, groups]) =>
        `${pad}  ${JSON.stringify(id)}: [${groups.map((g) => JSON.stringify(g)).join(", ")}]`,
    );
    return `{\n${lines.join(",\n")}\n${pad}}`;
  };
  const titles = Object.entries(perTitle).map(
    ([id, tags]) => `    ${JSON.stringify(id)}: ${block(tags, "    ")}`,
  );
  return `{\n  "everywhere": ${block(everywhere, "  ")},\n  "perTitle": {\n${titles.join(",\n")}\n  }\n}\n`.replaceAll(
    "\n",
    eol,
  );
}

const wanted = {
  titles: data.titles.map((title) => ({
    ...title,
    cast: title.cast.filter(stays),
  })),
  actors: data.actors.filter((actor) => !goneActors.has(actor.id)),
  characters: data.characters.filter((c) => !goneCharacters.has(c.id)),
  overrides: data.overrides.filter(overrideStays),
  images: data.images.filter(imageStays),
  groups: filterGroups(data.groups),
  aliases: {
    ...data.aliases,
    characters: Object.fromEntries(
      Object.entries(data.aliases.characters).filter(([, id]) =>
        characterStays(id),
      ),
    ),
  },
};
const next = {
  titles: filterCasts(raw.titles, stays),
  actors: filterList(raw.actors, (actor) => !goneActors.has(actor.id)),
  characters: filterList(raw.characters, (c) => !goneCharacters.has(c.id)),
  overrides: filterList(raw.overrides, overrideStays),
  images: filterList(raw.images, imageStays),
  groups: groupsText(filterGroups(data.groups), eolOf(raw.groups)),
  aliases: filterAliases(raw.aliases, characterStays),
};
for (const name of Object.keys(paths))
  if (!isDeepStrictEqual(JSON.parse(next[name]), wanted[name]))
    throw new Error(`${name}: the edited text is not the expected data`);

// --- Pictures nothing shows any more

const sources = readdirSync(inRoot("src"), { recursive: true })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => readFileSync(inRoot(`src/${file}`), "utf8"));
const shown = new Set(wanted.images.map((portrait) => portrait.image));
const pictures = [
  ...new Set(
    data.images.filter((p) => !imageStays(p)).map((portrait) => portrait.image),
  ),
].filter(
  (image) =>
    image.startsWith("/characters/") &&
    !shown.has(image) &&
    !sources.some((source) => source.includes(image)),
);

if (!dryRun) {
  for (const [name, path] of Object.entries(paths))
    if (next[name] !== raw[name]) writeFileSync(path, next[name]);
  for (const image of pictures)
    rmSync(inRoot(`public${image}`), { force: true });
}

// --- Summary

const count = (label, before, after) =>
  `  ${label.padEnd(18)} ${before} → ${after} (${after - before})`;
const losses = data.titles
  .map((title) => ({
    id: title.id,
    before: title.cast.length,
    lost: title.cast.filter(goes).length,
  }))
  .filter((title) => title.lost > 0)
  .sort((a, b) => b.lost - a.lost);
const idle = keep.filter(
  ({ actorId }) => !actorById.has(actorId) || actorById.get(actorId).photo,
);

console.log(
  [
    dryRun ? "--dry-run: nothing written" : "",
    count("credits", creditsBefore.length, creditsAfter.length),
    count("actors", data.actors.length, wanted.actors.length),
    count("characters", data.characters.length, wanted.characters.length),
    count("billing overrides", data.overrides.length, wanted.overrides.length),
    count("character images", data.images.length, wanted.images.length),
    count(
      "group tags",
      Object.keys(data.groups.everywhere).length,
      Object.keys(wanted.groups.everywhere).length,
    ),
    count(
      "cast aliases",
      Object.keys(data.aliases.characters).length,
      Object.keys(wanted.aliases.characters).length,
    ),
    `  picture files      ${pictures.length} removed`,
    losses.length ? `\n${losses.length} titles lose credits, most first:` : "",
    ...losses
      .slice(0, 15)
      .map(({ id, before, lost }) => `  ${id}: ${before} → ${before - lost}`),
    idle.length
      ? `\nno longer needed in prune-keep.json: ${idle.map((e) => e.actorId).join(", ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n"),
);
