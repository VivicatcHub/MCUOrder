import { useState, type ElementType } from "react";
import {
  Bug,
  ExternalLink,
  Film,
  MessageCircle,
  MessageSquareWarning,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FEEDBACK_KINDS,
  FEEDBACK_LABEL,
  feedbackUrl,
  type FeedbackContext,
  type FeedbackKind,
} from "@/shared/lib/feedback";
import { cn } from "@/shared/lib/utils";

const ICONS: Record<FeedbackKind, ElementType> = {
  error: Bug,
  title: Film,
  other: MessageCircle,
};

const HINTS: Record<FeedbackKind, string> = {
  error: "A wrong date, a missing or wrong cast member, a typo, a bug.",
  title: "A film, series or one-shot that should be on the wall.",
  other: "An idea, a suggestion, an opinion.",
};

/** The header's feedback button: three ways in, each a link out. */
export function FeedbackButton({
  context,
  className,
}: {
  context?: FeedbackContext;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className={cn("size-8 rounded-full", className)}
        aria-label="Report a mistake or send feedback"
        title="Report a mistake or send feedback"
        onClick={() => setOpen(true)}
      >
        <MessageSquareWarning className="size-4" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Spotted a mistake?</DialogTitle>
            <DialogDescription>
              Pick what it is about. It opens in a new tab.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-2">
            {FEEDBACK_KINDS.map((kind) => {
              const Icon = ICONS[kind];
              return (
                <li key={kind}>
                  <a
                    href={feedbackUrl(kind, context)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <Icon className="size-4 shrink-0 text-primary-text" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">
                        {FEEDBACK_LABEL[kind]}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {HINTS[kind]}
                      </span>
                    </span>
                    <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                  </a>
                </li>
              );
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
