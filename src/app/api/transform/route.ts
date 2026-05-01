import { NextResponse } from "next/server";

import type { LessonMasterJson } from "@/types/lesson";

interface TransformRequestBody {
  rawText?: string;
}

// Gemini API response type
interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message: string;
  };
}

/**
 * Sanitize Mermaid syntax to fix common parsing issues
 * - Escapes parentheses in node labels by wrapping in quotes
 * - Fixes other special characters that break Mermaid parsing
 */
function sanitizeMermaidSyntax(mermaidSource: string): string {
  if (!mermaidSource) return mermaidSource;

  // Pattern to match node definitions: ID[Label] or ID(Label) or ID{Label} etc.
  // We need to handle: [], (), {}, [[]], (()), etc.
  const nodePattern = /(\w+)\s*([\[\(\{]+)([^\]\)\}]+)([\]\)\}]+)/g;

  return mermaidSource.replace(nodePattern, (match, id, openBracket, label, closeBracket) => {
    // Check if label contains parentheses or other special chars
    if (label.includes('(') || label.includes(')') || label.includes('[') || label.includes(']')) {
      // Wrap the entire label in quotes to escape special chars
      // Remove any existing quotes first to avoid double-quoting
      const cleanLabel = label.replace(/["']/g, '');
      return `${id}${openBracket}"${cleanLabel}"${closeBracket}`;
    }
    return match;
  });
}

export async function POST(request: Request) {
  try {
    const { rawText }: TransformRequestBody = await request.json();

    console.log("[API /transform] Received raw text:", {
      length: rawText?.length,
      preview: rawText?.substring(0, 100) + "..."
    });

    if (!rawText || !rawText.trim()) {
      console.error("[API /transform] ERROR: Missing rawText");
      return NextResponse.json(
        { error: "Missing required field: rawText" },
        { status: 400 }
      );
    }

    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!geminiApiKey) {
      console.error("[API /transform] ERROR: GEMINI_API_KEY not configured");
      return NextResponse.json(
        { error: "Server configuration error: GEMINI_API_KEY not set" },
        { status: 500 }
      );
    }

    // Explicit prompt that instructs Gemini to extract from THIS specific text
    const prompt = `You are an expert educational content transformer. Your task is to analyze the following text and extract concepts, create a logic map, and generate a 3D learning environment specifically based SOLELY on this provided content:

USER INPUT TEXT TO ANALYZE:
"""
${rawText}
"""

Instructions:
1. Extract 3-6 key concepts from this text ONLY - do not add external knowledge
2. Create 3D coordinates for each concept (x, y, z between -10 and 10)
3. Generate a Mermaid flowchart showing the logical flow
4. Create a gamified narrative with discovery beats
5. Describe a 3D environment theme that matches the content

Return ONLY valid JSON matching this exact structure:
{
  "lessonTitle": "string",
  "summary": "string (max 200 chars)",
  "keyConcepts": [
    {
      "id": "concept-1",
      "title": "string",
      "description": "string",
      "keyVocabulary": ["word1", "word2"],
      "coordinate": {"x": number, "y": number, "z": number},
      "discoveryRadius": number (1-3),
      "cameraOffset": {"x": 0, "y": 2, "z": 5},
      "zoneGroup": "string",
      "difficulty": number (1-5)
    }
  ],
  "mermaidLogicMap": "graph TD\\nA[Start] --> B[Concept]",
  "gamifiedNarrativeScript": [
    {
      "id": "beat-1",
      "sceneTitle": "string",
      "narration": "string",
      "challengePrompt": "string",
      "rewardHint": "string",
      "triggerConceptId": "concept-1",
      "prerequisiteBeatIds": [],
      "reward": {"type": "token", "label": "string", "value": 1}
    }
  ],
  "narrativeArc": "string describing the journey",
  "environment": {
    "bounds": {"min": {"x": -10, "y": -2, "z": -10}, "max": {"x": 10, "y": 10, "z": 10}},
    "spawnPoint": {"x": 0, "y": 0, "z": 5},
    "theme": "nebula" | "forest" | "cyberspace"
  }
}`;

    console.log("[API /transform] Calling Gemini API...");

    // Call Gemini 1.5 Flash API
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.json().catch(() => ({}));
      console.error("[API /transform] Gemini API error:", errorData);
      return NextResponse.json(
        { error: `Gemini API error: ${errorData.error?.message || geminiResponse.statusText}` },
        { status: 502 }
      );
    }

    const geminiData: GeminiResponse = await geminiResponse.json();
    
    console.log("[API /transform] Gemini response received:", {
      hasCandidates: !!geminiData.candidates?.length,
      candidateCount: geminiData.candidates?.length
    });

    // Extract the JSON from Gemini's response
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      console.error("[API /transform] No content in Gemini response");
      return NextResponse.json(
        { error: "AI returned empty response" },
        { status: 502 }
      );
    }

    // Parse the JSON response
    let transformedLesson: LessonMasterJson;
    try {
      // Clean up the response - remove markdown code blocks if present
      const cleanedText = generatedText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      
      transformedLesson = JSON.parse(cleanedText) as LessonMasterJson;
      
      console.log("[API /transform] Parsed lesson:", {
        title: transformedLesson.lessonTitle,
        conceptCount: transformedLesson.keyConcepts?.length,
        hasMermaid: !!transformedLesson.mermaidLogicMap,
        hasEnvironment: !!transformedLesson.environment
      });
    } catch (parseError) {
      console.error("[API /transform] JSON parse error:", parseError);
      console.error("[API /transform] Raw response:", generatedText.substring(0, 500));
      return NextResponse.json(
        { error: "AI returned invalid JSON format" },
        { status: 502 }
      );
    }

    // Check if concepts exist
    if (!transformedLesson.keyConcepts || transformedLesson.keyConcepts.length === 0) {
      console.error("[API /transform] No concepts generated");
      return NextResponse.json(
        { error: "AI failed to generate concepts from the text" },
        { status: 502 }
      );
    }

    // Sanitize Mermaid diagram - escape parentheses in node labels
    if (transformedLesson.mermaidLogicMap) {
      transformedLesson.mermaidLogicMap = sanitizeMermaidSyntax(transformedLesson.mermaidLogicMap);
    }

    console.log("[API /transform] SUCCESS - Returning transformed lesson");

    return NextResponse.json({
      model: "gemini-2.5-flash",
      sourceLength: rawText.length,
      transformedLesson,
    });
    
  } catch (error) {
    console.error("[API /transform] Unexpected error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error during transformation" },
      { status: 500 }
    );
  }
}
