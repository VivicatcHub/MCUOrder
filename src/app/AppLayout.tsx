import { Outlet } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CatalogProvider } from "./providers/CatalogProvider";
import { WatchedProvider } from "@/features/watched/components/WatchedProvider";
import { SpoilerProvider } from "@/features/spoilers/components/SpoilerProvider";
import { SpoilerPrompt } from "@/features/spoilers/components/SpoilerPrompt";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

export function AppLayout() {
  return (
    <ThemeProvider>
      <CatalogProvider>
        <WatchedProvider>
          <SpoilerProvider>
            <TooltipProvider delayDuration={200}>
              <Outlet />
              <SpoilerPrompt />
            </TooltipProvider>
          </SpoilerProvider>
        </WatchedProvider>
      </CatalogProvider>
    </ThemeProvider>
  );
}
