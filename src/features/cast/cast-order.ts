import { createStoredChoice } from "./stored-choice";

/** How the title page lays out the cast. */
export type CastOrder = "billing" | "group";

export const useCastOrder = createStoredChoice<CastOrder>(
  "marvel-order:cast-order:v1",
  ["billing", "group"],
  "billing",
);
