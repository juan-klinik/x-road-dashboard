import { useEffect } from "react";

import { useThemeStore } from "@/store/theme";

/**
 * Applies the persisted theme class to <html> on first paint. Mounted from
 * `main.tsx` so it runs before the router does anything.
 */
export function ThemeBootstrap() {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  return null;
}
