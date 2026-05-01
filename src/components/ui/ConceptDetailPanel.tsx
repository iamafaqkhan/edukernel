"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen, Lightbulb, Quote } from "lucide-react";

import { useLearningStore } from "@/store/useStore";
import type { KeyConcept } from "@/types/lesson";

export function ConceptDetailPanel() {
  // Get active focus concept from store
  const activeFocusConceptId = useLearningStore((state) => state.activeFocusConceptId);
  const setActiveFocus = useLearningStore((state) => state.setActiveFocus);
  const lesson = useLearningStore((state) => state.currentLesson);

  // Find the concept details
  const concept: KeyConcept | null = activeFocusConceptId && lesson
    ? lesson.keyConcepts.find((c) => c.id === activeFocusConceptId) ?? null
    : null;

  // Debug logging
  console.log("[ConceptDetailPanel] Rendering:", {
    activeConceptId: activeFocusConceptId,
    conceptFound: !!concept,
    conceptTitle: concept?.title,
  });

  const handleClose = () => {
    console.log("[ConceptDetailPanel] Closing panel");
    setActiveFocus(null);
  };

  return (
    <AnimatePresence mode="wait">
      {concept ? (
        <motion.aside
          key="panel"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed right-0 top-0 z-40 h-full w-96 border-l bg-white shadow-2xl"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between border-b px-6 py-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <div className="flex items-center gap-2">
              <Lightbulb
                className="h-5 w-5"
                style={{ color: "var(--color-primary)" }}
              />
              <h2
                className="text-lg font-semibold"
                style={{ color: "var(--color-text-primary)" }}
              >
                Concept Details
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
              style={{ color: "var(--color-text-secondary)" }}
              title="Close panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="h-full overflow-y-auto p-6 pb-24">
            {/* Title */}
            <motion.h3
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-2xl font-bold"
              style={{ color: "var(--color-text-primary)" }}
            >
              {concept.title}
            </motion.h3>

            {/* Description / Definition */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="mt-4"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-500" />
                <h4
                  className="text-sm font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Definition
                </h4>
              </div>
              <p
                className="mt-2 text-base leading-relaxed"
                style={{ color: "var(--color-text-primary)" }}
              >
                {concept.description}
              </p>
            </motion.div>

            {/* Key Vocabulary */}
            {concept.keyVocabulary && concept.keyVocabulary.length > 0 && (
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6"
              >
                <h4
                  className="text-sm font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Key Vocabulary
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {concept.keyVocabulary.map((term: string, index: number) => (
                    <span
                      key={index}
                      className="rounded-full px-3 py-1 text-sm"
                      style={{
                        backgroundColor: "var(--color-primary-subtle)",
                        color: "var(--color-primary)",
                      }}
                    >
                      {term}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 3D Position Info */}
            {concept.coordinate && (
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="mt-6"
              >
                <h4
                  className="text-sm font-semibold uppercase tracking-wide"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  3D Position
                </h4>
                <p
                  className="mt-1 text-sm font-mono"
                  style={{ color: "var(--color-text-tertiary)" }}
                >
                  x: {concept.coordinate.x.toFixed(1)}, y:{" "}
                  {concept.coordinate.y.toFixed(1)}, z:{" "}
                  {concept.coordinate.z.toFixed(1)}
                </p>
              </motion.div>
            )}
          </div>
        </motion.aside>
      ) : (
        // Brief summary when no concept selected but panel should show
        activeFocusConceptId && !concept && (
          <motion.div
            key="not-found"
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className="fixed right-0 top-0 z-40 h-full w-96 border-l bg-white p-6 shadow-2xl"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
            }}
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mt-8 text-center">
              <p
                className="text-lg font-medium"
                style={{ color: "var(--color-text-primary)" }}
              >
                Concept not found
              </p>
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Brief summary not found for node ID: {activeFocusConceptId}
              </p>
              <p
                className="mt-4 text-xs"
                style={{ color: "var(--color-text-tertiary)" }}
              >
                This node may be a connector or reference node without detailed information.
              </p>
            </div>
          </motion.div>
        )
      )}
    </AnimatePresence>
  );
}
