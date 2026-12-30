import { parseOptionalDate } from "../../domain/entities/partial-date.ts";
import type {
  Actor,
  BillingOverride,
  Catalog,
  Character,
  Franchise,
  Title,
} from "../../domain/entities/title.ts";
import type { FilmDependency } from "../../domain/entities/dependency.ts";
import {
  isCharacterGroup,
  type CharacterGroupIndex,
  type GroupTags,
} from "../../domain/entities/character-group.ts";
import type { Rating } from "../../domain/entities/rating.ts";
import { isPlatform, type Streaming } from "../../domain/entities/streaming.ts";
import { characterIdsOf } from "../../domain/services/actor-filter.ts";
import type {
  ActorDto,
  BillingOverrideDto,
  CatalogDto,
  CharacterDto,
  CharacterGroupsDto,
  DependencyDto,
  FranchiseDto,
  RatingDto,
  TitleDto,
  TitleRatingsDto,
  TitleStreamingDto,
} from "../dto/catalog-dto";

function toFranchise(dto: FranchiseDto): Franchise {
  return { id: dto.id, name: dto.name, accent: dto.accent };
}

function toCharacter(dto: CharacterDto): Character {
  return { id: dto.id, name: dto.name, aka: dto.aka };
}

function toActor(dto: ActorDto): Actor {
  return { id: dto.id, name: dto.name, photo: dto.photo ?? null };
}

function toBillingOverride(
  dto: BillingOverrideDto,
  known: { characters: ReadonlySet<string>; actors: ReadonlySet<string> },
  titleIds: ReadonlySet<string>,
): BillingOverride {
  const pool = dto.subject === "actor" ? known.actors : known.characters;
  if (!pool.has(dto.id))
    throw new Error(
      `Billing override points at unknown ${dto.subject} "${dto.id}"`,
    );

  for (const titleId of dto.titleIds ?? []) {
    if (!titleIds.has(titleId))
      throw new Error(
        `Billing override for "${dto.id}" points at unknown title "${titleId}"`,
      );
  }

  return {
    subject: dto.subject,
    id: dto.id,
    weight: dto.weight,
    titleIds: dto.titleIds ?? null,
    note: dto.note ?? null,
  };
}

function toDependency(
  dto: DependencyDto,
  titleIds: ReadonlySet<string>,
): FilmDependency {
  if (!titleIds.has(dto.filmId))
    throw new Error(`Dependency points at unknown title "${dto.filmId}"`);

  for (const prereqId of dto.prerequisites) {
    if (!titleIds.has(prereqId))
      throw new Error(
        `Dependency for "${dto.filmId}" lists unknown prerequisite "${prereqId}"`,
      );
  }

  return {
    filmId: dto.filmId,
    label: dto.label,
    description: dto.description,
    prerequisites: dto.prerequisites,
  };
}

// Like the portraits, a tag for a character or a title the catalog no longer
// has is dropped. A group that does not exist is a typo, so it stops here.
function toCharacterGroups(
  dto: CharacterGroupsDto,
  characters: ReadonlySet<string>,
  titleIds: ReadonlySet<string>,
): CharacterGroupIndex {
  const toTags = (entries: Record<string, string[]>) => {
    const tags = new Map<string, GroupTags>();
    for (const [characterId, groups] of Object.entries(entries)) {
      if (!characters.has(characterId)) continue;
      if (groups.length === 0 || !groups.every(isCharacterGroup))
        throw new Error(`Character "${characterId}" has an unknown group`);
      tags.set(characterId, groups as GroupTags);
    }
    return tags;
  };

  return {
    everywhere: toTags(dto.everywhere),
    perTitle: new Map(
      Object.entries(dto.perTitle)
        .filter(([titleId]) => titleIds.has(titleId))
        .map(([titleId, entries]) => [titleId, toTags(entries)]),
    ),
  };
}

function toRating(dto: RatingDto): Rating {
  return {
    source: dto.source,
    score: dto.score,
    count: dto.count,
    url: dto.url,
    readOn: dto.asOf ?? dto.fetched,
  };
}

function toStreaming(dto: TitleStreamingDto): Streaming {
  return {
    tmdbPage: dto.tmdb,
    offers: Object.entries(dto.on).map(([platform, offer]) => {
      if (!isPlatform(platform))
        throw new Error(`Unknown streaming platform "${platform}"`);
      return {
        platform,
        url: offer.url ?? null,
        countries: new Set(offer.in.split(" ")),
      };
    }),
  };
}

function toTitle(
  dto: TitleDto,
  ratings: TitleRatingsDto | undefined,
  streaming: TitleStreamingDto | undefined,
  franchises: ReadonlyMap<string, Franchise>,
  known: { characters: ReadonlySet<string>; actors: ReadonlySet<string> },
): Title {
  const franchise = franchises.get(dto.franchiseId);
  if (!franchise)
    throw new Error(
      `Title "${dto.id}" points at unknown franchise "${dto.franchiseId}"`,
    );

  const cast = dto.cast.map((credit) => {
    if (!known.characters.has(credit.characterId))
      throw new Error(
        `Title "${dto.id}" credits unknown character "${credit.characterId}"`,
      );
    if (credit.actorId && !known.actors.has(credit.actorId))
      throw new Error(
        `Title "${dto.id}" credits unknown actor "${credit.actorId}"`,
      );

    return { characterId: credit.characterId, actorId: credit.actorId };
  });

  return {
    id: dto.id,
    title: dto.title,
    type: dto.type,
    status: dto.status ?? null,
    statusNote: dto.statusNote ?? null,
    statusSource: dto.statusSource ?? null,
    studio: dto.studio,
    animated: dto.animated ?? false,
    universe: dto.universe,
    franchise,
    franchiseIndex: dto.franchiseIndex,
    phase: dto.phase,
    releaseDate: parseOptionalDate(dto.releaseDate),
    loreStart: parseOptionalDate(dto.loreStart),
    loreEnd: parseOptionalDate(dto.loreEnd),
    loreNote: dto.loreNote ?? null,
    runtimeMinutes: dto.runtimeMinutes,
    episodes: dto.episodes ?? null,
    cast,
    characters: characterIdsOf(cast),
    synopsis: dto.synopsis,
    poster: dto.poster ?? null,
    imdbId: dto.imdbId ?? null,
    ratings: {
      critics: ratings?.critics ? toRating(ratings.critics) : null,
      audience: ratings?.audience ? toRating(ratings.audience) : null,
    },
    streaming: streaming ? toStreaming(streaming) : null,
  };
}

export function toCatalog(dto: CatalogDto): Catalog {
  const franchises = dto.franchises.map(toFranchise);
  const byId = new Map(
    franchises.map((franchise) => [franchise.id, franchise]),
  );
  const actors = dto.actors.map(toActor);
  const characters = dto.characters.map(toCharacter);

  const known = {
    characters: new Set(characters.map((character) => character.id)),
    actors: new Set(actors.map((actor) => actor.id)),
  };

  const titles = dto.titles.map((title) =>
    toTitle(
      title,
      dto.ratings[title.id],
      dto.streaming.titles[title.id],
      byId,
      known,
    ),
  );
  const titleIds = new Set(titles.map((title) => title.id));

  return {
    franchises,
    characters,
    actors,
    titles,
    billingOverrides: dto.billingOverrides.map((override) =>
      toBillingOverride(override, known, titleIds),
    ),
    dependencies: dto.dependencies.map((dep) => toDependency(dep, titleIds)),
    // A picture for a character the catalog no longer has is dropped, not an error.
    characterPortraits: dto.characterPortraits.filter((portrait) =>
      known.characters.has(portrait.characterId),
    ),
    characterGroups: toCharacterGroups(
      dto.characterGroups,
      known.characters,
      titleIds,
    ),
    streamingReadOn: dto.streaming.fetched,
  };
}
