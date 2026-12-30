import type { Title, TitleId } from "../entities/title";
import {
  compareDates,
  todayPartialDate,
  type PartialDate,
} from "../entities/partial-date.ts";

// Only the newest release is guarded: as soon as a newer one comes out, the
// previous one is fair game for everyone.
export type GuardSlot = "movie" | "series";

export interface GuardedTitle {
  readonly slot: GuardSlot;
  readonly title: Title;
}

// Movies: any studio, as long as it has real actors.
// Series: Marvel Studios live action only.
function fitsSlot(title: Title, slot: GuardSlot): boolean {
  if (title.animated || title.type !== slot) return false;
  return slot === "movie" || title.studio === "Marvel Studios";
}

function isOut(title: Title, today: PartialDate): boolean {
  const date = title.releaseDate;
  return (
    date !== null && date.precision === "day" && compareDates(date, today) <= 0
  );
}

function latestIn(
  titles: readonly Title[],
  slot: GuardSlot,
  today: PartialDate,
): Title | null {
  let latest: Title | null = null;
  for (const title of titles) {
    if (!fitsSlot(title, slot) || !isOut(title, today)) continue;
    if (!latest || compareDates(title.releaseDate!, latest.releaseDate!) > 0)
      latest = title;
  }
  return latest;
}

export function guardedTitles(
  titles: readonly Title[],
  today: PartialDate = todayPartialDate(),
): GuardedTitle[] {
  const slots: GuardSlot[] = ["movie", "series"];
  return slots.flatMap((slot) => {
    const title = latestIn(titles, slot, today);
    return title ? [{ slot, title }] : [];
  });
}

// Strip the cast so nothing downstream (character and actor filters, the
// people picker, billing, the title page) can leak who is in it.
export function redactTitles(
  titles: readonly Title[],
  hidden: ReadonlySet<TitleId>,
): Title[] {
  if (hidden.size === 0) return [...titles];
  return titles.map((title) =>
    hidden.has(title.id) ? { ...title, cast: [], characters: [] } : title,
  );
}
