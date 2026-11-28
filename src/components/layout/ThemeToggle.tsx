import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import styles from "./AppLayout.module.scss";

const storageKey = "frontend-trainer-theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function readTheme() {
  const theme = document.documentElement.dataset.theme;
  if (theme === "dark" || theme === "light") return theme;

  return systemTheme.matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(readTheme);
  const isDark = theme === "dark";
  const label = isDark ? "Включить светлую тему" : "Включить тёмную тему";
  const Icon = isDark ? Sun : Moon;

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    systemTheme.addEventListener("change", sync);
    return () => systemTheme.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const themeColor = document.querySelector<HTMLMetaElement>("#theme-color");
    const color = themeColor?.dataset[theme];
    if (themeColor && color) themeColor.content = color;
  }, [theme]);

  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Keep the current theme for this session when storage is unavailable.
    }
  }

  return (
    <button type="button" className={styles.themeToggle} aria-label={label} title={label} onClick={toggleTheme}>
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
