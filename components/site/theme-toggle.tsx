"use client";

import { useTheme } from "./use-theme";
import { Icon, type IconName } from "@/components/ui/icon";

type Theme = "light" | "dark";

const OPTIONS: { id: Theme; icon: IconName; label: string }[] = [
  { id: "light", icon: "sun", label: "Light theme" },
  { id: "dark", icon: "moon", label: "Dark theme" },
];

export function ThemeToggle() {
  const { theme, chooseTheme } = useTheme();

  return (
    <div className="theme-switch" role="group" aria-label="Theme" data-mode={theme ?? "unset"}>
      <span className="theme-thumb" aria-hidden="true" />
      {OPTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={theme === item.id}
          aria-label={item.label}
          title={item.label}
          onClick={() => chooseTheme(item.id)}
        >
          <Icon name={item.icon} />
        </button>
      ))}
    </div>
  );
}
