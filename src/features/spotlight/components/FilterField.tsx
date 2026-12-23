import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/** One labelled row of the filters panel. */
export function FilterField({
  label,
  icon,
  active = false,
  children,
  id,
}: {
  label: string;
  icon?: ReactNode;
  active?: boolean;
  children: ReactNode;
  id?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <span
        id={id}
        className={cn(
          "flex items-center gap-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
          active ? "text-metal-ink" : "text-muted-foreground",
        )}
      >
        {icon}
        {label}
      </span>
      {children}
    </div>
  );
}
