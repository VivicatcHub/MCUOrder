import type { ActorId, CharacterId } from "@/domain/entities/title";

const STORAGE_KEY = "marvel-order:spotlight:v1";

export type FollowedPerson =
  | { lens: "character"; id: CharacterId }
  | { lens: "actor"; id: ActorId }
  | { lens: "pair"; id: CharacterId; actorId: ActorId };

const isId = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

const isFollowedPerson = (value: unknown): value is FollowedPerson => {
  if (typeof value !== "object" || value === null) return false;
  const person = value as { lens?: unknown; id?: unknown; actorId?: unknown };
  if (!isId(person.id)) return false;
  if (person.lens === "pair") return isId(person.actorId);
  return person.lens === "character" || person.lens === "actor";
};

export const spotlightStorage = {
  read(): FollowedPerson | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isFollowedPerson(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },

  write(person: FollowedPerson | null): void {
    if (typeof window === "undefined") return;
    try {
      if (person)
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(person));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {}
  },
};
