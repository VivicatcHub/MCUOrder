import { useMemo } from "react";
import type { Title } from "@/domain/entities/title";
import { cn } from "@/shared/lib/utils";
import { useWatched } from "../hooks/watched-context";

function useSeen(titles: readonly Title[]) {
  const { isWatched } = useWatched();
  return useMemo(
    () => titles.filter((title) => isWatched(title.id)).length,
    [titles, isWatched],
  );
}

/** "12 / 87 watched", counted over the titles on screen. */
export function WatchedCount({
  titles,
  className,
}: {
  titles: readonly Title[];
  className?: string;
}) {
  const seen = useSeen(titles);
  return (
    <span className={cn("tabular-nums", className)}>
      <span className="font-semibold text-metal-ink">{seen}</span>
      {" / "}
      {titles.length} watched
    </span>
  );
}

/** A hairline along the bottom of the header that fills as titles are watched. */
export function WatchedBar({ titles }: { titles: readonly Title[] }) {
  const seen = useSeen(titles);
  const percent = titles.length === 0 ? 0 : (seen / titles.length) * 100;

  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] overflow-hidden"
    >
      <span
        className="block h-full bg-watched shadow-(--glow) transition-[width] duration-700 ease-out"
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}
