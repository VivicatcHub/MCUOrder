import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { prerender } from "./build/prerender.ts";

// `tmdbId` is only there so the catalog scripts can match on an id instead of
// a name; it never reaches the domain. Dropping it from the bundled chunks
// saves ~13% of `actors` without touching the source files.
const SCRIPT_ONLY_FIELDS = new Set(["tmdbId"]);
const CATALOG_JSON = /\/src\/data\/catalog\/(actors|titles)\.json$/;

function stripScriptOnlyFields(): Plugin {
  return {
    name: "catalog:strip-script-only-fields",
    enforce: "pre",
    transform(code, id) {
      if (!CATALOG_JSON.test(id.split("?")[0])) return null;
      const entries = JSON.parse(code) as Record<string, unknown>[];
      const slim = entries.map((entry) =>
        Object.fromEntries(
          Object.entries(entry).filter(([key]) => !SCRIPT_ONLY_FIELDS.has(key)),
        ),
      );
      return { code: JSON.stringify(slim), map: null };
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [stripScriptOnlyFields(), react(), tailwindcss(), prerender()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
