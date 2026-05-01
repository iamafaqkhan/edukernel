"use client";

import { motion } from "framer-motion";

import type { LearningMode } from "@/types/lesson";
import { useLearningStore } from "@/store/useStore";
import { ProgressTracker } from "./ProgressTracker";
import { ThemeSwitcher, CompactThemeSwitcher } from "./ThemeSwitcher";

const modes: LearningMode[] = ["AdhdQuest", "AutismMap", "DyslexiaView"];

const modeConfig: Record<LearningMode, { label: string; icon: string; description: string; color: string }> = {
  AdhdQuest: {
    label: "ADHD Quest",
    icon: "🎮",
    description: "Kinetic 3D exploration",
    color: "#fde047",
  },
  AutismMap: {
    label: "Autism Map",
    icon: "🗺️",
    description: "Structured logic maps",
    color: "#60a5fa",
  },
  DyslexiaView: {
    label: "Dyslexia View",
    icon: "🎧",
    description: "Audio-synced reading",
    color: "#a78bfa",
  },
};

export function ModeSidebar() {
  const activeMode = useLearningStore((state) => state.activeMode);
  const setActiveMode = useLearningStore((state) => state.setActiveMode);
  const currentLesson = useLearningStore((state) => state.currentLesson);

  return (
    <aside
      className="flex h-full w-full max-w-xs flex-col border-b p-4 md:w-72 md:border-b-0 md:border-r"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-xl font-bold"
            style={{ color: "var(--color-text-primary)" }}
          >
            Edu-Kernel
          </h1>
          <p className="mt-0.5 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
            Neuro-adaptive learning
          </p>
        </div>
        <CompactThemeSwitcher />
      </div>

      {/* Progress Tracker */}
      <div className="mt-4">
        <ProgressTracker />
      </div>

      {/* Mode Selection */}
      <div className="mt-4 flex-1">
        <h3
          className="mb-3 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          Learning Mode
        </h3>
        <nav className="space-y-2">
          {modes.map((mode) => {
            const config = modeConfig[mode];
            const isActive = activeMode === mode;

            return (
              <button
                key={mode}
                type="button"
                onClick={() => setActiveMode(mode)}
                className="group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-all"
                style={{
                  backgroundColor: isActive
                    ? "var(--color-primary-subtle)"
                    : "var(--color-surface-elevated)",
                  border: `1px solid ${isActive ? "var(--color-primary)" : "var(--color-border)"}`,
                }}
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-lg transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: isActive
                      ? config.color
                      : "var(--color-surface)",
                  }}
                >
                  {config.icon}
                </span>
                <div className="flex-1">
                  <p
                    className="text-sm font-medium"
                    style={{
                      color: isActive
                        ? "var(--color-primary)"
                        : "var(--color-text-primary)",
                    }}
                  >
                    {config.label}
                  </p>
                  <p
                    className="text-[10px]"
                    style={{ color: "var(--color-text-tertiary)" }}
                  >
                    {config.description}
                  </p>
                </div>
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--color-primary)" }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Theme Switcher */}
      <div className="mt-4">
        <ThemeSwitcher />
      </div>

      {/* Footer */}
      <div
        className="mt-auto border-t pt-3"
        style={{ borderColor: "var(--color-border)" }}
      >
        <p className="text-center text-[10px]" style={{ color: "var(--color-text-tertiary)" }}>
          {currentLesson ? currentLesson.lessonTitle : "No active lesson"}
        </p>
      </div>
    </aside>
  );
}
