/**
 * Colours and material parameters — the single source of truth for the look.
 * The supplied mascot sheet supplies the mint shell, forest-green face,
 * and softly polished clay treatment, with matte illustrated eyes.
 */
export const PALETTE = {
  /** Warm near-white mint shell. */
  body: "#d9efc3",
  /** Deep green face insert from the mascot reference. */
  plate: "#237a43",
  /** Dark ambient-occlusion seam just inside the shell opening. */
  plateShadow: "#205831",
  /** Soft green articulated pixel cushions. */
  tile: "#6fab72",
  /** Character-only appendages stay secondary to the five logo pieces. */
  limb: "#348d4d",
  foot: "#2e8347",
  /** Forest ink with a soft reflection along the lower curve. */
  eye: "#0b2821",
  eyeGlow: "#3a7352",
  /** Optional illustrated irises. */
  eyeIris: "#70bd53",
  eyeIrisEdge: "#1f7a3a",
  eyePupil: "#0b1d11",
  eyeHighlight: "#fbf9e9",
  /** Small reflected glint near the bottom of the eye. */
  eyeHighlightSoft: "#c6f2cc",
  /** Closed-eye arcs (blink / happy / sleepy) and (optional) eyebrows. */
  eyeLid: "#07291c",
  brow: "#0c3724",
  /** Legacy blush colour, retained for material API compatibility. */
  cheek: "#efb795",
  mouthInner: "#172623",
  mouthLine: "#092e20",
  tongue: "#ff9883",
  /** Decoration strokes (zZ, bubbles, waves, sparks). */
  accent: "#5a9d58",
  accentSoft: "#a9cb8d",
  /** Contact shadow tint. */
  shadow: "#60824a",
  /** Suggested page background (hero image is on near-white). */
  background: "#faf9f6",
} as const;

/** Material params — satin clay with soft, broad highlights. */
export const MATERIALS = {
  body: {
    roughness: 0.72,
    clearcoat: 0.06,
    clearcoatRoughness: 0.48,
    sheen: 0.3,
    sheenRoughness: 0.84,
  },
  plate: {
    roughness: 0.8,
    clearcoat: 0.1,
    clearcoatRoughness: 0.52,
    sheen: 0.16,
    sheenRoughness: 0.86,
  },
  tile: {
    roughness: 0.62,
    clearcoat: 0.1,
    clearcoatRoughness: 0.44,
    sheen: 0.28,
    sheenRoughness: 0.82,
  },
  limb: {
    roughness: 0.65,
    clearcoat: 0.08,
    clearcoatRoughness: 0.46,
    sheen: 0.26,
    sheenRoughness: 0.84,
  },
  eye: {
    roughness: 0.86,
    clearcoat: 0,
    clearcoatRoughness: 0.8,
    metalness: 0,
    envMapIntensity: 0,
  },
  cheek: {
    roughness: 0.72,
    clearcoat: 0.06,
    clearcoatRoughness: 0.64,
    sheen: 0.18,
    sheenRoughness: 0.9,
  },
} as const;
