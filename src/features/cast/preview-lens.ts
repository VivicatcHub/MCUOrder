import type { CastLens } from "./cast-lens";

/**
 * What the preview shows while someone is followed: the side of the credit the
 * filter does not name yet. Null when nobody is followed, or a pair, which
 * names both.
 */
export function lensForFollowed({
  characterId,
  actorId,
}: {
  readonly characterId: string | null;
  readonly actorId: string | null;
}): CastLens | null {
  if (characterId && !actorId) return "actor";
  if (actorId && !characterId) return "character";
  return null;
}
