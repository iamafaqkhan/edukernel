"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import mermaid from "mermaid";

import type { LessonMasterJson } from "@/types/lesson";
import { useLearningStore } from "@/store/useStore";
import { ConceptDetailPanel } from "@/components/ui/ConceptDetailPanel";

interface AutismMapProps {
  lesson: LessonMasterJson | null;
}

export function AutismMap({ lesson }: AutismMapProps) {
  // Debug logging
  console.log("[AutismMap] Rendering with lesson:", lesson ? {
    title: lesson.lessonTitle,
    conceptCount: lesson.keyConcepts?.length,
    hasMermaid: !!lesson.mermaidLogicMap
  } : "NULL - using default");

  const mapRef = useRef<HTMLDivElement>(null);
  const renderErrorRef = useRef<HTMLDivElement>(null);
  const hasRenderedRef = useRef(false);
  const lastSourceRef = useRef<string>("");
  
  // Use Zustand store for selected concept (bridge to other components)
  const activeFocusConceptId = useLearningStore((state) => state.activeFocusConceptId);
  const setActiveFocus = useLearningStore((state) => state.setActiveFocus);

  const [renderError, setRenderError] = useState<string | null>(null);

  const mermaidSource = lesson?.mermaidLogicMap ?? "graph TD\n  A[Upload Lesson] --> B[See Logic Map]";

  // Handle node click - extract concept ID and set in store
  const handleNodeClick = useCallback((nodeLabel: string) => {
    console.log("[AutismMap] Node clicked:", { nodeLabel });
    
    if (!lesson?.keyConcepts.length) {
      console.warn("[AutismMap] No concepts available to match");
      return;
    }

    // Try to find matching concept by title or ID
    const normalizedLabel = nodeLabel.trim().toLowerCase();
    const matchedConcept = lesson.keyConcepts.find((concept) => {
      const titleMatch = concept.title.trim().toLowerCase() === normalizedLabel;
      const idMatch = concept.id.trim().toLowerCase() === normalizedLabel;
      return titleMatch || idMatch;
    });

    if (matchedConcept) {
      console.log("[AutismMap] Found matching concept:", matchedConcept.id);
      setActiveFocus(matchedConcept.id);
    } else {
      console.warn("[AutismMap] No concept found for node:", nodeLabel);
      setActiveFocus(nodeLabel);
    }
  }, [lesson, setActiveFocus]);

  // RENDER LOCKING: Only render when mermaidSource actually changes
  useEffect(() => {
    // Skip if already rendered this exact source
    if (hasRenderedRef.current && lastSourceRef.current === mermaidSource) {
      console.log("[AutismMap] Skipping render - same source");
      return;
    }

    let isMounted = true;

    const renderMap = async () => {
      if (!mapRef.current) return;

      console.log("[AutismMap] Rendering mermaid diagram (source changed)...");
      setRenderError(null);

      // Initialize mermaid once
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

        if (!isMounted || !mapRef.current) return;

        // Set the SVG content ONCE
        mapRef.current.innerHTML = svg;
        lastSourceRef.current = mermaidSource;
        hasRenderedRef.current = true;

        // Apply CSS classes for styling without transitions
        const svgElement = mapRef.current.querySelector("svg");
        if (svgElement) {
          svgElement.style.transition = "none";
          svgElement.setAttribute("preserveAspectRatio", "xMidYMid meet");
        }

        // Pointer events: disable on edges, enable on nodes only
        const edges = mapRef.current.querySelectorAll(".edgePath, .edgeLabel, path[marker-end]");
        edges.forEach(edge => {
          (edge as HTMLElement).style.pointerEvents = "none";
        });

        // Attach event listeners to nodes
        const nodes = Array.from(
          mapRef.current.querySelectorAll<SVGGElement>("g.node, .node")
        );

        console.log(`[AutismMap] Attached listeners to ${nodes.length} nodes`);

        nodes.forEach((node) => {
          // Static styling - no animations that cause jitter
          node.style.cursor = "pointer";
          node.style.transition = "none"; // Disable CSS transitions on SVG
          
          // Extract node label
          const label =
            node.querySelector("span")?.textContent?.trim() ||
            node.querySelector("text")?.textContent?.trim() ||
            node.getAttribute("id") ||
            "";

          // Store label on node for later lookup
          node.setAttribute("data-label", label);

          // Click handler with stopPropagation
          const clickHandler = (e: Event) => {
            e.stopPropagation();
            e.preventDefault();
            console.log(`[AutismMap] Clicked: "${label}"`);
            
            // NON-DESTRUCTIVE: Apply selection via CSS class only
            nodes.forEach(n => {
              n.classList.remove("selected-node");
              n.style.filter = "none";
            });
            node.classList.add("selected-node");
            node.style.filter = "drop-shadow(0 0 8px rgba(59, 130, 246, 0.8))";
            
            handleNodeClick(label);
          };

          // Hover handlers - transform only, no re-render
          const mouseEnterHandler = () => {
            if (!node.classList.contains("selected-node")) {
              node.style.transform = "scale(1.05)";
              node.style.filter = "drop-shadow(0 2px 4px rgba(0,0,0,0.15))";
            }
          };

          const mouseLeaveHandler = () => {
            if (!node.classList.contains("selected-node")) {
              node.style.transform = "scale(1)";
              node.style.filter = "none";
            }
          };

          node.addEventListener("click", clickHandler);
          node.addEventListener("mouseenter", mouseEnterHandler);
          node.addEventListener("mouseleave", mouseLeaveHandler);
        });

      } catch (error) {
        console.error("[AutismMap] Mermaid render error:", error);
        if (isMounted) {
          setRenderError("The logic map could not be rendered.");
        }
      }
    };

    void renderMap();

    return () => {
      isMounted = false;
    };
  }, [mermaidSource, handleNodeClick]); // STRICT: only re-render when source changes

  // NON-DESTRUCTIVE selection update: Only updates CSS, doesn't re-render SVG
  useEffect(() => {
    if (!mapRef.current || !hasRenderedRef.current) return;

    console.log("[AutismMap] Updating selection state (no re-render)");

    const nodes = mapRef.current.querySelectorAll<SVGGElement>("g.node, .node");
    
    nodes.forEach((node) => {
      const label = node.getAttribute("data-label") || "";
      const isSelected = activeFocusConceptId && 
        (label.toLowerCase() === activeFocusConceptId.toLowerCase() ||
         lesson?.keyConcepts.some(c => 
           c.id === activeFocusConceptId && 
           c.title.toLowerCase() === label.toLowerCase()
         ));

      if (isSelected) {
        node.classList.add("selected-node");
        node.style.filter = "drop-shadow(0 0 8px rgba(59, 130, 246, 0.8))";
        node.style.stroke = "#3b82f6";
      } else {
        node.classList.remove("selected-node");
        node.style.filter = "none";
        node.style.stroke = "";
      }
    });
  }, [activeFocusConceptId, lesson]); // This effect only updates CSS, no re-render

  return (
    <section className="relative space-y-5 rounded-2xl border border-slate-400/50 bg-slate-100 p-6 text-slate-800">
      {/* Concept Detail Panel - Slides in from right */}
      <ConceptDetailPanel />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Autism Logic Layer</h2>
          <p className="text-sm text-slate-700">
            Big-picture map first, then focused concept details. Click any node to explore.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeFocusConceptId && (
            <button
              type="button"
              onClick={() => setActiveFocus(null)}
              className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm text-slate-700 transition-colors hover:bg-slate-300"
            >
              Clear Selection
            </button>
          )}
        </div>
      </div>

      {/* Mermaid Diagram Container - Fixed dimensions to prevent jitter */}
      <div 
        className="rounded-2xl border border-slate-400/50 bg-slate-50 p-4"
        style={{ minHeight: "400px", minWidth: "100%" }}
      >
        {renderError ? (
          <div className="text-sm text-red-700">{renderError}</div>
        ) : (
          <div 
            ref={mapRef} 
            className="h-full w-full overflow-x-auto"
            style={{ 
              minHeight: "360px",
              cursor: "default",
            }}
          >
            {/* SVG will be injected here by mermaid */}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="rounded bg-blue-100 px-2 py-1 text-blue-700">Tip</span>
        <span>Click nodes to view details. Selection does not reload the map.</span>
      </div>
    </section>
  );
}
