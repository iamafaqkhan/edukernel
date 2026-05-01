"use client";

import { useMemo, useState } from "react";

import { useSpeech } from "@/hooks/useSpeech";
import type { LessonMasterJson } from "@/types/lesson";

interface DyslexiaViewProps {
  lesson: LessonMasterJson | null;
}

type OverlayTint = "cream" | "softYellow" | "lightBlue";

const overlayStyles: Record<OverlayTint, string> = {
  cream: "bg-[#FFFDF4]",
  softYellow: "bg-[#FFFCE2]",
  lightBlue: "bg-[#EEF5FF]",
};

export function DyslexiaView({ lesson }: DyslexiaViewProps) {
  // Debug logging
  console.log("[DyslexiaView] Rendering with lesson:", lesson ? {
    title: lesson.lessonTitle,
    conceptCount: lesson.keyConcepts?.length,
    summary: lesson.summary?.substring(0, 50) + "..."
  } : "NULL - showing empty state");

  const [overlayTint, setOverlayTint] = useState<OverlayTint>("cream");
  const { speak, isLoading, isPlaying, togglePlayback, stop, currentTime, duration, error } =
    useSpeech();

  const concepts = useMemo(
    () => lesson?.keyConcepts ?? [],
    [lesson?.keyConcepts]
  );
  const narrativeArc =
    lesson?.narrativeArc ??
    lesson?.gamifiedNarrativeScript.map((beat) => beat.narration).join(" ");

  const fullText = useMemo(() => {
    const conceptBlock = concepts
      .map((concept) => `${concept.title}. ${concept.description}.`)
      .join(" ");

    return [lesson?.summary, narrativeArc, conceptBlock].filter(Boolean).join(" ");
  }, [concepts, lesson?.summary, narrativeArc]);

  const words = useMemo(() => fullText.split(/\s+/).filter(Boolean), [fullText]);
  const progressRatio = duration > 0 ? currentTime / duration : 0;
  const activeWordIndex = Math.min(
    words.length - 1,
    Math.max(0, Math.floor(words.length * progressRatio))
  );

  const handlePlay = async () => {
    if (!fullText) {
      return;
    }
    await speak({
      text: fullText,
      voiceName: "en-US-Neural2-F",
      languageCode: "en-US",
    });
  };

  return (
    <section
      className={`space-y-5 rounded-2xl border border-calm-slate/50 p-6 ${
        overlayStyles[overlayTint]
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-calm-navy">Dyslexia Multi-Sensory Layer</h2>
          <p className="mt-1 text-sm text-slate-700">
            Listen and track text with synchronized highlighting.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-calm-slate/30 bg-white p-1">
          {(["cream", "softYellow", "lightBlue"] as OverlayTint[]).map((tint) => (
            <button
              key={tint}
              type="button"
              onClick={() => setOverlayTint(tint)}
              className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
                tint === overlayTint
                  ? "bg-calm-navy text-white"
                  : "bg-transparent text-slate-700 hover:bg-calm-mist"
              }`}
            >
              {tint}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePlay}
          disabled={isLoading || !fullText}
          className="rounded-xl bg-calm-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Generating audio..." : "Play Lesson Audio"}
        </button>
        <button
          type="button"
          onClick={togglePlayback}
          disabled={!fullText}
          className="rounded-xl border border-calm-slate/40 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-calm-mist disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPlaying ? "Pause" : "Resume"}
        </button>
        <button
          type="button"
          onClick={stop}
          disabled={!fullText}
          className="rounded-xl border border-calm-slate/40 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-calm-mist disabled:cursor-not-allowed disabled:opacity-60"
        >
          Stop
        </button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <article
        className="rounded-xl border border-calm-slate/30 bg-white/75 p-5 text-[1.05rem] leading-9 tracking-wide text-slate-800 dyslexia-text"
        aria-live="polite"
      >
        {words.length ? (
          words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className={`mr-1 inline-block rounded px-1 transition-colors duration-150 ${
                index === activeWordIndex ? "bg-amber-200 text-slate-950" : ""
              }`}
            >
              {word}
            </span>
          ))
        ) : (
          <span>Upload lesson content to enable synchronized reading support.</span>
        )}
      </article>

      {concepts.length ? (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-calm-navy">Key Concepts</h3>
          {concepts.map((concept) => (
            <article key={concept.id} className="rounded-xl border border-calm-slate/30 bg-white/80 p-4">
              <p className="font-semibold text-slate-900">{concept.title}</p>
              <p className="mt-1 leading-8 text-slate-700">{concept.description}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
