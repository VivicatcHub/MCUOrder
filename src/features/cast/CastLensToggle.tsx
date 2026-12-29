import { CastSwitch } from "./CastSwitch";
import { useCastLens, type CastLens } from "./cast-lens";

const LENSES = [
  { id: "character", label: "Characters" },
  { id: "actor", label: "Actors" },
] as const;

/** Swaps the cast pictures between comics art and actors. */
export function LensSwitch({
  lens,
  onChange,
}: {
  lens: CastLens;
  onChange: (lens: CastLens) => void;
}) {
  return (
    <CastSwitch
      label="Show the cast as characters or actors"
      options={LENSES}
      value={lens}
      onChange={onChange}
    />
  );
}

/** The same switch, on the choice every title page shares. */
export function CastLensToggle() {
  const [lens, setLens] = useCastLens();
  return <LensSwitch lens={lens} onChange={setLens} />;
}
