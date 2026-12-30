import type { CountryCode } from "@/domain/entities/streaming";

const names = new Intl.DisplayNames(["en"], { type: "region" });

export const countryName = (country: CountryCode): string =>
  names.of(country) ?? country;
