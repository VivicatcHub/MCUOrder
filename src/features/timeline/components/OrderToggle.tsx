import { CalendarDays, History, Newspaper, Users } from "lucide-react";
import type { OrderMode } from "@/domain/entities/title";
import { cn } from "@/shared/lib/utils";
import { FilterField } from "@/features/spotlight/components/FilterField";

interface OrderToggleProps {
  mode: OrderMode;
  onChange: (mode: OrderMode) => void;
}

const ORDERS: {
  value: OrderMode;
  label: string;
  hint: string;
  Icon: typeof History;
}[] = [
  {
    value: "chronological",
    label: "Lore",
    hint: "In the order it happens",
    Icon: History,
  },
  {
    value: "release",
    label: "Release",
    hint: "In the order it came out",
    Icon: CalendarDays,
  },
  {
    value: "critics",
    label: "Critics",
    hint: "Best reviewed first",
    Icon: Newspaper,
  },
  {
    value: "audience",
    label: "Audience",
    hint: "Best liked first",
    Icon: Users,
  },
];

export function OrderToggle({ mode, onChange }: OrderToggleProps) {
  return (
    <FilterField label="Order">
      <div
        role="radiogroup"
        aria-label="Order"
        className="grid grid-cols-2 gap-0.5 rounded-[5px] border bg-card/70 p-0.5"
      >
        {ORDERS.map(({ value, label, hint, Icon }) => {
          const selected = value === mode;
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
                {hint}
              </span>
            </button>
          );
        })}
      </div>
    </FilterField>
  );
}
