import type { Rating } from "../entities/rating";

export const SOURCE_NAMES: Record<Rating["source"], string> = {
  "rotten-tomatoes": "Rotten Tomatoes",
  tmdb: "TMDB",
};

/** In the source's own scale, so a share is never read as a note: "94%", "7.7". */
export function formatScore(rating: Rating): string {
  return rating.source === "rotten-tomatoes"
    ? `${rating.score}%`
    : rating.score.toFixed(1);
}

/** "278 reviews", "29,574 votes". */
export function formatCount(rating: Rating): string | null {
  if (rating.count === null) return null;
  const one = rating.source === "rotten-tomatoes" ? "review" : "vote";
  return `${rating.count.toLocaleString("en-US")} ${one}${rating.count === 1 ? "" : "s"}`;
}

/** The whole score in words, for tooltips and screen readers. */
export function describeRating(who: string, rating: Rating): string {
  const score =
    rating.source === "rotten-tomatoes"
      ? `${rating.score}%`
      : `${rating.score.toFixed(1)} out of 10`;
  const count = formatCount(rating);
  return `${who}: ${score} on ${SOURCE_NAMES[rating.source]}${count ? `, ${count}` : ""}`;
}
