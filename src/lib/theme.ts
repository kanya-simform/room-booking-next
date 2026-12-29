export const THEME_KEY = "theme";

export function applyTheme(key: string) {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(key);
  } catch {}
  const isDark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", isDark);
}

export const themeScript = `(${applyTheme})(${JSON.stringify(THEME_KEY)})`;
