import type {
  ActorId,
  CharacterId,
  PairPortrait,
  Title,
} from "../entities/title";

/** One character as played by one actor: Thor as Chris Hemsworth, not Thor at large. */
export interface Pair {
  readonly characterId: CharacterId;
  readonly actorId: ActorId;
}

export const pairKey = (characterId: CharacterId, actorId: ActorId) =>
  `${characterId}:${actorId}`;

/** True when the title credits this actor in this part; true for any title when no pair is set. */
export function featuresPair(
  title: Title,
  characterId: CharacterId | null,
  actorId: ActorId | null,
): boolean {
  if (!characterId || !actorId) return true;
  return title.cast.some(
    (credit) =>
      credit.characterId === characterId && credit.actorId === actorId,
  );
}

export interface PairTally extends Pair {
  /** Titles crediting the pair. */
  readonly count: number;
  /** Titles where the part is among the first `leadBilling` billed. */
  readonly lead: number;
}

export function pairTallies(
  titles: readonly Title[],
  leadBilling: number,
): PairTally[] {
  const tallies = new Map<
    string,
    { characterId: CharacterId; actorId: ActorId; count: number; lead: number }
  >();

  for (const title of titles) {
    const leads = new Set(title.characters.slice(0, leadBilling));
    const seen = new Set<string>();
    for (const credit of title.cast) {
      if (!credit.actorId) continue;
      const key = pairKey(credit.characterId, credit.actorId);
      if (seen.has(key)) continue;
      seen.add(key);

      const tally = tallies.get(key) ?? {
        characterId: credit.characterId,
        actorId: credit.actorId,
        count: 0,
        lead: 0,
      };
      tally.count += 1;
      if (leads.has(credit.characterId)) tally.lead += 1;
      tallies.set(key, tally);
    }
  }

  return [...tallies.values()];
}

export function indexPairPortraits(
  portraits: readonly PairPortrait[],
): ReadonlyMap<string, PairPortrait> {
  return new Map(
    portraits.map((portrait) => [
      pairKey(portrait.characterId, portrait.actorId),
      portrait,
    ]),
  );
}
