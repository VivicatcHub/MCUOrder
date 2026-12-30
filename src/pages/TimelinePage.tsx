import { useCallback, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useCatalog } from "@/app/providers/catalog-context";
import { sortTitles } from "@/domain/services/ordering";
import {
  DEFAULT_RELEASE,
  matchesRelease,
} from "@/domain/services/release-filter";
import { applySpotlight } from "@/domain/services/spotlight";
import { resolveRoadToPrerequisites } from "@/domain/services/road-to-filter";
import type {
  OrderDirection,
  OrderMode,
  Title,
  TitleId,
} from "@/domain/entities/title";
import {
  creditsFor,
  type SpotlightCredit,
} from "@/domain/services/spotlight-credit";
import {
  ChronicleView,
  type BoardFocus,
} from "@/features/timeline/components/ChronicleView";
import { FaceRail } from "@/features/timeline/components/FaceRail";
import { ThemePicker } from "@/features/theme/ThemePicker";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import { useOrderMode } from "@/features/timeline/hooks/useOrderMode";
import {
  FILTERS_PANEL_ID,
  FiltersAside,
  FiltersDrawer,
  type FiltersPanelProps,
} from "@/features/spotlight/components/FiltersPanel";
import { useSpotlight } from "@/features/spotlight/hooks/useSpotlight";
import { TitleSearch } from "@/features/search/components/TitleSearch";
import { ExtrasMenu } from "@/features/extras/ExtrasMenu";
import { FeedbackButton } from "@/features/feedback/components/FeedbackButton";
import {
  WatchedBar,
  WatchedCount,
} from "@/features/watched/components/WatchedProgress";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { Button } from "@/components/ui/button";
import { BrandLoader, BrandLogo } from "@/components/brand-logo";
import { usePageTitle } from "@/shared/hooks/use-page-title";
import { HOME_TITLE } from "@/shared/seo/page-title";
import { useMediaQuery } from "@/shared/hooks/use-media-query";

const HANDSET_QUERY = "(max-width: 767px)";

const CAPTIONS: Record<OrderMode, Record<OrderDirection, string>> = {
  chronological: {
    ascending: "The story, in the order it happens",
    descending: "The story, from its end to its beginning",
  },
  release: {
    ascending: "The films, in the order they came out",
    descending: "The films, newest first",
  },
  critics: {
    ascending: "Worst reviewed first, by Rotten Tomatoes score",
    descending: "Best reviewed first, by Rotten Tomatoes score",
  },
  audience: {
    ascending: "Least liked first, by TMDB score",
    descending: "Best liked first, by TMDB score",
  },
};

export function TimelinePage() {
  usePageTitle(HOME_TITLE);
  const { status, catalog, error } = useCatalog();
  const { mode, setMode, direction, setDirection } = useOrderMode();
  const {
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
    isActive,
  } = useSpotlight({ persist: true });
  const { watched } = useWatched();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [focus, setFocus] = useState<BoardFocus | null>(null);

  const { isHidden } = useSpoilers();
  const handset = useMediaQuery(HANDSET_QUERY);

  const ordered = useMemo(
    () => (catalog ? sortTitles(catalog.titles, mode, direction) : []),
    [catalog, mode, direction],
  );

  const roadToPrerequisites = useMemo(
    () =>
      catalog
        ? resolveRoadToPrerequisites(catalog.dependencies, spotlight.roadTo)
        : null,
    [catalog, spotlight.roadTo],
  );

  const visible = useMemo(
    () => applySpotlight(ordered, spotlight, watched, roadToPrerequisites),
    [ordered, spotlight, watched, roadToPrerequisites],
  );

  // With nothing out to show, such as someone cast only in a film to come.
  const hasUpcoming = useMemo(
    () =>
      visible.length === 0 &&
      spotlight.release === DEFAULT_RELEASE &&
      applySpotlight(
        ordered,
        { ...spotlight, release: "all" },
        watched,
        roadToPrerequisites,
      ).length > 0,
    [visible, ordered, spotlight, watched, roadToPrerequisites],
  );

  const credits = useMemo(
    () =>
      catalog
        ? creditsFor(visible, spotlight, catalog.characters, catalog.actors)
        : new Map<TitleId, SpotlightCredit>(),
    [catalog, visible, spotlight],
  );

  const visibleIds = useMemo(
    () => new Set(visible.map((title) => title.id)),
    [visible],
  );

  const onSearchSelect = useCallback(
    (title: Title) => {
      // A title that is not out stays off the opening list: show them all then.
      if (!visibleIds.has(title.id))
        clear(matchesRelease(title, DEFAULT_RELEASE) ? undefined : "all");
      setFocus({ id: title.id, at: Date.now() });
    },
    [visibleIds, clear],
  );

  const onFocused = useCallback(() => setFocus(null), []);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  // Faces are counted only on titles whose cast the visitor may see.
  const faceTitles = useMemo(
    () =>
      catalog ? catalog.titles.filter((title) => !isHidden(title.id)) : [],
    [catalog, isHidden],
  );

  const caption = isActive
    ? `${visible.length} of ${ordered.length} shown`
    : CAPTIONS[mode][direction];

  const panel: FiltersPanelProps | null = catalog
    ? {
        titles: catalog.titles,
        dependencies: catalog.dependencies,
        spotlight,
        mode,
        direction,
        activeCount: filterCount,
        onModeChange: setMode,
        onDirectionChange: setDirection,
        onStudioChange: setStudio,
        onTypeChange: setType,
        onPhaseChange: setPhase,
        onUniverseChange: setUniverse,
        onWatchedChange: setWatched,
        onReleaseChange: setRelease,
        onRoadToChange: setRoadTo,
        onPlatformsChange: setPlatforms,
        onCountryChange: setCountry,
        onClear: clearFilters,
        onClose: closeFilters,
      }
    : null;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="relative z-10 flex items-center gap-x-1.5 border-b bg-background/80 px-3 py-2.5 backdrop-blur sm:gap-x-3 sm:px-4 sm:py-3">
        <div className="mr-auto flex min-w-0 items-center gap-2">
          <BrandLogo className="size-8 shrink-0 sm:size-9" />
          <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
            <h1 className="truncate text-lg font-bold tracking-[0.04em] max-[379px]:text-[15px] sm:text-xl">
              Marvel Order
            </h1>
            <p className="flex min-w-0 items-baseline gap-1.5 text-[11px] text-muted-foreground sm:text-xs">
              <span className="hidden truncate sm:inline">{caption}</span>
              <span aria-hidden className="hidden opacity-50 sm:inline">
                ·
              </span>
              <WatchedCount titles={visible} className="shrink-0" />
              {isActive && (
                <span className="truncate sm:hidden">
                  · {visible.length} of {ordered.length}
                </span>
              )}
            </p>
          </div>
        </div>

        {catalog && (
          <>
            <TitleSearch
              titles={ordered}
              visibleIds={visibleIds}
              action="center"
              onSelect={onSearchSelect}
            />

            <ExtrasMenu />

            <FeedbackButton />

            <ThemePicker />

            <Button
              variant={filtersOpen || filterCount > 0 ? "default" : "outline"}
              size="sm"
              className="shrink-0"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls={FILTERS_PANEL_ID}
              aria-label={
                filterCount > 0 ? `Filters, ${filterCount} on` : "Filters"
              }
            >
              <SlidersHorizontal className="size-3.5" />
              <span className="hidden sm:inline">Filters</span>
              {filterCount > 0 && (
                <span className="tabular-nums">{filterCount}</span>
              )}
            </Button>
          </>
        )}
        <WatchedBar titles={visible} />
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="relative min-w-0 flex-1">
          {status === "loading" && <BrandLoader />}

          {status === "error" && (
            <div className="grid h-full place-items-center p-8 text-center">
              <div>
                <p className="font-medium">The catalog could not be loaded.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {error?.message}
                </p>
              </div>
            </div>
          )}

          {status === "ready" && visible.length > 0 && (
            <ChronicleView
              titles={visible}
              mode={mode}
              credits={credits}
              focus={focus}
              onFocused={onFocused}
              showDossier={!filtersOpen}
              lead={
                catalog && (
                  <FaceRail
                    titles={faceTitles}
                    characters={catalog.characters}
                    actors={catalog.actors}
                    billingOverrides={catalog.billingOverrides}
                    characterPortraits={catalog.characterPortraits}
                    characterId={spotlight.characterId}
                    actorId={spotlight.actorId}
                    onSelectCharacter={setCharacter}
                    onSelectActor={setActor}
                    onSelectPair={setPair}
                  />
                )
              }
            />
          )}

          {status === "ready" && visible.length === 0 && (
            <div className="grid h-full place-items-center p-8 text-center">
              <div>
                <p className="font-medium">Nothing matches these filters.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {hasUpcoming
                    ? "Only titles that are not out yet do."
                    : "No entry satisfies every filter at once."}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {hasUpcoming && (
                    <Button size="sm" onClick={() => setRelease("all")}>
                      Show titles not out yet
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => clear()}>
                    Clear filters
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>

        {panel && filtersOpen && !handset && <FiltersAside {...panel} />}
      </div>

      {panel && handset && <FiltersDrawer open={filtersOpen} {...panel} />}
    </div>
  );
}
