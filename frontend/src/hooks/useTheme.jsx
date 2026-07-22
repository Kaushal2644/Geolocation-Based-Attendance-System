import { createContext, useContext, useMemo } from "react";

/**
 * Light-only theme provider.
 * Requirement: UI must not switch to dark theme.
 */
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const value = useMemo(
    () => ({
      theme: "light",
      toggle: () => {},
      setTheme: () => {},
    }),
    []
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

