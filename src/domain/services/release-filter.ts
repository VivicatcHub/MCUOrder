import {
  isUpcoming,
  statusOf,
  type ReleaseStatus,
  type Title,
} from "../entities/title.ts";

/** One value, so "out" can never be combined with a status: ?release=planned */
export type ReleaseFilter = "all" | "released" | "upcoming" | ReleaseStatus;

/** What the list opens on, and goes back to when the filters are cleared. */
export const DEFAULT_RELEASE: ReleaseFilter & ReleaseStage = "released";

export const RELEASE_STATUSES: readonly ReleaseStatus[] = [
  "planned",
  "announced",
  "abandoned",
  "unknown",
];

export const RELEASE_STATUS_LABEL: Record<ReleaseStatus, string> = {
  planned: "Planned",
  announced: "Announced",
  abandoned: "Abandoned",
  unknown: "Unknown",
};

export const RELEASE_STATUS_TITLE: Record<ReleaseStatus, string> = {
  planned: "Official, with a date or a year",
  announced: "Official, no date yet",
  abandoned: "No longer being made",
  unknown: "Not confirmed by the studio",
};

export type ReleaseStage = "all" | "released" | "upcoming";

export const RELEASE_STAGES: readonly ReleaseStage[] = [
  "all",
  "released",
  "upcoming",
];

export const RELEASE_STAGE_LABEL: Record<ReleaseStage, string> = {
  all: "All",
  released: "Out",
  upcoming: "Not out",
};

export const RELEASE_STAGE_TITLE: Record<ReleaseStage, string> = {
  all: "Titles that are out and titles that are not",
  released: "Only titles that are out",
  upcoming: "Only titles that are not out",
};

export function isReleaseStatus(value: unknown): value is ReleaseStatus {
  return RELEASE_STATUSES.includes(value as ReleaseStatus);
}

/** Every status belongs to the titles that are not out. */
export function stageOf(filter: ReleaseFilter): ReleaseStage {
  return isReleaseStatus(filter) ? "upcoming" : filter;
}

export function matchesRelease(title: Title, filter: ReleaseFilter): boolean {
  if (filter === "all") return true;
  if (isReleaseStatus(filter)) return statusOf(title) === filter;
  return (filter === "upcoming") === isUpcoming(title);
}

export function isReleaseFilter(value: unknown): value is ReleaseFilter {
  return (
    RELEASE_STAGES.includes(value as ReleaseStage) || isReleaseStatus(value)
  );
}
