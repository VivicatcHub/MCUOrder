import type { PartialDate } from "./partial-date";
import type { FilmDependency } from "./dependency";
import type { CharacterGroupIndex } from "./character-group";
import type { Ratings } from "./rating";
import type { Streaming } from "./streaming";
import { todayPartialDate } from "./partial-date.ts";

export type TitleId = string;
export type CharacterId = string;
export type ActorId = string;
export type FranchiseId = string;

export type TitleType = "movie" | "series" | "oneshot";

/**
 * Where a title that is not out yet stands:
 * - planned: official, with a release date or at least a year;
 * - announced: official, without a date;
 * - abandoned: cancelled or shelved, or no longer made according to the studio
 *   or the trade press. It carries no release date;
 * - unknown: never confirmed by the studio, or no reliable news.
 */
export type ReleaseStatus = "planned" | "announced" | "abandoned" | "unknown";

export type OrderMode = "chronological" | "release" | "critics" | "audience";

export type OrderDirection = "ascending" | "descending";

export interface Character {
  readonly id: CharacterId;
  readonly name: string;

  readonly aka?: string;
}

export interface CastCredit {
  readonly characterId: CharacterId;
  readonly actorId: ActorId | null;
}

export interface Actor {
  readonly id: ActorId;
  readonly name: string;

  readonly photo: string | null;
}

export type BillingWeight = "principal" | "supporting";

export type BillingSubject = "character" | "actor";

export interface BillingOverride {
  readonly subject: BillingSubject;
  readonly id: CharacterId | ActorId;
  readonly weight: BillingWeight;

  readonly titleIds: readonly TitleId[] | null;
  readonly note: string | null;
}

/** A character's own picture, from the comics. */
export interface CharacterPortrait {
  readonly characterId: CharacterId;

  readonly image: string;
  /** Where the picture comes from, for credit. */
  readonly source: string;
}

export interface Franchise {
  readonly id: FranchiseId;
  readonly name: string;

  readonly accent: string;
}

export interface Title {
  readonly id: TitleId;
  readonly title: string;
  readonly type: TitleType;
  /** As written in the catalog. Read it through statusOf. */
  readonly status: ReleaseStatus | null;
  readonly statusNote: string | null;
  readonly statusSource: string | null;
  readonly studio: string;

  readonly animated: boolean;
  readonly universe: string | null;
  readonly franchise: Franchise;

  readonly franchiseIndex: number;
  readonly phase: string | null;

  readonly releaseDate: PartialDate | null;

  readonly loreStart: PartialDate | null;
  readonly loreEnd: PartialDate | null;
  readonly loreNote: string | null;

  readonly runtimeMinutes: number | null;

  readonly episodes: number | null;

  readonly cast: readonly CastCredit[];

  readonly characters: readonly CharacterId[];
  readonly synopsis: string;
  readonly poster: string | null;

  readonly imdbId: string | null;

  readonly ratings: Ratings;

  /** Null until the title is out, or when it was not looked up. */
  readonly streaming: Streaming | null;
}

export interface Catalog {
  readonly titles: readonly Title[];
  readonly characters: readonly Character[];
  readonly actors: readonly Actor[];
  readonly franchises: readonly Franchise[];

  readonly billingOverrides: readonly BillingOverride[];
  readonly dependencies: readonly FilmDependency[];
  readonly characterPortraits: readonly CharacterPortrait[];
  readonly characterGroups: CharacterGroupIndex;
  /** The day the streaming offers were read, "2026-12-30". */
  readonly streamingReadOn: string;
}

export function isSeries(title: Title): title is Title & { episodes: number } {
  return title.type === "series";
}

export function isUpcoming(
  title: Title,
  now: PartialDate = todayPartialDate(),
): boolean {
  if (!title.releaseDate) return true;
  // "2027" or "2027-10" says nothing before the year or the month is over.
  const { year, month, day } = title.releaseDate;
  return year * 10000 + (month ?? 99) * 100 + (day ?? 99) > now.sortKey;
}

/** Null once the title is out, even if the catalog still carries a status. */
export function statusOf(
  title: Title,
  now: PartialDate = todayPartialDate(),
): ReleaseStatus | null {
  if (!isUpcoming(title, now)) return null;
  return title.status ?? "unknown";
}

export function isAbandoned(
  title: Title,
  now: PartialDate = todayPartialDate(),
): boolean {
  return title.status === "abandoned" && isUpcoming(title, now);
}

export function totalRuntimeMinutes(title: Title): number | null {
  if (title.runtimeMinutes === null) return null;
  return title.runtimeMinutes * (title.episodes ?? 1);
}
