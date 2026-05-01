import { createClient } from "@supabase/supabase-js";

export interface UserSession {
  id: string;
  user_id: string;
  current_lesson_id: string | null;
  active_mode: "AdhdQuest" | "AutismMap" | "DyslexiaView";
  discovered_concept_ids: string[];
  unlocked_concept_ids: string[];
  completed_beat_ids: string[];
  rewards_inventory: Array<{
    type: "token" | "streak" | "multiplier" | "unlock";
    label: string;
    value: number;
  }>;
  theme_preference: "calm" | "vivid" | "focus";
  created_at: string;
  updated_at: string;
}

export interface UploadedTextbook {
  id: string;
  user_id: string;
  title: string;
  raw_text: string;
  master_json: unknown;
  created_at: string;
}

export interface LearningPreferences {
  id: string;
  user_id: string;
  adhd_settings: {
    kineticIntensity: number;
    soundEnabled: boolean;
    particleDensity: "low" | "medium" | "high";
  };
  autism_settings: {
    detailLevel: "overview" | "standard" | "deep";
    colorCoding: boolean;
    logicMapZoom: number;
  };
  dyslexia_settings: {
    fontFamily: "opendyslexic" | "system";
    lineSpacing: "compact" | "normal" | "relaxed";
    overlayTint: "cream" | "softYellow" | "lightBlue";
    readingSpeed: number;
  };
  updated_at: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

export async function loadUserSession(userId: string): Promise<UserSession | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("user_sessions")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Failed to load user session:", error);
    return null;
  }

  return data as UserSession;
}

export async function saveUserSession(
  session: Omit<UserSession, "id" | "created_at" | "updated_at">
): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from("user_sessions").upsert({
    ...session,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("Failed to save user session:", error);
  }
}

export async function loadLearningPreferences(userId: string): Promise<LearningPreferences | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("learning_preferences")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Failed to load learning preferences:", error);
    return null;
  }

  return data as LearningPreferences;
}

export async function saveLearningPreferences(
  prefs: Omit<LearningPreferences, "id" | "updated_at">
): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from("learning_preferences").upsert({
    ...prefs,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("Failed to save learning preferences:", error);
  }
}

export async function uploadTextbook(
  textbook: Omit<UploadedTextbook, "id" | "created_at">
): Promise<string | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("uploaded_textbooks")
    .insert(textbook)
    .select("id")
    .single();

  if (error) {
    console.error("Failed to upload textbook:", error);
    return null;
  }

  return data.id;
}

export async function loadTextbooks(userId: string): Promise<UploadedTextbook[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("uploaded_textbooks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load textbooks:", error);
    return [];
  }

  return data as UploadedTextbook[];
}

export function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("edu-kernel-user-id");
}

export function storeUserId(userId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("edu-kernel-user-id", userId);
}

export function getOrCreateUserId(): string {
  const existing = getStoredUserId();
  if (existing) return existing;

  const newId = generateUserId();
  storeUserId(newId);
  return newId;
}
