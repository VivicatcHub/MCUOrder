import { Link } from "react-router-dom";
import { ArrowRight, Check, EyeOff } from "lucide-react";
import { useCatalog } from "@/app/providers/catalog-context";
import { statusOf, type Title } from "@/domain/entities/title";
import {
  formatDateRange,
  formatPartialDate,
} from "@/domain/entities/partial-date";
import {
  formatRuntime,
  formatTotalRuntime,
  formatTypeLabel,
} from "@/domain/services/formatting";
import { castByCharacter } from "@/domain/services/actor-filter";
import {
  billedCast,
  indexBillingOverrides,
  recurringCharacterIds,
} from "@/domain/services/billing";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { useSpotlight } from "@/features/spotlight/hooks/useSpotlight";
import { LensSwitch } from "@/features/cast/CastLensToggle";
import { usePreviewLens } from "@/features/cast/use-preview-lens";
import { usePortraits } from "@/features/cast/use-portraits";
import { ImageZoom } from "@/features/image-zoom/ImageZoom";
import { RatingPanel } from "@/features/ratings/ratings";
import { WhereToWatch } from "@/features/streaming/WhereToWatch";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import { PosterArt } from "@/components/poster-art";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { useMemo } from "react";

const FACES = 8;

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="min-w-0">
      <dt className="font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-[13px] font-medium tabular-nums">
        {value ?? <span className="text-muted-foreground">Not announced</span>}
      </dd>
    </div>
  );
}

/** The side file on wide screens: whatever row the pointer or focus rests on. */
export function ChronicleDossier({
  title,
  position,
}: {
  title: Title;
  /** Null in a ranking by score, for a title without one. */
  position: number | null;
}) {
  const { catalog, getCharacter } = useCatalog();
  const { isWatched, toggle } = useWatched();
  const { isHidden } = useSpoilers();
  const watched = isWatched(title.id);
  const status = statusOf(title);
  const hidden = isHidden(title.id);
  const { spotlight, setCountry } = useSpotlight();
  const [lens, setLens] = usePreviewLens(spotlight);
  const imageFor = usePortraits();

  const recurring = useMemo(
    () => (catalog ? recurringCharacterIds(catalog.titles) : new Set<string>()),
    [catalog],
  );
  const overrides = useMemo(
    () =>
      catalog
        ? indexBillingOverrides(catalog.billingOverrides, catalog.titles)
        : undefined,
    [catalog],
  );

  const followedCharacter = spotlight.characterId;
  const followedActor = spotlight.actorId;

  const faces = useMemo(() => {
    if (!catalog || hidden) return [];
    const { principal, supporting } = billedCast(title, recurring, overrides);
    const cast = castByCharacter(title, catalog.actors);

    // Whoever is followed leads the cast, even from a small part.
    const isFollowed = (characterId: string, actorId: string) =>
      followedCharacter && followedActor
        ? characterId === followedCharacter && actorId === followedActor
        : followedCharacter
          ? characterId === followedCharacter
          : actorId === followedActor;
    const followed = [...principal, ...supporting].flatMap((characterId) => {
      const character = getCharacter(characterId);
      if (!character) return [];
      return (cast.get(characterId) ?? [])
        .filter((actor) => isFollowed(characterId, actor.id))
        .map((actor) => ({ character, actor, followed: true }));
    });
    const billed = principal.flatMap((characterId) => {
      const character = getCharacter(characterId);
      const actor = cast.get(characterId)?.[0];
      if (!character || !actor) return [];
      const shown = followed.some(
        (face) =>
          face.character.id === characterId && face.actor.id === actor.id,
      );
      return shown ? [] : [{ character, actor, followed: false }];
    });
    return [...followed, ...billed].slice(0, FACES);
  }, [
    catalog,
    hidden,
    title,
    recurring,
    overrides,
    getCharacter,
    followedCharacter,
    followedActor,
  ]);

  return (
    <article className="relative">
      <div className="relative h-44 overflow-hidden">
        <PosterArt title={title} className="scale-125 blur-2xl saturate-150" />
        <span className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
      </div>

      <div className="relative -mt-32 px-5">
        <div className="flex items-end gap-4">
          <ImageZoom src={title.poster} label={title.title}>
            <Link
              to={`/title/${title.id}`}
              className="block h-48 w-32 shrink-0 overflow-hidden rounded-[5px] border shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              <PosterArt title={title} />
            </Link>
          </ImageZoom>
          <div className="min-w-0 pb-1">
            <span className="block font-display text-[56px] font-extrabold leading-[0.8] tabular-nums text-metal-ink">
              {position ?? "–"}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {position === null ? "no score" : "in this order"}
            </span>
          </div>
        </div>

        <h2 className="mt-4 text-[28px] font-bold leading-[1.05] text-balance">
          {title.title}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: title.franchise.accent }}
          />
          <span className="truncate">{title.franchise.name}</span>
          {status && <StatusBadge status={status} className="ml-1" />}
        </p>

        <RatingPanel ratings={title.ratings} className="mt-4 border-t pt-3" />

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y py-3">
          <Fact label="Type" value={formatTypeLabel(title)} />
          <Fact label="Franchise entry" value={`#${title.franchiseIndex}`} />
          <Fact
            label="Released"
            value={
              title.releaseDate ? formatPartialDate(title.releaseDate) : null
            }
          />
          <Fact
            label="In the lore"
            value={formatDateRange(title.loreStart, title.loreEnd)}
          />
          <Fact
            label={title.episodes ? `${title.episodes} episodes` : "Runtime"}
            value={
              title.episodes
                ? formatTotalRuntime(title)
                : title.runtimeMinutes
                  ? formatRuntime(title)
                  : null
            }
          />
          <Fact label="Phase" value={title.phase} />
        </dl>

        {catalog && (
          <WhereToWatch
            compact
            title={title}
            titles={catalog.titles}
            country={spotlight.country}
            onCountryChange={setCountry}
            readOn={catalog.streamingReadOn}
            className="mt-3 border-b pb-3"
          />
        )}

        {title.synopsis && (
          <p className="mt-3 line-clamp-5 text-[13px] leading-relaxed text-muted-foreground">
            {title.synopsis}
          </p>
        )}

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold tracking-[0.1em] text-muted-foreground">
              Starring
            </h3>
            {!hidden && faces.length > 0 && (
              <LensSwitch lens={lens} onChange={setLens} />
            )}
          </div>
          {hidden ? (
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <EyeOff className="size-3.5" />
              Cast hidden until you have seen it.
            </p>
          ) : faces.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {title.animated
                ? "Voice casts of animated titles are not listed."
                : "Cast in progress…"}
            </p>
          ) : (
            <ul className="mt-2 grid grid-cols-4 gap-2">
              {faces.map(({ character, actor, followed }) => {
                const image = imageFor(lens, character.id);
                return (
                  <li key={`${character.id}-${actor.id}`} className="min-w-0">
                    <ImageZoom
                      src={image ?? actor.photo}
                      label={`${character.name} · ${actor.name}`}
                    >
                      <PortraitAvatar
                        image={image}
                        actor={actor}
                        name={character.name}
                        className={cn(
                          "aspect-[3/4] h-auto w-full",
                          followed && "ring-2 ring-metal-strong",
                        )}
                      />
                    </ImageZoom>
                    <p className="mt-1 truncate text-[11px] font-semibold leading-tight">
                      {character.name}
                    </p>
                    <p className="truncate text-[10px] leading-tight text-muted-foreground">
                      {actor.name}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-5 flex gap-2 pb-6">
          {(status !== "abandoned" || watched) && (
            <Button
              size="sm"
              variant={watched ? "default" : "outline"}
              className={cn(
                watched && "bg-watched text-on-watched hover:bg-watched/90",
              )}
              onClick={() => toggle(title.id)}
            >
              <Check className="size-4" strokeWidth={3} />
              {watched ? "Watched" : "Mark as watched"}
            </Button>
          )}
          <Button asChild size="sm" variant="ghost">
            <Link to={`/title/${title.id}`}>
              Open
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
