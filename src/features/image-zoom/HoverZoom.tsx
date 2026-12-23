import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

const DELAY_MS = 2000;

/** The biggest copy worth asking for: TMDB serves the cast at 185px wide. */
function largeImage(src: string): string {
  return src.replace("/t/p/w185/", "/t/p/h632/");
}

/**
 * Rest the mouse on the picture for two seconds and it opens almost full
 * screen over a blurred page. A click or Escape closes it. Touch screens
 * never trigger it: a long press is not a hover.
 */
export function HoverZoom({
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
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  if (!src) return children;

  return (
    <>
      <span
        className="contents"
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return;
          cancel();
          timer.current = window.setTimeout(() => setOpen(true), DELAY_MS);
        }}
        onPointerLeave={cancel}
        onPointerDown={cancel}
      >
        {children}
      </span>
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
