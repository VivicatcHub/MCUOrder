import type { CharacterId, TitleId } from "./title";

/**
 * Who a character belongs with, for the cast of a title and for Victor's list.
 * The ids are in shared links (/xmas-list?group=x-men): rename the labels only.
 */
export const CHARACTER_GROUPS = {
  avengers: "Avengers",
  "new-avengers": "New Avengers",
  "young-avengers": "Young Avengers",
  "fantastic-four": "Fantastic Four",
  "x-men": "X-Men",
  brotherhood: "Brotherhood",
  mutants: "Other mutants",
  guardians: "Guardians",
  "spider-verse": "Spider-Verse",
  "spider-foes": "Spider-Man foes",
  street: "Street level",
  runaways: "Runaways",
  "midnight-sons": "Midnight Sons",
  "mystic-arts": "Mystic Arts",
  asgard: "Asgard",
  gods: "Other gods",
  eternals: "Eternals",
  inhumans: "Inhumans",
  wakanda: "Wakanda & Talokan",
  "ten-rings": "Ten Rings & Ta Lo",
  stark: "Stark family",
  shield: "S.H.I.E.L.D.",
  hydra: "Hydra",
  "red-room": "Red Room",
  tva: "TVA",
  heralds: "Heralds of Galactus",
  cosmic: "Kree, Skrulls & space",
  villains: "Villains",
  underworld: "Crime & the Hand",
  government: "Government & army",
  law: "Police & lawyers",
  /** Named people who are on no side: family, friends, press, bystanders with a story. */
  civilians: "Civilians",
  /** Everyone the data does not tag: unnamed or one-scene parts. */
  extras: "Extras",
} as const;

export type CharacterGroup = keyof typeof CHARACTER_GROUPS;

export const isCharacterGroup = (value: unknown): value is CharacterGroup =>
  typeof value === "string" && Object.hasOwn(CHARACTER_GROUPS, value);

/** The main group first. */
export type GroupTags = readonly CharacterGroup[];

export interface CharacterGroupIndex {
  readonly everywhere: ReadonlyMap<CharacterId, GroupTags>;
  /** Where a title puts someone elsewhere, or an id is shared by two people. */
  readonly perTitle: ReadonlyMap<TitleId, ReadonlyMap<CharacterId, GroupTags>>;
}
