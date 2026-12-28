import type { CharacterId, Title, TitleId } from "../entities/title";
import type {
  CharacterGroup,
  CharacterGroupIndex,
  GroupTags,
} from "../entities/character-group";

export interface CastGroup {
  readonly group: CharacterGroup;
  /** In billing order. */
  readonly characterIds: readonly CharacterId[];
}

const EXTRA: GroupTags = ["extras"];

/** Groups that close the cast, however many people they hold. */
const LAST: readonly CharacterGroup[] = ["civilians", "extras"];

export function groupTagsOf(
  index: CharacterGroupIndex,
  titleId: TitleId,
  characterId: CharacterId,
): GroupTags {
  return (
    index.perTitle.get(titleId)?.get(characterId) ??
    index.everywhere.get(characterId) ??
    EXTRA
  );
}

/**
 * The cast of a title, each character once. The lead's group opens, then the
 * ones that fill the top of the bill; civilians and extras close.
 *
 * Someone with two groups goes under the main one, unless they would stand
 * alone there while the other has people: James Rhodes is an Avenger in
 * Endgame, and with the army in Iron Man.
 */
export function castByGroup(
  title: Title,
  index: CharacterGroupIndex,
): CastGroup[] {
  const cast = title.characters.map((id) => ({
    id,
    tags: groupTagsOf(index, title.id, id),
  }));

  const mains = new Map<CharacterGroup, number>();
  for (const { tags } of cast)
    mains.set(tags[0], (mains.get(tags[0]) ?? 0) + 1);

  const groupFor = (tags: GroupTags): CharacterGroup => {
    if (mains.get(tags[0])! > 1) return tags[0];
    return tags.slice(1).find((group) => mains.has(group)) ?? tags[0];
  };

  const members = new Map<CharacterGroup, CharacterId[]>();
  // A top part weighs more than a late one: a group ranks by who is in it as
  // well as by how many.
  const weight = new Map<CharacterGroup, number>();
  let lead: CharacterGroup | null = null;
  cast.forEach(({ id, tags }, position) => {
    const group = groupFor(tags);
    lead ??= group;
    members.set(group, [...(members.get(group) ?? []), id]);
    weight.set(group, (weight.get(group) ?? 0) + 1 / (position + 1));
  });

  return [...members]
    .map(([group, characterIds]) => ({ group, characterIds }))
    .sort(
      (a, b) =>
        LAST.indexOf(a.group) - LAST.indexOf(b.group) ||
        Number(b.group === lead) - Number(a.group === lead) ||
        weight.get(b.group)! - weight.get(a.group)!,
    );
}
