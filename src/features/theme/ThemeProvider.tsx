import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyTheme,
  systemTheme,
  themeStorage,
  watchSystemTheme,
  type ResolvedTheme,
  type ThemePreference,
} from "./theme";
import { ThemeContext, type ThemeState } from "./theme-context";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(themeStorage.read);
  const [system, setSystem] = useState<ResolvedTheme>(systemTheme);

  useEffect(() => watchSystemTheme(setSystem), []);

  const resolvedTheme = theme === "system" ? system : theme;

  useLayoutEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next: ThemePreference) => {
    themeStorage.write(next);
    setThemeState(next);
  }, []);

  const value = useMemo<ThemeState>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
