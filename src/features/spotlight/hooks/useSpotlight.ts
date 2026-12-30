import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import type { ActorId, CharacterId, TitleId } from "@/domain/entities/title";
import { isSpotlightActive, type Spotlight } from "@/domain/services/spotlight";
import { ALL_PHASES, type PhaseFilter } from "@/domain/services/phase-filter";
import {
  ALL_STUDIOS,
  type StudioFilter,
} from "@/domain/services/studio-filter";
import { isTypeFilter, type TypeFilter } from "@/domain/services/type-filter";
import {
  ALL_UNIVERSES,
  type UniverseFilter,
} from "@/domain/services/universe-filter";
import {
  DEFAULT_RELEASE,
  isReleaseFilter,
  type ReleaseFilter,
} from "@/domain/services/release-filter";
import {
  isWatchedFilter,
  type WatchedFilter,
} from "@/domain/services/watched-filter";
import {
  isCountryCode,
  type CountryCode,
  type PlatformId,
} from "@/domain/entities/streaming";
import {
  parsePlatforms,
  serializePlatforms,
} from "@/domain/services/platform-filter";
import { useCountry } from "@/features/streaming/use-country";
import { spotlightStorage } from "../storage/spotlight-storage";

const CHARACTER = "c";
const ACTOR = "a";
const STUDIO = "studio";
const TYPE = "type";
const PHASE = "phase";
const UNIVERSE = "universe";
const WATCHED = "watched";
const RELEASE = "release";
const ROAD_TO = "road";
const PLATFORMS = "on";
// Only beside PLATFORMS, so that a shared link shows the same list everywhere.
const COUNTRY = "in";

export function useSpotlight({ persist = false }: { persist?: boolean } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const characterId: CharacterId | null = searchParams.get(CHARACTER) || null;
  const actorId: ActorId | null = searchParams.get(ACTOR) || null;
  const studio: StudioFilter = searchParams.get(STUDIO) || ALL_STUDIOS;
  const rawType = searchParams.get(TYPE);
  const phase: PhaseFilter = searchParams.get(PHASE) || ALL_PHASES;
  const universe: UniverseFilter = searchParams.get(UNIVERSE) || ALL_UNIVERSES;
  const rawWatched = searchParams.get(WATCHED);
  const rawRelease = searchParams.get(RELEASE);
  const roadTo: TitleId | null = searchParams.get(ROAD_TO) || null;

  const rawPlatforms = searchParams.get(PLATFORMS);
  const rawCountry = searchParams.get(COUNTRY);
  const [ownCountry, setOwnCountry] = useCountry();
  const country: CountryCode =
    rawPlatforms && isCountryCode(rawCountry) ? rawCountry : ownCountry;

  const spotlight: Spotlight = useMemo(
    () => ({
      characterId,
      actorId,
      studio,
      type: isTypeFilter(rawType) ? rawType : "all",
      phase,
      universe,
      watched: isWatchedFilter(rawWatched) ? rawWatched : "all",
      release: isReleaseFilter(rawRelease) ? rawRelease : DEFAULT_RELEASE,
      roadTo,
      platforms: parsePlatforms(rawPlatforms),
      country,
    }),
    [
      characterId,
      actorId,
      studio,
      rawType,
      phase,
      universe,
      rawWatched,
      rawRelease,
      roadTo,
      rawPlatforms,
      country,
    ],
  );

  const patch = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          mutate(next);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const restored = useRef(!persist);
  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      if (!characterId && !actorId) {
        const saved = spotlightStorage.read();
        if (saved) {
          patch((params) => {
            if (saved.lens === "actor") params.set(ACTOR, saved.id);
            else params.set(CHARACTER, saved.id);
            if (saved.lens === "pair") params.set(ACTOR, saved.actorId);
          });
          return;
        }
      }
    }
    if (!persist) return;
    spotlightStorage.write(
      characterId && actorId
        ? { lens: "pair", id: characterId, actorId }
        : actorId
          ? { lens: "actor", id: actorId }
          : characterId
            ? { lens: "character", id: characterId }
            : null,
    );
  }, [persist, characterId, actorId, patch]);

  const setCharacter = useCallback(
    (id: CharacterId | null) =>
      patch((params) => {
        params.delete(ACTOR);
        if (id) params.set(CHARACTER, id);
        else params.delete(CHARACTER);
      }),
    [patch],
  );

  const setActor = useCallback(
    (id: ActorId | null) =>
      patch((params) => {
        params.delete(CHARACTER);
        if (id) params.set(ACTOR, id);
        else params.delete(ACTOR);
      }),
    [patch],
  );

  // Both at once: the list keeps the titles crediting this actor in this part.
  const setPair = useCallback(
    (pair: { characterId: CharacterId; actorId: ActorId } | null) =>
      patch((params) => {
        if (pair) {
          params.set(CHARACTER, pair.characterId);
          params.set(ACTOR, pair.actorId);
        } else {
          params.delete(CHARACTER);
          params.delete(ACTOR);
        }
      }),
    [patch],
  );

  const setStudio = useCallback(
    (value: StudioFilter) =>
      patch((params) =>
        value === ALL_STUDIOS
          ? params.delete(STUDIO)
          : params.set(STUDIO, value),
      ),
    [patch],
  );

  const setType = useCallback(
    (value: TypeFilter) =>
      patch((params) =>
        value === "all" ? params.delete(TYPE) : params.set(TYPE, value),
      ),
    [patch],
  );

  const setPhase = useCallback(
    (value: PhaseFilter) =>
      patch((params) =>
        value === ALL_PHASES ? params.delete(PHASE) : params.set(PHASE, value),
      ),
    [patch],
  );

  const setUniverse = useCallback(
    (value: UniverseFilter) =>
      patch((params) =>
        value === ALL_UNIVERSES
          ? params.delete(UNIVERSE)
          : params.set(UNIVERSE, value),
      ),
    [patch],
  );

  const setWatched = useCallback(
    (value: WatchedFilter) =>
      patch((params) =>
        value === "all" ? params.delete(WATCHED) : params.set(WATCHED, value),
      ),
    [patch],
  );

  const setRelease = useCallback(
    (value: ReleaseFilter) =>
      patch((params) =>
        value === DEFAULT_RELEASE
          ? params.delete(RELEASE)
          : params.set(RELEASE, value),
      ),
    [patch],
  );

  const setRoadTo = useCallback(
    (filmId: TitleId | null) =>
      patch((params) =>
        filmId ? params.set(ROAD_TO, filmId) : params.delete(ROAD_TO),
      ),
    [patch],
  );

  const setPlatforms = useCallback(
    (platforms: readonly PlatformId[]) =>
      patch((params) => {
        if (platforms.length > 0) {
          params.set(PLATFORMS, serializePlatforms(platforms));
          params.set(COUNTRY, country);
        } else {
          params.delete(PLATFORMS);
          params.delete(COUNTRY);
        }
      }),
    [patch, country],
  );

  const setCountry = useCallback(
    (next: CountryCode) => {
      setOwnCountry(next);
      patch((params) => {
        if (params.has(PLATFORMS)) params.set(COUNTRY, next);
      });
    },
    [patch, setOwnCountry],
  );

  /** Back to the opening list, or to one wide enough for what must show in it. */
  const clear = useCallback(
    (release: ReleaseFilter = DEFAULT_RELEASE) =>
      patch((params) => {
        params.delete(CHARACTER);
        params.delete(ACTOR);
        params.delete(STUDIO);
        params.delete(TYPE);
        params.delete(PHASE);
        params.delete(UNIVERSE);
        params.delete(WATCHED);
        if (release === DEFAULT_RELEASE) params.delete(RELEASE);
        else params.set(RELEASE, release);
        params.delete(ROAD_TO);
        params.delete(PLATFORMS);
        params.delete(COUNTRY);
      }),
    [patch],
  );

  // Everything but the person followed from the face rail.
  const clearFilters = useCallback(
    () =>
      patch((params) => {
        for (const key of [
          STUDIO,
          TYPE,
          PHASE,
          UNIVERSE,
          WATCHED,
          RELEASE,
          ROAD_TO,
          PLATFORMS,
          COUNTRY,
        ])
          params.delete(key);
      }),
    [patch],
  );

  const filterCount = [
    studio !== ALL_STUDIOS,
    spotlight.type !== "all",
    phase !== ALL_PHASES,
    universe !== ALL_UNIVERSES,
    spotlight.watched !== "all",
    spotlight.release !== DEFAULT_RELEASE,
    roadTo !== null,
    spotlight.platforms.length > 0,
  ].filter(Boolean).length;

  return {
    spotlight,
    setCharacter,
    setActor,
    setPair,
    setStudio,
    setType,
    setPhase,
    setUniverse,
    setWatched,
    setRelease,
    setRoadTo,
    setPlatforms,
    setCountry,
    clear,
    clearFilters,
    filterCount,
    isActive: isSpotlightActive(spotlight),
  };
}
