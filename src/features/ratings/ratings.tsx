import { Newspaper, Users } from "lucide-react";
import {
  formatPartialDate,
  parsePartialDate,
} from "@/domain/entities/partial-date";
import type { Rating, RatingKind, Ratings } from "@/domain/entities/rating";
import {
  describeRating,
  formatCount,
  formatScore,
  SOURCE_NAMES,
} from "@/domain/services/rating-format";
import { cn } from "@/shared/lib/utils";

const KINDS: { kind: RatingKind; label: string; Icon: typeof Users }[] = [
  { kind: "critics", label: "Critics", Icon: Newspaper },
  { kind: "audience", label: "Audience", Icon: Users },
];

/** Both scores on one line of a list row. Shows nothing where there is no score. */
export function RatingLine({
  ratings,
  emphasis = null,
  className,
}: {
  ratings: Ratings;
  /** The score the list is ranked by. */
  emphasis?: RatingKind | null;
  className?: string;
}) {
  if (!ratings.critics && !ratings.audience) return null;
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {KINDS.map(({ kind, label, Icon }) => {
        const rating = ratings[kind];
        if (!rating) return null;
        const words = describeRating(label, rating);
        return (
          <span
            key={kind}
            title={words}
            className={cn(
              "inline-flex items-center gap-1 tabular-nums",
              emphasis === kind && "font-semibold text-foreground",
            )}
          >
            <Icon aria-hidden className="size-3 text-metal-ink" />
            <span aria-hidden>{formatScore(rating)}</span>
            <span className="sr-only">{words}</span>
          </span>
        );
      })}
    </span>
  );
}

function Score({
  label,
  Icon,
  rating,
  large,
}: {
  label: string;
  Icon: typeof Users;
  rating: Rating;
  large: boolean;
}) {
  const count = formatCount(rating);
  return (
    <div className="min-w-0">
      <dt
        className={cn(
          "flex items-center gap-1.5 font-display font-semibold uppercase tracking-[0.12em] text-muted-foreground",
          large ? "text-xs" : "text-[10px]",
        )}
      >
        <Icon
          aria-hidden
          className={cn("text-metal-ink", large ? "size-3.5" : "size-3")}
        />
        {label}
      </dt>
      <dd>
        <span
          className={cn(
            "mt-1 block font-display font-bold leading-none tabular-nums",
            large ? "text-4xl" : "text-[26px]",
          )}
        >
          {formatScore(rating)}
          {rating.source === "tmdb" && (
            <span
              className={cn(
                "font-medium text-muted-foreground",
                large ? "text-lg" : "text-sm",
              )}
            >
              /10
            </span>
          )}
        </span>
        <a
          href={rating.url}
          target="_blank"
          rel="noreferrer"
          title={`Score as of ${formatPartialDate(parsePartialDate(rating.readOn))}`}
          className="mt-1 block text-xs leading-snug text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          {SOURCE_NAMES[rating.source]}
          {count && <span className="block tabular-nums">{count}</span>}
        </a>
      </dd>
    </div>
  );
}

/** Both scores set large, each with its source and how many people it stands on. */
export function RatingPanel({
  ratings,
  large = false,
  className,
}: {
  ratings: Ratings;
  large?: boolean;
  className?: string;
}) {
  if (!ratings.critics && !ratings.audience) return null;
  return (
    <dl className={cn("grid grid-cols-2 gap-x-4", className)}>
      {KINDS.map(({ kind, label, Icon }) => {
        const rating = ratings[kind];
        return (
          rating && (
            <Score
              key={kind}
              label={label}
              Icon={Icon}
              rating={rating}
              large={large}
            />
          )
        );
      })}
    </dl>
  );
}
