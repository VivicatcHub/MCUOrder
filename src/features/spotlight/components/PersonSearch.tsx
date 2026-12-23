import { useMemo, useState } from "react";
import { Drama, Heart, Link2, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { cn } from "@/shared/lib/utils";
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
import {
  actorAppearanceCounts,
  charactersByActor,
} from "@/domain/services/actor-filter";
import {
  indexBillingOverrides,
  principalActorIds,
  principalCharacterIds,
} from "@/domain/services/billing";
import { useHasHover } from "@/shared/hooks/use-media-query";

export type Lens = "character" | "actor" | "pair";

const MAX_ROWS = 60;

interface PersonSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lens: Lens;
  onLensChange: (lens: Lens) => void;
  characters: readonly Character[];
  actors: readonly Actor[];
  titles: readonly Title[];
  billingOverrides: readonly BillingOverride[];
  pairPortraits: readonly PairPortrait[];
  characterPortraits: readonly CharacterPortrait[];
  characterId: CharacterId | null;
  actorId: ActorId | null;
  onSelectCharacter: (id: CharacterId | null) => void;
  onSelectActor: (id: ActorId | null) => void;
  onSelectPair: (pair: Pair | null) => void;
}

interface Row {
  id: string;
  name: string;

  caption: string | null;
  appearances: number;

  actor: Actor | null;
  /** Pairs only. */
  pair: Pair | null;
  image: string | null;
}

const PLACEHOLDER: Record<Lens, string> = {
  character: "Search a name or a codename…",
  actor: "Search an actor or a part they play…",
  pair: "Search a character or the actor playing them…",
};

/** Search everyone in the catalog, by name, codename or part played. */
export function PersonSearch({
  open,
  onOpenChange,
  lens,
  onLensChange,
  characters,
  actors,
  titles,
  billingOverrides,
  pairPortraits,
  characterPortraits,
  characterId,
  actorId,
  onSelectCharacter,
  onSelectActor,
  onSelectPair,
}: PersonSearchProps) {
  const [query, setQuery] = useState("");

  const hasHover = useHasHover();

  const selectedId =
    lens === "pair"
      ? characterId && actorId
        ? pairKey(characterId, actorId)
        : null
      : characterId && actorId
        ? null
        : lens === "actor"
          ? actorId
          : characterId;

  const characterNames = useMemo(
    () =>
      new Map(characters.map((character) => [character.id, character.name])),
    [characters],
  );

  const allRows = useMemo<Row[]>(() => {
    if (!open) return [];

    const overrides = indexBillingOverrides(billingOverrides, titles);
    const principalCharacters = principalCharacterIds(titles, overrides);
    const principalActors = principalActorIds(titles, overrides);
    const played = charactersByActor(titles);

    if (lens === "pair") {
      const characterById = new Map(characters.map((c) => [c.id, c]));
      const actorById = new Map(actors.map((a) => [a.id, a]));
      const portraits = indexPairPortraits(pairPortraits);
      return pairTallies(titles, 0)
        .filter(
          (pair) =>
            principalCharacters.has(pair.characterId) &&
            principalActors.has(pair.actorId),
        )
        .flatMap((pair): Row[] => {
          const character = characterById.get(pair.characterId);
          const actor = actorById.get(pair.actorId);
          if (!character || !actor) return [];
          const key = pairKey(pair.characterId, pair.actorId);
          return [
            {
              id: key,
              name: character.name,
              caption: character.aka
                ? `${actor.name} · ${character.aka}`
                : actor.name,
              appearances: pair.count,
              actor,
              pair: { characterId: pair.characterId, actorId: pair.actorId },
              image: portraits.get(key)?.image ?? null,
            },
          ];
        })
        .sort(
          (a, b) =>
            b.appearances - a.appearances || a.name.localeCompare(b.name),
        );
    }

    const comics = new Map(
      characterPortraits.map((portrait) => [portrait.characterId, portrait]),
    );
    const counts =
      lens === "character"
        ? appearanceCounts(titles)
        : actorAppearanceCounts(titles);

    const rows: Row[] =
      lens === "character"
        ? characters
            .filter((character) => principalCharacters.has(character.id))
            .map((character) => ({
              id: character.id,
              name: character.name,
              caption: character.aka ?? null,
              appearances: counts.get(character.id) ?? 0,
              actor: null,
              pair: null,
              image: comics.get(character.id)?.image ?? null,
            }))
        : actors
            .filter((actor) => principalActors.has(actor.id))
            .map((actor) => ({
              id: actor.id,
              name: actor.name,
              caption: (played.get(actor.id) ?? [])
                .filter((id) => principalCharacters.has(id))
                .map((id) => characterNames.get(id) ?? id)
                .join(", "),
              appearances: counts.get(actor.id) ?? 0,
              actor,
              pair: null,
              image: null,
            }));

    return rows.sort(
      (a, b) => b.appearances - a.appearances || a.name.localeCompare(b.name),
    );
  }, [
    open,
    lens,
    characters,
    actors,
    titles,
    billingOverrides,
    characterNames,
    pairPortraits,
    characterPortraits,
  ]);

  const matches = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return allRows;

    return allRows.filter(
      (row) =>
        row.name.toLowerCase().includes(normalized) ||
        row.caption?.toLowerCase().includes(normalized),
    );
  }, [allRows, query]);

  const capped = matches.slice(0, MAX_ROWS);
  const pinned =
    selectedId && !capped.some((row) => row.id === selectedId)
      ? (allRows.find((row) => row.id === selectedId) ?? null)
      : null;
  const rows = pinned ? [pinned, ...capped] : capped;

  const select = (row: Row) => {
    const off = row.id === selectedId;
    if (row.pair) onSelectPair(off ? null : row.pair);
    else if (lens === "character") onSelectCharacter(off ? null : row.id);
    else onSelectActor(off ? null : row.id);
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) setQuery("");
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Follow a character, an actor, or both</DialogTitle>
          <DialogDescription>
            Everything they are not in leaves the list. The choice stays in the
            URL, so the view is shareable.
          </DialogDescription>
        </DialogHeader>

        <ToggleGroup
          type="single"
          value={lens}
          onValueChange={(next) => next && onLensChange(next as Lens)}
          aria-label="Follow a character, an actor or a pair"
          className="gap-0.5 self-start rounded-[5px] border bg-card/70 p-0.5"
        >
          <ToggleGroupItem
            value="character"
            className="h-8 gap-1.5 px-3 text-xs font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            <Heart className="size-3.5" />
            Characters
          </ToggleGroupItem>
          <ToggleGroupItem
            value="actor"
            className="h-8 gap-1.5 px-3 text-xs font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            <Drama className="size-3.5" />
            Actors
          </ToggleGroupItem>
          <ToggleGroupItem
            value="pair"
            className="h-8 gap-1.5 px-3 text-xs font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            <Link2 className="size-3.5" />
            Pairs
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus={hasHover}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={PLACEHOLDER[lens]}
            className="pl-9"
          />
        </div>

        <ScrollArea className="-mx-1 h-[50vh] px-1 sm:h-80">
          <div className="grid gap-1">
            {rows.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => select(row)}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  "hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
                  row.id === selectedId && "bg-accent",
                )}
              >
                {/* Every row gets a picture once some do, so the names stay aligned. */}
                {(row.image || row.actor || lens === "character") && (
                  <PortraitAvatar
                    image={row.image}
                    actor={row.actor}
                    name={row.name}
                    className="size-14"
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{row.name}</span>
                  {row.caption && (
                    <span className="block truncate text-xs text-muted-foreground w-30 sm:w-60">
                      {row.caption}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {row.appearances}{" "}
                  {row.appearances === 1 ? "entry" : "entries"}
                </span>
              </button>
            ))}
            {rows.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                No {lens} matches “{query}”.
              </p>
            )}
            {matches.length > capped.length && (
              <p className="px-3 py-3 text-center text-xs text-muted-foreground">
                {matches.length - capped.length} more match — keep typing to
                narrow it down.
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
