import { Link } from "react-router-dom";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { EXTRAS } from "./extras";

/** The header's way to the side pages. */
export function ExtrasMenu() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full"
          aria-label="Doomsday extras"
          title="Doomsday extras"
        >
          <Gift className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(19rem,calc(100vw-1.5rem))] p-1.5"
      >
        <ul>
          {EXTRAS.map(({ path, title, hint }) => (
            <li key={path}>
              <Link
                to={path}
                className="block rounded-[4px] px-3 py-2 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
              >
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">
                  {hint}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
