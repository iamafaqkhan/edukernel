"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

import { useLearningStore, type ThemePreference } from "@/store/useStore";

const themes: { id: ThemePreference; label: string; icon: string; description: string }[] = [
  {
    id: "calm",
    label: "Calm",
    icon: "🌊",
    description: "Soft, neutral tones for relaxed learning",
  },
  {
    id: "vivid",
    label: "Vivid",
    icon: "⚡",
    description: "High-energy colors for dynamic focus",
  },
  {
    id: "focus",
    label: "Focus",
    icon: "🎯",
    description: "High contrast for clarity and accessibility",
  },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useLearningStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div
      className="space-y-3 rounded-xl border p-4"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <h3
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        Theme
      </h3>
      <div className="space-y-2">
        {themes.map((t) => (
          <motion.button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className="flex w-full items-center gap-3 rounded-lg p-2.5 transition-colors"
            style={{
              backgroundColor: theme === t.id ? "var(--color-primary-subtle)" : "transparent",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg text-lg">
              {t.icon}
            </span>
            <div className="flex-1 text-left">
              <p
                className="text-sm font-medium"
                style={{
                  color: theme === t.id ? "var(--color-primary)" : "var(--color-text-primary)",
                }}
              >
                {t.label}
              </p>
              <p
                className="text-[10px]"
                style={{ color: "var(--color-text-tertiary)" }}
              >
                {t.description}
              </p>
            </div>
            {theme === t.id && (
              <motion.div
                layoutId="theme-indicator"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--color-primary)" }}
              />
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export function CompactThemeSwitcher() {
  const { theme, setTheme } = useLearningStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const themeIcons: Record<ThemePreference, string> = {
    calm: "🌊",
    vivid: "⚡",
    focus: "🎯",
  };

  const cycleTheme = () => {
    const order: ThemePreference[] = ["calm", "vivid", "focus"];
    const currentIndex = order.indexOf(theme);
    const nextIndex = (currentIndex + 1) % order.length;
    setTheme(order[nextIndex]);
  };

  return (
    <motion.button
      onClick={cycleTheme}
      className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors"
      style={{
        backgroundColor: "var(--color-surface-elevated)",
      }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={`Current theme: ${theme}`}
    >
      <span className="text-lg">{themeIcons[theme]}</span>
    </motion.button>
  );
}
