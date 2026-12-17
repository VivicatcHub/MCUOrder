import { isUpcoming, type Title } from "../entities/title";

export type ReleaseFilter = "all" | "released" | "upcoming";

export const RELEASE_FILTERS: readonly ReleaseFilter[] = [
  "all",
  "released",
  "upcoming",
];

export const RELEASE_FILTER_LABEL: Record<ReleaseFilter, string> = {
  all: "All",
  released: "Out",
  upcoming: "Upcoming",
};

export const RELEASE_FILTER_TITLE: Record<ReleaseFilter, string> = {
  all: "Released and upcoming titles",
  released: "Hide upcoming titles",
  upcoming: "Upcoming titles only",
};

export function matchesRelease(title: Title, filter: ReleaseFilter): boolean {
  if (filter === "all") return true;
  return (filter === "upcoming") === isUpcoming(title);
}

export function isReleaseFilter(value: unknown): value is ReleaseFilter {
  return RELEASE_FILTERS.includes(value as ReleaseFilter);
}
