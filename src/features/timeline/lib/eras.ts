import type { OrderMode, Title } from "@/domain/entities/title";

export interface EraEntry {
  readonly title: Title;
  /** 1-based place in the whole ordered list. */
  readonly position: number;
}

export interface Era {
  readonly key: string;
  /** The big numeral: "2008", "5000", or "TBA". */
  readonly label: string;
  /** "BC" for years before the common era, otherwise null. */
  readonly suffix: string | null;
  readonly entries: readonly EraEntry[];
}

function yearOf(title: Title, mode: OrderMode): number | null {
  const date = mode === "chronological" ? title.loreStart : title.releaseDate;
  return date ? date.year : null;
}

/**
 * Splits an already ordered list into runs of the same year (release year, or
 * the year the story starts). Runs are never merged across a gap, so the order
 * of the list is kept exactly as given.
 */
export function groupByYear(titles: readonly Title[], mode: OrderMode): Era[] {
  const eras: Era[] = [];
  let current: {
    key: string;
    year: number | null;
    entries: EraEntry[];
  } | null = null;

  titles.forEach((title, index) => {
    const year = yearOf(title, mode);
    if (!current || current.year !== year) {
      current = { key: `${year ?? "tba"}-${index}`, year, entries: [] };
      eras.push({
        key: current.key,
        label: year === null ? "TBA" : String(Math.abs(year)),
        suffix: year !== null && year < 0 ? "BC" : null,
        entries: current.entries,
      });
    }
    current.entries.push({ title, position: index + 1 });
  });

  return eras;
}
