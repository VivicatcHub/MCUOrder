import { createContext, useContext } from "react";
import type { TitleId } from "@/domain/entities/title";
import type { GuardedTitle } from "@/domain/services/spoiler-guard";

export interface SpoilerState {
  // The newest movie and series, whether or not they are hidden.
  guarded: readonly GuardedTitle[];
  // Guarded titles the visitor has not been asked about yet.
  pending: readonly GuardedTitle[];
  // True when the title's cast is hidden because it has not been watched.
  isHidden: (id: TitleId) => boolean;
  answer: (id: TitleId, seen: boolean) => void;
}

export const SpoilerContext = createContext<SpoilerState | null>(null);

export function useSpoilers(): SpoilerState {
  const state = useContext(SpoilerContext);
  if (!state)
    throw new Error("useSpoilers must be used inside <SpoilerProvider>");
  return state;
}
