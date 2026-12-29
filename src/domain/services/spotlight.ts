import type { ActorId, CharacterId, Title, TitleId } from "../entities/title";
import { featuresActor } from "./actor-filter";
import { featuresCharacter } from "./character-filter";
import { featuresPair } from "./pair-filter";
import { matchesPhase, type PhaseFilter } from "./phase-filter";
import {
  DEFAULT_RELEASE,
  matchesRelease,
  type ReleaseFilter,
} from "./release-filter";
import { matchesRoadTo } from "./road-to-filter";
import { matchesStudio, type StudioFilter } from "./studio-filter";
import { matchesType, type TypeFilter } from "./type-filter";
import { matchesUniverse, type UniverseFilter } from "./universe-filter";
import { matchesWatchedFilter, type WatchedFilter } from "./watched-filter";

export interface Spotlight {
  /** With actorId too, a pair: this character as played by this actor. */
  readonly characterId: CharacterId | null;
  readonly actorId: ActorId | null;
  readonly studio: StudioFilter;
  readonly type: TypeFilter;
  readonly phase: PhaseFilter;
  readonly universe: UniverseFilter;
  readonly watched: WatchedFilter;
  readonly release: ReleaseFilter;
  readonly roadTo: TitleId | null;
}

export const NO_SPOTLIGHT: Spotlight = {
  characterId: null,
  actorId: null,
  studio: "all",
  type: "all",
  phase: "all",
  universe: "all",
  watched: "all",
  release: DEFAULT_RELEASE,
  roadTo: null,
};

export function isSpotlit(
  title: Title,
  spotlight: Spotlight,
  isWatched: boolean,
  roadToPrerequisites: ReadonlySet<TitleId> | null,
): boolean {
  return (
    featuresCharacter(title, spotlight.characterId) &&
    featuresActor(title, spotlight.actorId) &&
    featuresPair(title, spotlight.characterId, spotlight.actorId) &&
    matchesStudio(title, spotlight.studio) &&
    matchesType(title, spotlight.type) &&
    matchesPhase(title, spotlight.phase) &&
    matchesUniverse(title, spotlight.universe) &&
    matchesWatchedFilter(isWatched, spotlight.watched) &&
    matchesRelease(title, spotlight.release) &&
    matchesRoadTo(title, roadToPrerequisites)
  );
}

export function isSpotlightActive(spotlight: Spotlight): boolean {
  return (
    spotlight.characterId !== null ||
    spotlight.actorId !== null ||
    spotlight.studio !== "all" ||
    spotlight.type !== "all" ||
    spotlight.phase !== "all" ||
    spotlight.universe !== "all" ||
    spotlight.watched !== "all" ||
    spotlight.release !== DEFAULT_RELEASE ||
    spotlight.roadTo !== null
  );
}

export function applySpotlight(
  titles: readonly Title[],
  spotlight: Spotlight,
  watchedIds: ReadonlySet<string> = new Set(),
  roadToPrerequisites: ReadonlySet<TitleId> | null = null,
): Title[] {
  return titles.filter((title) =>
    isSpotlit(title, spotlight, watchedIds.has(title.id), roadToPrerequisites),
  );
}
