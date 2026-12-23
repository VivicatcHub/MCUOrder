import { useCallback, useMemo } from "react";
import { useCatalog } from "@/app/providers/catalog-context";
import type { ActorId, CharacterId } from "@/domain/entities/title";
import { indexPairPortraits, pairKey } from "@/domain/services/pair-filter";
import type { CastLens } from "./cast-lens";

/**
 * The picture a credit shows in a lens: the comics art, or the actor in the
 * part. Null means the actor's own photo.
 */
export function usePortraits() {
  const { catalog } = useCatalog();

  const characters = useMemo(
    () =>
      new Map(
        (catalog?.characterPortraits ?? []).map((portrait) => [
          portrait.characterId,
          portrait.image,
        ]),
      ),
    [catalog],
  );
  const pairs = useMemo(
    () => indexPairPortraits(catalog?.pairPortraits ?? []),
    [catalog],
  );

  return useCallback(
    (lens: CastLens, characterId: CharacterId, actorId: ActorId | null) => {
      if (lens === "character") return characters.get(characterId) ?? null;
      if (lens === "pair" && actorId)
        return pairs.get(pairKey(characterId, actorId))?.image ?? null;
      return null;
    },
    [characters, pairs],
  );
}
