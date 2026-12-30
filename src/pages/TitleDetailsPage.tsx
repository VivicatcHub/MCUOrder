import {
  Link,
  Navigate,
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
import { isAbandoned, statusOf } from "@/domain/entities/title";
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
import { FORMER_TITLES } from "@/domain/services/former-titles";
import { sortTitles } from "@/domain/services/ordering";
import { RELEASE_STATUS_TITLE } from "@/domain/services/release-filter";
import { castByCharacter } from "@/domain/services/actor-filter";
import { castByGroup } from "@/domain/services/cast-groups";
import {
  billedCast,
  indexBillingOverrides,
  recurringCharacterIds,
} from "@/domain/services/billing";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import { FeedbackButton } from "@/features/feedback/components/FeedbackButton";
import { feedbackUrl } from "@/shared/lib/feedback";
import { PosterArt } from "@/components/poster-art";
import { CastLensToggle } from "@/features/cast/CastLensToggle";
import { CastByGroup } from "@/features/cast/CastByGroup";
import { CastCards, CastFaces } from "@/features/cast/CastTiles";
import { CastOrderToggle } from "@/features/cast/CastOrderToggle";
import { useCastOrder } from "@/features/cast/cast-order";
import { ImageZoom } from "@/features/image-zoom/ImageZoom";
import { StatusBadge } from "@/components/status-badge";
import { RatingPanel } from "@/features/ratings/ratings";
import { WhereToWatch } from "@/features/streaming/WhereToWatch";
import { useCountry } from "@/features/streaming/use-country";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BrandLoader, BrandLogo } from "@/components/brand-logo";
import { usePageTitle } from "@/shared/hooks/use-page-title";
import { NOT_FOUND_TITLE, titlePage } from "@/shared/seo/page-title";
import { cn } from "@/shared/lib/utils";
import { ThemePicker } from "@/features/theme/ThemePicker";
import type { ReactNode } from "react";

const FULL_CAST = "cast";

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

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
  const [castOrder] = useCastOrder();
  const [country, setCountry] = useCountry();
  const [searchParams] = useSearchParams();
  const showSupporting = searchParams.get(FULL_CAST) === "1";

  const title = getTitle(titleId);
  usePageTitle(
    title ? titlePage(title) : status === "ready" ? NOT_FOUND_TITLE : null,
  );

  if (status === "loading") {
    return <BrandLoader className="h-dvh" />;
  }

  const [firstSeason] = FORMER_TITLES.get(titleId) ?? [];
  if (firstSeason) return <Navigate to={`/title/${firstSeason}`} replace />;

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
  // "status" is taken by the loading state of the catalog.
  const releaseStatus = statusOf(title);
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

  // A hidden cast must not show through its groups either.
  const hasCast = !castHidden && title.characters.length > 0;
  const inGroups = hasCast && castOrder === "group";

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
              <ImageZoom src={title.poster} label={title.title}>
                <div className="aspect-[2/3] overflow-hidden rounded-[6px] border shadow-2xl">
                  <PosterArt title={title} />
                </div>
              </ImageZoom>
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
                {releaseStatus && (
                  <StatusBadge
                    status={releaseStatus}
                    className="px-1.5 py-0.5 text-xs"
                  />
                )}
              </div>

              <h1 className="mt-3 text-4xl font-bold leading-[0.95] tracking-tight text-balance sm:text-6xl">
                {title.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {title.synopsis}
              </p>
              {releaseStatus && (title.statusNote || title.statusSource) && (
                <p className="mt-2 max-w-2xl text-sm">
                  {title.statusNote ??
                    `${RELEASE_STATUS_TITLE[releaseStatus]}.`}
                  {title.statusSource && (
                    <>
                      {" "}
                      <a
                        href={title.statusSource}
                        target="_blank"
                        rel="noreferrer"
                        className="whitespace-nowrap text-muted-foreground underline underline-offset-2 hover:text-foreground"
                      >
                        Source: {hostOf(title.statusSource)}
                      </a>
                    </>
                  )}
                </p>
              )}

              <RatingPanel
                ratings={title.ratings}
                large
                className="mt-5 max-w-sm"
              />

              <WhereToWatch
                title={title}
                titles={catalog.titles}
                country={country}
                onCountryChange={setCountry}
                readOn={catalog.streamingReadOn}
                className="mt-5"
              />

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                {(releaseStatus !== "abandoned" || watched) && (
                  <Button
                    className={cn(
                      "w-full sm:w-auto",
                      watched &&
                        "bg-watched text-on-watched hover:bg-watched/90",
                    )}
                    variant={watched ? "default" : "outline"}
                    onClick={() => toggle(title.id)}
                  >
                    <Check className="size-4" strokeWidth={3} />
                    {watched ? "Watched" : "Mark as watched"}
                  </Button>
                )}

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
            label={releaseStatus ? "Releases" : "Released"}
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
                          : isAbandoned(sibling)
                            ? "No date"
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
            {hasCast && (
              <div className="flex flex-wrap gap-2">
                <CastOrderToggle />
                <CastLensToggle />
              </div>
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

          {inGroups && (
            <CastByGroup
              key={title.id}
              groups={castByGroup(title, catalog.characterGroups)}
              principal={principal}
              creditsOf={credits}
            />
          )}

          {!inGroups && principal.length > 0 && (
            <div className="mt-4">
              <CastFaces credits={credits(principal)} />
            </div>
          )}

          {!inGroups && supporting.length > 0 && showSupporting && (
            <>
              <h3 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Also appearing
              </h3>
              <CastCards credits={credits(supporting)} />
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
