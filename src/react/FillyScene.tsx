/**
 * Inner react-three-fiber scene: one {@link FillyModel} driven by one
 * {@link FillyAnimator}, lights, a procedural PMREM environment and the
 * per-frame update. Rendered inside `<Canvas>` by {@link FillyCharacter}.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { FillyAnimator } from "../animation/FillyAnimator";
import { FillyModel } from "../model/FillyModel";
import { SHADOW } from "../model/shadow";

/** Keep headroom for the raised tabs during a bounce. */
export const CAMERA_TARGET: readonly [number, number, number] = [0, 0.085, 0];
/** The slight elevation reveals the pads' pillowy depth without distorting the shell. */
export const CAMERA_POSITION: readonly [number, number, number] = [
  0, 1.885, 30,
];
/** A long lens keeps the illustration's compact, nearly orthographic proportions. */
export const CAMERA_FOV = 5.08;
/** Brightness of the procedural RoomEnvironment reflections. */
export const ENVIRONMENT_INTENSITY = 0.24;

export interface FillyFreeze {
  /** Deterministic time to step the animator to (after `reset()`). */
  at: number;
  /** Trigger a blink before stepping, so the frame lands mid-blink. */
  blink?: boolean;
  /** Optional audio level applied before stepping (e.g. talking screenshots). */
  audioLevel?: number | null;
}

export interface FillyScenePropsInternal {
  animator: FillyAnimator;
  /** When false the animator is not advanced (the last pose stays on screen). */
  running: boolean;
  /** Increment to trigger a one-shot backflip. */
  backflipTrigger?: number;
  /** Disable ambient activity when the user prefers reduced motion. */
  reducedMotion?: boolean;
  /** Static deterministic frame; when set `running` is ignored. */
  freeze?: FillyFreeze;
  /** Called once the first frame with the character has been rendered. */
  onReady?: () => void;
}

const TARGET = new THREE.Vector3(...CAMERA_TARGET);
const X_AXIS = new THREE.Vector3(1, 0, 0);
export const BACKFLIP_SECONDS = 0.72;

/** The happy bounce already adds height. Keep the ears in frame and the contact plane on the floor. */
export function applyBackflip(model: FillyModel, elapsed: number): void {
  const progress = THREE.MathUtils.smoothstep(elapsed, 0, BACKFLIP_SECONDS);
  const angle = progress === 1 ? 0 : progress * Math.PI * 2;
  model.position.y = Math.sin(angle / 2) * 0.26;
  model.rotation.x = angle;
  const shadow = model.parts.shadow;
  shadow.rotation.x = -Math.PI / 2 - angle;
  shadow.position.set(0, SHADOW.y - model.position.y, SHADOW.z).applyAxisAngle(X_AXIS, -angle);
}

/** Builds the PMREM room environment once per renderer; disposes on unmount. */
function useRoomEnvironment(): void {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = ENVIRONMENT_INTENSITY;
    pmrem.dispose();
    room.dispose(); // the room's box geometries/materials are no longer needed once baked
    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.dispose();
    };
  }, [gl, scene]);
}

/** Points the camera at {@link CAMERA_TARGET} and applies renderer colour settings. */
function useCameraAndRenderer(): void {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    // Neutral tone mapping keeps the pastel greens while rolling the broad
    // vinyl highlights off softly instead of clipping them to flat white.
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    camera.lookAt(TARGET);
    camera.updateProjectionMatrix();
    invalidate();
  }, [gl, camera, invalidate]);
}

/**
 * The character itself. Creates the model inside an effect (StrictMode-safe:
 * the model is disposed and rebuilt on the double-invoke) and advances the
 * animator every rendered frame.
 */
export function FillyScene({
  animator,
  running,
  backflipTrigger = 0,
  reducedMotion = false,
  freeze,
  onReady,
}: FillyScenePropsInternal) {
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const modelRef = useRef<FillyModel | null>(null);
  const readyRef = useRef(false);
  const backflipElapsedRef = useRef(Number.POSITIVE_INFINITY);
  const backflipTriggerRef = useRef(backflipTrigger);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (backflipTriggerRef.current === backflipTrigger) return;
    backflipTriggerRef.current = backflipTrigger;
    backflipElapsedRef.current = 0;
  }, [backflipTrigger]);

  useRoomEnvironment();
  useCameraAndRenderer();

  // Model lifecycle.
  useEffect(() => {
    const model = new FillyModel();
    model.applyPose(animator.pose, animator.time);
    scene.add(model);
    modelRef.current = model;
    invalidate();
    return () => {
      modelRef.current = null;
      scene.remove(model);
      model.dispose();
    };
  }, [scene, animator, invalidate]);

  // Deterministic freeze frame: reset → (blink) → stepTo → request one render.
  const freezeAt = freeze?.at;
  const freezeBlink = freeze?.blink ?? false;
  const freezeAudio = freeze?.audioLevel;
  useEffect(() => {
    if (freezeAt === undefined) return;
    animator.reset();
    if (freezeAudio !== undefined) animator.setAudioLevel(freezeAudio);
    if (freezeBlink) animator.blink();
    animator.stepTo(freezeAt);
    modelRef.current?.applyPose(animator.pose, animator.time);
    invalidate();
  }, [animator, freezeAt, freezeBlink, freezeAudio, invalidate]);

  const frozen = freezeAt !== undefined;
  useFrame((_state, dt) => {
    const model = modelRef.current;
    if (!model) return;
    if (!frozen && running) animator.update(dt);
    model.applyPose(animator.pose, animator.time);
    if (backflipElapsedRef.current < BACKFLIP_SECONDS) {
      if (reducedMotion || frozen) backflipElapsedRef.current = BACKFLIP_SECONDS;
      else if (running) backflipElapsedRef.current += dt;
      applyBackflip(model, backflipElapsedRef.current);
    }
    if (!readyRef.current) {
      readyRef.current = true;
      // The frame is rendered synchronously after this callback; notify on the next tick.
      const notify = () => onReadyRef.current?.();
      if (typeof requestAnimationFrame === "function")
        requestAnimationFrame(notify);
      else setTimeout(notify, 0);
    }
  });

  return (
    <>
      {/* A warm key and quieter ambient fill reveal the sculpted cushions.
          The room environment supplies broad highlights on the satin clay. */}
      <hemisphereLight args={["#fffdec", "#c9f2cc", 0.68]} />
      <directionalLight
        position={[-4.1, 5.8, 7.5]}
        color="#fffdf5"
        intensity={2.35}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-left={-1.8}
        shadow-camera-right={1.8}
        shadow-camera-top={1.8}
        shadow-camera-bottom={-1.8}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-normalBias={0.009}
        shadow-bias={-0.0002}
        shadow-radius={10}
        shadow-blurSamples={12}
      />
      <directionalLight position={[4, 2, 5]} color="#dafffa" intensity={0.48} />
      <directionalLight position={[1, -3, 6]} color="#ffead0" intensity={0.31} />
      <directionalLight
        position={[-2.15, 3, -6]}
        color="#fff7c9"
        intensity={4.8}
      />
    </>
  );
}
