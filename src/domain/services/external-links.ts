import type {
  CountryCode,
  PlatformId,
  Streaming,
  StreamingOffer,
} from "../entities/streaming";
import type { Title } from "../entities/title";

const IMDB_TITLE = "https://www.imdb.com/title/";
const IMDB_FIND = "https://www.imdb.com/find/?s=tt&q=";

export function imdbUrl(title: Title): string {
  if (title.imdbId) return `${IMDB_TITLE}${title.imdbId}/`;
  return IMDB_FIND + encodeURIComponent(title.title);
}

export function imdbCastUrl(title: Title): string {
  if (title.imdbId) return `${IMDB_TITLE}${title.imdbId}/fullcredits/`;
  return imdbUrl(title);
}

export function isImdbGuess(title: Title): boolean {
  return title.imdbId === null;
}

/** Every way to watch it in a country, rentals included. Data from JustWatch. */
export function watchPageUrl(
  streaming: Streaming,
  country: CountryCode,
): string {
  return `https://www.themoviedb.org/${streaming.tmdbPage}/watch?locale=${country}`;
}

// Disney+, HBO Max and Apple TV have no search page that a link can open.
const PLATFORM_SEARCH: Partial<Record<PlatformId, string>> = {
  netflix: "https://www.netflix.com/search?q=",
  prime: "https://www.primevideo.com/search?phrase=",
};

const withoutSeason = (name: string) =>
  name.replace(/\s*[—–-]\s*Season\s*\d+\s*$/i, "");

// HBO Max: Monaco has no pages of its own, and most regions are in English.
const SHARED_REGION: Record<CountryCode, CountryCode> = { MC: "FR" };
const LOCAL_LANGUAGES = ["es", "fr", "pt"];

function localeFor(country: CountryCode): string {
  const region = SHARED_REGION[country] ?? country;
  const { language } = new Intl.Locale(`und-${region}`).maximize();
  const spoken = LOCAL_LANGUAGES.includes(language) ? language : "en";
  return `${region.toLowerCase()}/${spoken}`;
}

/** The title's page on the platform, or the closest page there is to it. */
export function offerUrl(
  title: Title,
  streaming: Streaming,
  offer: StreamingOffer,
  country: CountryCode,
): string {
  if (offer.url) return offer.url.replace("{locale}", localeFor(country));
  const search = PLATFORM_SEARCH[offer.platform];
  return search
    ? search + encodeURIComponent(withoutSeason(title.title))
    : watchPageUrl(streaming, country);
}
