"use client";

import { useSyncExternalStore } from "react";
import {
  applyTheme,
  readTheme,
  subscribeToTheme,
  type Theme,
} from "@/lib/theme";

// The server can't know the visitor's theme. React uses this for the first
// render and then switches to the real value.
const serverTheme = (): Theme => "light";

export const useTheme = () => {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, serverTheme);
  const toggleTheme = () => applyTheme(theme === "dark" ? "light" : "dark");
  return { theme, toggleTheme };
};
