import { compareOptionalDates } from "../entities/partial-date.ts";
import type { RatingKind } from "../entities/rating";
import type { OrderDirection, OrderMode, Title } from "../entities/title";

const ORDER_MODES: readonly OrderMode[] = [
  "chronological",
  "release",
  "critics",
  "audience",
];

export function isOrderMode(value: unknown): value is OrderMode {
  return ORDER_MODES.includes(value as OrderMode);
}

export function isOrderDirection(value: unknown): value is OrderDirection {
  return value === "ascending" || value === "descending";
}

/** Whose score the order follows, or null when it follows dates. */
export function scoreOrderOf(mode: OrderMode): RatingKind | null {
  return mode === "critics" || mode === "audience" ? mode : null;
}

/**
 * The way each order runs until the visitor turns it: the latest release first,
 * the story from its beginning, the best score first.
 */
export function defaultDirectionOf(mode: OrderMode): OrderDirection {
  return mode === "chronological" ? "ascending" : "descending";
}

/** Best first; at the same score, the one more people rated; unscored last. */
function compareByScore(a: Title, b: Title, kind: RatingKind): number {
  const one = a.ratings[kind];
  const two = b.ratings[kind];
  if (one && two)
    return two.score - one.score || (two.count ?? 0) - (one.count ?? 0);
  if (one) return -1;
  return two ? 1 : 0;
}

/**
 * One direction is the exact reverse of the other, except that titles without
 * the date or the score the order follows stay last.
 */
export function sortTitles(
  titles: readonly Title[],
  mode: OrderMode,
  direction: OrderDirection = defaultDirectionOf(mode),
): Title[] {
  const kind = scoreOrderOf(mode);
  const sorted = [...titles];
  sorted.sort((a, b) => {
    if (mode === "chronological") {
      const byStart = compareOptionalDates(a.loreStart, b.loreStart);
      if (byStart !== 0) return byStart;
      const byEnd = compareOptionalDates(a.loreEnd, b.loreEnd);
      if (byEnd !== 0) return byEnd;
    } else {
      const byScore = kind ? compareByScore(a, b, kind) : 0;
      if (byScore !== 0) return byScore;
      const byRelease = compareOptionalDates(a.releaseDate, b.releaseDate);
      if (byRelease !== 0) return byRelease;
    }
    if (a.franchise.id === b.franchise.id)
      return a.franchiseIndex - b.franchiseIndex;
    return a.title.localeCompare(b.title);
  });
  // The sort above runs dates oldest first and scores best first.
  if (direction === (kind ? "descending" : "ascending")) return sorted;

  const isKnown = (title: Title) =>
    kind
      ? title.ratings[kind] !== null
      : (mode === "chronological" ? title.loreStart : title.releaseDate) !==
        null;
  return [
    ...sorted.filter(isKnown).reverse(),
    ...sorted.filter((title) => !isKnown(title)),
  ];
}
