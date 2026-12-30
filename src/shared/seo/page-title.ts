import {
  isAbandoned,
  isUpcoming,
  type Title,
} from "../../domain/entities/title.ts";

export const SITE_NAME = "Marvel Order";
export const HOME_TITLE = `Marvel movies and series in order: MCU, Fox & Sony | ${SITE_NAME}`;
export const NOT_FOUND_TITLE = `Page not found | ${SITE_NAME}`;

export const namedPage = (name: string) => `${name} | ${SITE_NAME}`;

/** "Iron Man (2008)", or the bare name without a date. */
export const datedName = ({ title, releaseDate }: Title) =>
  releaseDate ? `${title} (${releaseDate.year})` : title;

export function titlePage(title: Title): string {
  const about = isAbandoned(title)
    ? "canceled"
    : isUpcoming(title)
      ? "release date & timeline"
      : "timeline order & where to watch";
  return namedPage(`${datedName(title)}: ${about}`);
}
