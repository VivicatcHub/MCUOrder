import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { TitleId } from "@/domain/entities/title";
import { guardedTitles, redactTitles } from "@/domain/services/spoiler-guard";
import {
  CatalogContext,
  useCatalog,
  type CatalogState,
} from "@/app/providers/catalog-context";
import { useWatched } from "@/features/watched/hooks/watched-context";
import { spoilerStorage } from "../storage/spoiler-storage";
import { SpoilerContext, type SpoilerState } from "../hooks/spoiler-context";

// Sits under the catalog and watched providers and serves everything below it
// a catalog where unwatched guarded titles have no cast.
export function SpoilerProvider({ children }: { children: ReactNode }) {
  const base = useCatalog();
  const { isWatched, toggle } = useWatched();
  const [asked, setAsked] = useState<ReadonlySet<TitleId>>(
    () => new Set(spoilerStorage.read()),
  );

  const guarded = useMemo(
    () => (base.catalog ? guardedTitles(base.catalog.titles) : []),
    [base.catalog],
  );

  const hidden = useMemo(
    () =>
      new Set(
        guarded.map(({ title }) => title.id).filter((id) => !isWatched(id)),
      ),
    [guarded, isWatched],
  );

  const catalogState = useMemo<CatalogState>(() => {
    if (!base.catalog || hidden.size === 0) return base;

    const titles = redactTitles(base.catalog.titles, hidden);
    const titlesById = new Map(titles.map((title) => [title.id, title]));
    return {
      ...base,
      catalog: { ...base.catalog, titles },
      getTitle: (id) => titlesById.get(id),
    };
  }, [base, hidden]);

  const answer = useCallback(
    (id: TitleId, seen: boolean) => {
      if (seen && !isWatched(id)) toggle(id);
      setAsked((current) => {
        if (current.has(id)) return current;
        const next = new Set(current).add(id);
        spoilerStorage.write([...next]);
        return next;
      });
    },
    [isWatched, toggle],
  );

  const spoilerState = useMemo<SpoilerState>(
    () => ({
      guarded,
      pending: guarded.filter(
        ({ title }) => !asked.has(title.id) && hidden.has(title.id),
      ),
      isHidden: (id) => hidden.has(id),
      answer,
    }),
    [guarded, asked, hidden, answer],
  );

  return (
    <CatalogContext value={catalogState}>
      <SpoilerContext value={spoilerState}>{children}</SpoilerContext>
    </CatalogContext>
  );
}
