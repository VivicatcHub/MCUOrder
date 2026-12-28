import type { ActorId, CharacterId } from "@/domain/entities/title";

/** The day the accounts below were read on Instagram. */
export const ACCOUNTS_READ_ON = "December 28, 2026";

/** In the order the page shows them. */
export const PLACES = {
  battleworld: "Battleworld",
  valhalla: "Valhalla",
  nowhere: "No place given",
  unchanged: "Unchanged",
} as const;

export type Place = keyof typeof PLACES;

export interface AccountFace {
  readonly characterId: CharacterId;
  /** Shows this actor's photo rather than the comics art. */
  readonly actorId?: ActorId;
  /** The head is at the very top of the art: frame it from there. */
  readonly fromTop?: boolean;
}

export interface MarvelAccount {
  readonly handle: string;
  /** The name the account goes by. */
  readonly name: string;
  readonly place: Place;
  /** Word for word, without the line that gives the place. */
  readonly bio: string | null;
  /** Whoever the account stands for: one, two or four of them. */
  readonly faces: readonly AccountFace[];
}

const DOOM = "ALL HAIL GOD EMPEROR DOOM";

const faces = (...ids: CharacterId[]): AccountFace[] =>
  ids.map((characterId) => ({ characterId }));

// Only accounts with Instagram's verified badge: others copy the new bio, such as
// @officialsuestorm (31 followers when checked).
export const ACCOUNTS: readonly MarvelAccount[] = [
  {
    handle: "officialcaptainamerica",
    name: "Captain America",
    place: "battleworld",
    bio: DOOM,
    faces: faces("steve_rogers", "sam_wilson"),
  },
  {
    handle: "blackpanther",
    name: "Black Panther",
    place: "battleworld",
    bio: DOOM,
    faces: faces("t_challa", "shuri"),
  },
  {
    handle: "xmenofficial",
    name: "X-Men",
    place: "battleworld",
    bio: DOOM,
    faces: faces(
      "professor_charles_xavier",
      "storm",
      "jean_grey",
      "scott_summers",
    ),
  },
  {
    handle: "fantasticfour",
    name: "Fantastic Four",
    place: "battleworld",
    bio: DOOM,
    faces: faces("reed_richards", "sue_storm", "johnny_storm", "ben_grimm"),
  },
  {
    handle: "wandavision",
    name: "WandaVision",
    place: "battleworld",
    bio: DOOM,
    faces: [
      { characterId: "wanda_maximoff" },
      { characterId: "vision", fromTop: true },
    ],
  },
  {
    handle: "captainmarvelofficial",
    name: "Captain Marvel",
    place: "battleworld",
    bio: DOOM,
    faces: faces("carol_danvers"),
  },
  {
    handle: "black.widow",
    name: "Black Widow",
    place: "battleworld",
    bio: DOOM,
    faces: faces("natasha_romanoff", "yelena_belova"),
  },
  {
    handle: "doctorstrangeofficial",
    name: "Doctor Strange",
    place: "battleworld",
    bio: DOOM,
    faces: faces("dr_stephen_strange"),
  },
  {
    handle: "hawkeyeofficial",
    name: "Hawkeye",
    place: "battleworld",
    bio: DOOM,
    faces: faces("clint_barton", "kate_bishop"),
  },
  {
    handle: "shangchi",
    name: "Shang-Chi",
    place: "battleworld",
    bio: DOOM,
    faces: faces("shang_chi"),
  },
  {
    handle: "msmarvelofficial",
    name: "Kamala Khan",
    place: "battleworld",
    bio: DOOM,
    faces: faces("kamala_khan"),
  },
  {
    handle: "deadpool",
    name: "Deadpool",
    place: "battleworld",
    bio: DOOM,
    faces: faces("wade_wilson"),
  },
  {
    handle: "officialwolverine",
    name: "Wolverine",
    place: "battleworld",
    bio: DOOM,
    faces: faces("logan"),
  },
  {
    handle: "thorofficial",
    name: "Thor",
    place: "valhalla",
    bio: null,
    faces: faces("thor"),
  },
  {
    handle: "officialloki",
    name: "Loki",
    place: "valhalla",
    bio: null,
    faces: faces("loki"),
  },
  {
    handle: "antmanofficial",
    name: "Ant-Man",
    place: "nowhere",
    bio: "Always eat your cake, don’t put it off.",
    faces: faces("scott_lang"),
  },
  {
    handle: "spidermanmovie",
    name: "Spider-Man",
    place: "unchanged",
    bio: "Watch Spider-Man: Brand New Day at home now on 4K UHD, Blu-ray, and Digital.",
    faces: [{ characterId: "peter_parker", actorId: "tom_holland" }],
  },
  {
    handle: "spiderman",
    name: "Spider-Man",
    place: "unchanged",
    bio: "A man who dresses in a spider outfit.",
    faces: faces("peter_parker"),
  },
  {
    handle: "venommovie",
    name: "Venom",
    place: "unchanged",
    bio: "#Venom: The Last Dance is available on Digital",
    faces: faces("eddie_brock"),
  },
  {
    handle: "daredevil",
    name: "Matt Murdock",
    place: "unchanged",
    bio: "#DaredevilBornAgain Season 2 is now streaming on @DisneyPlus.",
    faces: faces("matt_murdock"),
  },
  {
    handle: "thepunisher",
    name: "The Punisher",
    place: "unchanged",
    bio: "A Marvel Television Special Presentation: The Punisher: One Last Kill streams May 12 on @disneyplus.",
    faces: faces("frank_castle"),
  },
  {
    handle: "guardiansofthegalaxy",
    name: "Guardians of the Galaxy",
    place: "unchanged",
    bio: "The freaking Guardians of the Galaxy.",
    faces: faces("peter_quill", "gamora", "rocket", "groot"),
  },
  {
    handle: "shehulkofficial",
    name: "She-Hulk",
    place: "unchanged",
    bio: "Attorney at Law.",
    faces: faces("jennifer_walters"),
  },
  {
    handle: "agentsofshield",
    name: "Agents of S.H.I.E.L.D.",
    place: "unchanged",
    bio: "All seasons now streaming on @DisneyPlus. Check local availability.",
    faces: faces(
      "agent_phil_coulson",
      "melinda_may",
      "daisy_skye_johnson",
      "leo_fitz",
    ),
  },
  {
    handle: "eternals",
    name: "Eternals",
    place: "unchanged",
    bio: "Experience Marvel Studios’ #Eternals, on Blu-ray, Digital, and streaming on @DisneyPlus. 💫",
    faces: [
      { characterId: "sersi", actorId: "gemma_chan" },
      { characterId: "ikaris", actorId: "richard_madden" },
      { characterId: "thena", actorId: "angelina_jolie" },
      { characterId: "kingo", actorId: "kumail_nanjiani" },
    ],
  },
];

/** The new profile picture: Battleworld for some, bare stone for the others. */
export const PROFILE_PICTURE: Record<Place, string | null> = {
  battleworld: "/instagram/battleworld.webp",
  valhalla: "/instagram/stone.webp",
  nowhere: "/instagram/stone.webp",
  unchanged: null,
};

export const isPlace = (value: string | null): value is Place =>
  value !== null && Object.hasOwn(PLACES, value);

export const inPlace = (place: Place | null) => (account: MarvelAccount) =>
  place === null || account.place === place;

export const accountUrl = (account: MarvelAccount) =>
  `https://www.instagram.com/${account.handle}/`;
