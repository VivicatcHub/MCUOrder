export type RatingKind = "critics" | "audience";

/**
 * The scales differ: Rotten Tomatoes gives the share of positive reviews (0 to
 * 100), TMDB an average note (0 to 10). They are never compared with each other.
 */
export type RatingSource = "rotten-tomatoes" | "tmdb";

export interface Rating {
  readonly source: RatingSource;
  readonly score: number;
  /** Reviews or votes behind the score. */
  readonly count: number | null;
  /** The page to read more on. */
  readonly url: string;
  /** The day the score was read, "2026-12-28". */
  readonly readOn: string;
}

/** Null where there is no score, or too few votes to mean anything. */
export interface Ratings {
  readonly critics: Rating | null;
  readonly audience: Rating | null;
}

