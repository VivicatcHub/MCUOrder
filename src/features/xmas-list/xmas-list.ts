// Relative, so the tests can load it without the "@" alias.
import {
  CHARACTER_GROUPS,
  type CharacterGroup,
} from "../../domain/entities/character-group.ts";
import type { ActorId, CharacterId } from "@/domain/entities/title";

/** The post the list comes from. */
export const XMAS_POST_URL = "https://www.instagram.com/p/DhXwYbfG7DR/";

/** The catalog's groups, and one for the names nobody can read for sure. */
export type XmasGroup = CharacterGroup | "unknown";

export const xmasGroupLabel = (group: XmasGroup): string =>
  group === "unknown" ? "Unknown" : CHARACTER_GROUPS[group];

export interface XmasEntry {
  /** As it reads on the page; "…" where the drawing covers the end. */
  readonly written: string;
  readonly name: string;
  readonly alias?: string;
  /** The main group first, as in the catalog (character-groups.json). */
  readonly groups: readonly XmasGroup[];
  /** The character in the catalog, for the comics art and the link. */
  readonly characterId?: CharacterId;
  /** Shows this actor's photo rather than the comics art. */
  readonly actorId?: ActorId;
  /** Art for someone the catalog has no picture of. */
  readonly image?: string;
  readonly crossed?: boolean;
  /** The name is cut off on the page: who it is remains a guess. */
  readonly guess?: boolean;
}

// Column by column, as written on the page.
export const XMAS_LIST: readonly XmasEntry[] = [
  {
    written: "Tony",
    name: "Tony Stark",
    alias: "Iron Man",
    groups: ["avengers", "stark"],
    characterId: "tony_stark",
  },
  {
    written: "Sue",
    name: "Susan Storm",
    alias: "Invisible Woman",
    groups: ["fantastic-four"],
    characterId: "sue_storm",
  },
  {
    written: "Steve",
    name: "Steve Rogers",
    alias: "Captain America, Nomad",
    groups: ["avengers"],
    characterId: "steve_rogers",
  },
  {
    written: "Charles",
    name: "Charles Xavier",
    alias: "Professor X",
    groups: ["x-men"],
    characterId: "professor_charles_xavier",
  },
  {
    written: "Ben",
    name: "Ben Grimm",
    alias: "The Thing",
    groups: ["fantastic-four"],
    characterId: "ben_grimm",
  },
  {
    written: "Reed",
    name: "Reed Richards",
    alias: "Mister Fantastic",
    groups: ["fantastic-four"],
    characterId: "reed_richards",
  },
  {
    written: "Wanda",
    name: "Wanda Maximoff",
    alias: "Scarlet Witch",
    groups: ["avengers", "mystic-arts"],
    characterId: "wanda_maximoff",
  },
  {
    written: "Thor",
    name: "Thor Odinson",
    groups: ["avengers", "asgard"],
    characterId: "thor",
    crossed: true,
  },
  {
    written: "Sam W.",
    name: "Sam Wilson",
    alias: "Captain America",
    groups: ["avengers"],
    characterId: "sam_wilson",
  },
  {
    written: "Walker",
    name: "John Walker",
    alias: "U.S. Agent",
    groups: ["new-avengers"],
    characterId: "john_walker",
  },
  {
    written: "Shang-Chi",
    name: "Shang-Chi",
    groups: ["avengers"],
    characterId: "shang_chi",
  },
  {
    written: "Yelena",
    name: "Yelena Belova",
    alias: "Black Widow",
    groups: ["new-avengers"],
    characterId: "yelena_belova",
  },
  {
    written: "Scott L.",
    name: "Scott Lang",
    alias: "Ant-Man",
    groups: ["avengers"],
    characterId: "scott_lang",
    crossed: true,
  },
  {
    written: "Remy",
    name: "Remy LeBeau",
    alias: "Gambit",
    groups: ["x-men"],
    characterId: "gambit",
  },
  {
    written: "Peggy",
    name: "Peggy Carter",
    groups: ["shield"],
    characterId: "peggy_carter",
  },
  {
    written: "Loki",
    name: "Loki Odinson",
    groups: ["asgard", "tva"],
    characterId: "loki",
    crossed: true,
  },
  {
    written: "Johnny S.",
    name: "Johnny Storm",
    alias: "Human Torch",
    groups: ["fantastic-four"],
    characterId: "johnny_storm",
  },
  {
    written: "Alexei",
    name: "Alexei Shostakov",
    alias: "Red Guardian",
    groups: ["new-avengers"],
    characterId: "alexei_shostakov",
  },
  {
    written: "Bucky",
    name: "Bucky Barnes",
    alias: "Winter Soldier",
    groups: ["new-avengers"],
    characterId: "bucky_barnes",
  },
  {
    written: "Kang",
    name: "Kang the Conqueror",
    groups: ["villains"],
    characterId: "kang_the_conqueror",
  },
  {
    written: "Valkyrie",
    name: "Valkyrie",
    alias: "King of New Asgard",
    groups: ["asgard"],
    characterId: "valkyrie",
    actorId: "tessa_thompson",
  },
  {
    written: "Scott S.",
    name: "Scott Summers",
    alias: "Cyclops",
    groups: ["x-men"],
    characterId: "scott_summers",
    crossed: true,
  },
  {
    written: "Shuri",
    name: "Shuri",
    alias: "Black Panther",
    groups: ["wakanda"],
    characterId: "shuri",
  },
  {
    written: "Nebula",
    name: "Nebula",
    groups: ["guardians"],
    characterId: "nebula",
  },
  {
    written: "Bob",
    name: "Robert Reynolds",
    alias: "Sentry, The Void",
    groups: ["new-avengers"],
    characterId: "robert_reynolds",
  },
  {
    written: "Hank",
    name: "Hank McCoy",
    alias: "Beast",
    groups: ["x-men"],
    characterId: "dr_henry_hank_mccoy",
    crossed: true,
  },
  {
    written: "Mobius",
    name: "Mobius M. Mobius",
    groups: ["tva"],
    characterId: "mobius_m_mobius",
  },
  {
    written: "M'Baku",
    name: "M'Baku",
    groups: ["wakanda"],
    characterId: "m_baku",
  },
  {
    written: "Kurt",
    name: "Kurt Wagner",
    alias: "Nightcrawler",
    groups: ["x-men"],
    characterId: "kurt_wagner",
    crossed: true,
  },
  {
    written: "Ava",
    name: "Ava Starr",
    alias: "Ghost",
    groups: ["new-avengers"],
    characterId: "ava_starr",
    actorId: "hannah_john_kamen",
  },
  {
    written: "Kate",
    name: "Kate Bishop",
    alias: "Hawkeye",
    groups: ["young-avengers"],
    characterId: "kate_bishop",
  },
  {
    written: "Kamala",
    name: "Kamala Khan",
    alias: "Ms. Marvel",
    groups: ["young-avengers"],
    characterId: "kamala_khan",
  },
  {
    written: "Namor",
    name: "Namor",
    alias: "The Sub-Mariner",
    groups: ["wakanda"],
    characterId: "namor",
  },
  {
    written: "Logan",
    name: "Logan",
    alias: "Wolverine",
    groups: ["x-men"],
    characterId: "logan",
  },
  {
    written: "Wade",
    name: "Wade Wilson",
    alias: "Deadpool",
    groups: ["x-men"],
    characterId: "wade_wilson",
  },
  {
    written: "Peter 1",
    name: "Peter Parker",
    alias: "Spider-Man, Tom Holland",
    groups: ["spider-verse", "avengers"],
    characterId: "peter_parker",
    actorId: "tom_holland",
  },
  {
    written: "Peter 2",
    name: "Peter Parker",
    alias: "Spider-Man, Tobey Maguire",
    groups: ["spider-verse"],
    characterId: "peter_parker",
    actorId: "tobey_maguire",
  },
  {
    written: "Peter 3",
    name: "Peter Parker",
    alias: "Spider-Man, Andrew Garfield",
    groups: ["spider-verse"],
    characterId: "peter_parker",
    actorId: "andrew_garfield",
  },
  {
    written: "Erik",
    name: "Erik Lehnsherr",
    alias: "Magneto",
    groups: ["brotherhood", "x-men"],
    characterId: "erik_lensherr",
  },
  {
    written: "Johnny B.",
    name: "Johnny Blaze",
    alias: "Ghost Rider",
    groups: ["midnight-sons"],
    characterId: "johnny_blaze",
  },
  {
    written: "Ororo",
    name: "Ororo Munroe",
    alias: "Storm",
    groups: ["x-men"],
    characterId: "storm",
  },
  {
    written: "Shalla-Bal",
    name: "Shalla-Bal",
    alias: "Silver Surfer",
    groups: ["heralds"],
    characterId: "shalla_bal",
  },
  {
    written: "H.E.R.B.I.E.",
    name: "H.E.R.B.I.E.",
    alias: "The family robot",
    groups: ["fantastic-four"],
    image: "/characters/herbie.webp",
  },
  {
    written: "Jarvis",
    name: "Edwin Jarvis",
    alias: "Or the A.I., J.A.R.V.I.S.",
    groups: ["stark"],
    characterId: "jarvis",
    image: "/characters/edwin_jarvis.webp",
  },
  {
    written: "Pepper",
    name: "Pepper Potts",
    alias: "Rescue",
    groups: ["stark"],
    characterId: "pepper_potts",
  },
  {
    written: "Morgan",
    name: "Morgan Stark",
    groups: ["stark"],
    characterId: "morgan_stark",
    actorId: "lexi_rabe",
  },
  {
    written: "Jean",
    name: "Jean Grey",
    alias: "Phoenix",
    groups: ["x-men"],
    characterId: "jean_grey",
  },
  {
    written: "Matt",
    name: "Matt Murdock",
    alias: "Daredevil",
    groups: ["street"],
    characterId: "matt_murdock",
  },
  {
    written: "Rogue",
    name: "Anna Marie",
    alias: "Rogue",
    groups: ["x-men"],
    characterId: "rogue",
  },
  {
    written: "Carol",
    name: "Carol Danvers",
    alias: "Captain Marvel",
    groups: ["avengers"],
    characterId: "carol_danvers",
  },
  {
    written: "Peter Q.",
    name: "Peter Quill",
    alias: "Star-Lord",
    groups: ["guardians"],
    characterId: "peter_quill",
  },
  {
    written: "Rhodes",
    name: "James Rhodes",
    alias: "War Machine",
    groups: ["avengers"],
    characterId: "james_rhodes",
  },
  {
    written: "Bruce",
    name: "Bruce Banner",
    alias: "Hulk",
    groups: ["avengers"],
    characterId: "bruce_banner",
  },
  {
    written: "Clint",
    name: "Clint Barton",
    alias: "Hawkeye",
    groups: ["avengers"],
    characterId: "clint_barton",
  },
  {
    written: "Nick",
    name: "Nick Fury",
    groups: ["shield"],
    characterId: "nick_fury",
  },
  {
    written: "Gamora",
    name: "Gamora",
    groups: ["guardians"],
    characterId: "gamora",
  },
  {
    written: "Drax",
    name: "Drax",
    alias: "The Destroyer",
    groups: ["guardians"],
    characterId: "drax",
  },
  {
    written: "Love",
    name: "Love",
    alias: "Thor's adopted daughter",
    groups: ["asgard"],
    characterId: "gorr_s_daughter",
    actorId: "india_rose_hemsworth",
  },
  {
    written: "Rocket",
    name: "Rocket",
    groups: ["guardians"],
    characterId: "rocket",
  },
  {
    written: "Thanos",
    name: "Thanos",
    alias: "The Mad Titan",
    groups: ["villains"],
    characterId: "thanos",
  },
  {
    written: "Groot",
    name: "Groot",
    groups: ["guardians"],
    characterId: "groot",
  },
  {
    written: "Vision",
    name: "Vision",
    groups: ["avengers"],
    characterId: "vision",
  },
  {
    written: "Hope",
    name: "Hope van Dyne",
    alias: "The Wasp",
    groups: ["avengers"],
    characterId: "hope_van_dyne",
    actorId: "evangeline_lilly",
  },
  {
    written: "Wong",
    name: "Wong",
    alias: "Sorcerer Supreme",
    groups: ["mystic-arts"],
    characterId: "wong",
  },
  {
    written: "Frank",
    name: "Frank Castle",
    alias: "The Punisher",
    groups: ["street"],
    characterId: "frank_castle",
  },
  {
    written: "Raven",
    name: "Raven Darkhölme",
    alias: "Mystique",
    groups: ["brotherhood", "x-men"],
    characterId: "raven_darkholme",
  },
  {
    written: "Johann",
    name: "Johann Schmidt",
    alias: "Red Skull",
    groups: ["villains"],
    characterId: "johann_schmidt",
  },
  {
    written: "Stephen",
    name: "Stephen Strange",
    alias: "Doctor Strange",
    groups: ["mystic-arts", "avengers"],
    characterId: "dr_stephen_strange",
  },
  {
    written: "Mephisto",
    name: "Mephisto",
    groups: ["villains"],
    characterId: "mephisto",
  },
  {
    written: "Ultron",
    name: "Ultron",
    groups: ["villains"],
    characterId: "ultron",
  },
  {
    written: "Norr…",
    name: "Norrin Radd",
    alias: "Silver Surfer",
    groups: ["heralds"],
    characterId: "norrin_radd",
    guess: true,
  },
  {
    written: "Blade",
    name: "Eric Brooks",
    alias: "Blade",
    groups: ["midnight-sons"],
    characterId: "blade",
  },
  {
    written: "Er…",
    name: "Eros or Killmonger",
    groups: ["unknown"],
    guess: true,
  },
  {
    written: "Nath…",
    name: "Nathan Summers",
    alias: "Cable",
    groups: ["x-men"],
    characterId: "cable",
    guess: true,
  },
  {
    written: "Gwen",
    name: "Gwen Stacy",
    alias: "Or Ghost-Spider",
    groups: ["spider-verse"],
    characterId: "gwen_stacy",
  },
  {
    written: "Agatha",
    name: "Agatha Harkness",
    groups: ["mystic-arts"],
    characterId: "agatha_harkness",
  },
  {
    written: "Joaquin",
    name: "Joaquin Torres",
    alias: "Falcon",
    groups: ["avengers"],
    characterId: "joaquin_torres",
  },
  {
    written: "Cassie",
    name: "Cassie Lang",
    alias: "Stature",
    groups: ["young-avengers"],
    characterId: "cassie_lang",
  },
  {
    written: "Happy",
    name: "Happy Hogan",
    groups: ["stark"],
    characterId: "happy_hogan",
  },
  {
    written: "Laura",
    name: "Laura Kinney",
    alias: "X-23, Wolverine",
    groups: ["x-men"],
    characterId: "laura",
    image: "/characters/laura_kinney.webp",
  },
  {
    written: "Eddie",
    name: "Eddie Brock",
    alias: "Venom",
    groups: ["spider-foes"],
    characterId: "eddie_brock",
  },
  {
    written: "MJ",
    name: "Michelle Jones",
    groups: ["spider-verse"],
    characterId: "mj",
    actorId: "zendaya",
  },
  {
    written: "Ned",
    name: "Ned Leeds",
    groups: ["spider-verse"],
    characterId: "ned_leeds",
    actorId: "jacob_batalon",
  },
  {
    written: "Otto",
    name: "Otto Octavius",
    alias: "Doctor Octopus",
    groups: ["spider-foes"],
    characterId: "dr_otto_octavius",
  },
  {
    written: "Norman",
    name: "Norman Osborn",
    alias: "Green Goblin",
    groups: ["spider-foes"],
    characterId: "norman_osborn",
  },
  {
    written: "Okoye",
    name: "Okoye",
    groups: ["wakanda"],
    characterId: "okoye",
  },
  {
    written: "Coulson",
    name: "Phil Coulson",
    groups: ["shield"],
    characterId: "agent_phil_coulson",
  },
  {
    written: "Jessica",
    name: "Jessica Jones",
    groups: ["street"],
    characterId: "jessica_jones",
  },
  {
    written: "Miles",
    name: "Miles Morales",
    alias: "Spider-Man",
    groups: ["spider-verse"],
    image: "/characters/miles_morales.webp",
  },
];

/** The groups someone on the list belongs to, in the order the filter shows them. */
export const XMAS_GROUP_IDS: readonly XmasGroup[] = [
  ...(Object.keys(CHARACTER_GROUPS) as CharacterGroup[]),
  "unknown" as const,
].filter((group) => XMAS_LIST.some((entry) => entry.groups.includes(group)));

export const isXmasGroup = (value: string | null): value is XmasGroup =>
  (XMAS_GROUP_IDS as readonly (string | null)[]).includes(value);

export const inXmasGroup = (group: XmasGroup | null) => (entry: XmasEntry) =>
  group === null || entry.groups.includes(group);
