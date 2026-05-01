"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

import type { LessonMasterJson } from "@/types/lesson";

interface AutismMapProps {
  lesson: LessonMasterJson | null;
}

type ViewMode = "overview" | "focus";

export function AutismMap({ lesson }: AutismMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedNodeLabel, setSelectedNodeLabel] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("overview");
  const [renderError, setRenderError] = useState<string | null>(null);

  const mermaidSource = lesson?.mermaidLogicMap ?? "graph TD\n  A[Upload Lesson] --> B[See Logic Map]";

  const selectedConcept = !lesson?.keyConcepts.length || !selectedNodeLabel
    ? null
    : lesson.keyConcepts.find((concept) => {
        const normalized = selectedNodeLabel.trim().toLowerCase();
        return (
          concept.title.trim().toLowerCase() === normalized ||
          concept.id.trim().toLowerCase() === normalized
        );
      }) ?? null;

  useEffect(() => {
    let isMounted = true;

    const renderMap = async () => {
      if (!mapRef.current) {
        return;
      }

      setRenderError(null);

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "loose",
        theme: "base",
        themeVariables: {
          background: "#f8fafc",
          primaryColor: "#dbeafe",
          primaryTextColor: "#1e293b",
          primaryBorderColor: "#64748b",
          lineColor: "#64748b",
          secondaryColor: "#e2e8f0",
          tertiaryColor: "#f1f5f9",
        },
        flowchart: {
          curve: "basis",
          useMaxWidth: true,
          htmlLabels: false,
        },
      });

      try {
        await mermaid.parse(mermaidSource);
        const renderId = `autism-map-${Date.now()}`;
        const { svg } = await mermaid.render(renderId, mermaidSource);

        if (!isMounted || !mapRef.current) {
          return;
        }

        mapRef.current.innerHTML = svg;
        const nodes = Array.from(
          mapRef.current.querySelectorAll<SVGGElement>("g.node")
        );

        for (const node of nodes) {
          node.style.cursor = "pointer";

          const label =
            node.querySelector("span")?.textContent?.trim() ||
            node.querySelector("text")?.textContent?.trim() ||
            node.id;

          node.onclick = () => {
            setSelectedNodeLabel(label);
            setViewMode("focus");
          };

          const shouldDim =
            viewMode === "focus" &&
            selectedNodeLabel &&
            label.toLowerCase() !== selectedNodeLabel.toLowerCase();

          node.style.opacity = shouldDim ? "0.32" : "1";
          node.style.transition = "opacity 180ms ease-out";
        }
      } catch {
        if (isMounted) {
          setRenderError(
            "The logic map could not be rendered. Please provide Mermaid-compatible syntax."
          );
        }
      }
    };

    void renderMap();

    return () => {
      isMounted = false;
    };
  }, [mermaidSource, selectedNodeLabel, viewMode]);

  return (
    <section className="space-y-5 rounded-2xl border border-slate-400/50 bg-slate-100 p-6 text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Autism Logic Layer</h2>
          <p className="text-sm text-slate-700">
            Big-picture map first, then focused concept details.
          </p>
        </div>
        <div className="flex gap-2 rounded-xl border border-slate-400/50 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setViewMode("overview")}
            className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
              viewMode === "overview"
                ? "bg-slate-700 text-slate-50"
                : "text-slate-700 hover:bg-slate-200"
            }`}
          >
            Birds-eye View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("focus")}
            className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
              viewMode === "focus"
                ? "bg-slate-700 text-slate-50"
                : "text-slate-700 hover:bg-slate-200"
            }`}
            disabled={!selectedNodeLabel}
          >
            Focused Branch
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-slate-400/50 bg-slate-50 p-4">
          {renderError ? (
            <p className="text-sm text-red-700">{renderError}</p>
          ) : (
            <div ref={mapRef} className="min-h-72 overflow-x-auto" />
          )}
        </div>

        <aside className="rounded-2xl border border-slate-400/50 bg-[#f8fafc] p-4">
          <h3 className="text-lg font-semibold text-slate-900">Concept Detail</h3>
          {selectedConcept ? (
            <div className="mt-3 space-y-3">
              <p className="font-medium text-slate-800">{selectedConcept.title}</p>
              <p className="text-sm leading-relaxed text-slate-700">
                {selectedConcept.description}
              </p>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Key Vocabulary
                </p>
                <ul className="mt-2 space-y-1 text-sm text-slate-700">
                  {(selectedConcept.keyVocabulary ?? []).map((term) => (
                    <li key={term}>- {term}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Select a node to inspect its full description and vocabulary.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
