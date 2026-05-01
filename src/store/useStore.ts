"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { LearningMode, LessonMasterJson, SpatialCoordinate, Reward } from "@/types/lesson";

export type ThemePreference = "calm" | "vivid" | "focus";

export interface UserSession {
  userId: string;
  lastActiveAt: number;
}

export interface MasteryStats {
  discoveredCount: number;
  unlockedCount: number;
  totalCount: number;
  percentDiscovered: number;
  percentUnlocked: number;
  masteryLevel: "novice" | "explorer" | "scholar" | "master";
}

interface DiscoveryState {
  discoveredConceptIds: string[];
  unlockedConceptIds: string[];
  completedBeatIds: string[];
  currentBeatId: string | null;
  cameraTarget: SpatialCoordinate | null;
  activeFocusConceptId: string | null;
  rewardsInventory: Reward[];
}

interface DiscoveryActions {
  markConceptDiscovered: (id: string) => void;
  markConceptUnlocked: (id: string) => void;
  completeBeat: (beatId: string) => void;
  setCurrentBeat: (beatId: string | null) => void;
  setCameraTarget: (coord: SpatialCoordinate | null) => void;
  setActiveFocus: (conceptId: string | null) => void;
  grantReward: (reward: Reward) => void;
  resetDiscovery: () => void;
}

interface ThemeState {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}

interface UserState {
  userId: string | null;
  setUserId: (id: string | null) => void;
}

interface LearningStore extends DiscoveryState, DiscoveryActions, ThemeState, UserState {
  activeMode: LearningMode;
  currentLesson: LessonMasterJson | null;
  setActiveMode: (mode: LearningMode) => void;
  setCurrentLesson: (lesson: LessonMasterJson | null) => void;
  clearCurrentLesson: () => void;
  calculateMastery: () => MasteryStats;
}

const initialDiscoveryState: DiscoveryState = {
  discoveredConceptIds: [],
  unlockedConceptIds: [],
  completedBeatIds: [],
  currentBeatId: null,
  cameraTarget: null,
  activeFocusConceptId: null,
  rewardsInventory: [],
};

const getMasteryLevel = (percentUnlocked: number): MasteryStats["masteryLevel"] => {
  if (percentUnlocked >= 90) return "master";
  if (percentUnlocked >= 70) return "scholar";
  if (percentUnlocked >= 40) return "explorer";
  return "novice";
};

export const useLearningStore = create<LearningStore>()(
  persist(
    (set, get) => ({
      activeMode: "AdhdQuest",
      currentLesson: null,
      theme: "vivid",
      userId: null,
      ...initialDiscoveryState,

      setActiveMode: (mode) => set({ activeMode: mode }),
      setCurrentLesson: (lesson) => set({ currentLesson: lesson, ...initialDiscoveryState }),
      clearCurrentLesson: () => set({ currentLesson: null, ...initialDiscoveryState }),

      markConceptDiscovered: (id) =>
        set((state) => ({
          discoveredConceptIds: state.discoveredConceptIds.includes(id)
            ? state.discoveredConceptIds
            : [...state.discoveredConceptIds, id],
        })),
      markConceptUnlocked: (id) =>
        set((state) => ({
          unlockedConceptIds: state.unlockedConceptIds.includes(id)
            ? state.unlockedConceptIds
            : [...state.unlockedConceptIds, id],
        })),
      completeBeat: (beatId) =>
        set((state) => ({
          completedBeatIds: state.completedBeatIds.includes(beatId)
            ? state.completedBeatIds
            : [...state.completedBeatIds, beatId],
        })),
      setCurrentBeat: (beatId) => set({ currentBeatId: beatId }),
      setCameraTarget: (coord) => set({ cameraTarget: coord }),
      setActiveFocus: (conceptId) => set({ activeFocusConceptId: conceptId }),
      grantReward: (reward) =>
        set((state) => ({
          rewardsInventory: [...state.rewardsInventory, reward],
        })),
      resetDiscovery: () => set(initialDiscoveryState),

      setTheme: (theme) => {
        set({ theme });
        document.documentElement.setAttribute("data-theme", theme);
      },
      setUserId: (id) => set({ userId: id }),

      calculateMastery: () => {
        const state = get();
        const totalCount = state.currentLesson?.keyConcepts.length ?? 0;
        const discoveredCount = state.discoveredConceptIds.length;
        const unlockedCount = state.unlockedConceptIds.length;

        const percentDiscovered = totalCount > 0 ? Math.round((discoveredCount / totalCount) * 100) : 0;
        const percentUnlocked = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

        return {
          discoveredCount,
          unlockedCount,
          totalCount,
          percentDiscovered,
          percentUnlocked,
          masteryLevel: getMasteryLevel(percentUnlocked),
        };
      },
    }),
    {
      name: "edu-kernel-storage",
      partialize: (state) => ({
        activeMode: state.activeMode,
        theme: state.theme,
        userId: state.userId,
      }),
    }
  )
);
