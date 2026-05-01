import { GoogleGenAI } from "@google/genai";

import type { LessonMasterJson } from "@/types/lesson";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

export const genai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp: number;
}

export interface TutorContext {
  lesson: LessonMasterJson;
  currentMode: "AdhdQuest" | "AutismMap" | "DyslexiaView";
  discoveredConceptIds: string[];
  unlockedConceptIds: string[];
  activeFocusConceptId: string | null;
}

function buildSystemPrompt(context: TutorContext): string {
  const { lesson, currentMode, discoveredConceptIds, unlockedConceptIds, activeFocusConceptId } = context;

  const activeConcept = activeFocusConceptId
    ? lesson.keyConcepts.find((c) => c.id === activeFocusConceptId)
    : null;

  return `You are Edu-Kernel AI Tutor, an adaptive learning assistant that personalizes explanations based on the user's neurodivergent learning mode.

LESSON CONTEXT:
Title: ${lesson.lessonTitle}
Summary: ${lesson.summary}

CURRENT LEARNING MODE: ${currentMode}
${currentMode === "AdhdQuest" ? "User prefers high-energy, gamified, spatial learning with kinesthetic elements. Keep responses concise, visual, and engaging. Use emojis and action-oriented language." : ""}
${currentMode === "AutismMap" ? "User prefers structured, logical, detail-oriented learning with clear hierarchies. Provide comprehensive information with explicit relationships between concepts." : ""}
${currentMode === "DyslexiaView" ? "User prefers multi-sensory, audio-supported, dyslexia-friendly content. Keep sentences short, use clear formatting, and emphasize phonetic connections." : ""}

PROGRESS CONTEXT:
Total Concepts: ${lesson.keyConcepts.length}
Discovered: ${discoveredConceptIds.length} concepts (${discoveredConceptIds.join(", ")})
Unlocked: ${unlockedConceptIds.length} concepts (${unlockedConceptIds.join(", ")})
${activeConcept ? `Currently Focused: ${activeConcept.title} - ${activeConcept.description}` : ""}

AVAILABLE CONCEPTS:
${lesson.keyConcepts.map((c) => `- ${c.title}: ${c.description} (Zone: ${c.zoneGroup || "N/A"}, Difficulty: ${c.difficulty || "N/A"})`).join("\n")}

GUIDELINES:
1. Reference specific concepts from the lesson when answering
2. Adapt tone to the current learning mode
3. If asked for analogies, make them relevant to the lesson content
4. For summaries, highlight the concepts the user has already discovered vs. undiscovered
5. Be encouraging but not patronizing
6. If asked about "mastery", calculate based on unlocked vs total concepts
7. Always ground responses in the actual lesson content provided above`;
}

export async function sendMessageToTutor(
  message: string,
  context: TutorContext,
  history: ChatMessage[] = []
): Promise<string> {
  if (!genai) {
    return "AI Tutor is currently unavailable. Please check your API key configuration.";
  }

  const systemPrompt = buildSystemPrompt(context);

  const contents = [
    { role: "user" as const, parts: [{ text: systemPrompt }] },
    { role: "model" as const, parts: [{ text: "Understood. I'm ready to help with your lesson." }] },
    ...history.flatMap((msg) => [
      { role: msg.role, parts: [{ text: msg.content }] },
    ]),
    { role: "user" as const, parts: [{ text: message }] },
  ];

  try {
    const response = await genai.models.generateContent({
      model: "gemini-1.5-flash",
      contents,
    });

    return response.text || "I'm not sure how to respond to that. Could you rephrase?";
  } catch (error) {
    console.error("Gemini API error:", error);
    return "Sorry, I encountered an error processing your request. Please try again.";
  }
}

export async function generateAnalogy(
  conceptTitle: string,
  analogyType: "minecraft" | "cooking" | "sports" | "music" | "gaming",
  context: TutorContext
): Promise<string> {
  if (!genai) {
    return `${conceptTitle} is like building with blocks - each piece connects to make something bigger.`;
  }

  const prompts: Record<string, string> = {
    minecraft: `Explain "${conceptTitle}" from the lesson "${context.lesson.lessonTitle}" using a Minecraft analogy. Make it specific: reference crafting, building, redstone, biomes, or mobs as appropriate to the concept. Keep it under 3 sentences.`,
    cooking: `Explain "${conceptTitle}" from the lesson "${context.lesson.lessonTitle}" using a cooking/chef analogy. Reference recipes, ingredients, techniques, or kitchen tools. Keep it under 3 sentences.`,
    sports: `Explain "${conceptTitle}" from the lesson "${context.lesson.lessonTitle}" using a sports analogy. Reference teams, strategies, training, or game mechanics. Keep it under 3 sentences.`,
    music: `Explain "${conceptTitle}" from the lesson "${context.lesson.lessonTitle}" using a music analogy. Reference instruments, rhythm, composition, or genres. Keep it under 3 sentences.`,
    gaming: `Explain "${conceptTitle}" from the lesson "${context.lesson.lessonTitle}" using a video game analogy (not Minecraft). Reference quests, leveling up, skills, or game mechanics. Keep it under 3 sentences.`,
  };

  try {
    const response = await genai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: "user", parts: [{ text: prompts[analogyType] }] }],
    });

    return response.text || "This concept is like the foundation of a great build - essential for everything that comes after.";
  } catch (error) {
    console.error("Analogy generation error:", error);
    return "Think of this concept like a crafting recipe - you need all the right ingredients in the right order.";
  }
}

export async function summarizeProgress(context: TutorContext): Promise<string> {
  if (!genai) {
    const percent = Math.round(
      (context.unlockedConceptIds.length / context.lesson.keyConcepts.length) * 100
    );
    return `You've unlocked ${context.unlockedConceptIds.length} of ${context.lesson.keyConcepts.length} concepts (${percent}% mastery). Keep exploring!`;
  }

  const prompt = `Summarize the user's learning progress in 3 bullet points. Be encouraging but honest about what's left to discover.

Lesson: ${context.lesson.lessonTitle}
Progress: ${context.unlockedConceptIds.length}/${context.lesson.keyConcepts.length} concepts unlocked
Discovered: ${context.discoveredConceptIds.length} concepts found
Current Mode: ${context.currentMode}

Available concepts: ${context.lesson.keyConcepts.map((c) => c.title).join(", ")}
Unlocked: ${context.unlockedConceptIds.join(", ") || "None yet"}

Format as 3 concise bullet points suitable for a progress dashboard.`;

  try {
    const response = await genai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    return response.text || "Keep exploring to unlock all concepts!";
  } catch (error) {
    console.error("Progress summary error:", error);
    return "You're making great progress! Continue exploring the 3D space to discover more concepts.";
  }
}
