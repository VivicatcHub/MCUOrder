import type { ReactNode } from "react";
import { EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Stands in for what someone who has not seen the film should not read. */
export function SpoilerNotice({
  action,
  onReveal,
  children,
}: {
  action: string;
  onReveal: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[6px] border border-dashed p-3 text-sm">
      <EyeOff className="size-4 shrink-0 text-metal-ink" />
      <p className="min-w-0 flex-1 basis-56">{children}</p>
      <Button variant="outline" size="sm" onClick={onReveal}>
        {action}
      </Button>
    </div>
  );
}
