import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useCatalog } from "@/app/providers/catalog-context";
import type { Actor, ActorId } from "@/domain/entities/title";
import { BrandLoader } from "@/components/brand-logo";
import { PortraitAvatar } from "@/components/portrait-avatar";
import {
  ACCOUNTS,
  ACCOUNTS_READ_ON,
  PLACES,
  PROFILE_PICTURE,
  accountUrl,
  inPlace,
  isPlace,
  type MarvelAccount,
  type Place,
} from "@/features/after-doomsday/accounts";
import { usePortraits } from "@/features/cast/use-portraits";
import { EXTRAS_SPOIL } from "@/features/extras/extras";
import { ExtrasPage } from "@/features/extras/ExtrasPage";
import { FilterChips } from "@/features/extras/FilterChips";
import { SpoilerNotice } from "@/features/extras/SpoilerNotice";
import { useSpoilers } from "@/features/spoilers/hooks/spoiler-context";
import { cn } from "@/shared/lib/utils";

const PLACE = "place";
const PLACE_IDS = Object.keys(PLACES) as Place[];
const CHANGED_COUNT = ACCOUNTS.filter(
  (account) => account.place !== "unchanged",
).length;

function AccountCard({
  account,
  actorById,
}: {
  account: MarvelAccount;
  actorById: ReadonlyMap<ActorId, Actor>;
}) {
  const imageFor = usePortraits();
  const { getCharacter } = useCatalog();
  const { faces, place } = account;
  const profilePicture = PROFILE_PICTURE[place];

  return (
    <li className="group relative flex min-w-0 flex-col">
      <div className="relative">
        <div
          className={cn(
            "grid aspect-[2/3] gap-0.5",
            faces.length === 2 && "grid-rows-2",
            faces.length === 4 && "grid-cols-2 grid-rows-2",
          )}
        >
          {faces.map(({ characterId, actorId, fromTop }) => (
            <PortraitAvatar
              key={characterId}
              image={actorId ? null : imageFor("character", characterId)}
              actor={actorId ? (actorById.get(actorId) ?? null) : null}
              name={account.name}
              className={cn(
                "size-full min-h-0",
                fromTop && "object-[50%_6%]",
              )}
            />
          ))}
        </div>
        {profilePicture && (
          <img
            src={profilePicture}
            alt=""
            title="The account's new profile picture"
            className="absolute -bottom-3 right-2 size-12 rounded-full border-2 border-background"
          />
        )}
      </div>

      <h3
        className={cn(
          "mt-2 text-lg font-bold leading-tight normal-case",
          profilePicture && "pr-14",
        )}
      >
        <a
          href={accountUrl(account)}
          target="_blank"
          rel="noreferrer"
          className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline group-hover:text-metal-ink"
        >
          {account.name}
        </a>
      </h3>
      <p className="truncate text-xs text-muted-foreground">
        @{account.handle}
      </p>
      {faces.length > 1 && (
        <p className="mt-1 text-xs leading-snug text-muted-foreground">
          {faces
            .map(({ characterId }) => getCharacter(characterId)?.name)
            .filter(Boolean)
            .join(", ")}
        </p>
      )}
      {place !== "unchanged" && (
        <p className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-metal-ink">
          <MapPin className="size-3.5 shrink-0" />
          {PLACES[place]}
        </p>
      )}
      {account.bio && (
        <p className="mt-1 text-xs leading-snug text-pretty [overflow-wrap:anywhere]">
          “{account.bio}”
        </p>
      )}
    </li>
  );
}

/** What Marvel's Instagram accounts say of each character since the film. */
export function AfterDoomsdayPage() {
  const { status, catalog } = useCatalog();
  const { isHidden } = useSpoilers();
  const [searchParams, setSearchParams] = useSearchParams();
  const [revealed, setRevealed] = useState(false);

  const rawPlace = searchParams.get(PLACE);
  const place = isPlace(rawPlace) ? rawPlace : null;
  const guarded = isHidden(EXTRAS_SPOIL) && !revealed;

  const actorById = useMemo(
    () => new Map((catalog?.actors ?? []).map((actor) => [actor.id, actor])),
    [catalog],
  );

  if (status === "loading") return <BrandLoader className="h-dvh" />;

  return (
    <ExtrasPage
      title="After Doomsday"
      intro={`On December 21, 2026, Marvel emptied ${CHANGED_COUNT} of its characters' official Instagram accounts and gave them a new picture and a new bio, most with a place. Pick one to open the account.`}
      footnote={`Places and bios as they read on Instagram on ${ACCOUNTS_READ_ON}. Marvel has not explained them: a place is not a confirmed fate. Only accounts with the verified badge are here: for Sue Storm, say, we only found unverified copies. A team or a shared name has one account, whose faces are our pick.`}
    >
      {guarded ? (
        <SpoilerNotice
          action="Show the accounts"
          onReveal={() => setRevealed(true)}
        >
          Where the accounts place each character gives away the end of
          Avengers: Doomsday.
        </SpoilerNotice>
      ) : (
        <>
          <FilterChips
            label="Place"
            chips={[null, ...PLACE_IDS].map((id) => ({
              id,
              label: id ? PLACES[id] : "Everyone",
              count: ACCOUNTS.filter(inPlace(id)).length,
            }))}
            value={place}
            onChange={(next) =>
              setSearchParams(next ? { [PLACE]: next } : {}, { replace: true })
            }
          />

          {PLACE_IDS.filter((id) => place === null || place === id).map(
            (id) => {
              const accounts = ACCOUNTS.filter(inPlace(id));
              return (
                <section
                  key={id}
                  aria-labelledby={`place-${id}`}
                  className="mt-8 border-t pt-6 first-of-type:border-0 first-of-type:pt-0"
                >
                  <h2 id={`place-${id}`} className="text-lg font-semibold">
                    {PLACES[id]}{" "}
                    <span className="tabular-nums text-muted-foreground">
                      {accounts.length}
                    </span>
                  </h2>
                  <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-3 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] sm:gap-x-4">
                    {accounts.map((account) => (
                      <AccountCard
                        key={account.handle}
                        account={account}
                        actorById={actorById}
                      />
                    ))}
                  </ul>
                </section>
              );
            },
          )}
        </>
      )}
    </ExtrasPage>
  );
}
