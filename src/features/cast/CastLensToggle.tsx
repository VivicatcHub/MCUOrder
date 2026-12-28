import { CastSwitch } from "./CastSwitch";
import { useCastLens } from "./cast-lens";

const LENSES = [
  { id: "character", label: "Characters" },
  { id: "actor", label: "Actors" },
] as const;

/** Swaps the cast pictures between comics art and actors. */
export function CastLensToggle({ className }: { className?: string }) {
  const [lens, setLens] = useCastLens();

  return (
    <CastSwitch
      label="Show the cast as characters or actors"
      options={LENSES}
      value={lens}
      onChange={setLens}
      className={className}
    />
  );
}
