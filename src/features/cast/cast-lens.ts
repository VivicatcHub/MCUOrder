import { createStoredChoice } from "./stored-choice";

/** Which picture a cast tile shows; the order of the cast never changes. */
export type CastLens = "character" | "actor";

/** Shared by the side file and the title page, and kept between visits. */
export const useCastLens = createStoredChoice<CastLens>(
  "marvel-order:cast-lens:v1",
  ["character", "actor"],
  "actor",
);
