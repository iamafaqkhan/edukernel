"use client";

import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Sparkles,
  Float,
  Html,
  PerspectiveCamera,
  Trail,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

import type { LessonMasterJson, KeyConcept, SpatialCoordinate } from "@/types/lesson";
import { useLearningStore } from "@/store/useStore";

interface AdhdQuestProps {
  lesson: LessonMasterJson | null;
}

interface FactOrbProps {
  concept: KeyConcept;
  isDiscovered: boolean;
  isUnlocked: boolean;
  onDiscover: (id: string) => void;
  onUnlock: (id: string) => void;
  onFocus: (concept: KeyConcept) => void;
  isFocused: boolean;
}

function FactOrb({
  concept,
  isDiscovered,
  isUnlocked,
  onDiscover,
  onUnlock,
  onFocus,
  isFocused,
}: FactOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [showReward, setShowReward] = useState(false);

  const position = useMemo(
    () => new THREE.Vector3(concept.coordinate.x, concept.coordinate.y, concept.coordinate.z),
    [concept.coordinate]
  );

  const color = useMemo(() => {
    if (isUnlocked) return "#22d3ee";
    if (isDiscovered) return "#fbbf24";
    return "#94a3b8";
  }, [isDiscovered, isUnlocked]);

  const emissiveIntensity = hovered ? 0.8 : isFocused ? 0.5 : 0.2;

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const baseScale = isUnlocked ? 1.2 : isDiscovered ? 1 : 0.8;
    const pulse = hovered ? 1.2 : 1;
    const targetScale = baseScale * pulse + Math.sin(time * 2) * 0.05;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  const handleClick = useCallback(() => {
    onFocus(concept);
    if (!isDiscovered) {
      onDiscover(concept.id);
      setShowReward(true);
      setTimeout(() => setShowReward(false), 2000);
    } else if (!isUnlocked) {
      onUnlock(concept.id);
      setShowReward(true);
      setTimeout(() => setShowReward(false), 2000);
    }
  }, [concept, isDiscovered, isUnlocked, onDiscover, onUnlock, onFocus]);

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh
          ref={meshRef}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onClick={handleClick}
        >
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={emissiveIntensity}
            roughness={0.3}
            metalness={0.6}
          />
        </mesh>
      </Float>

      {/* Glow effect ring */}
      <mesh scale={1.5}>
        <ringGeometry args={[0.9, 1.1, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered ? 0.5 : 0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Label */}
      <Html distanceFactor={10} position={[0, 1.8, 0]} center>
        <div className="pointer-events-none whitespace-nowrap rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
          {concept.title}
        </div>
      </Html>

      {/* Dopamine reward particles */}
      {showReward && (
        <Sparkles
          count={30}
          scale={6}
          size={3}
          speed={1.5}
          color={isUnlocked ? "#22d3ee" : "#fbbf24"}
        />
      )}

      {/* Idle sparkles for unlocked */}
      {isUnlocked && !showReward && (
        <Sparkles count={10} scale={4} size={2} speed={0.5} color="#22d3ee" opacity={0.3} />
      )}
    </group>
  );
}

interface CameraControllerProps {
  target: SpatialCoordinate | null;
  focusedConcept: KeyConcept | null;
}

function CameraController({ target, focusedConcept }: CameraControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsType | null>(null);

  useEffect(() => {
    if (target && controlsRef.current) {
      controlsRef.current.target.set(target.x, target.y, target.z);
    }
  }, [target]);

  useFrame(() => {
    if (focusedConcept && focusedConcept.cameraOffset) {
      const offset = focusedConcept.cameraOffset;
      const targetPos = new THREE.Vector3(
        focusedConcept.coordinate.x + offset.x,
        focusedConcept.coordinate.y + offset.y,
        focusedConcept.coordinate.z + offset.z
      );
      camera.position.lerp(targetPos, 0.05);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={3}
      maxDistance={20}
      maxPolarAngle={Math.PI / 1.5}
    />
  );
}

interface NarrativePanelProps {
  concept: KeyConcept | null;
  narrativeArc: string | null;
  onClose: () => void;
}

function NarrativePanel({ concept, narrativeArc, onClose }: NarrativePanelProps) {
  if (!concept) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", damping: 20 }}
      className="absolute bottom-6 right-6 z-20 max-w-md"
    >
      <div className="rounded-2xl border border-vivid-spark/30 bg-slate-900/90 p-5 shadow-2xl backdrop-blur-lg">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-vivid-electric">{concept.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{concept.zoneGroup}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            ×
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{concept.description}</p>
        {concept.keyVocabulary.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-vivid-spark">
              Key Vocabulary
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {concept.keyVocabulary.map((term) => (
                <span
                  key={term}
                  className="rounded-full bg-vivid-electric/20 px-2 py-0.5 text-xs text-vivid-electric"
                >
                  {term}
                </span>
              ))}
            </div>
          </div>
        )}
        {narrativeArc && (
          <div className="mt-4 rounded-xl bg-vivid-ink/50 p-3">
            <p className="text-xs font-semibold text-vivid-spark">Narrative Arc</p>
            <p className="mt-1 text-xs italic text-slate-300">{narrativeArc}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function NebulaEnvironment({ theme }: { theme?: "nebula" | "forest" | "cyberspace" }) {
  const fogColor = theme === "forest" ? "#0f172a" : theme === "cyberspace" ? "#020617" : "#1e1b4b";
  const starColor = theme === "forest" ? "#4ade80" : theme === "cyberspace" ? "#22d3ee" : "#c084fc";

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 10, 50]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#f472b6" />
      <Stars radius={80} depth={50} count={1000} factor={4} saturation={0.8} fade speed={1} />
    </>
  );
}

function WorldBoundaries({ bounds }: { bounds?: { min: SpatialCoordinate; max: SpatialCoordinate } }) {
  if (!bounds) return null;

  const size: [number, number, number] = [
    bounds.max.x - bounds.min.x,
    bounds.max.y - bounds.min.y,
    bounds.max.z - bounds.min.z,
  ];
  const center: [number, number, number] = [
    (bounds.min.x + bounds.max.x) / 2,
    (bounds.min.y + bounds.max.y) / 2,
    (bounds.min.z + bounds.max.z) / 2,
  ];

  return (
    <mesh position={center} visible={false}>
      <boxGeometry args={size} />
    </mesh>
  );
}

export function AdhdQuest({ lesson }: AdhdQuestProps) {
  // Debug logging - log the lesson data this component receives
  console.log("[AdhdQuest] Rendering with lesson:", lesson ? {
    title: lesson.lessonTitle,
    conceptCount: lesson.keyConcepts?.length,
    theme: lesson.environment?.theme,
    spawnPoint: lesson.environment?.spawnPoint
  } : "NULL - showing empty state");

  const {
    discoveredConceptIds,
    unlockedConceptIds,
    markConceptDiscovered,
    markConceptUnlocked,
    setCameraTarget,
    setActiveFocus,
    activeFocusConceptId,
    grantReward,
    rewardsInventory,
  } = useLearningStore();

  const [focusedConcept, setFocusedConcept] = useState<KeyConcept | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const concepts = useMemo(() => lesson?.keyConcepts ?? [], [lesson?.keyConcepts]);
  const narrativeArc = useMemo(() => lesson?.narrativeArc ?? null, [lesson?.narrativeArc]);
  const environment = useMemo(() => lesson?.environment, [lesson?.environment]);
  const spawnPoint = useMemo(
    () => environment?.spawnPoint ?? { x: 0, y: 0, z: 5 },
    [environment?.spawnPoint]
  );

  const playUnlockSound = useCallback(() => {
    if (!audioContext) {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      setAudioContext(ctx);
    }
    const ctx = audioContext || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.setValueAtTime(523.25, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.1);
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  }, [audioContext]);

  const handleDiscover = useCallback(
    (id: string) => {
      markConceptDiscovered(id);
      playUnlockSound();
    },
    [markConceptDiscovered, playUnlockSound]
  );

  const handleUnlock = useCallback(
    (id: string) => {
      markConceptUnlocked(id);
      const reward = { type: "token" as const, label: "Discovery Token", value: 1 };
      grantReward(reward);
      playUnlockSound();
    },
    [markConceptUnlocked, grantReward, playUnlockSound]
  );

  const handleFocus = useCallback(
    (concept: KeyConcept) => {
      setFocusedConcept(concept);
      setActiveFocus(concept.id);
      setCameraTarget(concept.coordinate);
    },
    [setActiveFocus, setCameraTarget]
  );

  const handleClosePanel = useCallback(() => {
    setFocusedConcept(null);
    setActiveFocus(null);
    setCameraTarget(null);
  }, [setActiveFocus, setCameraTarget]);

  const cameraTarget = useMemo(() => {
    if (!focusedConcept) return null;
    return focusedConcept.coordinate;
  }, [focusedConcept]);

  if (!lesson) {
    console.log("[AdhdQuest] No lesson data - rendering empty state");
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-slate-300">No active lesson</p>
          <p className="mt-2 text-sm text-slate-500">Paste content above to generate your 3D learning space</p>
        </div>
      </div>
    );
  }

  console.log("[AdhdQuest] Rendering 3D scene with", concepts.length, "concepts");

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* 3D Canvas */}
      <Canvas
        className="h-full w-full"
        resize={{ scroll: false, debounce: { scroll: 50, resize: 0 } }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <PerspectiveCamera makeDefault position={[spawnPoint.x, spawnPoint.y, spawnPoint.z]} fov={60} />

        <NebulaEnvironment theme={environment?.theme} />
        <WorldBoundaries bounds={environment?.bounds} />
        <CameraController target={cameraTarget} focusedConcept={focusedConcept} />

        {/* Fact Orbs */}
        {concepts.map((concept) => (
          <FactOrb
            key={concept.id}
            concept={concept}
            isDiscovered={discoveredConceptIds.includes(concept.id)}
            isUnlocked={unlockedConceptIds.includes(concept.id)}
            onDiscover={handleDiscover}
            onUnlock={handleUnlock}
            onFocus={handleFocus}
            isFocused={activeFocusConceptId === concept.id}
          />
        ))}

        {/* Connection lines between concepts */}
        {concepts.length > 1 && (
          <group>
            {concepts.slice(1).map((concept, i) => {
              const prev = concepts[i];
              if (!prev || !concept) return null;
              const start = new THREE.Vector3(prev.coordinate.x, prev.coordinate.y, prev.coordinate.z);
              const end = new THREE.Vector3(concept.coordinate.x, concept.coordinate.y, concept.coordinate.z);
              const points = [start, end];
              const positions = new Float32Array(points.flatMap((p) => [p.x, p.y, p.z]));
              return (
                <line key={`line-${concept.id}`}>
                  <bufferGeometry>
                    <bufferAttribute
                      attach="attributes-position"
                      args={[positions, 3]}
                    />
                  </bufferGeometry>
                  <lineBasicMaterial color="#64748b" transparent opacity={0.3} />
                </line>
              );
            })}
          </group>
        )}
      </Canvas>

      {/* UI Overlay */}
      <div className="pointer-events-none absolute inset-0">
        {/* HUD Header */}
        <div className="pointer-events-auto absolute left-6 top-6 z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-xl border border-vivid-spark/30 bg-slate-900/80 px-4 py-3 shadow-xl backdrop-blur-md"
          >
            <h2 className="text-lg font-bold text-vivid-electric">{lesson.lessonTitle}</h2>
            <p className="text-xs text-slate-400">ADHD Kinetic Layer</p>
          </motion.div>
        </div>

        {/* Discovery Progress */}
        <div className="pointer-events-auto absolute left-6 top-24 z-10">
          <div className="rounded-xl border border-calm-slate/30 bg-slate-900/80 px-4 py-3 shadow-lg backdrop-blur-md">
            <p className="text-xs font-semibold uppercase text-slate-400">Discovery Progress</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-2 w-24 rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-vivid-electric to-vivid-spark transition-all duration-500"
                  style={{ width: `${(discoveredConceptIds.length / Math.max(concepts.length, 1)) * 100}%` }}
                />
              </div>
              <span className="text-xs text-slate-300">
                {discoveredConceptIds.length}/{concepts.length}
              </span>
            </div>
          </div>
        </div>

        {/* Rewards Inventory */}
        {rewardsInventory.length > 0 && (
          <div className="pointer-events-auto absolute left-6 bottom-6 z-10">
            <div className="rounded-xl border border-vivid-electric/30 bg-slate-900/80 px-4 py-3 shadow-lg backdrop-blur-md">
              <p className="text-xs font-semibold uppercase text-vivid-electric">Rewards</p>
              <div className="mt-1 flex gap-2">
                {rewardsInventory.slice(-5).map((reward, i) => (
                  <motion.span
                    key={`${reward.label}-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="rounded-full bg-vivid-electric/20 px-2 py-0.5 text-xs text-vivid-electric"
                  >
                    {reward.label}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Controls hint */}
        <div className="pointer-events-auto absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
          <p className="rounded-lg bg-slate-900/60 px-3 py-1.5 text-xs text-slate-400 backdrop-blur-sm">
            Click orbs to explore • Drag to rotate • Scroll to zoom
          </p>
        </div>

        {/* Narrative Panel */}
        <AnimatePresence>
          {focusedConcept && (
            <NarrativePanel
              concept={focusedConcept}
              narrativeArc={narrativeArc}
              onClose={handleClosePanel}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
