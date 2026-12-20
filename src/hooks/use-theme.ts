import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const KEY = "mykanpur_theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(KEY) as Theme) || "light");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(KEY, theme);
  }, [theme]);
  const toggle = () => setTheme((p) => (p === "light" ? "dark" : "light"));
  return { theme, toggle };
}
