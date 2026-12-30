import {
  isAbandoned,
  isUpcoming,
  type Catalog,
  type Title,
} from "../src/domain/entities/title.ts";
import {
  formatDateRange,
  formatPartialDate,
  todayPartialDate,
  type PartialDate,
} from "../src/domain/entities/partial-date.ts";
import { formatRuntime } from "../src/domain/services/formatting.ts";
import { sortTitles } from "../src/domain/services/ordering.ts";
import { guardedTitles } from "../src/domain/services/spoiler-guard.ts";
import { EXTRAS } from "../src/features/extras/extras.ts";
import {
  datedName,
  HOME_TITLE,
  namedPage,
  NOT_FOUND_TITLE,
  SITE_NAME,
  titlePage,
} from "../src/shared/seo/page-title.ts";

export const SITE_URL = "https://mcu.fdh.lol";

const HOME_DESCRIPTION =
  "Every Marvel, Fox and Sony film and series on one wall, in lore chronology or release order, with casts, scores and where to watch them.";

const CAST_SHOWN = 20;
const DESCRIPTION_LENGTH = 160;

export interface Page {
  /** "/title/iron_man"; null for the 404 page, which has no address. */
  readonly path: string | null;
  readonly title: string;
  readonly description: string;
  /** From the root of the site. */
  readonly image: string;
  readonly largeImage: boolean;
  /** What the page says before the app starts, as HTML. */
  readonly body: string;
  readonly jsonLd: object | null;
}

export const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function shorten(text: string, length = DESCRIPTION_LENGTH): string {
  if (text.length <= length) return text;
  const cut = text.slice(0, length - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

const link = (href: string, text: string) =>
  `<a href="${href}">${escapeHtml(text)}</a>`;

const titleLink = (title: Title) =>
  link(`/title/${title.id}`, datedName(title));

const list = (items: readonly string[]) =>
  `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

/**
 * The titles whose cast the static page keeps to itself: the ones the spoiler
 * guard hides, and the ones to come, which it will hide the day they are out.
 */
function castlessIds(catalog: Catalog, today: PartialDate): Set<string> {
  return new Set([
    ...guardedTitles(catalog.titles, today).map(({ title }) => title.id),
    ...catalog.titles
      .filter((title) => isUpcoming(title, today))
      .map((title) => title.id),
  ]);
}

function homePage(catalog: Catalog): Page {
  return {
    path: "/",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    image: "/icon-512.png",
    largeImage: false,
    body: [
      `<h1>${SITE_NAME}</h1>`,
      `<p>${escapeHtml(HOME_DESCRIPTION)}</p>`,
      list(sortTitles(catalog.titles, "release", "descending").map(titleLink)),
      list(EXTRAS.map((extra) => link(extra.path, extra.title))),
    ].join(""),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: HOME_DESCRIPTION,
    },
  };
}

function detailsPage(
  title: Title,
  catalog: Catalog,
  showCast: boolean,
  today: PartialDate,
): Page {
  const path = `/title/${title.id}`;
  const actorNames = new Map(catalog.actors.map(({ id, name }) => [id, name]));
  const characterNames = new Map(
    catalog.characters.map(({ id, name }) => [id, name]),
  );
  const cast = showCast ? title.cast.slice(0, CAST_SHOWN) : [];
  const actors = [
    ...new Set(
      cast.flatMap(({ actorId }) => actorNames.get(actorId ?? "") ?? []),
    ),
  ];

  const released = title.releaseDate && formatPartialDate(title.releaseDate);
  const lore = formatDateRange(title.loreStart, title.loreEnd);
  const facts: [string, string | null][] = [
    [isUpcoming(title, today) ? "Releases" : "Released", released],
    ["In the lore", lore],
    ["Runtime", formatRuntime(title)],
    ["Franchise", title.franchise.name],
    ["Phase", title.phase],
    ["Universe", title.universe],
    ["Studio", title.studio],
  ];
  const siblings = catalog.titles
    .filter(
      (other) =>
        other.franchise.id === title.franchise.id && other.id !== title.id,
    )
    .sort((a, b) => a.franchiseIndex - b.franchiseIndex);

  const summary = [
    isAbandoned(title, today) ? "Canceled." : null,
    // Some titles have no synopsis yet: name the thing, then.
    !title.synopsis &&
      `${datedName(title)}, a ${title.studio} ${title.type === "series" ? "series" : "film"} on the ${SITE_NAME} timeline.`,
    lore && `Set in ${lore}.`,
    title.synopsis,
  ];

  return {
    path,
    title: titlePage(title),
    description: shorten(summary.filter(Boolean).join(" ")),
    image: title.poster ?? "/icon-512.png",
    largeImage: title.poster !== null,
    body: [
      `<p>${link("/", SITE_NAME)}</p>`,
      `<h1>${escapeHtml(title.title)}</h1>`,
      title.synopsis && `<p>${escapeHtml(title.synopsis)}</p>`,
      title.statusNote && `<p>${escapeHtml(title.statusNote)}</p>`,
      list(
        facts.flatMap(([label, value]) =>
          value ? [`${label}: ${escapeHtml(value)}`] : [],
        ),
      ),
      title.loreNote && `<p>${escapeHtml(title.loreNote)}</p>`,
      cast.length > 0 &&
        `<h2>Cast</h2>${list(
          cast.map(({ actorId, characterId }) =>
            escapeHtml(
              [actorNames.get(actorId ?? ""), characterNames.get(characterId)]
                .filter(Boolean)
                .join(" as "),
            ),
          ),
        )}`,
      siblings.length > 0 &&
        `<h2>${escapeHtml(title.franchise.name)}</h2>${list(siblings.map(titleLink))}`,
    ]
      .filter(Boolean)
      .join(""),
    // The scores stay out: Google wants none taken from other sites.
    jsonLd: {
      "@context": "https://schema.org",
      "@type": title.type === "series" ? "TVSeries" : "Movie",
      name: title.title,
      url: SITE_URL + path,
      ...(title.synopsis && { description: title.synopsis }),
      ...(title.poster && { image: new URL(title.poster, SITE_URL).href }),
      ...(title.releaseDate && { datePublished: title.releaseDate.raw }),
      ...(title.imdbId && {
        sameAs: `https://www.imdb.com/title/${title.imdbId}/`,
      }),
      ...(actors.length > 0 && {
        actor: actors.map((name) => ({ "@type": "Person", name })),
      }),
    },
  };
}

const extraPages = (): Page[] =>
  EXTRAS.map((extra) => ({
    path: extra.path,
    title: namedPage(extra.title),
    description: extra.hint,
    image: "/icon-512.png",
    largeImage: false,
    body: `<p>${link("/", SITE_NAME)}</p><h1>${escapeHtml(extra.title)}</h1><p>${escapeHtml(extra.hint)}</p>`,
    jsonLd: null,
  }));

const notFoundPage: Page = {
  path: null,
  title: NOT_FOUND_TITLE,
  description: "This page snapped out of existence.",
  image: "/icon-512.png",
  largeImage: false,
  body: `<h1>404</h1><p>This page snapped out of existence.</p><p>${link("/", "Back to the wall")}</p>`,
  jsonLd: null,
};

export function pagesOf(
  catalog: Catalog,
  today: PartialDate = todayPartialDate(),
): Page[] {
  const castless = castlessIds(catalog, today);
  return [
    homePage(catalog),
    ...extraPages(),
    ...catalog.titles.map((title) =>
      detailsPage(title, catalog, !castless.has(title.id), today),
    ),
    notFoundPage,
  ];
}
