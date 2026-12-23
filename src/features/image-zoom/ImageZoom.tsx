import { useState, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { ContextMenu, Dialog as DialogPrimitive } from "radix-ui";

/** The biggest copy worth asking for: TMDB serves the cast at 185px wide. */
function largeImage(src: string): string {
  return src.replace("/t/p/w185/", "/t/p/h632/");
}

/**
 * A right-click on the picture (a long press on a touch screen) opens a
 * small menu instead of the browser's; its one item shows the picture
 * almost full screen over a blurred page. A click or Escape closes it.
 */
export function ImageZoom({
  src,
  also,
  label,
  children,
}: {
  src: string | null | undefined;
  /** A second picture shown beside the first, such as the comics art. */
  also?: string | null;
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  if (!src) return children;

  return (
    <>
      <ContextMenu.Root>
        <ContextMenu.Trigger asChild>
          <span className="contents">{children}</span>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content className="z-50 min-w-44 rounded-[6px] border bg-popover p-1 text-popover-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
            <ContextMenu.Label className="truncate px-2 pb-1 pt-1.5 text-[11px] text-muted-foreground">
              {label}
            </ContextMenu.Label>
            <ContextMenu.Item
              // Let the menu close and hand focus back before the viewer takes it.
              onSelect={() => window.setTimeout(() => setOpen(true), 0)}
              className="flex h-8 cursor-default select-none items-center gap-2 rounded-[4px] px-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
            >
              <Maximize2 className="size-4" />
              View full screen
            </ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/45 backdrop-blur-md data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center p-[3vh] outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          >
            <DialogPrimitive.Title className="sr-only">
              {label}
            </DialogPrimitive.Title>
            <figure className="flex max-h-full flex-col items-center gap-3">
              <div className="flex items-center gap-4">
                {[src, also].map((image, index) =>
                  image ? (
                    <img
                      key={index}
                      src={largeImage(image)}
                      alt={index === 0 ? label : ""}
                      draggable={false}
                      className={
                        also
                          ? "max-h-[84vh] max-w-[45vw] rounded-md border bg-white object-contain shadow-2xl"
                          : "max-h-[86vh] max-w-[92vw] rounded-md border bg-white object-contain shadow-2xl"
                      }
                    />
                  ) : null,
                )}
              </div>
              <figcaption className="rounded-[4px] bg-background/80 px-2 py-0.5 text-sm font-semibold">
                {label}
              </figcaption>
            </figure>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
