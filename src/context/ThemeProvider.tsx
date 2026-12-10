import { useEffect, useState } from "react";
import type { Theme } from "../types/shop";
import { ThemeContext } from "./ThemeContext";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const defaultTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const [savedTheme, setSavedTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");
    return saved !== null ? JSON.parse(saved) : defaultTheme;
  });

  const theme: Theme = savedTheme === "dark" ? "dark" : "light";

  const toggleTheme = () => {
    setSavedTheme(theme === "light" ? "dark" : "light");
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", JSON.stringify(theme));
    } catch {
      // Игнорируем ошибки записи (например, в приватном режиме)
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
