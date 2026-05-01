"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { useLearningStore } from "@/store/useStore";
import { sendMessageToTutor, generateAnalogy, summarizeProgress, type ChatMessage, type TutorContext } from "@/lib/gemini";

interface QuickPrompt {
  id: string;
  label: string;
  icon: string;
  action: () => string;
}

export function AiTutor() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analogyType, setAnalogyType] = useState<"minecraft" | "cooking" | "sports" | "music" | "gaming">("minecraft");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentLesson = useLearningStore((state) => state.currentLesson);
  const activeMode = useLearningStore((state) => state.activeMode);
  const discoveredConceptIds = useLearningStore((state) => state.discoveredConceptIds);
  const unlockedConceptIds = useLearningStore((state) => state.unlockedConceptIds);
  const activeFocusConceptId = useLearningStore((state) => state.activeFocusConceptId);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const getTutorContext = useCallback((): TutorContext | null => {
    if (!currentLesson) return null;
    return {
      lesson: currentLesson,
      currentMode: activeMode,
      discoveredConceptIds,
      unlockedConceptIds,
      activeFocusConceptId,
    };
  }, [currentLesson, activeMode, discoveredConceptIds, unlockedConceptIds, activeFocusConceptId]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    const context = getTutorContext();
    if (!context) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content: "Please upload a lesson first so I can help you with specific content!",
          timestamp: Date.now(),
        },
      ]);
      setIsLoading(false);
      return;
    }

    const response = await sendMessageToTutor(userMessage.content, context, messages);

    setMessages((prev) => [
      ...prev,
      {
        role: "model",
        content: response,
        timestamp: Date.now(),
      },
    ]);
    setIsLoading(false);
  };

  const handleQuickAction = async (prompt: string) => {
    if (isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: prompt,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const context = getTutorContext();
    if (!context) {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          content: "Please upload a lesson first so I can help you with specific content!",
          timestamp: Date.now(),
        },
      ]);
      setIsLoading(false);
      return;
    }

    let response: string;

    if (prompt.toLowerCase().includes("analogy")) {
      const activeConcept = activeFocusConceptId
        ? currentLesson?.keyConcepts.find((c) => c.id === activeFocusConceptId)
        : null;
      if (activeConcept) {
        response = await generateAnalogy(activeConcept.title, analogyType, context);
      } else {
        response = "Please click on a concept first, then I can give you a specific analogy!";
      }
    } else if (prompt.toLowerCase().includes("summary") || prompt.toLowerCase().includes("progress")) {
      response = await summarizeProgress(context);
    } else {
      response = await sendMessageToTutor(prompt, context, messages);
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "model",
        content: response,
        timestamp: Date.now(),
      },
    ]);
    setIsLoading(false);
  };

  const quickPrompts: QuickPrompt[] = [
    {
      id: "analogy",
      label: "Minecraft Analogy",
      icon: "⛏️",
      action: () => `Can you explain this using a ${analogyType} analogy?`,
    },
    {
      id: "summarize",
      label: "Summarize Progress",
      icon: "📊",
      action: () => "Summarize my learning progress in 3 bullet points",
    },
    {
      id: "explain",
      label: "Explain Simply",
      icon: "💡",
      action: () => "Can you explain the focused concept in simpler terms?",
    },
  ];

  const analogyTypes: { id: typeof analogyType; icon: string; label: string }[] = [
    { id: "minecraft", icon: "⛏️", label: "Minecraft" },
    { id: "cooking", icon: "👨‍🍳", label: "Cooking" },
    { id: "sports", icon: "⚽", label: "Sports" },
    { id: "music", icon: "🎵", label: "Music" },
    { id: "gaming", icon: "🎮", label: "Gaming" },
  ];

  if (!currentLesson) return null;

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-shadow hover:shadow-2xl"
        style={{
          backgroundColor: "var(--color-primary)",
          color: "var(--color-text-inverse)",
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        aria-label="Open AI Tutor"
      >
        <motion.span
          className="text-2xl"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {isOpen ? "✕" : "🤖"}
        </motion.span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-96 overflow-hidden rounded-2xl shadow-2xl"
            style={{
              backgroundColor: "var(--color-surface)",
              border: `1px solid var(--color-border)`,
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between border-b p-4"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: "var(--color-primary-subtle)" }}
                >
                  <span className="text-xl">🎓</span>
                </div>
                <div>
                  <h3
                    className="font-semibold"
                    style={{ color: "var(--color-text-primary)" }}
                  >
                    AI Tutor
                  </h3>
                  <p className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    Powered by Gemini 1.5 Flash
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 transition-colors hover:bg-black/5"
                style={{ color: "var(--color-text-secondary)" }}
              >
                ✕
              </button>
            </div>

            {/* Analogy Type Selector */}
            <div
              className="flex gap-2 overflow-x-auto border-b p-3"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface-elevated)",
              }}
            >
              {analogyTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setAnalogyType(type.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors ${
                    analogyType === type.id ? "ring-1 ring-[var(--color-primary)]" : ""
                  }`}
                  style={{
                    backgroundColor:
                      analogyType === type.id
                        ? "var(--color-primary-subtle)"
                        : "var(--color-surface)",
                    color:
                      analogyType === type.id
                        ? "var(--color-primary)"
                        : "var(--color-text-secondary)",
                  }}
                >
                  <span>{type.icon}</span>
                  <span>{type.label}</span>
                </button>
              ))}
            </div>

            {/* Messages */}
            <div
              className="h-80 space-y-4 overflow-y-auto p-4"
              style={{ backgroundColor: "var(--color-surface)" }}
            >
              {messages.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center space-y-3 text-center">
                  <span className="text-4xl">🤖</span>
                  <p
                    className="text-sm"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Hi! I&apos;m your AI learning assistant.
                  </p>
                  <p
                    className="max-w-[200px] text-xs"
                    style={{ color: "var(--color-text-tertiary)" }}
                  >
                    Ask me anything about your lesson or use the quick actions below!
                  </p>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                      msg.role === "user" ? "rounded-br-md" : "rounded-bl-md"
                    }`}
                    style={{
                      backgroundColor:
                        msg.role === "user"
                          ? "var(--color-primary)"
                          : "var(--color-surface-elevated)",
                      color:
                        msg.role === "user"
                          ? "var(--color-text-inverse)"
                          : "var(--color-text-primary)",
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div
                    className="flex items-center gap-2 rounded-2xl rounded-bl-md p-3"
                    style={{
                      backgroundColor: "var(--color-surface-elevated)",
                    }}
                  >
                    <div className="flex gap-1">
                      <motion.div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-text-tertiary)" }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                      />
                      <motion.div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-text-tertiary)" }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                      />
                      <motion.div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--color-text-tertiary)" }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div
              className="flex gap-2 overflow-x-auto border-t p-3"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface-elevated)",
              }}
            >
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  onClick={() => handleQuickAction(prompt.action())}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: "var(--color-primary-subtle)",
                    color: "var(--color-primary)",
                  }}
                >
                  <span>{prompt.icon}</span>
                  <span>{prompt.label}</span>
                </button>
              ))}
            </div>

            {/* Input */}
            <div
              className="flex gap-2 border-t p-3"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-surface-elevated)",
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about your lesson..."
                className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: "var(--color-surface)",
                  color: "var(--color-text-primary)",
                  border: `1px solid var(--color-border)`,
                }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="rounded-lg px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-text-inverse)",
                }}
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
