import type { TitleId } from "../entities/title";

const seasons = (show: string, count: number): readonly TitleId[] =>
  Array.from({ length: count }, (_, index) => `${show}_season_${index + 1}`);

/** Entries that stood for a whole show, and the seasons that replaced them. */
export const FORMER_TITLES: ReadonlyMap<TitleId, readonly TitleId[]> = new Map([
  ["x_men_serie", seasons("x_men_the_animated_series", 5)],
  ["iron_man_serie", seasons("iron_man_the_animated_series", 2)],
  ["fantastic_four", seasons("fantastic_four_the_animated_series", 2)],
  ["spider_man_serie", seasons("spider_man_the_animated_series", 5)],
]);

/** A show watched before it was split counts as all its seasons watched. */
export const withoutFormerTitles = (ids: readonly TitleId[]): TitleId[] => [
  ...new Set(ids.flatMap((id) => FORMER_TITLES.get(id) ?? [id])),
];
