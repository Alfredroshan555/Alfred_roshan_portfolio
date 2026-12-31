export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange";
const SWITCHING_CLASS = "theme-switching";
const SWITCHING_MS = 300;

// The browser's own toolbar, matched to the page background.
const toolbarColors: Record<Theme, string> = {
  light: "#fafaf9",
  dark: "#0c0c0d",
};

/**
 * Runs in <head> before the page is drawn, so it never flashes the wrong theme.
 * It adds the theme-color tag itself: React would add a second one if a tag it
 * rendered had changed before it started.
 */
export const themeScript = `(function () {
  var theme;
  try { theme = localStorage.getItem("${STORAGE_KEY}"); } catch (e) {}
  if (theme !== "light" && theme !== "dark")
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  var meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.content = ${JSON.stringify(toolbarColors)}[theme];
  document.head.appendChild(meta);
})();`;

export const readTheme = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export const subscribeToTheme = (listener: () => void) => {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
};

const remember = (theme: Theme) => {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked. The theme then lasts until the page is closed.
  }
};

export const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  // Animate colours only while switching.
  root.classList.add(SWITCHING_CLASS);
  setTimeout(() => root.classList.remove(SWITCHING_CLASS), SWITCHING_MS);

  root.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", toolbarColors[theme]);
  remember(theme);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};
