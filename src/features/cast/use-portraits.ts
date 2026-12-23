import { useCallback, useMemo } from "react";
import { useCatalog } from "@/app/providers/catalog-context";
import type { CharacterId } from "@/domain/entities/title";
import type { CastLens } from "./cast-lens";

/** The picture a cast tile shows: the comics art for Characters, else null (the actor's photo). */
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

  return useCallback(
    (lens: CastLens, characterId: CharacterId) =>
      lens === "character" ? (comics.get(characterId) ?? null) : null,
    [comics],
  );
}
