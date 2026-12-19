"use client";

import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

type Theme = "light" | "dark";

const KEY = "spnodex-theme";
const OPTIONS: { id: Theme; icon: IconName; label: string }[] = [
  { id: "light", icon: "sun", label: "Light theme" },
  { id: "dark", icon: "moon", label: "Dark theme" },
];

/**
 * Two positions, one thumb on a spring. The page colours change instantly,
 * because a theme is a setting, not a scene change.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  function choose(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <div className="theme-switch" role="radiogroup" aria-label="Theme" data-mode={theme ?? "unset"}>
      <span className="theme-thumb" aria-hidden="true" />
      {OPTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={theme === item.id}
          aria-label={item.label}
          title={item.label}
          onClick={() => choose(item.id)}
        >
          <Icon name={item.icon} />
        </button>
      ))}
    </div>
  );
}
