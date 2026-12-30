export interface CharacterDto {
  id: string;
  name: string;
  aka?: string;
}

export interface CastCreditDto {
  characterId: string;
  actorId: string | null;
}

export interface ActorDto {
  id: string;
  name: string;
  photo?: string | null;
  tmdbId?: number | null;
}

export interface FranchiseDto {
  id: string;
  name: string;
  accent: string;
}

export interface TitleDto {
  id: string;
  title: string;
  type: "movie" | "series" | "oneshot";
  /** Only for titles that are not out: see ReleaseStatus. */
  status?: "planned" | "announced" | "abandoned" | "unknown";
  statusNote?: string;
  statusSource?: string;
  studio: string;
  animated?: boolean;
  universe: string | null;
  franchiseId: string;
  franchiseIndex: number;
  phase: string | null;
  releaseDate: string | null;
  loreStart: string | null;
  loreEnd: string | null;
  loreNote: string | null;
  runtimeMinutes: number | null;
  episodes: number | null;
  cast: CastCreditDto[];
  synopsis: string;
  poster?: string | null;
  imdbId?: string | null;
  tmdbId?: number | null;
}

export interface BillingOverrideDto {
  subject: "character" | "actor";
  id: string;
  weight: "principal" | "supporting";
  titleIds?: string[] | null;
  note?: string | null;
}

export interface DependencyDto {
  filmId: string;
  label: string;
  description: string;
  prerequisites: string[];
}

export interface CharacterPortraitDto {
  characterId: string;
  image: string;
  source: string;
}

/** Character id to its groups, the main one first; no entry means an extra. */
export interface CharacterGroupsDto {
  everywhere: Record<string, string[]>;
  perTitle: Record<string, Record<string, string[]>>;
}

export interface RatingDto {
  source: "rotten-tomatoes" | "tmdb";
  score: number;
  count: number | null;
  url: string;
  /** Where the score was read, when that is not the source itself. */
  via?: string;
  /** The day the score was true, when `via` says so. */
  asOf?: string;
  fetched: string;
}

export interface TitleRatingsDto {
  critics?: RatingDto;
  audience?: RatingDto;
}

export interface TitleStreamingDto {
  /** The TMDB page, "movie/36657" or "tv/84958". */
  tmdb: string;
  /** By platform; `in` lists the countries, "BE FR US". */
  on: Record<string, { url?: string; in: string }>;
}

export interface StreamingDto {
  fetched: string;
  /** By title id. */
  titles: Record<string, TitleStreamingDto>;
}

export interface CatalogDto {
  franchises: FranchiseDto[];
  characters: CharacterDto[];
  actors: ActorDto[];
  titles: TitleDto[];
  billingOverrides: BillingOverrideDto[];
  dependencies: DependencyDto[];
  characterPortraits: CharacterPortraitDto[];
  characterGroups: CharacterGroupsDto;
  /** By title id. */
  ratings: Record<string, TitleRatingsDto>;
  streaming: StreamingDto;
}
