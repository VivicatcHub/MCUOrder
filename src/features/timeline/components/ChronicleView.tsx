import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Check, Drama, PlayCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  statusOf,
  type OrderMode,
  type Title,
  type TitleId,
} from "@/domain/entities/title";
import {
  formatDateRange,
  formatPartialDate,
} from "@/domain/entities/partial-date";
import { formatRuntime, formatTypeLabel } from "@/domain/services/formatting";
import type { RatingKind } from "@/domain/entities/rating";
import type { SpotlightCredit } from "@/domain/services/spotlight-credit";
import { nextToWatch, watchProgress } from "@/domain/services/watch-progress";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { PosterArt } from "@/components/poster-art";
import { ActorAvatar } from "@/components/actor-avatar";
import { StatusBadge } from "@/components/status-badge";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { scoreOrderOf } from "@/domain/services/ordering";
import { RatingLine } from "@/features/ratings/ratings";
import { groupByScore, groupByYear } from "../lib/eras";
import { ChronicleDossier } from "./ChronicleDossier";
import { ImageZoom } from "@/features/image-zoom/ImageZoom";

const HIGHLIGHT_MS = 2600;

/** A title the page asks the list to bring into view. */
export interface BoardFocus {
  id: TitleId;
  at: number;
}
const WIDE_QUERY = "(min-width: 1280px)";

interface ChronicleViewProps {
  titles: readonly Title[];
  mode: OrderMode;
  credits: ReadonlyMap<TitleId, SpotlightCredit>;
  focus?: BoardFocus | null;
  onFocused?: () => void;
  /** Sits above the annals and scrolls with them (the face rail). */
  lead?: ReactNode;
  /** The dossier column steps aside while the filters panel holds that place. */
  showDossier?: boolean;
}

const dateLabelFor = (
  title: Title,
  mode: OrderMode,
  style?: "short",
) =>
  mode === "chronological"
    ? formatDateRange(title.loreStart, title.loreEnd)
    : title.releaseDate
      ? formatPartialDate(title.releaseDate, style)
      : null;

interface RowProps {
  title: Title;
  position: number | null;
  /** The score the list is ranked by, if it is. */
  rankedBy: RatingKind | null;
  watched: boolean;
  highlighted: boolean;
  dateLabel: string | null;
  /** The same date for a phone row. */
  shortDateLabel: string | null;
  credit: SpotlightCredit | null;
  onToggleWatched: (id: TitleId) => void;
  onActivate: (id: TitleId) => void;
}

const ChronicleRow = memo(function ChronicleRow({
  title,
  position,
  rankedBy,
  watched,
  highlighted,
  dateLabel,
  shortDateLabel,
  credit,
  onToggleWatched,
  onActivate,
}: RowProps) {
  const status = statusOf(title);
  const abandoned = status === "abandoned";
  const runtime = title.runtimeMinutes ? formatRuntime(title) : null;
  const kind =
    title.type === "series" && title.episodes
      ? `${title.episodes} ep.`
      : formatTypeLabel(title);

  return (
    <li
      data-title-id={title.id}
      onPointerEnter={() => onActivate(title.id)}
      onFocusCapture={() => onActivate(title.id)}
      className={cn(
        "group relative grid grid-cols-[2.25rem_3rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[5px] px-1.5 py-1.5 transition-colors duration-200 sm:grid-cols-[2.75rem_3.25rem_minmax(0,1fr)_auto]",
        "hover:bg-accent/70",
        watched && "bg-watched-soft/12",
        highlighted && "bg-accent shadow-[inset_0_0_0_1px_var(--metal-strong)]",
      )}
    >
      <span
        className={cn(
          "text-right font-display text-[15px] font-bold tabular-nums leading-none sm:text-lg",
          watched ? "text-metal-ink" : "text-muted-foreground/70",
        )}
      >
        {position === null ? "–" : String(position).padStart(2, "0")}
      </span>

      <ImageZoom src={title.poster} label={title.title}>
        <Link
          to={`/title/${title.id}`}
          tabIndex={-1}
          aria-hidden
          className={cn(
            // Above the row-wide link layer, so the pointer reaches the poster.
            "relative z-[1] block aspect-[2/3] w-full overflow-hidden rounded-[3px] border",
            watched
              ? "border-watched"
              : status
                ? "border-dashed"
                : "border-border",
          )}
        >
          <PosterArt
            title={title}
            className={cn(
              status && !watched && "saturate-50",
              abandoned && "opacity-60 grayscale",
            )}
          />
        </Link>
      </ImageZoom>

      <div className="min-w-0 py-0.5">
        <Link
          to={`/title/${title.id}`}
          className="block truncate text-[15px] font-semibold leading-snug outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline sm:text-base"
        >
          {title.title}
        </Link>
        <p className="mt-0.5 flex min-w-0 items-center gap-x-1.5 text-xs text-muted-foreground">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: title.franchise.accent }}
          />
          <span className="truncate">{title.franchise.name}</span>
          <span aria-hidden className="shrink-0 opacity-50">
            ·
          </span>
          <span className="shrink-0">
            {kind}
            {runtime && <span className="hidden sm:inline"> · {runtime}</span>}
          </span>
          {status && (
            <StatusBadge status={status} className="ml-1 hidden sm:inline-flex" />
          )}
        </p>
        {/* The scores drop to their own line rather than cut the date short. */}
        <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums text-muted-foreground sm:hidden">
          <span>{shortDateLabel ?? (abandoned ? "No date" : "No date yet")}</span>
          {/* On a phone the line above has no room left for it. */}
          {status && <StatusBadge status={status} />}
          <RatingLine ratings={title.ratings} emphasis={rankedBy} />
        </p>
        {credit && (
          <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs font-medium">
            {credit.kind === "actors" ? (
              <>
                <span className="flex shrink-0 -space-x-1.5">
                  {credit.actors.slice(0, 3).map((actor) => (
                    <ActorAvatar
                      key={actor.id}
                      actor={actor}
                      className="size-5 border border-background text-[0.45rem]"
                    />
                  ))}
                </span>
                <span className="truncate">
                  {credit.actors.map((actor) => actor.name).join(", ")}
                </span>
              </>
            ) : (
              <>
                <Drama className="size-3.5 shrink-0 text-metal-ink" />
                <span className="truncate">
                  as {credit.characters.map((c) => c.name).join(", ")}
                </span>
              </>
            )}
          </p>
        )}
      </div>

      <div className="relative z-[1] flex items-center gap-3">
        <span className="hidden w-32 text-right text-xs tabular-nums text-muted-foreground sm:block">
          {dateLabel ?? (abandoned ? "No date" : "TBA")}
          <RatingLine
            ratings={title.ratings}
            emphasis={rankedBy}
            className="mt-1 flex justify-end"
          />
        </span>
        {abandoned && !watched ? (
          // Nothing to watch: keep the column, drop the tick.
          <span aria-hidden className="size-10" />
        ) : (
          <button
            type="button"
            onClick={() => onToggleWatched(title.id)}
            aria-pressed={watched}
            aria-label={
              watched
                ? `Mark "${title.title}" as not watched`
                : `Mark "${title.title}" as watched`
            }
            className={cn(
              "grid size-10 place-items-center rounded-[5px] border transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
              watched
                ? "border-watched bg-watched text-on-watched shadow-(--glow)"
                : "border-border text-muted-foreground/50 hover:border-metal hover:text-metal-ink",
            )}
          >
            <Check className="size-4" strokeWidth={3} />
          </button>
        )}
      </div>
    </li>
  );
});

/** The catalog as annals: one run per year (or per score band), huge numerals in the margin. */
export function ChronicleView({
  titles,
  mode,
  credits,
  focus = null,
  onFocused,
  lead,
  showDossier = true,
}: ChronicleViewProps) {
  const { isWatched, toggle } = useWatched();
  const wide = useMediaQuery(WIDE_QUERY);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const rankedBy = scoreOrderOf(mode);
  const eras = useMemo(
    () =>
      rankedBy ? groupByScore(titles, rankedBy) : groupByYear(titles, mode),
    [titles, mode, rankedBy],
  );

  const nextUnwatched = useMemo(
    () => nextToWatch(titles, isWatched),
    [titles, isWatched],
  );

  // A place in a ranking only means something with a score.
  const placeOf = (index: number) =>
    rankedBy && !titles[index].ratings[rankedBy] ? null : index + 1;

  const [activeId, setActiveId] = useState<TitleId | null>(null);
  // The dossier shows the row last pointed at; until then, the next one to watch.
  const shownId = focus?.id ?? activeId;
  const found = shownId
    ? titles.findIndex((title) => title.id === shownId)
    : -1;
  const activeIndex = found !== -1 ? found : Math.max(0, nextUnwatched);
  const active = titles[activeIndex];

  const onActivate = useCallback(
    (id: TitleId) => {
      if (wide) setActiveId(id);
    },
    [wide],
  );

  const scrollToTitle = useCallback(
    (id: TitleId, behavior: ScrollBehavior = "smooth") => {
      const row = scrollRef.current?.querySelector<HTMLElement>(
        `[data-title-id="${CSS.escape(id)}"]`,
      );
      row?.scrollIntoView({ block: "center", behavior });
    },
    [],
  );

  useEffect(() => {
    if (!focus) return;
    scrollToTitle(focus.id);
    const timer = setTimeout(() => onFocused?.(), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [focus, scrollToTitle, onFocused]);

  return (
    <div className="flex h-full">
      <div
        ref={scrollRef}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 500)}
        className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {lead}

        <div className="mx-auto max-w-5xl px-2 pb-40 sm:px-6">
          {eras.map((era) => (
            <section
              key={era.key}
              aria-label={era.suffix ? `${era.label} ${era.suffix}` : era.label}
              className="border-b border-border/70 md:grid md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-4"
            >
              <header className="sticky top-0 z-10 -mx-2 border-b border-border/60 bg-background/88 px-3 py-1.5 backdrop-blur-md md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
                <div className="flex items-baseline gap-3 md:sticky md:top-3 md:block md:pt-3">
                  <span className="font-display text-[42px] font-extrabold leading-none tracking-tight tabular-nums text-foreground md:block md:text-[64px] md:leading-[0.85]">
                    {era.label}
                    {era.suffix && (
                      <span className="ml-1 text-sm font-bold tracking-normal text-muted-foreground md:ml-0 md:block md:text-lg md:leading-tight">
                        {era.suffix}
                      </span>
                    )}
                  </span>
                  <span className="ml-auto text-right text-[11px] text-muted-foreground md:ml-0 md:mt-2 md:block md:text-left">
                    {era.entries.length}{" "}
                    {era.entries.length === 1 ? "title" : "titles"}
                    {" · "}
                    {
                      watchProgress(
                        era.entries.map((entry) => entry.title),
                        isWatched,
                      ).seen
                    }{" "}
                    seen
                  </span>
                </div>
              </header>

              <ol className="grid gap-0.5 py-2 md:py-3">
                {era.entries.map(({ title, position }) => (
                  <ChronicleRow
                    key={title.id}
                    title={title}
                    position={position}
                    rankedBy={rankedBy}
                    watched={isWatched(title.id)}
                    highlighted={title.id === focus?.id}
                    dateLabel={dateLabelFor(title, mode)}
                    shortDateLabel={dateLabelFor(title, mode, "short")}
                    credit={credits.get(title.id) ?? null}
                    onToggleWatched={toggle}
                    onActivate={onActivate}
                  />
                ))}
              </ol>
            </section>
          ))}

          <p className="px-4 pt-8 text-center text-[10px] leading-relaxed text-muted-foreground">
            Poster artwork and title metadata from{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              TMDB
            </a>
            . This product uses the TMDB API but is not endorsed or certified by
            TMDB. Comics art of the characters from the{" "}
            <a
              href="https://marvel.fandom.com/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Marvel Database
            </a>
            , © Marvel. Critics&rsquo; scores are the Rotten Tomatoes
            Tomatometer, as recorded by{" "}
            <a
              href="https://www.wikidata.org/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Wikidata
            </a>{" "}
            and{" "}
            <a
              href="https://en.wikipedia.org/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Wikipedia
            </a>
            ; audience scores are from TMDB.
          </p>
        </div>

        <div className="pointer-events-none sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 -mt-12 flex justify-end gap-2 px-3 sm:px-6">
          <button
            type="button"
            onClick={() =>
              scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
            }
            aria-label="Back to the top"
            className={cn(
              "grid size-11 place-items-center rounded-[6px] border bg-card/92 text-muted-foreground shadow-lg backdrop-blur transition-opacity",
              scrolled ? "pointer-events-auto opacity-100" : "opacity-0",
            )}
          >
            <ArrowUp className="size-5" />
          </button>
          {nextUnwatched !== -1 && (
            <button
              type="button"
              onClick={() => {
                const next = titles[nextUnwatched];
                scrollToTitle(next.id);
                setActiveId(next.id);
              }}
              className="pointer-events-auto flex h-11 items-center gap-2 rounded-[6px] border border-watched/60 bg-card/92 pl-3 pr-4 font-display text-sm font-semibold uppercase tracking-wider shadow-lg backdrop-blur"
            >
              <PlayCircle className="size-4 text-metal-ink" />
              Watch next
              {placeOf(nextUnwatched) !== null && (
                <span className="tabular-nums text-muted-foreground">
                  #{placeOf(nextUnwatched)}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {wide && showDossier && active && (
        <aside
          aria-label="Selected title"
          className="w-[24rem] shrink-0 overflow-y-auto border-l bg-card/40"
        >
          <ChronicleDossier title={active} position={placeOf(activeIndex)} />
        </aside>
      )}
    </div>
  );
}
