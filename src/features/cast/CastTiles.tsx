import { Link } from "react-router-dom";
import type { Actor, Character, CharacterId } from "@/domain/entities/title";
import { PortraitAvatar } from "@/components/portrait-avatar";
import { ImageZoom } from "@/features/image-zoom/ImageZoom";
import { useSpotlight } from "@/features/spotlight/hooks/useSpotlight";
import { useCastLens } from "./cast-lens";
import { usePortraits } from "./use-portraits";

/** One character as played by one actor. */
export interface Credit {
  readonly characterId: CharacterId;
  readonly character: Character;
  readonly actor: Actor | null;
}

/** The main parts, as large faces that link to everything they are in. */
export function CastFaces({ credits }: { credits: readonly Credit[] }) {
  const { setCharacter, setActor } = useSpotlight();
  const [lens] = useCastLens();
  const imageFor = usePortraits();

  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
      {credits.map(({ characterId, character, actor }) => (
        <li
          key={`${characterId}-${actor?.id ?? "unknown"}`}
          className="group/face min-w-0"
        >
          {actor ? (
            <ImageZoom
              src={imageFor(lens, characterId) ?? actor.photo}
              label={`${character.name} · ${actor.name}`}
            >
              <Link
                to={`/?a=${actor.id}`}
                onClick={() => setActor(actor.id)}
                aria-label={`Follow ${actor.name}`}
                className="block w-full shrink-0 transition-transform duration-300 group-hover/face:-translate-y-0.5"
              >
                <PortraitAvatar
                  image={imageFor(lens, characterId)}
                  actor={actor}
                  name={character.name}
                  className="aspect-[3/4] h-auto w-full text-xl"
                />
              </Link>
            </ImageZoom>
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
  );
}

/** The smaller parts, as compact cards. */
export function CastCards({ credits }: { credits: readonly Credit[] }) {
  const [lens] = useCastLens();
  const imageFor = usePortraits();

  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
      {credits.map(({ characterId, character, actor }) => (
        <li
          key={`${characterId}-${actor?.id ?? "unknown"}`}
          className="flex items-center gap-2 rounded-lg border bg-card/60 p-1.5"
        >
          {actor ? (
            <ImageZoom
              src={imageFor(lens, characterId) ?? actor.photo}
              label={`${character.name} · ${actor.name}`}
            >
              <PortraitAvatar
                image={imageFor(lens, characterId)}
                actor={actor}
                name={character.name}
                className="size-9"
              />
            </ImageZoom>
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
        </li>
      ))}
    </ul>
  );
}
