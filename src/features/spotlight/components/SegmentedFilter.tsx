import type { ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/shared/lib/utils";
import { FilterField } from "./FilterField";

interface SegmentedFilterProps<T extends string> {
  label: string;
  icon: ReactNode;
  value: T;
  options: readonly T[];
  labelFor: Record<T, string>;
  titleFor: Record<T, string>;
  neutral: T;
  onChange: (next: T) => void;
}

export function SegmentedFilter<T extends string>({
  label,
  icon,
  value,
  options,
  labelFor,
  titleFor,
  neutral,
  onChange,
}: SegmentedFilterProps<T>) {
  return (
    <FilterField label={label} icon={icon} active={value !== neutral}>
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(next) => onChange((next as T) || neutral)}
        aria-label={label}
        className="grid w-full gap-0.5 rounded-[5px] border bg-card/70 p-0.5"
        style={{
          gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option}
            value={option}
            title={titleFor[option]}
            aria-label={titleFor[option]}
            className={cn(
              "h-9 min-w-0 px-1.5 text-[11px] font-medium sm:h-8",
              option === neutral
                ? "data-[state=on]:bg-foreground/10 data-[state=on]:text-foreground"
                : "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
            )}
          >
            <span className="truncate">{labelFor[option]}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FilterField>
  );
}
