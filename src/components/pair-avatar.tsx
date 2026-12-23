import { cn } from "@/shared/lib/utils";
import type { Actor } from "@/domain/entities/title";
import { ActorAvatar } from "./actor-avatar";

/** The actor in the part when there is a picture of it; their own photo otherwise. */
export function PairAvatar({
  image,
  actor,
  className,
}: {
  image: string | null;
  actor: Actor;
  className?: string;
}) {
  if (!image) return <ActorAvatar actor={actor} className={className} />;

  return (
    <img
      data-slot="avatar"
      src={image}
      alt=""
      loading="lazy"
      draggable={false}
      className={cn(
        "size-8 shrink-0 overflow-hidden rounded-[25%] border bg-white object-cover object-[50%_20%]",
        className,
      )}
    />
  );
}
