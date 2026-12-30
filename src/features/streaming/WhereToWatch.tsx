import { ExternalLink, Play } from "lucide-react";
import {
  formatPartialDate,
  parsePartialDate,
} from "@/domain/entities/partial-date";
import { PLATFORM_NAME, type CountryCode } from "@/domain/entities/streaming";
import type { Title } from "@/domain/entities/title";
import { offerUrl, watchPageUrl } from "@/domain/services/external-links";
import { offersIn } from "@/domain/services/platform-filter";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { CountrySelect } from "./CountrySelect";
import { countryName } from "./country-name";

/** The platforms that stream a title in one country, each a link to it there. */
export function WhereToWatch({
  title,
  titles,
  country,
  onCountryChange,
  readOn,
  compact = false,
  className,
}: {
  title: Title;
  titles: readonly Title[];
  country: CountryCode;
  onCountryChange: (next: CountryCode) => void;
  readOn: string;
  compact?: boolean;
  className?: string;
}) {
  const { streaming } = title;
  if (!streaming) return null;
  const offers = offersIn(title, country);

  return (
    <section aria-label="Where to watch" className={className}>
      <div
        className={cn(
          "flex items-center gap-3",
          compact && "justify-between gap-2",
        )}
      >
        <h2
          className={cn(
            "shrink-0 font-display font-semibold uppercase text-muted-foreground",
            compact ? "text-[10px]" : "text-xs",
          )}
        >
          {/* On a span: the style shared by all headings sets its own tracking. */}
          <span className="tracking-[0.12em]">Where to watch</span>
        </h2>
        <CountrySelect
          titles={titles}
          value={country}
          onChange={onCountryChange}
          className={compact ? "max-w-36" : "max-w-52"}
        />
      </div>

      {offers.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {offers.map((offer) => {
            const name = PLATFORM_NAME[offer.platform];
            const words = offer.url
              ? `Watch "${title.title}" on ${name}`
              : `Look for "${title.title}" on ${name}`;
            return (
              <li key={offer.platform}>
                <Button asChild size="sm" variant={compact ? "outline" : "default"}>
                  <a
                    href={offerUrl(title, streaming, offer, country)}
                    target="_blank"
                    rel="noreferrer"
                    title={words}
                    aria-label={words}
                  >
                    <Play aria-hidden className="size-3.5" />
                    {name}
                  </a>
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          On none of the big platforms in {countryName(country)}.
        </p>
      )}

      <p className="mt-2 text-xs text-muted-foreground">
        <a
          href={watchPageUrl(streaming, country)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-foreground"
        >
          Every option, rentals included
          <ExternalLink aria-hidden className="size-3" />
        </a>
        <span className="mt-0.5 block">
          From JustWatch, {formatPartialDate(parsePartialDate(readOn))}
        </span>
      </p>
    </section>
  );
}
