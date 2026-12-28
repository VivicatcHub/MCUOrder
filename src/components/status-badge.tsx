import type { ReleaseStatus } from "@/domain/entities/title";
import {
  RELEASE_STATUS_LABEL,
  RELEASE_STATUS_TITLE,
} from "@/domain/services/release-filter";
import { cn } from "@/shared/lib/utils";
import { STATUS_ICON } from "./status-icon";

// The icon and the border tell them apart, colour only helps.
const STATUS_STYLE: Record<ReleaseStatus, string> = {
  planned: "border-metal text-metal-ink",
  announced: "border-dashed border-foreground/45 text-foreground/85",
  abandoned: "border-destructive/60 text-destructive",
  unknown: "border-dotted border-foreground/45 text-muted-foreground",
};

/** Where a title that is not out stands. */
export function StatusBadge({
  status,
  className,
}: {
  status: ReleaseStatus;
  className?: string;
}) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      title={RELEASE_STATUS_TITLE[status]}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-[3px] border px-1 font-display text-[10px] font-semibold uppercase leading-[1.5] tracking-wider",
        STATUS_STYLE[status],
        className,
      )}
    >
      <Icon aria-hidden className="size-2.5 shrink-0" strokeWidth={2.5} />
      {RELEASE_STATUS_LABEL[status]}
    </span>
  );
}
