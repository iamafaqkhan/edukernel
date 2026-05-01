"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";

import { useLearningStore, type MasteryStats } from "@/store/useStore";

interface ProgressBarProps {
  label: string;
  current: number;
  total: number;
  color?: string;
}

function ProgressBar({ label, current, total, color = "bg-vivid-electric" }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium" style={{ color: "var(--color-text-secondary)" }}>
          {label}
        </span>
        <span className="tabular-nums" style={{ color: "var(--color-text-tertiary)" }}>
          {current}/{total}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--color-surface-pressed)" }}
      >
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function MasteryBadge({ level }: { level: MasteryStats["masteryLevel"] }) {
  const badges: Record<MasteryStats["masteryLevel"], { icon: string; label: string; color: string }> = {
    novice: { icon: "🌱", label: "Novice Explorer", color: "#94a3b8" },
    explorer: { icon: "🔍", label: "Curious Explorer", color: "#3b82f6" },
    scholar: { icon: "📚", label: "Knowledge Scholar", color: "#8b5cf6" },
    master: { icon: "👑", label: "Master Learner", color: "#fbbf24" },
  };

  const badge = badges[level];

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center gap-2 rounded-lg px-3 py-2"
      style={{ backgroundColor: "var(--color-surface-elevated)" }}
    >
      <span className="text-lg">{badge.icon}</span>
      <div>
        <p className="text-xs font-semibold" style={{ color: badge.color }}>
          {badge.label}
        </p>
        <p className="text-[10px]" style={{ color: "var(--color-text-tertiary)" }}>
          Keep learning to level up!
        </p>
      </div>
    </motion.div>
  );
}

export function ProgressTracker() {
  const currentLesson = useLearningStore((state) => state.currentLesson);
  const discoveredConceptIds = useLearningStore((state) => state.discoveredConceptIds);
  const unlockedConceptIds = useLearningStore((state) => state.unlockedConceptIds);

  // Memoize mastery calculation to prevent infinite re-renders
  const mastery: MasteryStats = useMemo(() => {
    const totalCount = currentLesson?.keyConcepts.length ?? 0;
    const discoveredCount = discoveredConceptIds.length;
    const unlockedCount = unlockedConceptIds.length;

    const percentDiscovered = totalCount > 0 ? Math.round((discoveredCount / totalCount) * 100) : 0;
    const percentUnlocked = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

    const getMasteryLevel = (percent: number): MasteryStats["masteryLevel"] => {
      if (percent >= 90) return "master";
      if (percent >= 70) return "scholar";
      if (percent >= 40) return "explorer";
      return "novice";
    };

    return {
      discoveredCount,
      unlockedCount,
      totalCount,
      percentDiscovered,
      percentUnlocked,
      masteryLevel: getMasteryLevel(percentUnlocked),
    };
  }, [currentLesson?.keyConcepts.length, discoveredConceptIds.length, unlockedConceptIds.length]);

  if (!currentLesson) {
    return (
      <div
        className="rounded-xl border p-4"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <p className="text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>
          No Active Lesson
        </p>
        <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
          Upload content to track your progress
        </p>
      </div>
    );
  }

  return (
    <div
      className="space-y-4 rounded-xl border p-4"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
          Progress Tracker
        </h3>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
          style={{
            backgroundColor: "var(--color-primary-subtle)",
            color: "var(--color-primary)",
          }}
        >
          {mastery.percentUnlocked}% Mastery
        </span>
      </div>

      <MasteryBadge level={mastery.masteryLevel} />

      <div className="space-y-3">
        <ProgressBar
          label="Discovered"
          current={mastery.discoveredCount}
          total={mastery.totalCount}
          color="bg-gradient-to-r from-amber-400 to-orange-400"
        />
        <ProgressBar
          label="Unlocked"
          current={mastery.unlockedCount}
          total={mastery.totalCount}
          color="bg-gradient-to-r from-cyan-400 to-blue-500"
        />
      </div>

      {mastery.unlockedCount === mastery.totalCount && mastery.totalCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg p-3 text-center"
          style={{
            backgroundColor: "rgba(34, 211, 238, 0.1)",
            border: "1px solid rgba(34, 211, 238, 0.3)",
          }}
        >
          <p className="text-sm font-medium text-cyan-400">🎉 Lesson Complete!</p>
          <p className="text-xs text-cyan-300/80">
            You&apos;ve mastered all concepts in this lesson
          </p>
        </motion.div>
      )}
    </div>
  );
}
