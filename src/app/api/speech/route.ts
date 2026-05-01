import { NextResponse } from "next/server";

interface SpeechRequestBody {
  text?: string;
  voiceName?: string;
  languageCode?: string;
}

export async function POST(request: Request) {
  try {
    const { text, voiceName, languageCode }: SpeechRequestBody =
      await request.json();

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Missing required field: text" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing GOOGLE_CLOUD_TTS_API_KEY environment variable." },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: languageCode ?? "en-US",
            name: voiceName ?? "en-US-Neural2-F",
          },
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: 0.92,
            pitch: 0,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorPayload = await response.text();
      return NextResponse.json(
        {
          error: "Google TTS request failed.",
          details: errorPayload,
        },
        { status: response.status }
      );
    }

    const payload = (await response.json()) as { audioContent?: string };
    if (!payload.audioContent) {
      return NextResponse.json(
        { error: "No audio content returned from Google TTS." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      audioContent: payload.audioContent,
      mimeType: "audio/mpeg",
      voiceName: voiceName ?? "en-US-Neural2-F",
      languageCode: languageCode ?? "en-US",
    });
  } catch (error) {
    console.error("Speech route failed:", error);
    return NextResponse.json(
      { error: "Invalid request body or server error." },
      { status: 500 }
    );
  }
}
