import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Bug,
  Check,
  Clapperboard,
  ExternalLink,
  EyeOff,
  Tv,
} from "lucide-react";
import { useCatalog } from "@/app/providers/catalog-context";
import { isUpcoming } from "@/domain/entities/title";
import {
  formatDateRange,
  formatPartialDate,
} from "@/domain/entities/partial-date";
import {
  formatRuntime,
  formatTotalRuntime,
} from "@/domain/services/formatting";
import {
  imdbCastUrl,
  imdbUrl,
  isImdbGuess,
} from "@/domain/services/external-links";
import { sortTitles } from "@/domain/services/ordering";
import { castByCharacter } from "@/domain/services/actor-filter";
import {
  billedCast,
  indexBillingOverrides,
  recurringCharacterIds,
} from "@/domain/services/billing";
import { useSpotlight } from "@/features/spotlight/hooks/useSpotlight";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import { FeedbackButton } from "@/features/feedback/components/FeedbackButton";
import { feedbackUrl } from "@/shared/lib/feedback";
import { PosterArt } from "@/components/poster-art";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { CastLensToggle } from "@/features/cast/CastLensToggle";
import { useCastLens } from "@/features/cast/cast-lens";
import { usePortraits } from "@/features/cast/use-portraits";
import { HoverZoom } from "@/features/image-zoom/HoverZoom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BrandLoader, BrandLogo } from "@/components/brand-logo";
import { cn } from "@/shared/lib/utils";
import { ThemePicker } from "@/features/theme/ThemePicker";
import type { ReactNode } from "react";

const FULL_CAST = "cast";

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-lg font-semibold uppercase tracking-wide text-foreground">
      {children}
    </h2>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="border-l border-border pl-3">
      <dt className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 text-base font-medium tabular-nums">
        {value ?? <span className="text-muted-foreground">Not announced</span>}
      </dd>
    </div>
  );
}

export function TitleDetailsPage() {
  const { titleId = "" } = useParams();
  const navigate = useNavigate();
  const { status, catalog, getTitle, getCharacter } = useCatalog();
  const { isWatched, toggle } = useWatched();
  const { isHidden } = useSpoilers();
  const { setCharacter, setActor } = useSpotlight();
  const [lens] = useCastLens();
  const portraitOf = usePortraits();
  const [searchParams] = useSearchParams();
  const showSupporting = searchParams.get(FULL_CAST) === "1";

  if (status === "loading") {
    return <BrandLoader className="h-dvh" />;
  }

  const title = getTitle(titleId);
  if (!title || !catalog) {
    return (
      <div className="grid h-dvh place-items-center p-8 text-center">
        <div className="flex flex-col items-center">
          <BrandLogo size="lg" className="mb-4 w-24" />
          <p className="text-lg font-medium">No entry with that id.</p>
          <Button asChild variant="link">
            <Link to="/">Back to the wall</Link>
          </Button>
        </div>
      </div>
    );
  }

  const watched = isWatched(title.id);
  const castHidden = isHidden(title.id);
  const siblings = sortTitles(
    catalog.titles.filter((other) => other.franchise.id === title.franchise.id),
    "chronological",
  ).sort((a, b) => a.franchiseIndex - b.franchiseIndex);

  const { principal, supporting } = billedCast(
    title,
    recurringCharacterIds(catalog.titles),
    indexBillingOverrides(catalog.billingOverrides, catalog.titles),
  );
  const cast = castByCharacter(title, catalog.actors);

  const credits = (characterIds: readonly string[]) =>
    characterIds.flatMap((characterId) => {
      const character = getCharacter(characterId);
      if (!character) return [];

      const playing = cast.get(characterId) ?? [];
      const pairs = playing.length > 0 ? playing : [null];

      return pairs.map((actor) => ({ characterId, character, actor }));
    });

  return (
    <div className="min-h-dvh">
      <div className="relative overflow-hidden border-b">
        <div aria-hidden className="absolute inset-0">
          <PosterArt
            title={title}
            className="scale-110 opacity-60 blur-3xl saturate-150"
          />
          <span className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/75 to-background" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-4 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <FeedbackButton context={{ entry: title.title }} />
              <ThemePicker />
              <Link
                to="/"
                className="flex items-center gap-2 rounded-full pr-1 text-sm font-bold tracking-tight transition-opacity hover:opacity-80"
              >
                <BrandLogo className="size-8" />
                <span className="hidden sm:inline">Marvel Order</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:gap-8">
            <div className="w-32 shrink-0 sm:w-40 md:w-64">
              <HoverZoom src={title.poster} label={title.title}>
                <div className="aspect-[2/3] overflow-hidden rounded-[6px] border shadow-2xl">
                  <PosterArt title={title} />
                </div>
              </HoverZoom>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  {title.type === "series" ? (
                    <Tv className="size-3" />
                  ) : (
                    <Clapperboard className="size-3" />
                  )}
                  {title.type === "series"
                    ? "Series"
                    : title.type === "movie"
                      ? "Movie"
                      : "One-Shot"}
                </Badge>
                {title.phase && <Badge variant="outline">{title.phase}</Badge>}
                <Badge variant="outline">{title.studio}</Badge>
              </div>

              <h1 className="mt-3 text-4xl font-bold leading-[0.95] tracking-tight text-balance sm:text-6xl">
                {title.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {title.synopsis}
              </p>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Button
                  className={cn(
                    "w-full sm:w-auto",
                    watched && "bg-watched text-on-watched hover:bg-watched/90",
                  )}
                  variant={watched ? "default" : "outline"}
                  onClick={() => toggle(title.id)}
                >
                  <Check className="size-4" strokeWidth={3} />
                  {watched ? "Watched" : "Mark as watched"}
                </Button>

                <Button asChild variant="ghost" className="w-full sm:w-auto">
                  <a
                    href={imdbUrl(title)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open "${title.title}" on IMDb`}
                  >
                    <ExternalLink className="size-4" />
                    {isImdbGuess(title) ? "Search on IMDb" : "View on IMDb"}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-6 md:grid-cols-4">
          <Fact
            label="In the lore"
            value={formatDateRange(title.loreStart, title.loreEnd)}
          />
          <Fact
            label={isUpcoming(title) ? "Releases" : "Released"}
            value={
              title.releaseDate ? formatPartialDate(title.releaseDate) : null
            }
          />
          <Fact
            label={title.episodes ? "Episodes" : "Duration"}
            value={title.runtimeMinutes ? formatRuntime(title) : null}
          />
          <Fact
            label={title.episodes ? "Total runtime" : "Universe"}
            value={title.episodes ? formatTotalRuntime(title) : title.universe}
          />
          <Fact label="Franchise" value={title.franchise.name} />
          <Fact label="Entry in franchise" value={`#${title.franchiseIndex}`} />
          {title.episodes ? (
            <Fact label="Universe" value={title.universe} />
          ) : null}
        </dl>

        {title.loreNote && (
          <p className="mt-6 rounded-[5px] border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
            {title.loreNote}
          </p>
        )}

        {siblings.length > 1 && (
          <>
            <Separator className="my-8" />
            <section>
              <SectionTitle>
                {title.franchise.name}, in story order
              </SectionTitle>
              <ol className="mt-3 grid gap-1.5">
                {siblings.map((sibling) => (
                  <li key={sibling.id}>
                    <Link
                      to={`/title/${sibling.id}`}
                      className={cn(
                        "flex min-h-11 items-baseline gap-3 rounded-[5px] px-3 py-2 text-[15px] transition-colors hover:bg-accent",
                        sibling.id === title.id && "bg-accent font-medium",
                      )}
                    >
                      <span className="w-7 shrink-0 font-display text-base font-bold tabular-nums text-muted-foreground">
                        {`#${sibling.franchiseIndex}`}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {sibling.title}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {sibling.releaseDate
                          ? formatPartialDate(sibling.releaseDate, "short")
                          : "TBA"}
                      </span>
                      {isWatched(sibling.id) && (
                        <Check
                          className="size-3.5 shrink-0 text-watched"
                          strokeWidth={3}
                        />
                      )}
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        <Separator className="my-8" />

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionTitle>Cast</SectionTitle>
            {!castHidden && (principal.length > 0 || supporting.length > 0) && (
              <CastLensToggle />
            )}
          </div>
          {castHidden && (
            <div className="mt-3 flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card/40 px-4 py-6 text-center">
              <EyeOff className="size-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  Cast hidden to spare you spoilers
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  You haven't marked this one as watched yet.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggle(title.id)}
              >
                <Check className="size-4" strokeWidth={3} />
                I've seen it, show the cast
              </Button>
            </div>
          )}

          {!castHidden && principal.length === 0 && supporting.length === 0 && (
            <p className="mt-3 rounded-xl border border-dashed bg-card/40 px-4 py-6 text-center text-sm text-muted-foreground">
              {title.animated
                ? "Voice casts of animated titles are not listed."
                : "Cast in progress…"}
            </p>
          )}

          {principal.length > 0 && (
            <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
              {credits(principal).map(({ characterId, character, actor }) => (
                <li
                  key={`${characterId}-${actor?.id ?? "unknown"}`}
                  className="group/face min-w-0"
                >
                  {actor ? (
                    <HoverZoom
                      src={
                        portraitOf(lens, characterId, actor.id) ?? actor.photo
                      }
                      label={`${character.name} · ${actor.name}`}
                    >
                      <Link
                        to={`/?a=${actor.id}`}
                        onClick={() => setActor(actor.id)}
                        aria-label={`Follow ${actor.name}`}
                        className="block w-full shrink-0 transition-transform duration-300 group-hover/face:-translate-y-0.5"
                      >
                        <PortraitAvatar
                          image={portraitOf(lens, characterId, actor.id)}
                          actor={actor}
                          name={character.name}
                          className="aspect-[3/4] h-auto w-full text-xl"
                        />
                      </Link>
                    </HoverZoom>
                  ) : (
                    <span
                      aria-hidden
                      className="block aspect-[3/4] w-full shrink-0 rounded-[4px] border border-dashed"
                    />
                  )}

                  <span className="mt-2 block min-w-0 max-w-full">
                    <Link
                      to={`/?c=${characterId}`}
                      onClick={() => setCharacter(characterId)}
                      className="block truncate text-sm font-semibold leading-tight transition-colors hover:text-metal-ink"
                      title={
                        character.aka
                          ? `${character.name} — ${character.aka}`
                          : character.name
                      }
                    >
                      {character.name}
                    </Link>
                    {character.aka && (
                      <span className="block truncate text-xs text-muted-foreground">
                        {character.aka}
                      </span>
                    )}
                    {actor ? (
                      <Link
                        to={`/?a=${actor.id}`}
                        onClick={() => setActor(actor.id)}
                        className="block truncate text-xs text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {actor.name}
                      </Link>
                    ) : (
                      <span className="block truncate text-xs text-muted-foreground/70">
                        Uncredited here
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {supporting.length > 0 && showSupporting && (
            <>
              <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Also appearing
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
                {credits(supporting).map(
                  ({ characterId, character, actor }) => (
                    <div
                      key={`${characterId}-${actor?.id ?? "unknown"}`}
                      className="flex items-center gap-2 rounded-lg border bg-card/60 p-1.5"
                    >
                      {actor ? (
                        <HoverZoom
                          src={
                            portraitOf(lens, characterId, actor.id) ??
                            actor.photo
                          }
                          label={`${character.name} · ${actor.name}`}
                        >
                          <PortraitAvatar
                            image={portraitOf(lens, characterId, actor.id)}
                            actor={actor}
                            name={character.name}
                            className="size-9"
                          />
                        </HoverZoom>
                      ) : (
                        <span
                          aria-hidden
                          className="size-9 shrink-0 rounded-[25%] border border-dashed"
                        />
                      )}

                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-xs font-medium"
                          title={
                            character.aka
                              ? `${character.name} — ${character.aka}`
                              : character.name
                          }
                        >
                          {character.name}
                        </span>
                        <span className="block truncate text-[0.7rem] text-muted-foreground">
                          {actor ? actor.name : "Uncredited here"}
                        </span>
                      </span>
                    </div>
                  ),
                )}
              </div>
            </>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {!castHidden && (
              <Button asChild variant="outline" size="sm">
                <a
                  href={imdbCastUrl(title)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open the full cast of "${title.title}" on IMDb`}
                >
                  <ExternalLink className="size-4" />
                  More on IMDb
                </a>
              </Button>
            )}
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
            >
              <a
                href={feedbackUrl("error", { entry: title.title })}
                target="_blank"
                rel="noreferrer"
                aria-label={`Report a mistake on "${title.title}"`}
              >
                <Bug className="size-4" />
                Report a mistake
              </a>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
