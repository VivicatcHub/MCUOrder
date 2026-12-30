import { isCountryCode, type CountryCode } from "@/domain/entities/streaming";
import { countryFrom } from "@/domain/services/platform-filter";
import { createStoredChoice } from "@/features/cast/stored-choice";

/** Where the visitor watches from: guessed from the browser until they pick. */
export const useCountry = createStoredChoice<CountryCode>(
  "marvel-order:country:v1",
  isCountryCode,
  countryFrom(typeof navigator === "undefined" ? [] : navigator.languages),
);
