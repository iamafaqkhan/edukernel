"use client";

import { useLearningStore } from "@/store/useStore";

import { AdhdQuest } from "./AdhdQuest";
import { AutismMap } from "./AutismMap";
import { DyslexiaView } from "./DyslexiaView";

export function ModeRenderer() {
  const activeMode = useLearningStore((state) => state.activeMode);
  const lesson = useLearningStore((state) => state.currentLesson);

  // Debug logging - track what ModeRenderer sees from the store
  console.log("[ModeRenderer] Store state:", {
    activeMode,
    hasLesson: !!lesson,
    lessonTitle: lesson?.lessonTitle ?? "N/A"
  });

  if (activeMode === "AutismMap") {
    return (
      <div className="h-full w-full overflow-auto p-6 transition-opacity duration-200 ease-out">
        <AutismMap lesson={lesson} />
      </div>
    );
  }

  if (activeMode === "DyslexiaView") {
    return (
      <div className="h-full w-full overflow-auto p-6 transition-opacity duration-200 ease-out">
        <DyslexiaView lesson={lesson} />
      </div>
    );
  }

  return (
    <div className="h-full w-full transition-opacity duration-200 ease-out">
      <AdhdQuest lesson={lesson} />
    </div>
  );
}
