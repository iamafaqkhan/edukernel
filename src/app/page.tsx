"use client";

import { FormEvent, useEffect, useState } from "react";

import { ModeRenderer } from "@/components/modes/ModeRenderer";
import { useLearningStore } from "@/store/useStore";
import type { LessonMasterJson } from "@/types/lesson";

interface TransformResponse {
  transformedLesson: LessonMasterJson;
}

export default function Home() {
  const [rawText, setRawText] = useState("");
  const [error, setError] = useState<string | null>(null);
  
  // Use global store state for loading and lesson data
  const setCurrentLesson = useLearningStore((state) => state.setCurrentLesson);
  const setIsLoading = useLearningStore((state) => state.setIsLoading);
  const lesson = useLearningStore((state) => state.currentLesson);
  const isLoading = useLearningStore((state) => state.isLoading);

  // Debug logging - log current state on mount and when lesson changes
  useEffect(() => {
    console.log("[Page] Current lesson state:", lesson ? {
      title: lesson.lessonTitle,
      conceptCount: lesson.keyConcepts?.length,
      mode: lesson.environment?.theme
    } : "No lesson loaded");
  }, [lesson]);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    console.log("[Page] Starting transformation... Text length:", rawText.length);
    
    // Set global loading state
    setIsLoading(true);
    setError(null);

    try {
      console.log("[Page] Calling /api/transform...");
      
      const response = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText }),
      });

      console.log("[Page] API response status:", response.status);

      const payload = (await response.json()) as TransformResponse & {
        error?: string;
      };

      if (!response.ok || !payload.transformedLesson) {
        throw new Error(payload.error ?? "Unable to transform lesson text.");
      }

      console.log("[Page] Transformation successful! Updating store...");
      
      // This triggers the store update which will:
      // 1. Set the new lesson
      // 2. Reset all discovery state
      // 3. Cause components to re-render with new data
      setCurrentLesson(payload.transformedLesson);
      
      console.log("[Page] Store updated - new lesson should now be active");
      
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Unexpected upload error.";
      console.error("[Page] Transformation failed:", message);
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    console.log("[Page] User requested reset - clearing lesson");
    // Clear the lesson to show upload form again
    setCurrentLesson(null);
    setRawText("");
    setError(null);
  };

  return (
    <main className="relative h-screen w-full">
      {/* Upload Panel - Floating overlay when no lesson loaded */}
      {!lesson && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-6">
          <section className="w-full max-w-xl rounded-2xl border border-calm-slate/30 bg-white/95 p-6 shadow-xl backdrop-blur-sm">
            <h2 className="text-2xl font-semibold text-calm-navy">
              Upload Curriculum Text
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Paste lesson content to transform it into a neuro-adaptive 3D learning experience.
            </p>
            <form onSubmit={handleUpload} className="mt-4 space-y-4">
              <textarea
                value={rawText}
                onChange={(event) => setRawText(event.target.value)}
                placeholder="Paste your educational text here... The AI will extract concepts, create a 3D environment, and generate an interactive learning experience."
                className="min-h-44 w-full rounded-xl border border-calm-slate/30 p-3 text-sm focus:border-vivid-spark focus:outline-none"
                required
                disabled={isLoading}
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading || !rawText.trim()}
                  className="flex-1 rounded-xl bg-vivid-electric px-4 py-2 text-sm font-semibold text-vivid-ink transition hover:bg-vivid-spark disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Transforming with AI...
                    </span>
                  ) : (
                    "Transform into 3D Experience"
                  )}
                </button>
              </div>
            </form>
            {error ? (
              <div className="mt-3 rounded-lg bg-red-50 p-3">
                <p className="text-sm text-red-600">{error}</p>
                <p className="mt-1 text-xs text-red-500">
                  Check browser console and server logs for details.
                </p>
              </div>
            ) : null}
          </section>
        </div>
      )}

      {/* Mode Renderer - Full screen 3D */}
      <div className="h-full w-full">
        <ModeRenderer />
      </div>

      {/* Reset Button - Show when lesson is active */}
      {lesson && (
        <button
          onClick={handleReset}
          className="absolute right-6 top-6 z-50 rounded-lg bg-slate-800/80 px-3 py-1.5 text-xs text-white backdrop-blur-sm transition hover:bg-slate-700"
        >
          New Lesson
        </button>
      )}
    </main>
  );
}
