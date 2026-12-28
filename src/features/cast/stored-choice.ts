import { useSyncExternalStore } from "react";

/** One pick among a few, shared by every component on the page and kept between visits. */
export function createStoredChoice<T extends string>(
  storageKey: string,
  choices: readonly T[],
  fallback: T,
): () => [T, (choice: T) => void] {
  let current: T | null = null;
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return choices.find((choice) => choice === saved) ?? fallback;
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
