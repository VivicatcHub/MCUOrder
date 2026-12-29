import { useState } from "react";
import type { Spotlight } from "@/domain/services/spotlight";
import { useCastLens, type CastLens } from "./cast-lens";
import { lensForFollowed } from "./preview-lens";

/**
 * The lens of the preview. Following a character shows the actors, and the
 * other way round; a pick on the switch then holds for that person only, and
 * the choice shared with the title pages stays as it was.
 */
export function usePreviewLens(
  spotlight: Spotlight,
): [CastLens, (lens: CastLens) => void] {
  const [shared, setShared] = useCastLens();
  const [picked, setPicked] = useState<{
    readonly followed: string;
    readonly lens: CastLens;
  } | null>(null);

  const automatic = lensForFollowed(spotlight);
  if (!automatic) return [shared, setShared];

  const followed = `${automatic}:${spotlight.characterId ?? spotlight.actorId}`;
  return [
    picked?.followed === followed ? picked.lens : automatic,
    (lens) => setPicked({ followed, lens }),
  ];
}
