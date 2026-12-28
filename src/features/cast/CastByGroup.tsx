import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { CharacterId } from "@/domain/entities/title";
import {
  CHARACTER_GROUPS,
  type CharacterGroup,
} from "@/domain/entities/character-group";
import type { CastGroup } from "@/domain/services/cast-groups";
import { cn } from "@/shared/lib/utils";
import { CastCards, CastFaces, type Credit } from "./CastTiles";

const HEADING =
  "text-sm font-semibold uppercase tracking-wide text-foreground";

function Count({ children }: { children: number }) {
  return (
    <span className="ml-1 tabular-nums text-muted-foreground">{children}</span>
  );
}

function GroupSection({
  group,
  count,
  children,
}: {
  group: CharacterGroup;
  count: number;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-3">
      <h3 id={id} className={HEADING}>
        {CHARACTER_GROUPS[group]} <Count>{count}</Count>
      </h3>
      {children}
    </section>
  );
}

/** Closed at first: there can be a hundred of them, and nobody comes for them. */
function ExtrasSection({ credits }: { credits: readonly Credit[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section className="grid gap-3">
      <h3 className={HEADING}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="-mx-2 flex min-h-11 items-center gap-1 rounded-[5px] px-2 uppercase tracking-[inherit] transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          {CHARACTER_GROUPS.extras} <Count>{credits.length}</Count>
          <ChevronDown
            aria-hidden
            className={cn("size-4 transition-transform", open && "rotate-180")}
          />
        </button>
      </h3>
      <div id={id} hidden={!open}>
        {open && <CastCards credits={credits} />}
      </div>
    </section>
  );
}

/** The whole cast in teams: the main parts as faces, the rest as cards. */
export function CastByGroup({
  groups,
  principal,
  creditsOf,
}: {
  groups: readonly CastGroup[];
  principal: readonly CharacterId[];
  creditsOf: (characterIds: readonly CharacterId[]) => readonly Credit[];
}) {
  const main = new Set(principal);

  return (
    <div className="mt-5 grid gap-8">
      {groups.map(({ group, characterIds }) => {
        if (group === "extras")
          return (
            <ExtrasSection key={group} credits={creditsOf(characterIds)} />
          );

        const faces = creditsOf(characterIds.filter((id) => main.has(id)));
        const cards = creditsOf(characterIds.filter((id) => !main.has(id)));
        return (
          <GroupSection
            key={group}
            group={group}
            count={faces.length + cards.length}
          >
            {faces.length > 0 && <CastFaces credits={faces} />}
            {cards.length > 0 && <CastCards credits={cards} />}
          </GroupSection>
        );
      })}
    </div>
  );
}
