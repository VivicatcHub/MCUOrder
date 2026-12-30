import type { ReactNode } from "react";
import { Eraser, X } from "lucide-react";
import type {
  OrderDirection,
  OrderMode,
  Title,
  TitleId,
} from "@/domain/entities/title";
import type { FilmDependency } from "@/domain/entities/dependency";
import type { CountryCode, PlatformId } from "@/domain/entities/streaming";
import type { Spotlight } from "@/domain/services/spotlight";
import type { StudioFilter } from "@/domain/services/studio-filter";
import type { TypeFilter } from "@/domain/services/type-filter";
import type { PhaseFilter } from "@/domain/services/phase-filter";
import type { UniverseFilter } from "@/domain/services/universe-filter";
import type { WatchedFilter } from "@/domain/services/watched-filter";
import type { ReleaseFilter } from "@/domain/services/release-filter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DirectionToggle } from "@/features/timeline/components/DirectionToggle";
import { OrderToggle } from "@/features/timeline/components/OrderToggle";
import { RoadToPicker } from "@/features/road-to/components/RoadToPicker";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { cn } from "@/shared/lib/utils";
import { StudioPicker } from "./StudioPicker";
import { TypeToggle } from "./TypeToggle";
import { PlatformPicker } from "./PlatformPicker";
import { PhasePicker } from "./PhasePicker";
import { UniversePicker } from "./UniversePicker";
import { WatchedToggle } from "./WatchedToggle";
import { ReleaseToggle } from "./ReleaseToggle";

export const FILTERS_PANEL_ID = "filters-panel";

export interface FiltersPanelProps {
  titles: readonly Title[];
  dependencies: readonly FilmDependency[];
  spotlight: Spotlight;
  mode: OrderMode;
  direction: OrderDirection;
  /** Filters set here, the face rail's pick aside. */
  activeCount: number;
  onModeChange: (mode: OrderMode) => void;
  onDirectionChange: (direction: OrderDirection) => void;
  onStudioChange: (next: StudioFilter) => void;
  onTypeChange: (next: TypeFilter) => void;
  onPhaseChange: (next: PhaseFilter) => void;
  onUniverseChange: (next: UniverseFilter) => void;
  onWatchedChange: (next: WatchedFilter) => void;
  onReleaseChange: (next: ReleaseFilter) => void;
  onRoadToChange: (next: TitleId | null) => void;
  onPlatformsChange: (next: readonly PlatformId[]) => void;
  onCountryChange: (next: CountryCode) => void;
  onClear: () => void;
  onClose: () => void;
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="grid gap-4 border-t px-4 py-4 first:border-t-0"
    >
      {children}
    </section>
  );
}

function PanelBody({
  titles,
  dependencies,
  spotlight,
  mode,
  direction,
  activeCount,
  onModeChange,
  onDirectionChange,
  onStudioChange,
  onTypeChange,
  onPhaseChange,
  onUniverseChange,
  onWatchedChange,
  onReleaseChange,
  onRoadToChange,
  onPlatformsChange,
  onCountryChange,
  onClear,
  onClose,
  heading,
}: FiltersPanelProps & { heading: ReactNode }) {
  const { count, clear: clearWatched } = useWatched();

  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-10 flex h-12 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
        {heading}
        {activeCount > 0 && (
          <span className="rounded-[3px] bg-primary px-1.5 font-display text-[11px] font-bold leading-[1.45] tabular-nums text-primary-foreground">
            {activeCount}
          </span>
        )}
        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto h-8 text-muted-foreground"
            onClick={onClear}
          >
            Clear all
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("size-8", activeCount === 0 && "ml-auto")}
          onClick={onClose}
          aria-label="Hide filters"
        >
          <X className="size-4" />
        </Button>
      </div>

      <Group label="Order">
        <OrderToggle mode={mode} onChange={onModeChange} />
        <DirectionToggle
          mode={mode}
          direction={direction}
          onChange={onDirectionChange}
        />
      </Group>

      <Group label="What to show">
        <TypeToggle value={spotlight.type} onChange={onTypeChange} />
        <ReleaseToggle value={spotlight.release} onChange={onReleaseChange} />
        <WatchedToggle value={spotlight.watched} onChange={onWatchedChange} />
      </Group>

      <Group label="Where to watch">
        <PlatformPicker
          titles={titles}
          value={spotlight.platforms}
          country={spotlight.country}
          onChange={onPlatformsChange}
          onCountryChange={onCountryChange}
        />
      </Group>

      <Group label="Narrow down">
        <RoadToPicker
          dependencies={dependencies}
          titles={titles}
          value={spotlight.roadTo}
          onChange={onRoadToChange}
        />
        <PhasePicker
          titles={titles}
          value={spotlight.phase}
          onChange={onPhaseChange}
        />
        <StudioPicker
          titles={titles}
          value={spotlight.studio}
          onChange={onStudioChange}
        />
        <UniversePicker
          titles={titles}
          value={spotlight.universe}
          onChange={onUniverseChange}
        />
      </Group>

      {count > 0 && (
        <div className="mt-auto border-t px-4 py-4">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-full justify-start text-muted-foreground"
            onClick={clearWatched}
            title="Forget every title marked as watched in this browser"
          >
            <Eraser className="size-3.5" />
            Clear the watched list ({count})
          </Button>
        </div>
      )}
    </div>
  );
}

const HEADING = "font-display text-base font-bold uppercase tracking-wider";

/** Beside the annals from tablets up: it takes the dossier's place while open. */
export function FiltersAside(props: FiltersPanelProps) {
  return (
    <aside
      id={FILTERS_PANEL_ID}
      aria-label="Filters"
      className="w-[20rem] shrink-0 animate-in fade-in-0 slide-in-from-right-4 overflow-y-auto border-l bg-card/40 duration-200 xl:w-[24rem]"
    >
      <PanelBody {...props} heading={<h2 className={HEADING}>Filters</h2>} />
    </aside>
  );
}

/** On phones: a drawer from the right edge. */
export function FiltersDrawer({
  open,
  ...props
}: FiltersPanelProps & { open: boolean }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && props.onClose()}>
      <DialogContent
        id={FILTERS_PANEL_ID}
        showCloseButton={false}
        className={cn(
          "inset-y-0 right-0 left-auto top-0 block h-dvh w-[min(22rem,88vw)] max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-none border-y-0 border-r-0 p-0 sm:max-w-none",
          "data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
          "pb-[env(safe-area-inset-bottom)]",
        )}
      >
        <DialogDescription className="sr-only">
          Narrow the list down. Changes apply at once.
        </DialogDescription>
        <PanelBody
          {...props}
          heading={<DialogTitle className={HEADING}>Filters</DialogTitle>}
        />
      </DialogContent>
    </Dialog>
  );
}
