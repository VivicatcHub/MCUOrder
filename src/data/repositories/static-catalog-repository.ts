import type { CatalogRepository } from "@/domain/ports/catalog-repository";
import type { Catalog } from "@/domain/entities/title";
import type {
  ActorDto,
  BillingOverrideDto,
  CharacterDto,
  CharacterPortraitDto,
  DependencyDto,
  FranchiseDto,
  PairPortraitDto,
  TitleDto,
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
      import("../catalog/pair-images.json"),
      import("../catalog/character-images.json"),
    ]).then(
      ([
        franchises,
        characters,
        actors,
        titles,
        billingOverrides,
        dependencies,
        pairPortraits,
        characterPortraits,
      ]) =>
        toCatalog({
          franchises: franchises.default as unknown as FranchiseDto[],
          characters: characters.default as unknown as CharacterDto[],
          actors: actors.default as unknown as ActorDto[],
          titles: titles.default as unknown as TitleDto[],
          billingOverrides:
            billingOverrides.default as unknown as BillingOverrideDto[],
          dependencies: dependencies.default as unknown as DependencyDto[],
          pairPortraits: pairPortraits.default as unknown as PairPortraitDto[],
          characterPortraits:
            characterPortraits.default as unknown as CharacterPortraitDto[],
        }),
    );
    return this.cache;
  }
}

export const staticCatalogRepository = new StaticCatalogRepository();
