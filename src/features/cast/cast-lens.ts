import { useSyncExternalStore } from "react";

/** Which picture a cast tile shows; the order of the cast never changes. */
export type CastLens = "character" | "actor" | "pair";

const STORAGE_KEY = "marvel-order:cast-lens:v1";
const DEFAULT_LENS: CastLens = "actor";

const isCastLens = (value: unknown): value is CastLens =>
  value === "character" || value === "actor" || value === "pair";

function read(): CastLens {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isCastLens(saved) ? saved : DEFAULT_LENS;
  } catch {
    return DEFAULT_LENS;
  }
}

let current: CastLens | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot(): CastLens {
  current ??= read();
  return current;
}

function setCastLens(lens: CastLens) {
  current = lens;
  try {
    window.localStorage.setItem(STORAGE_KEY, lens);
  } catch {
    // Private mode or storage full: the choice still holds for this visit.
  }
  for (const listener of listeners) listener();
}

/** Shared by the side file and the title page, and kept between visits. */
export function useCastLens(): [CastLens, (lens: CastLens) => void] {
  const lens = useSyncExternalStore(subscribe, snapshot, () => DEFAULT_LENS);
  return [lens, setCastLens];
}
