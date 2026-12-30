import { useMemo } from "react";
import { ChevronDown } from "lucide-react";
import type { CountryCode } from "@/domain/entities/streaming";
import type { Title } from "@/domain/entities/title";
import { streamingCountries } from "@/domain/services/platform-filter";
import { cn } from "@/shared/lib/utils";
import { countryName } from "./country-name";

/** The system's own list: over a hundred countries, one to pick. */
export function CountrySelect({
  titles,
  value,
  onChange,
  className,
}: {
  titles: readonly Title[];
  value: CountryCode;
  onChange: (next: CountryCode) => void;
  className?: string;
}) {
  const options = useMemo(
    () =>
      [...new Set([...streamingCountries(titles), value])]
        .map((code) => ({ code, name: countryName(code) }))
        .sort((a, b) => a.name.localeCompare(b.name, "en")),
    [titles, value],
  );

  return (
    <span className={cn("relative inline-flex min-w-0", className)}>
      <select
        aria-label="Country you watch from"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full min-w-0 cursor-pointer appearance-none truncate rounded-[4px] border bg-card/70 pl-2.5 pr-7 text-xs font-medium text-foreground transition-colors hover:border-metal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 sm:h-8"
      >
        {options.map(({ code, name }) => (
          <option
            key={code}
            value={code}
            className="bg-background text-foreground"
          >
            {name}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 opacity-60"
      />
    </span>
  );
}
