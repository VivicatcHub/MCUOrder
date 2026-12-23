import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/shared/lib/utils";
import type { ThemePreference } from "./theme";
import { useTheme } from "./theme-context";

const THEMES: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "Device", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

export function ThemePicker({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const ThemeIcon = resolvedTheme === "dark" ? Moon : Sun;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className={cn("size-8 rounded-full", className)}
          aria-label={`Theme: ${theme === "system" ? `device (${resolvedTheme})` : theme}`}
          title="Theme"
        >
          <ThemeIcon className="size-3.5" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(17rem,calc(100vw-1.5rem))]">
        <p className="font-display text-sm font-semibold uppercase tracking-wider">
          Theme
        </p>
        <div
          role="radiogroup"
          aria-label="Theme"
          className="mt-2 grid grid-cols-3 gap-1 rounded-lg border bg-card/70 p-1"
        >
          {THEMES.map(({ value, label, Icon }) => {
            const selected = value === theme;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTheme(value)}
                className={cn(
                  "flex h-9 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          {theme === "system"
            ? `Following your device: ${resolvedTheme}.`
            : "Saved in this browser."}
        </p>
      </PopoverContent>
    </Popover>
  );
}
