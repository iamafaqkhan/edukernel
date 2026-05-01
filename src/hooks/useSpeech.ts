"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRequestOptions {
  text: string;
  voiceName?: string;
  languageCode?: string;
}

interface UseSpeechResult {
  isLoading: boolean;
  isPlaying: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  speak: (options: SpeechRequestOptions) => Promise<void>;
  togglePlayback: () => void;
  stop: () => void;
}

export function useSpeech(): UseSpeechResult {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUrlRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const clearRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const releaseAudio = useCallback(() => {
    clearRaf();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  function tickProgress() {
    if (!audioRef.current) {
      return;
    }

    setCurrentTime(audioRef.current.currentTime || 0);
    setDuration(audioRef.current.duration || 0);
    if (!audioRef.current.paused) {
      rafRef.current = requestAnimationFrame(tickProgress);
    }
  }

  const speak = async ({ text, voiceName, languageCode }: SpeechRequestOptions) => {
    setError(null);
    setIsLoading(true);
    releaseAudio();

    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voiceName: voiceName ?? "en-US-Neural2-F",
          languageCode: languageCode ?? "en-US",
        }),
      });

      const payload = (await response.json()) as {
        audioContent?: string;
        error?: string;
      };

      if (!response.ok || !payload.audioContent) {
        throw new Error(payload.error ?? "TTS generation failed.");
      }

      const bytes = Uint8Array.from(atob(payload.audioContent), (char) =>
        char.charCodeAt(0)
      );
      const blob = new Blob([bytes], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      currentUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onplay = () => {
        setIsPlaying(true);
        clearRaf();
        rafRef.current = requestAnimationFrame(tickProgress);
      };
      audio.onpause = () => {
        setIsPlaying(false);
        clearRaf();
      };
      audio.onended = () => {
        setIsPlaying(false);
        clearRaf();
        setCurrentTime(audio.duration || 0);
        setDuration(audio.duration || 0);
      };

      await audio.play();
    } catch (speechError) {
      setError(
        speechError instanceof Error
          ? speechError.message
          : "Unexpected speech playback error."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayback = useCallback(() => {
    if (!audioRef.current) {
      return;
    }
    if (audioRef.current.paused) {
      void audioRef.current.play();
      return;
    }
    audioRef.current.pause();
  }, []);

  const stop = useCallback(() => {
    releaseAudio();
  }, [releaseAudio]);

  useEffect(() => {
    return () => {
      releaseAudio();
    };
  }, [releaseAudio]);

  return {
    isLoading,
    isPlaying,
    error,
    currentTime,
    duration,
    speak,
    togglePlayback,
    stop,
  };
}
