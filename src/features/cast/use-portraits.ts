import { useCallback, useMemo } from "react";
import { useCatalog } from "@/app/providers/catalog-context";
import type { CharacterId } from "@/domain/entities/title";
import type { CastLens } from "./cast-lens";

/**
 * Pictures for a credit. `imageFor`: what the tile shows in a lens, the
 * comics art for Characters, null (the actor's photo) otherwise. `zoomAlso`:
 * the second picture the zoom shows beside the first, the comics art for Pairs.
 */
export function usePortraits() {
  const { catalog } = useCatalog();

  const comics = useMemo(
    () =>
      new Map(
        (catalog?.characterPortraits ?? []).map((portrait) => [
          portrait.characterId,
          portrait.image,
        ]),
      ),
    [catalog],
  );

  const imageFor = useCallback(
    (lens: CastLens, characterId: CharacterId) =>
      lens === "character" ? (comics.get(characterId) ?? null) : null,
    [comics],
  );
  const zoomAlso = useCallback(
    (lens: CastLens, characterId: CharacterId) =>
      lens === "pair" ? (comics.get(characterId) ?? null) : null,
    [comics],
  );

  return { imageFor, zoomAlso };
}
