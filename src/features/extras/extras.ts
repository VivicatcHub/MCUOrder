/** The side pages, away from the list: the header's gift button opens them. */
export const EXTRAS = [
  {
    path: "/xmas-list",
    title: "Victor's Xmas List",
    hint: "The 89 names Doctor Doom wants to collect.",
  },
  {
    path: "/after-doomsday",
    title: "After Doomsday",
    hint: "Where Marvel's Instagram accounts say its heroes are.",
  },
] as const;

/** Both pages give away part of this film. */
export const EXTRAS_SPOIL = "avengers_doomsday";
