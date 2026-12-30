import { useSyncExternalStore } from "react";

/** One pick among a few, shared by every component on the page and kept between visits. */
export function createStoredChoice<T extends string>(
  storageKey: string,
  /** The choices, or a test for them when they are too many to list. */
  choices: readonly T[] | ((saved: string) => saved is T),
  fallback: T,
): () => [T, (choice: T) => void] {
  let current: T | null = null;
  const listeners = new Set<() => void>();

  const isChoice =
    typeof choices === "function"
      ? choices
      : (saved: string): saved is T => choices.includes(saved as T);

  const read = (): T => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved !== null && isChoice(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const snapshot = (): T => {
    current ??= read();
    return current;
  };

  const choose = (choice: T) => {
    current = choice;
    try {
      window.localStorage.setItem(storageKey, choice);
    } catch {
      // Private mode or storage full: the choice still holds for this visit.
    }
    for (const listener of listeners) listener();
  };

  return function useStoredChoice() {
    return [useSyncExternalStore(subscribe, snapshot, () => fallback), choose];
  };
}
