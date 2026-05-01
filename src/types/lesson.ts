export type LearningMode = "AdhdQuest" | "AutismMap" | "DyslexiaView";

export interface SpatialCoordinate {
  x: number;
  y: number;
  z: number;
}

export interface Reward {
  type: "token" | "streak" | "multiplier" | "unlock";
  label: string;
  value: number;
  unlocksConceptId?: string;
}

export interface KeyConcept {
  id: string;
  title: string;
  description: string;
  keyVocabulary: string[];
  coordinate: SpatialCoordinate;
  discoveryRadius?: number;
  cameraOffset?: SpatialCoordinate;
  zoneGroup?: string;
  difficulty?: number;
}

export interface NarrativeBeat {
  id: string;
  sceneTitle: string;
  narration: string;
  challengePrompt: string;
  rewardHint: string;
  triggerConceptId?: string;
  prerequisiteBeatIds?: string[];
  reward?: Reward;
}

export interface EnvironmentMetadata {
  bounds: {
    min: SpatialCoordinate;
    max: SpatialCoordinate;
  };
  spawnPoint: SpatialCoordinate;
  ambientAudioCue?: string;
  theme?: "nebula" | "forest" | "cyberspace";
}

export interface LessonMasterJson {
  lessonTitle: string;
  summary: string;
  keyConcepts: KeyConcept[];
  mermaidLogicMap: string;
  gamifiedNarrativeScript: NarrativeBeat[];
  narrativeArc?: string;
  environment?: EnvironmentMetadata;
}
