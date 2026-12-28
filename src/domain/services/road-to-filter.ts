import type { FilmDependency } from "../entities/dependency";
import { isAbandoned, type Title, type TitleId } from "../entities/title.ts";

export function resolveRoadToPrerequisites(
  dependencies: readonly FilmDependency[],
  filmId: TitleId | null,
): ReadonlySet<TitleId> | null {
  if (filmId === null) return null;
  const dependency = dependencies.find((d) => d.filmId === filmId);
  if (!dependency) return new Set();
  return new Set([...dependency.prerequisites, dependency.filmId]);
}

// A list of what to watch has no place for a film that will never come out.
export function matchesRoadTo(
  title: Title,
  prerequisites: ReadonlySet<TitleId> | null,
): boolean {
  return (
    prerequisites === null ||
    (prerequisites.has(title.id) && !isAbandoned(title))
  );
}
