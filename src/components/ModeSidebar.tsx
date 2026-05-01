"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, ChevronLeft, ChevronRight } from "lucide-react";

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

interface ModeSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function ModeSidebar({ isCollapsed, onToggle }: ModeSidebarProps) {
  const activeMode = useLearningStore((state) => state.activeMode);
  const setActiveMode = useLearningStore((state) => state.setActiveMode);
  const currentLesson = useLearningStore((state) => state.currentLesson);

  // Handle mode switch with event stopPropagation to prevent ghost clicks
  const handleModeClick = useCallback((e: React.MouseEvent, mode: LearningMode) => {
    e.stopPropagation();
    e.preventDefault();
    console.log("[ModeSidebar] Switching to mode:", mode);
    setActiveMode(mode);
  }, [setActiveMode]);

  // Handle toggle with stopPropagation
  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onToggle();
  }, [onToggle]);

  return (
    <>
      {/* Collapsed State - Icon Only Sidebar */}
      <AnimatePresence mode="wait">
        {isCollapsed ? (
          <motion.aside
            key="collapsed"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 64, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex h-full flex-col items-center border-r py-4"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            {/* Toggle Button - Always visible at top */}
            <button
              type="button"
              onClick={handleToggle}
              className="z-50 flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
              style={{ color: "var(--color-text-primary)" }}
              title="Expand sidebar"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Mode Icons - Vertical Stack */}
            <nav className="mt-6 flex flex-col gap-2">
              {modes.map((mode) => {
                const config = modeConfig[mode];
                const isActive = activeMode === mode;

                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={(e) => handleModeClick(e, mode)}
                    className="group relative flex h-10 w-10 items-center justify-center rounded-lg text-lg transition-all hover:scale-110"
                    style={{
                      backgroundColor: isActive
                        ? config.color
                        : "var(--color-surface-elevated)",
                      border: `1px solid ${isActive ? "var(--color-primary)" : "var(--color-border)"}`,
                    }}
                    title={config.label}
                  >
                    {config.icon}
                    {/* Tooltip on hover */}
                    <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg bg-slate-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {config.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="active-dot"
                        className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: "var(--color-primary)" }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Bottom Icons */}
            <div className="mt-auto flex flex-col gap-2">
              <CompactThemeSwitcher />
            </div>
          </motion.aside>
        ) : (
          <motion.aside
            key="expanded"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 288, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex h-full flex-col border-r p-4"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            {/* Header with Toggle */}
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
              <button
                type="button"
                onClick={handleToggle}
                className="z-50 flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
                style={{ color: "var(--color-text-primary)" }}
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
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
                      onClick={(e) => handleModeClick(e, mode)}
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
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button - Always visible when sidebar is open */}
      <button
        type="button"
        onClick={handleToggle}
        className={`fixed bottom-6 left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all duration-300 hover:scale-110 ${
          isCollapsed ? "bg-vivid-electric text-vivid-ink" : "bg-slate-700 text-white"
        }`}
        style={{
          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.25)",
        }}
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
      </button>
    </>
  );
}
