import { CalendarClock } from "lucide-react";
import { SegmentedFilter } from "./SegmentedFilter";
import {
  RELEASE_FILTERS,
  RELEASE_FILTER_LABEL,
  RELEASE_FILTER_TITLE,
  type ReleaseFilter,
} from "@/domain/services/release-filter";

interface ReleaseToggleProps {
  value: ReleaseFilter;
  onChange: (next: ReleaseFilter) => void;
}

export function ReleaseToggle({ value, onChange }: ReleaseToggleProps) {
  return (
    <SegmentedFilter
      label="Release"
      icon={<CalendarClock className="size-3.5" />}
      value={value}
      options={RELEASE_FILTERS}
      labelFor={RELEASE_FILTER_LABEL}
      titleFor={RELEASE_FILTER_TITLE}
      neutral="all"
      onChange={onChange}
    />
  );
}
