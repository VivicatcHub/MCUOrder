export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const DEFAULT_THEME: ThemePreference = "system";

// Same key as the inline script in index.html, which applies it before first paint.
export const THEME_KEY = "marvel-order:theme:v1";

const DARK_QUERY = "(prefers-color-scheme: dark)";

// Browser chrome colour per theme, matched to the ground.
const THEME_COLOR: Record<ResolvedTheme, string> = {
  light: "#f7f6f2",
  dark: "#050907",
};

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function write(value: string) {
  try {
    window.localStorage.setItem(THEME_KEY, value);
  } catch {
    // Private mode or storage full: the choice still applies to this visit.
  }
}

export const themeStorage = {
  read(): ThemePreference {
    // A link may carry ?theme=: it wins once and is kept.
    const fromUrl = new URLSearchParams(window.location.search).get("theme");
    if (isThemePreference(fromUrl)) {
      write(fromUrl);
      return fromUrl;
    }
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return isThemePreference(saved) ? saved : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  },
  write: (theme: ThemePreference) => write(theme),
};

export function systemTheme(): ResolvedTheme {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

export function watchSystemTheme(onChange: (theme: ResolvedTheme) => void) {
  const list = window.matchMedia(DARK_QUERY);
  const listener = () => onChange(list.matches ? "dark" : "light");
  list.addEventListener("change", listener);
  return () => list.removeEventListener("change", listener);
}

export function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) meta.content = THEME_COLOR[theme];
}
