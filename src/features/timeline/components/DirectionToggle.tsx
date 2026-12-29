import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import type { OrderDirection, OrderMode } from "@/domain/entities/title";
import { scoreOrderOf } from "@/domain/services/ordering";
import { cn } from "@/shared/lib/utils";
import { FilterField } from "@/features/spotlight/components/FilterField";

interface DirectionToggleProps {
  mode: OrderMode;
  direction: OrderDirection;
  onChange: (direction: OrderDirection) => void;
}

const DIRECTIONS: {
  value: OrderDirection;
  label: string;
  byDate: string;
  byScore: string;
  Icon: typeof ArrowUpNarrowWide;
}[] = [
  {
    value: "ascending",
    label: "Ascending",
    byDate: "Oldest first",
    byScore: "Lowest first",
    Icon: ArrowUpNarrowWide,
  },
  {
    value: "descending",
    label: "Descending",
    byDate: "Newest first",
    byScore: "Highest first",
    Icon: ArrowDownWideNarrow,
  },
];

export function DirectionToggle({
  mode,
  direction,
  onChange,
}: DirectionToggleProps) {
  const ranked = scoreOrderOf(mode) !== null;

  return (
    <FilterField label="Direction">
      <div
        role="radiogroup"
        aria-label="Direction"
        className="grid grid-cols-2 gap-0.5 rounded-[5px] border bg-card/70 p-0.5"
      >
        {DIRECTIONS.map(({ value, label, byDate, byScore, Icon }) => {
          const selected = value === direction;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(value)}
              className={cn(
                "flex min-w-0 flex-col items-start rounded-[4px] px-2.5 py-1.5 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wider">
                <Icon className="size-3.5" />
                {label}
              </span>
              <span
                className={cn(
                  "truncate text-[10.5px]",
                  selected
                    ? "text-primary-foreground/75"
                    : "text-muted-foreground",
                )}
              >
                {ranked ? byScore : byDate}
              </span>
            </button>
          );
        })}
      </div>
    </FilterField>
  );
}
