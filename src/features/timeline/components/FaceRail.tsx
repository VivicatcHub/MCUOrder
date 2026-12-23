import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type {
  Actor,
  ActorId,
  BillingOverride,
  Character,
  CharacterId,
  CharacterPortrait,
  PairPortrait,
  Title,
} from "@/domain/entities/title";
import {
  indexPairPortraits,
  pairKey,
  pairTallies,
  type Pair,
} from "@/domain/services/pair-filter";
import { appearanceCounts } from "@/domain/services/character-filter";
import { actorAppearanceCounts } from "@/domain/services/actor-filter";
import {
  indexBillingOverrides,
  principalActorIds,
  principalCharacterIds,
} from "@/domain/services/billing";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { HoverZoom } from "@/features/image-zoom/HoverZoom";
import { cn } from "@/shared/lib/utils";
import {
  PersonSearch,
  type Lens,
} from "@/features/spotlight/components/PersonSearch";

const FACES = 24;
// A face earns its place by leading: how often it is among a title's first few billed parts.
const LEAD_BILLING = 6;

function leadCounts(titles: readonly Title[]) {
  const characters = new Map<CharacterId, number>();
  const actors = new Map<ActorId, number>();
  for (const title of titles) {
    const leads = new Set(title.characters.slice(0, LEAD_BILLING));
    const leadActors = new Set<ActorId>();
    for (const id of leads) characters.set(id, (characters.get(id) ?? 0) + 1);
    for (const credit of title.cast) {
      if (credit.actorId && leads.has(credit.characterId))
        leadActors.add(credit.actorId);
    }
    for (const id of leadActors) actors.set(id, (actors.get(id) ?? 0) + 1);
  }
  return { characters, actors };
}

interface FaceRailProps {
  titles: readonly Title[];
  characters: readonly Character[];
  actors: readonly Actor[];
  billingOverrides: readonly BillingOverride[];
  pairPortraits: readonly PairPortrait[];
  characterPortraits: readonly CharacterPortrait[];
  characterId: CharacterId | null;
  actorId: ActorId | null;
  onSelectCharacter: (id: CharacterId | null) => void;
  onSelectActor: (id: ActorId | null) => void;
  onSelectPair: (pair: Pair | null) => void;
}

interface Face {
  id: string;
  name: string;
  caption: string | null;
  count: number;
  lead: number;
  actor: Actor | null;
  /** Pairs only. */
  pair: Pair | null;
  /** The part's own picture; the actor's photo stands in without one. */
  image: string | null;
}

/** Which tile is lit in each lens: a pair lights only the Pairs lens. */
function selectedFace(
  lens: Lens,
  characterId: CharacterId | null,
  actorId: ActorId | null,
): string | null {
  if (lens === "pair")
    return characterId && actorId ? pairKey(characterId, actorId) : null;
  if (characterId && actorId) return null;
  return lens === "actor" ? actorId : characterId;
}

const LENS_LABEL: Record<Lens, string> = {
  character: "Characters",
  actor: "Actors",
  pair: "Pairs",
};

const FIND_LABEL: Record<Lens, string> = {
  character: "Find a character",
  actor: "Find an actor",
  pair: "Find a pair",
};

const byLead = (a: Face, b: Face) =>
  b.lead - a.lead || b.count - a.count || a.name.localeCompare(b.name);

/** The people most often on screen, one tap from everything they are in. */
export function FaceRail({
  titles,
  characters,
  actors,
  billingOverrides,
  pairPortraits,
  characterPortraits,
  characterId,
  actorId,
  onSelectCharacter,
  onSelectActor,
  onSelectPair,
}: FaceRailProps) {
  const [lens, setLens] = useState<Lens>(
    characterId && actorId ? "pair" : actorId ? "actor" : "character",
  );
  const [searching, setSearching] = useState(false);
  const selectedId = selectedFace(lens, characterId, actorId);

  const faces = useMemo<Face[]>(() => {
    const overrides = indexBillingOverrides(billingOverrides, titles);
    const actorById = new Map(actors.map((actor) => [actor.id, actor]));
    const leads = leadCounts(titles);

    if (lens === "pair") {
      const principalCharacters = principalCharacterIds(titles, overrides);
      const principalActors = principalActorIds(titles, overrides);
      const characterById = new Map(characters.map((c) => [c.id, c]));
      const portraits = indexPairPortraits(pairPortraits);
      return pairTallies(titles, LEAD_BILLING)
        .filter(
          (pair) =>
            principalCharacters.has(pair.characterId) &&
            principalActors.has(pair.actorId),
        )
        .flatMap((pair) => {
          const character = characterById.get(pair.characterId);
          const actor = actorById.get(pair.actorId);
          if (!character || !actor) return [];
          const key = pairKey(pair.characterId, pair.actorId);
          return [
            {
              id: key,
              name: character.name,
              caption: actor.name,
              count: pair.count,
              lead: pair.lead,
              actor,
              pair: { characterId: pair.characterId, actorId: pair.actorId },
              image: portraits.get(key)?.image ?? null,
            },
          ];
        })
        .sort(byLead);
    }

    if (lens === "actor") {
      const principal = principalActorIds(titles, overrides);
      const counts = actorAppearanceCounts(titles);
      return actors
        .filter((actor) => principal.has(actor.id))
        .map((actor) => ({
          id: actor.id,
          name: actor.name,
          caption: null,
          count: counts.get(actor.id) ?? 0,
          lead: leads.actors.get(actor.id) ?? 0,
          actor,
          pair: null,
          image: null,
        }))
        .sort(byLead);
    }

    const principal = principalCharacterIds(titles, overrides);
    const counts = appearanceCounts(titles);
    const comics = new Map(
      characterPortraits.map((portrait) => [portrait.characterId, portrait]),
    );
    // The face of a character is whoever played them most often.
    const playedBy = new Map<CharacterId, Map<ActorId, number>>();
    for (const title of titles) {
      for (const credit of title.cast) {
        if (!credit.actorId) continue;
        const tally = playedBy.get(credit.characterId) ?? new Map();
        tally.set(credit.actorId, (tally.get(credit.actorId) ?? 0) + 1);
        playedBy.set(credit.characterId, tally);
      }
    }
    const faceOf = (id: CharacterId) => {
      const tally = playedBy.get(id);
      if (!tally) return null;
      const [best] = [...tally.entries()].sort((a, b) => b[1] - a[1]);
      return best ? (actorById.get(best[0]) ?? null) : null;
    };

    return characters
      .filter((character) => principal.has(character.id))
      .map((character) => ({
        id: character.id,
        name: character.name,
        caption: character.aka ?? null,
        count: counts.get(character.id) ?? 0,
        lead: leads.characters.get(character.id) ?? 0,
        actor: faceOf(character.id),
        pair: null,
        image: comics.get(character.id)?.image ?? null,
      }))
      .sort(byLead);
  }, [
    lens,
    titles,
    characters,
    actors,
    billingOverrides,
    pairPortraits,
    characterPortraits,
  ]);

  // Someone picked from the search may rank lower: they still lead the rail.
  const shown = useMemo(() => {
    const top = faces.slice(0, FACES);
    if (!selectedId || top.some((face) => face.id === selectedId)) return top;
    const picked = faces.find((face) => face.id === selectedId);
    return picked ? [picked, ...top.slice(0, FACES - 1)] : top;
  }, [faces, selectedId]);

  const select = (face: Face) => {
    const off = face.id === selectedId;
    if (face.pair) onSelectPair(off ? null : face.pair);
    else if (lens === "character") onSelectCharacter(off ? null : face.id);
    else onSelectActor(off ? null : face.id);
  };

  return (
    <section aria-label="Follow someone" className="border-b">
      <div className="flex items-center gap-3 px-3 pt-3 sm:px-6">
        <h2 className="text-sm font-bold tracking-wide">Follow</h2>
        <div
          role="radiogroup"
          aria-label="Characters, actors or pairs"
          className="flex rounded-[5px] border bg-card/70 p-0.5 text-xs"
        >
          {(["character", "actor", "pair"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={lens === value}
              onClick={() => setLens(value)}
              className={cn(
                "h-7 rounded-[4px] px-2.5 font-display font-semibold uppercase tracking-wider transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
                lens === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {LENS_LABEL[value]}
            </button>
          ))}
        </div>
        {(characterId || actorId) && (
          <button
            type="button"
            onClick={() =>
              actorId ? onSelectActor(null) : onSelectCharacter(null)
            }
            className="ml-auto flex h-7 items-center gap-1 rounded-[4px] px-2 font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
            Everyone
          </button>
        )}
      </div>

      <ol className="flex gap-2.5 overflow-x-auto px-3 pb-3 pt-2.5 [scrollbar-width:thin] sm:px-6">
        {shown.map((face) => {
          const selected = face.id === selectedId;
          const dimmed = selectedId !== null && !selected;
          return (
            <li key={face.id} className="shrink-0">
              <button
                type="button"
                onClick={() => select(face)}
                aria-pressed={selected}
                title={
                  face.caption ? `${face.name} — ${face.caption}` : face.name
                }
                className={cn(
                  "group flex w-[4.25rem] flex-col items-center gap-1 rounded-md p-0.5 text-center transition-opacity",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
                  dimmed && "opacity-45 hover:opacity-100",
                )}
              >
                <span
                  className={cn(
                    "relative rounded-[5px] p-[2px] transition-shadow",
                    selected
                      ? "bg-metal-strong shadow-(--glow)"
                      : "bg-border group-hover:bg-metal/60",
                  )}
                >
                  <HoverZoom
                    src={face.image ?? face.actor?.photo}
                    label={
                      face.caption
                        ? `${face.name} · ${face.caption}`
                        : face.name
                    }
                  >
                    <PortraitAvatar
                      image={face.image}
                      actor={face.actor}
                      name={face.name}
                      className="h-[4.5rem] w-[3.75rem] border-0"
                    />
                  </HoverZoom>
                  <span
                    aria-label={`${face.count} titles`}
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-[3px] bg-background px-1 font-display text-[10px] font-bold leading-[1.35] tabular-nums text-metal-ink"
                  >
                    {face.count}
                  </span>
                </span>
                {face.pair ? (
                  <span className="mt-1 w-full min-w-0 text-[10.5px] leading-tight">
                    <span className="block truncate font-medium">
                      {face.name}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      {face.caption}
                    </span>
                  </span>
                ) : (
                  <span className="mt-1 line-clamp-2 text-[10.5px] font-medium leading-tight">
                    {face.name}
                  </span>
                )}
              </button>
            </li>
          );
        })}
        <li className="shrink-0">
          <button
            type="button"
            onClick={() => setSearching(true)}
            aria-haspopup="dialog"
            className={cn(
              "group flex w-[4.25rem] flex-col items-center gap-1 rounded-md p-0.5 text-center",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
            )}
          >
            <span className="grid h-[calc(4.5rem+4px)] w-[calc(3.75rem+4px)] place-items-center rounded-[5px] border border-dashed border-metal/60 text-metal-ink transition-colors group-hover:border-metal-strong group-hover:bg-accent">
              <Search className="size-5" />
            </span>
            <span className="mt-1 line-clamp-2 text-[10.5px] font-medium leading-tight text-muted-foreground group-hover:text-foreground">
              {FIND_LABEL[lens]}
            </span>
          </button>
        </li>
      </ol>

      <PersonSearch
        open={searching}
        onOpenChange={setSearching}
        lens={lens}
        onLensChange={setLens}
        characters={characters}
        actors={actors}
        titles={titles}
        billingOverrides={billingOverrides}
        pairPortraits={pairPortraits}
        characterPortraits={characterPortraits}
        characterId={characterId}
        actorId={actorId}
        onSelectCharacter={onSelectCharacter}
        onSelectActor={onSelectActor}
        onSelectPair={onSelectPair}
      />
    </section>
  );
}
