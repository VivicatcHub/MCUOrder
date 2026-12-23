import { EyeOff } from "lucide-react";
import { formatPartialDate } from "@/domain/entities/partial-date";
import { PosterArt } from "@/components/poster-art";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSpoilers } from "../hooks/spoiler-context";

// Asks once per guarded title. Closing the dialog without picking counts as
// "not yet": hiding is the safe default, and the title page can undo it.
export function SpoilerPrompt() {
  const { pending, answer } = useSpoilers();
  const current = pending[0];
  if (!current) return null;

  const { title, slot } = current;
  const noun = slot === "movie" ? "film" : "series";
  const released = title.releaseDate
    ? formatPartialDate(title.releaseDate)
    : null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) answer(title.id, false);
      }}
    >
      <DialogContent
        key={title.id}
        className="max-w-md"
        showCloseButton={false}
      >
        <div className="flex gap-4">
          <div className="aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-lg border shadow-lg sm:w-24">
            <PosterArt title={title} />
          </div>
          <DialogHeader className="min-w-0 text-left">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary-text">
              <EyeOff className="size-3.5" />
              Spoiler check
            </p>
            <DialogTitle className="text-balance">
              Have you seen {title.title}?
            </DialogTitle>
            <DialogDescription>
              It's the latest {noun}
              {released ? `, out since ${released}` : ""}. If you haven't seen
              it yet, its cast stays hidden and it's left out of character and
              actor filters until you mark it as watched.
            </DialogDescription>
          </DialogHeader>
        </div>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={() => answer(title.id, false)}>
            Not yet, hide its cast
          </Button>
          <Button onClick={() => answer(title.id, true)}>
            Yes, I've seen it
          </Button>
        </DialogFooter>
        {pending.length > 1 && (
          <p className="text-center text-xs text-muted-foreground">
            One more question after this one.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
