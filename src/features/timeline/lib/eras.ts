import type { RatingKind } from "@/domain/entities/rating";
import type { OrderMode, Title } from "@/domain/entities/title";

export interface EraEntry {
  readonly title: Title;
  /** 1-based place in the whole ordered list; null for an unscored title in a ranking. */
  readonly position: number | null;
}

export interface Era {
  readonly key: string;
  /** The big numeral: "2008", "5000", "TBA", or the floor of a score band, "90%". */
  readonly label: string;
  /** "BC" for years before the common era, the top of a score band, otherwise null. */
  readonly suffix: string | null;
  readonly entries: readonly EraEntry[];
}

function yearOf(title: Title, mode: OrderMode): number | null {
  const date = mode === "chronological" ? title.loreStart : title.releaseDate;
  return date ? date.year : null;
}

/** One era per run of neighbours that share a value, in the order given. */
function groupRuns(
  titles: readonly Title[],
  valueOf: (title: Title) => number | null,
  headingOf: (value: number | null) => Pick<Era, "label" | "suffix">,
  /** Whether titles without a value still get a number. */
  numberUnknown: boolean,
): Era[] {
  const eras: Era[] = [];
  let current: { value: number | null; entries: EraEntry[] } | null = null;

  titles.forEach((title, index) => {
    const value = valueOf(title);
    if (!current || current.value !== value) {
      current = { value, entries: [] };
      eras.push({
        key: `${value ?? "tba"}-${index}`,
        ...headingOf(value),
        entries: current.entries,
      });
    }
    current.entries.push({
      title,
      position: value === null && !numberUnknown ? null : index + 1,
    });
  });

  return eras;
}

/**
 * Splits an already ordered list into runs of the same year (release year, or
 * the year the story starts). Runs are never merged across a gap, so the order
 * of the list is kept exactly as given.
 */
export function groupByYear(titles: readonly Title[], mode: OrderMode): Era[] {
  return groupRuns(
    titles,
    (title) => yearOf(title, mode),
    (year) => ({
      label: year === null ? "TBA" : String(Math.abs(year)),
      suffix: year !== null && year < 0 ? "BC" : null,
    }),
    true,
  );
}

/**
 * Splits a list ranked by score into bands: ten points wide on Rotten Tomatoes'
 * scale, one point on TMDB's. Titles without a score come last, unnumbered.
 */
export function groupByScore(
  titles: readonly Title[],
  kind: RatingKind,
): Era[] {
  const percent = titles.some(
    (title) => title.ratings[kind]?.source === "rotten-tomatoes",
  );
  const width = percent ? 10 : 1;
  const top = width * 9;

  return groupRuns(
    titles,
    (title) => {
      const rating = title.ratings[kind];
      // A perfect score sits in the top band rather than alone in its own.
      return rating
        ? Math.min(Math.floor(rating.score / width) * width, top)
        : null;
    },
    (floor) => {
      if (floor === null) return { label: "–", suffix: "No score" };
      if (percent)
        return {
          label: `${floor}%`,
          suffix: `to ${floor === top ? 100 : floor + 9}%`,
        };
      return {
        label: floor.toFixed(1),
        suffix: `to ${floor === top ? "10" : (floor + 0.9).toFixed(1)}`,
      };
    },
    false,
  );
}
