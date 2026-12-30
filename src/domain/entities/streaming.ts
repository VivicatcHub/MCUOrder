/** The big platforms, in the order they are shown. */
export const PLATFORMS = [
  "disney",
  "netflix",
  "prime",
  "hbomax",
  "apple",
] as const;

export type PlatformId = (typeof PLATFORMS)[number];

export const PLATFORM_NAME: Record<PlatformId, string> = {
  disney: "Disney+",
  netflix: "Netflix",
  prime: "Prime Video",
  hbomax: "HBO Max",
  apple: "Apple TV",
};

/** ISO 3166-1 alpha-2: "FR". */
export type CountryCode = string;

/** With a subscription or for free, never to rent or buy. */
export interface StreamingOffer {
  readonly platform: PlatformId;
  /** The title's own page there, when it is known. May hold "{locale}". */
  readonly url: string | null;
  readonly countries: ReadonlySet<CountryCode>;
}

export interface Streaming {
  /** Its page on TMDB, "movie/36657". */
  readonly tmdbPage: string;
  readonly offers: readonly StreamingOffer[];
}

export function isPlatform(value: unknown): value is PlatformId {
  return PLATFORMS.includes(value as PlatformId);
}

export function isCountryCode(value: unknown): value is CountryCode {
  return typeof value === "string" && /^[A-Z]{2}$/.test(value);
}
