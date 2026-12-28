import { useEffect, useRef } from "react";
import { cn } from "@/shared/lib/utils";

export interface Chip<T extends string> {
  /** Null stands for no filter. */
  readonly id: T | null;
  readonly label: string;
  readonly count: number;
}

/** One pick among a few groups, each with how many it holds. */
export function FilterChips<T extends string>({
  label,
  chips,
  value,
  onChange,
}: {
  label: string;
  chips: readonly Chip<T>[];
  value: T | null;
  onChange: (id: T | null) => void;
}) {
  // On a phone the chips scroll sideways: a shared link brings its own into view.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current
      ?.querySelector('[aria-checked="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value]);

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className="-mx-4 mt-6 flex scroll-px-4 gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {chips.map((chip) => (
        <button
          key={chip.id ?? "all"}
          type="button"
          role="radio"
          aria-checked={value === chip.id}
          onClick={() => onChange(chip.id)}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] border px-2.5 font-display text-sm font-semibold tracking-wide transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
            value === chip.id
              ? "border-transparent bg-primary text-primary-foreground"
              : "bg-card/70 text-muted-foreground hover:border-metal hover:text-foreground",
          )}
        >
          {chip.label}
          <span className="text-xs tabular-nums opacity-70">{chip.count}</span>
        </button>
      ))}
    </div>
  );
}
