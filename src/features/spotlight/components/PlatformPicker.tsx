import { useMemo } from "react";
import { MonitorPlay } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  PLATFORM_NAME,
  PLATFORMS,
  type CountryCode,
  type PlatformId,
} from "@/domain/entities/streaming";
import type { Title } from "@/domain/entities/title";
import { countByPlatform } from "@/domain/services/platform-filter";
import { CountrySelect } from "@/features/streaming/CountrySelect";
import { countryName } from "@/features/streaming/country-name";
import { FilterField } from "./FilterField";

interface PlatformPickerProps {
  titles: readonly Title[];
  value: readonly PlatformId[];
  country: CountryCode;
  onChange: (next: readonly PlatformId[]) => void;
  onCountryChange: (next: CountryCode) => void;
}

/** Any of the platforms picked, in the country picked. */
export function PlatformPicker({
  titles,
  value,
  country,
  onChange,
  onCountryChange,
}: PlatformPickerProps) {
  const counts = useMemo(
    () => countByPlatform(titles, country),
    [titles, country],
  );
  // One that is on stays, so that it can be turned off in any country.
  const options = PLATFORMS.filter(
    (platform) => counts.has(platform) || value.includes(platform),
  );

  return (
    <FilterField
      label="Platform"
      icon={<MonitorPlay className="size-3.5" />}
      active={value.length > 0}
    >
      <CountrySelect
        titles={titles}
        value={country}
        onChange={onCountryChange}
        className="w-full"
      />
      {options.length > 0 ? (
        <ToggleGroup
          type="multiple"
          value={[...value]}
          onValueChange={(next) => onChange(next as PlatformId[])}
          aria-label="Platforms"
          className="grid w-full grid-cols-2 gap-0.5 rounded-[5px] border bg-card/70 p-0.5"
        >
          {options.map((platform) => (
            <ToggleGroupItem
              key={platform}
              value={platform}
              className="h-9 min-w-0 justify-between gap-1.5 px-2.5 text-[11px] font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground sm:h-8"
            >
              <span className="truncate">{PLATFORM_NAME[platform]}</span>
              <span className="tabular-nums opacity-70">
                {counts.get(platform) ?? 0}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : (
        <p className="text-xs text-muted-foreground">
          None of the big platforms has these titles in {countryName(country)}.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        With a subscription or for free, from JustWatch.
      </p>
    </FilterField>
  );
}
