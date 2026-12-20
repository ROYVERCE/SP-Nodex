"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";
type Preference = Theme | "system";
const key = "spnodex-theme";
const eventName = "spnodex:theme";

function preference(): Preference {
  try {
    const value = localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function chooseTheme(choice: Preference) {
  try {
    localStorage.setItem(key, choice);
  } catch {
    // Apply the selection for this page even when storage is blocked.
  }
  window.dispatchEvent(new CustomEvent(eventName, { detail: choice }));
}

export function useTheme() {
  const [choice, setChoice] = useState<Preference>("system");
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const light = matchMedia("(prefers-color-scheme: light)");
    let current = preference();
    function sync() {
      const resolved = current === "system" ? (light.matches ? "light" : "dark") : current;
      document.documentElement.dataset.theme = resolved;
      setChoice(current);
      setTheme(resolved);
    }
    function update(event: Event) {
      current = event instanceof CustomEvent ? event.detail : preference();
      sync();
    }
    sync();
    light.addEventListener("change", sync);
    window.addEventListener(eventName, update);
    window.addEventListener("storage", update);
    return () => {
      light.removeEventListener("change", sync);
      window.removeEventListener(eventName, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return { choice, theme, chooseTheme };
}
