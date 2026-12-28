import { isAbandoned, type Title, type TitleId } from "../entities/title.ts";

/** An abandoned title can never be watched, so it is left out of both counts. */
export function watchProgress(
  titles: readonly Title[],
  isWatched: (id: TitleId) => boolean,
): { seen: number; total: number } {
  const watchable = titles.filter((title) => !isAbandoned(title));
  return {
    seen: watchable.filter((title) => isWatched(title.id)).length,
    total: watchable.length,
  };
}

/** Index of the first title left to watch, or -1. */
export function nextToWatch(
  titles: readonly Title[],
  isWatched: (id: TitleId) => boolean,
): number {
  return titles.findIndex(
    (title) => !isWatched(title.id) && !isAbandoned(title),
  );
}
