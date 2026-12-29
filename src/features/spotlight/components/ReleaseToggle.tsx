import { CalendarClock } from "lucide-react";
import { STATUS_ICON } from "@/components/status-icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SegmentedFilter } from "./SegmentedFilter";
import {
  DEFAULT_RELEASE,
  isReleaseStatus,
  RELEASE_STAGES,
  RELEASE_STAGE_LABEL,
  RELEASE_STAGE_TITLE,
  RELEASE_STATUSES,
  RELEASE_STATUS_LABEL,
  RELEASE_STATUS_TITLE,
  stageOf,
  type ReleaseFilter,
} from "@/domain/services/release-filter";

interface ReleaseToggleProps {
  value: ReleaseFilter;
  onChange: (next: ReleaseFilter) => void;
}

export function ReleaseToggle({ value, onChange }: ReleaseToggleProps) {
  const stage = stageOf(value);

  return (
    <div className="grid gap-1.5">
      <SegmentedFilter
        label="Release"
        icon={<CalendarClock className="size-3.5" />}
        value={stage}
        options={RELEASE_STAGES}
        labelFor={RELEASE_STAGE_LABEL}
        titleFor={RELEASE_STAGE_TITLE}
        neutral={DEFAULT_RELEASE}
        onChange={onChange}
      />
      {/* A status only means something for titles that are not out. Pressing
          the one that is on goes back to all of them. */}
      {stage === "upcoming" && (
        <ToggleGroup
          type="single"
          value={isReleaseStatus(value) ? value : ""}
          onValueChange={(next) =>
            onChange((next as ReleaseFilter) || "upcoming")
          }
          aria-label="Status of titles that are not out"
          className="grid w-full grid-cols-2 gap-0.5 rounded-[5px] border bg-card/70 p-0.5"
        >
          {RELEASE_STATUSES.map((status) => {
            const Icon = STATUS_ICON[status];
            return (
              <ToggleGroupItem
                key={status}
                value={status}
                title={RELEASE_STATUS_TITLE[status]}
                className="h-9 min-w-0 justify-start gap-1.5 px-2.5 text-[11px] font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground sm:h-8"
              >
                <Icon aria-hidden className="size-3.5" />
                {RELEASE_STATUS_LABEL[status]}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      )}
    </div>
  );
}
