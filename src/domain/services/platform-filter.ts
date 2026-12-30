import {
  isCountryCode,
  isPlatform,
  PLATFORMS,
  type CountryCode,
  type PlatformId,
  type StreamingOffer,
} from "../entities/streaming.ts";
import type { Title } from "../entities/title";

export const DEFAULT_COUNTRY: CountryCode = "US";

const SEPARATOR = "-";

/** "disney-netflix", as the URL has it. Unknown names are dropped. */
export function parsePlatforms(raw: string | null): PlatformId[] {
  const named = (raw ?? "").split(SEPARATOR).filter(isPlatform);
  return PLATFORMS.filter((platform) => named.includes(platform));
}

export function serializePlatforms(platforms: readonly PlatformId[]): string {
  return PLATFORMS.filter((one) => platforms.includes(one)).join(SEPARATOR);
}

/** What streams the title in a country, in the order of PLATFORMS. */
export function offersIn(title: Title, country: CountryCode): StreamingOffer[] {
  const offers = title.streaming?.offers ?? [];
  return PLATFORMS.flatMap((platform) =>
    offers.filter(
      (offer) => offer.platform === platform && offer.countries.has(country),
    ),
  );
}

export function matchesPlatforms(
  title: Title,
  platforms: readonly PlatformId[],
  country: CountryCode,
): boolean {
  return (
    platforms.length === 0 ||
    offersIn(title, country).some((offer) => platforms.includes(offer.platform))
  );
}

/** How many titles each platform has in a country. */
export function countByPlatform(
  titles: readonly Title[],
  country: CountryCode,
): Map<PlatformId, number> {
  const counts = new Map<PlatformId, number>();
  for (const title of titles)
    for (const { platform } of offersIn(title, country))
      counts.set(platform, (counts.get(platform) ?? 0) + 1);
  return counts;
}

/** Every country where at least one title can be streamed. */
export function streamingCountries(titles: readonly Title[]): CountryCode[] {
  const seen = new Set<CountryCode>();
  for (const title of titles)
    for (const offer of title.streaming?.offers ?? [])
      for (const country of offer.countries) seen.add(country);
  return [...seen];
}

/** A guess from the browser's languages: "fr" is most likely France. */
export function countryFrom(languages: readonly string[]): CountryCode {
  for (const language of languages) {
    try {
      const { region } = new Intl.Locale(language).maximize();
      if (isCountryCode(region)) return region;
    } catch {
      // Not a language tag: try the next one.
    }
  }
  return DEFAULT_COUNTRY;
}
