import type { CatalogRepository } from "@/domain/ports/catalog-repository";
import type { Catalog } from "@/domain/entities/title";
import type {
  ActorDto,
  BillingOverrideDto,
  CharacterDto,
  CharacterGroupsDto,
  CharacterPortraitDto,
  DependencyDto,
  FranchiseDto,
  StreamingDto,
  TitleDto,
  TitleRatingsDto,
} from "../dto/catalog-dto";
import { toCatalog } from "../mappers/catalog-mapper";

export class StaticCatalogRepository implements CatalogRepository {
  private cache: Promise<Catalog> | null = null;

  getCatalog(): Promise<Catalog> {
    this.cache ??= Promise.all([
      import("../catalog/franchises.json"),
      import("../catalog/characters.json"),
      import("../catalog/actors.json"),
      import("../catalog/titles.json"),
      import("../catalog/billing-overrides.json"),
      import("../catalog/dependencies.json"),
      import("../catalog/character-images.json"),
      import("../catalog/character-groups.json"),
      import("../catalog/ratings.json"),
      import("../catalog/streaming.json"),
    ]).then(
      ([
        franchises,
        characters,
        actors,
        titles,
        billingOverrides,
        dependencies,
        characterPortraits,
        characterGroups,
        ratings,
        streaming,
      ]) =>
        toCatalog({
          franchises: franchises.default as unknown as FranchiseDto[],
          characters: characters.default as unknown as CharacterDto[],
          actors: actors.default as unknown as ActorDto[],
          titles: titles.default as unknown as TitleDto[],
          billingOverrides:
            billingOverrides.default as unknown as BillingOverrideDto[],
          dependencies: dependencies.default as unknown as DependencyDto[],
          characterPortraits:
            characterPortraits.default as unknown as CharacterPortraitDto[],
          characterGroups:
            characterGroups.default as unknown as CharacterGroupsDto,
          ratings: ratings.default as unknown as Record<string, TitleRatingsDto>,
          streaming: streaming.default as unknown as StreamingDto,
        }),
    );
    return this.cache;
  }
}

export const staticCatalogRepository = new StaticCatalogRepository();
