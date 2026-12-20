import { useState } from "react";

const THEME_KEY = "memories-theme";

const apply = (theme) => {
  document.documentElement.style.colorScheme = theme;
};

const stored = localStorage.getItem(THEME_KEY);
const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
const initial = stored ?? (prefersDark ? "dark" : "light");
apply(initial);

/* [theme, toggle], where theme is "light" or "dark" */
export const useTheme = () => {
  const [theme, setTheme] = useState(initial);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    apply(next);
    setTheme(next);
  };
  return [theme, toggle];
};
