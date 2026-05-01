import { NextResponse } from "next/server";

import type { LessonMasterJson } from "@/types/lesson";

interface TransformRequestBody {
  rawText?: string;
}

export async function POST(request: Request) {
  try {
    const { rawText }: TransformRequestBody = await request.json();

    if (!rawText || !rawText.trim()) {
      return NextResponse.json(
        { error: "Missing required field: rawText" },
        { status: 400 }
      );
    }

    const geminiApiKey = process.env.GEMINI_API_KEY;
    const googleTtsApiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY;

    if (!geminiApiKey || !googleTtsApiKey) {
      return NextResponse.json(
        {
          error:
            "Missing API keys. Set GEMINI_API_KEY and GOOGLE_CLOUD_TTS_API_KEY.",
        },
        { status: 500 }
      );
    }

    // Placeholder transform contract; replace with Gemini 1.5 Flash call.
    const transformedLesson: LessonMasterJson = {
      lessonTitle: "Foundations of Neural Learning",
      summary:
        "An adaptive primer generated from the uploaded source text to support multiple cognitive pathways.",
      keyConcepts: [
        {
          id: "concept-1",
          title: "Neuroplasticity",
          description: "The brain can reorganize itself by forming new neural pathways.",
          keyVocabulary: ["adaptation", "pathways", "practice"],
          coordinate: { x: -3, y: 1, z: -2 },
          discoveryRadius: 2,
          cameraOffset: { x: 0, y: 2, z: 5 },
          zoneGroup: "Memory Lab",
          difficulty: 2,
        },
        {
          id: "concept-2",
          title: "Active Recall",
          description: "Deliberate retrieval boosts long-term memory retention.",
          keyVocabulary: ["retrieval", "memory", "repetition"],
          coordinate: { x: 3, y: 0, z: 1 },
          discoveryRadius: 2,
          cameraOffset: { x: 0, y: 2, z: 5 },
          zoneGroup: "Memory Lab",
          difficulty: 3,
        },
        {
          id: "concept-3",
          title: "Spaced Repetition",
          description: "Learning is more efficient when study sessions are spaced out over time.",
          keyVocabulary: ["intervals", "forgetting curve", "retention"],
          coordinate: { x: 0, y: 2, z: -4 },
          discoveryRadius: 2.5,
          cameraOffset: { x: 0, y: 2, z: 6 },
          zoneGroup: "Time Chamber",
          difficulty: 2,
        },
      ],
      mermaidLogicMap:
        "graph TD\n  START[Lesson Start] --> N1[Neuroplasticity]\n  N1 --> N2[Active Recall]\n  N2 --> N3[Spaced Repetition]\n  N3 --> END[Reward + Reflection]",
      gamifiedNarrativeScript: [
        {
          id: "beat-1",
          sceneTitle: "Launch Sequence",
          narration: "You enter the Memory Lab and activate your learning core.",
          challengePrompt: "Identify one concept you can explain in your own words.",
          rewardHint: "Unlock a focus streak token.",
          triggerConceptId: "concept-1",
          reward: { type: "token", label: "Focus Streak", value: 1 },
        },
        {
          id: "beat-2",
          sceneTitle: "Skill Quest",
          narration: "A new challenge appears to test your retrieval speed.",
          challengePrompt: "Connect the concept to one real-world example.",
          rewardHint: "Gain a confidence multiplier.",
          triggerConceptId: "concept-2",
          prerequisiteBeatIds: ["beat-1"],
          reward: { type: "multiplier", label: "Confidence Boost", value: 2 },
        },
      ],
      narrativeArc:
        "You enter the Memory Lab, connect Neuroplasticity with Active Recall, and complete a challenge to earn reflective rewards.",
      environment: {
        bounds: {
          min: { x: -10, y: -2, z: -10 },
          max: { x: 10, y: 10, z: 10 },
        },
        spawnPoint: { x: 0, y: 0, z: 5 },
        theme: "nebula",
      },
    };

    return NextResponse.json({
      model: "gemini-1.5-flash-placeholder",
      sourceLength: rawText.length,
      transformedLesson,
    });
  } catch (error) {
    console.error("Transform route failed:", error);
    return NextResponse.json(
      { error: "Invalid request body or server error." },
      { status: 500 }
    );
  }
}
