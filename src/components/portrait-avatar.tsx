import { cn } from "@/shared/lib/utils";
import type { Actor } from "@/domain/entities/title";
import { ActorAvatar } from "./actor-avatar";

/**
 * A character's own picture (comics art, or the actor in the part) when there
 * is one; otherwise the actor's photo, or the name's first letter.
 */
export function PortraitAvatar({
  image,
  actor,
  name,
  className,
}: {
  image: string | null;
  actor: Actor | null;
  name: string;
  className?: string;
}) {
  const shape = cn(
    "size-8 shrink-0 overflow-hidden rounded-[25%] border bg-muted",
    className,
  );

  if (image)
    return (
      <img
        data-slot="avatar"
        src={image}
        alt=""
        loading="lazy"
        draggable={false}
        className={cn(
          shape,
          "bg-white object-cover object-[50%_20%]",
          className,
        )}
      />
    );

  if (actor) return <ActorAvatar actor={actor} className={className} />;

  return (
    <span
      aria-hidden
      data-slot="avatar"
      className={cn(
        shape,
        "grid place-items-center font-display text-lg font-bold text-muted-foreground",
      )}
    >
      {name.slice(0, 1)}
    </span>
  );
}
