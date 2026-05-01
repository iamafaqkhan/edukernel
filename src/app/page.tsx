"use client";

import { FormEvent, useState } from "react";

import { ModeRenderer } from "@/components/modes/ModeRenderer";
import { useLearningStore } from "@/store/useStore";
import type { LessonMasterJson } from "@/types/lesson";

interface TransformResponse {
  transformedLesson: LessonMasterJson;
}

export default function Home() {
  const [rawText, setRawText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setCurrentLesson = useLearningStore((state) => state.setCurrentLesson);
  const lesson = useLearningStore((state) => state.currentLesson);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText }),
      });

      const payload = (await response.json()) as TransformResponse & {
        error?: string;
      };

      if (!response.ok || !payload.transformedLesson) {
        throw new Error(payload.error ?? "Unable to transform lesson text.");
      }

      setCurrentLesson(payload.transformedLesson);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Unexpected upload error.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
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
              Paste lesson content to transform it into a neuro-adaptive Master JSON
              object.
            </p>
            <form onSubmit={handleUpload} className="mt-4 space-y-4">
              <textarea
                value={rawText}
                onChange={(event) => setRawText(event.target.value)}
                placeholder="Paste raw curriculum text here..."
                className="min-h-44 w-full rounded-xl border border-calm-slate/30 p-3 text-sm focus:border-vivid-spark focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-xl bg-vivid-electric px-4 py-2 text-sm font-semibold text-vivid-ink transition hover:bg-vivid-spark disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? "Transforming..." : "Transform with Gemini 1.5 Flash"}
              </button>
            </form>
            {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          </section>
        </div>
      )}

      {/* Mode Renderer - Full screen 3D */}
      <div className="h-full w-full">
        <ModeRenderer />
      </div>
    </main>
  );
}
