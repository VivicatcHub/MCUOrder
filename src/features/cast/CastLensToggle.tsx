import { cn } from "@/shared/lib/utils";
import { useCastLens, type CastLens } from "./cast-lens";

const LABEL: Record<CastLens, string> = {
  character: "Characters",
  actor: "Actors",
  pair: "Pairs",
};

/** Swaps the cast pictures between comics art, actors and actors in the part. */
export function CastLensToggle({ className }: { className?: string }) {
  const [lens, setLens] = useCastLens();

  return (
    <div
      role="radiogroup"
      aria-label="Show the cast as characters, actors or pairs"
      className={cn(
        "flex rounded-[5px] border bg-card/70 p-0.5 text-[10px]",
        className,
      )}
    >
      {(["character", "actor", "pair"] as const).map((value) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={lens === value}
          onClick={() => setLens(value)}
          className={cn(
            "h-6 rounded-[4px] px-2 font-display font-semibold uppercase tracking-wider transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
            lens === value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {LABEL[value]}
        </button>
      ))}
    </div>
  );
}
