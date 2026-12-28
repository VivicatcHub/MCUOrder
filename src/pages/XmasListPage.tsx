import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCatalog } from "@/app/providers/catalog-context";
import type { Actor } from "@/domain/entities/title";
import { BrandLoader } from "@/components/brand-logo";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { usePortraits } from "@/features/cast/use-portraits";
import { EXTRAS_SPOIL } from "@/features/extras/extras";
import { ExtrasPage, TextLink } from "@/features/extras/ExtrasPage";
import { FilterChips } from "@/features/extras/FilterChips";
import { SpoilerNotice } from "@/features/extras/SpoilerNotice";
import { ImageZoom } from "@/features/image-zoom/ImageZoom";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import {
  XMAS_GROUPS,
  XMAS_LIST,
  XMAS_POST_URL,
  inXmasGroup,
  isXmasGroup,
  type XmasEntry,
  type XmasGroup,
} from "@/features/xmas-list/xmas-list";
import { cn } from "@/shared/lib/utils";

const GROUP = "group";
const GROUP_IDS = Object.keys(XMAS_GROUPS) as XmasGroup[];
const CROSSED_COUNT = XMAS_LIST.filter((entry) => entry.crossed).length;

function listLink({ characterId, actorId }: XmasEntry): string | null {
  if (!characterId) return null;
  const params = new URLSearchParams({ c: characterId });
  if (actorId) params.set("a", actorId);
  return `/?${params}`;
}

function XmasCard({
  entry,
  art,
  actor,
  crossed,
}: {
  entry: XmasEntry;
  art: string | null;
  actor: Actor | null;
  crossed: boolean;
}) {
  const to = listLink(entry);
  // The actor when the entry names one, with the comics art beside it in full screen.
  const picture = actor ? null : art;

  return (
    <li className="group relative flex min-w-0 flex-col">
      <ImageZoom
        src={picture ?? actor?.photo}
        also={actor ? art : null}
        label={entry.alias ? `${entry.name} · ${entry.alias}` : entry.name}
      >
        {/* Above the card-wide link layer, so a right-click reaches the picture. */}
        <CardPicture to={to}>
          <PortraitAvatar
            image={picture}
            actor={actor}
            name={art || actor ? entry.name : "?"}
            className={cn(
              "size-full text-4xl",
              entry.guess && "border-dashed border-metal",
              crossed && "opacity-55 grayscale",
            )}
          />
        </CardPicture>
      </ImageZoom>

      <h3 className="mt-2 truncate text-lg font-bold leading-tight normal-case">
        <span
          className={cn(
            crossed &&
              "text-muted-foreground line-through decoration-destructive decoration-2",
          )}
        >
          {to ? (
            <Link
              to={to}
              title={`Everything with ${entry.name}`}
              className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline group-hover:text-metal-ink"
            >
              {entry.written}
            </Link>
          ) : (
            entry.written
          )}
        </span>
      </h3>
      <p className="text-xs leading-snug">
        {entry.name}
        {entry.guess && <span className="text-muted-foreground"> (a guess)</span>}
      </p>
      {entry.alias && (
        <p className="text-xs leading-snug text-muted-foreground">
          {entry.alias}
        </p>
      )}
      <p className="mt-1 text-[11px] leading-snug text-metal-ink">
        {entry.groups.map((group) => XMAS_GROUPS[group]).join(", ")}
      </p>
    </li>
  );
}

function CardPicture({
  to,
  children,
  ...props
}: {
  to: string | null;
  children: ReactNode;
}) {
  const className = "relative z-[1] block aspect-[2/3] w-full";
  return to ? (
    <Link to={to} tabIndex={-1} aria-hidden className={className} {...props}>
      {children}
    </Link>
  ) : (
    <div className={className} {...props}>
      {children}
    </div>
  );
}

/** The names Robert Downey Jr. posted as Doom's Christmas list. */
export function XmasListPage() {
  const { status, catalog } = useCatalog();
  const { isHidden } = useSpoilers();
  const imageFor = usePortraits();
  const [searchParams, setSearchParams] = useSearchParams();
  const [revealed, setRevealed] = useState(false);

  const rawGroup = searchParams.get(GROUP);
  const group = isXmasGroup(rawGroup) ? rawGroup : null;
  const guarded = isHidden(EXTRAS_SPOIL) && !revealed;

  const actorById = useMemo(
    () => new Map((catalog?.actors ?? []).map((actor) => [actor.id, actor])),
    [catalog],
  );

  if (status === "loading") return <BrandLoader className="h-dvh" />;

  const setGroup = (next: XmasGroup | null) =>
    setSearchParams(next ? { [GROUP]: next } : {}, { replace: true });

  const shown = XMAS_LIST.filter(inXmasGroup(group));
  // Someone who has not seen the film gets one plain list, and is told so.
  const wanted = guarded ? shown : shown.filter((entry) => !entry.crossed);
  const crossed = guarded ? [] : shown.filter((entry) => entry.crossed);

  const grid = (entries: readonly XmasEntry[], struck: boolean) => (
    <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-x-3 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] sm:gap-x-4">
      {entries.map((entry) => (
        <XmasCard
          key={entry.written}
          entry={entry}
          art={
            entry.image ??
            (entry.characterId ? imageFor("character", entry.characterId) : null)
          }
          actor={
            entry.actorId ? (actorById.get(entry.actorId) ?? null) : null
          }
          crossed={struck}
        />
      ))}
    </ul>
  );

  return (
    <ExtrasPage
      title="Victor's Xmas List"
      intro={
        <>
          “Collect them all!!!” The {XMAS_LIST.length} names on the Christmas
          list Robert Downey Jr.{" "}
          <TextLink href={XMAS_POST_URL} strong>
            posted on Instagram
          </TextLink>{" "}
          for Doctor Doom, column by column. Pick someone to see everything
          they are in.
        </>
      }
      footnote="The list only gives first names: who they are and the groups are our reading. Doom's gauntlet covers the end of the names marked as a guess."
    >
      <FilterChips
        label="Group"
        chips={[null, ...GROUP_IDS].map((id) => ({
          id,
          label: id ? XMAS_GROUPS[id] : "Everyone",
          count: XMAS_LIST.filter(inXmasGroup(id)).length,
        }))}
        value={group}
        onChange={setGroup}
      />

      {guarded && (
        <SpoilerNotice action="Show them" onReveal={() => setRevealed(true)}>
          {CROSSED_COUNT} names are crossed out on the list. Which ones gives
          away part of Avengers: Doomsday.
        </SpoilerNotice>
      )}

      {wanted.length > 0 && (
        <section aria-labelledby="xmas-wanted" className="mt-8">
          <h2 id="xmas-wanted" className="text-lg font-semibold">
            {guarded ? "On the list" : "Still wanted"}{" "}
            <span className="tabular-nums text-muted-foreground">
              {wanted.length}
            </span>
          </h2>
          {grid(wanted, false)}
        </section>
      )}

      {crossed.length > 0 && (
        <section
          aria-labelledby="xmas-crossed"
          className="mt-12 border-t pt-6"
        >
          <h2 id="xmas-crossed" className="text-lg font-semibold">
            Crossed out{" "}
            <span className="tabular-nums text-muted-foreground">
              {crossed.length}
            </span>
          </h2>
          {grid(crossed, true)}
        </section>
      )}
    </ExtrasPage>
  );
}
