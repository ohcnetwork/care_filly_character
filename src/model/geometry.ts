/**
 * Cached geometry builders for the Filly rig. Everything here is built once
 * per module and shared by every FillyModel instance (geometries are static;
 * all animation happens through object transforms and materials).
 *
 * Coordinate frame: body sphere centre at origin, radius 1, +z toward the
 * viewer, +y up.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import { PALETTE } from "../core/palette";
import type { FillyMaterialKey } from "./materials";
import { CROWN, buildCrownHornGeometry, crownBaseY, crownSurfaceZ } from "./crown";
import { SIDE_EAR, buildSideEarGeometry, buildSideEarCutoutShape } from "./sideEar";
import { buildPlateDecalGeometry } from "./plateFallback";
import { MASCOT_FACE, mascotFaceSdf } from "./mascotShape";

/** Body sphere radius (before {@link BODY_SCALE}). */
export const BODY_RADIUS = 1;
/**
 * The sheet's shell is almost circular, with only a slight front-to-back and
 * vertical squash so it still reads as a soft toy instead of a perfect ball.
 */
export const BODY_SCALE = { x: 1, y: 0.87, z: 0.76 } as const;
/** Lowest point of the body ellipsoid (feet hang slightly below it). */
export const BODY_BOTTOM = -BODY_SCALE.y;
/** Radius of the recessed plate floor (same ellipsoid, scaled down). */
export const PLATE_RADIUS = 0.958;

/** z on the body surface (scaled ellipsoid of radius `r`) at (x, y); 0 outside. */
export function bodyZ(x: number, y: number, r = BODY_RADIUS): number {
  const nx = x / (r * BODY_SCALE.x);
  const ny = y / (r * BODY_SCALE.y);
  return r * BODY_SCALE.z * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
}

/** The soft face insert, including the rolled seam. Shared by every attachment. */
export function plateZ(x: number, y: number): number {
  const inset = Math.max(0, -mascotFaceSdf(x, y));
  const surface = bodyZ(x, y, PLATE_RADIUS + 0.006) + 0.009 * smooth01(0, 0.035, inset);
  // Horn and forehead share a surface at the border. There is no separate
  // ledge or curled underside between the two colours.
  const join = smooth01(0.38, 0.54, y);
  return THREE.MathUtils.lerp(surface, crownSurfaceZ(x, y), join);
}

/** The broad CARE-derived character face in the supplied mascot reference. */
export const PLUS_SHAPE = MASCOT_FACE;

/** Body sphere tessellation. */
const BODY_SEGMENTS_W = 96;
const BODY_SEGMENTS_H = 64;

/**
 * Build the reference's rounded face, lower stem and cream crown notch.
 * The four lighter tabs remain separate articulated meshes.
 */
export function buildRoundedPlusShape(p = PLUS_SHAPE): THREE.Shape {
  const {
    vHalfWidth: vw,
    vBottom: vy0,
    hHalfWidth: hw,
    hBottom: hy0,
    hTop: hy1,
    notchHalfWidth: nw,
    notchBottom: ny,
  } = p;
  // Counter-clockwise, starting bottom-right of the stem.
  const pts: Array<[number, number]> = [
    [vw, vy0],
    [vw, hy0],
    [hw, hy0],
    [hw, hy1],
    [nw, hy1],
    [nw, ny],
    [-nw, ny],
    [-nw, hy1],
    [-hw, hy1],
    [-hw, hy0],
    [-vw, hy0],
    [-vw, vy0],
  ];
  const shape = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const cur = pts[i];
    const next = pts[(i + 1) % n];
    const d1x = cur[0] - prev[0];
    const d1y = cur[1] - prev[1];
    const l1 = Math.hypot(d1x, d1y);
    const d2x = next[0] - cur[0];
    const d2y = next[1] - cur[1];
    const l2 = Math.hypot(d2x, d2y);
    const r = Math.min(i >= 4 && i <= 7 ? 0.065 : p.cornerRadius, l1 / 2, l2 / 2);
    const ax = cur[0] - (d1x / l1) * r;
    const ay = cur[1] - (d1y / l1) * r;
    const bx = cur[0] + (d2x / l2) * r;
    const by = cur[1] + (d2y / l2) * r;
    if (i === 0) shape.moveTo(ax, ay);
    else shape.lineTo(ax, ay);
    if (i <= 2 || i >= 9) {
      // Lower convex corners and the two concave stem joins use the same
      // circular fillets as mascotFaceSdf. Keep the accepted crown unchanged.
      const cx = ax + (d2x / l2) * r;
      const cy = ay + (d2y / l2) * r;
      shape.absarc(cx, cy, r,
        Math.atan2(ay - cy, ax - cx),
        Math.atan2(by - cy, bx - cx),
        d1x * d2y - d1y * d2x < 0,
      );
    } else {
      shape.quadraticCurveTo(cur[0], cur[1], bx, by);
    }
  }
  shape.closePath();
  return shape;
}

// ── baked shading ────────────────────────────────────────────────────────────
//
// The hero illustration is "flat design with soft shading": every shape has a
// gentle top-light → bottom-shade gradient and the recessed plate has a soft
// inner shadow along its top edge. Real-time lights alone can't give flat
// front faces a gradient, so we bake these as vertex colours (materials use
// `vertexColors: true`; the colour multiplies the albedo).

const smooth01 = (e0: number, e1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * Write a vertical brightness gradient into `geometry`'s `color` attribute:
 * `top` at y = yMax, `bottom` at y = yMin (linear in between).
 */
export function bakeVerticalGradient(
  geometry: THREE.BufferGeometry,
  yMin: number,
  yMax: number,
  bottom: number,
  top: number,
): THREE.BufferGeometry {
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getY(i) - yMin) / (yMax - yMin)));
    const f = bottom + (top - bottom) * t;
    colors[i * 3] = f;
    colors[i * 3 + 1] = f;
    colors[i * 3 + 2] = f;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** Like {@link bakeVerticalGradient}, but lets stylised shadows shift hue. */
function bakeVerticalColorGradient(
  geometry: THREE.BufferGeometry,
  yMin: number,
  yMax: number,
  bottom: readonly [number, number, number],
  top: readonly [number, number, number],
): THREE.BufferGeometry {
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getY(i) - yMin) / (yMax - yMin)));
    colors[i * 3] = bottom[0] + (top[0] - bottom[0]) * t;
    colors[i * 3 + 1] = bottom[1] + (top[1] - bottom[1]) * t;
    colors[i * 3 + 2] = bottom[2] + (top[2] - bottom[2]) * t;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** Body shading: slightly brighter crown, slightly deeper bottom. */
const BODY_SHADE = { bottom: 0.86, top: 1.035 } as const;
/** Plate inner shadow: how much darker the floor gets right under the top edge, and how far it reaches. */
const PLATE_INNER_SHADOW = { depth: 0.2, reach: 0.24 } as const;
/** Tiles / limbs: a clear top-light → bottom-shade gradient like the illustration. */
export const TILE_SHADE = {
  bottom: [0.66, 0.80, 0.67],
  top: [1.04, 1.04, 0.98],
} as const;
export const LIMB_SHADE = {
  bottom: [0.78, 0.83, 0.76],
  top: [1.02, 1.015, 1.02],
} as const;
const FOOT_SHADE = {
  bottom: [0.72, 0.8, 0.7],
  top: [0.94, 0.94, 0.94],
} as const;

/**
 * Bake the body gradient plus the plate's inner shadow. Plate-floor vertices
 * are found through the geometry groups (`slots[materialIndex] === "plate"`).
 */
function bakeBodyShading(
  geometry: THREE.BufferGeometry,
  slots: readonly FillyMaterialKey[],
): void {
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const isPlate = new Uint8Array(pos.count);
  const index = geometry.index;
  for (const g of geometry.groups) {
    if (slots[g.materialIndex ?? 0] !== "plate") continue;
    for (let i = g.start; i < g.start + g.count; i++) {
      isPlate[index ? index.getX(i) : i] = 1;
    }
  }
  const yMin = -BODY_SCALE.y;
  const yMax = BODY_SCALE.y;
  const edgeTop = PLUS_SHAPE.vTop;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.min(1, Math.max(0, (y - yMin) / (yMax - yMin)));
    let f = BODY_SHADE.bottom + (BODY_SHADE.top - BODY_SHADE.bottom) * t;
    if (isPlate[i]) {
      // Soft shadow cast by the rim onto the floor, strongest at the top edge.
      f *=
        1 -
        PLATE_INNER_SHADOW.depth *
          smooth01(edgeTop - PLATE_INNER_SHADOW.reach, edgeTop - 0.01, y);
    }
    // A soft contact under the four CARE cushions. Shade only the front of
    // the shell so rotating the model never reveals marks on its back.
    if (!isPlate[i] && pos.getZ(i) > 0) {
      const x = Math.abs(pos.getX(i));
      const earGap = Math.hypot(
        Math.max(SIDE_EAR.innerX - x, 0, x - SIDE_EAR.outerX),
        Math.max(SIDE_EAR.minY - y, 0, y - SIDE_EAR.maxY),
      );
      const crownGap = Math.hypot(
        Math.max(0, Math.abs(x - CROWN.centerX) - CROWN.halfWidth),
        Math.max(0, CROWN.baseY - y),
      );
      const shadow = Math.min(earGap, crownGap, Math.abs(mascotFaceSdf(x, y)) + 0.045);
      f *= 0.61 + 0.39 * smooth01(0, 0.139, shadow);
    }
    const mintBounce = isPlate[i] ? 0 : smooth01(-0.32, -BODY_SCALE.y, y);
    colors[i * 3] = f * (1 - 0.48 * mintBounce);
    colors[i * 3 + 1] = f * (1 - 0.09 * mintBounce);
    colors[i * 3 + 2] = f * (1 - 0.44 * mintBounce);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

/** Result of {@link getBodyGeometry}. */
export interface BodyGeometry {
  /** Sphere with the plus recess (or a plain sphere when CSG failed). */
  geometry: THREE.BufferGeometry;
  /** Material key for each geometry group index. */
  slots: readonly FillyMaterialKey[];
  /** True when the CSG recess succeeded. */
  csg: boolean;
  /**
   * Only present in fallback mode: a thin plus-shaped decal hugging the
   * sphere so the face plate still reads (no recess).
   */
  plateDecal?: THREE.BufferGeometry;
}

let bodyCache: BodyGeometry | null = null;

/** Silence three-mesh-bvh's deprecation warning emitted during CSG. */
function withQuietBvhWarning<T>(fn: () => T): T {
  const original = console.warn;
  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("maxLeafSize")) return;
    original.apply(console, args);
  };
  try {
    return fn();
  } finally {
    console.warn = original;
  }
}

function buildBodyCSG(): BodyGeometry {
  // Sentinel materials: three-bvh-csg assigns groups by material identity, so
  // we use two placeholders and remap them to material slots afterwards.
  const bodyMat = new THREE.MeshBasicMaterial({ name: "slot:body" });
  const plateMat = new THREE.MeshBasicMaterial({ name: "slot:plate" });

  const shape = buildRoundedPlusShape();
  const plusGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.1,
    bevelEnabled: false,
    curveSegments: 6,
  });
  // The taller crown lobes reach the shell's shallow upper corners too.
  plusGeo.translate(0, 0, 0.01);
  const plusBrush = new Brush(plusGeo, bodyMat);
  const innerGeo = new THREE.SphereGeometry(
    PLATE_RADIUS,
    BODY_SEGMENTS_W,
    BODY_SEGMENTS_H,
  );
  innerGeo.scale(BODY_SCALE.x, BODY_SCALE.y, BODY_SCALE.z);
  const innerBrush = new Brush(innerGeo, plateMat);
  const bodyGeo = new THREE.SphereGeometry(
    BODY_RADIUS,
    BODY_SEGMENTS_W,
    BODY_SEGMENTS_H,
  );
  bodyGeo.scale(BODY_SCALE.x, BODY_SCALE.y, BODY_SCALE.z);
  const sphereBrush = new Brush(bodyGeo, bodyMat);
  plusBrush.updateMatrixWorld();
  innerBrush.updateMatrixWorld();
  sphereBrush.updateMatrixWorld();

  const evaluator = new Evaluator();
  evaluator.useGroups = true;
  // pocket = plus − innerSphere: walls keep the body material, floor gets plate.
  const pocket = evaluator.evaluate(plusBrush, innerBrush, SUBTRACTION);
  pocket.updateMatrixWorld();
  // body = sphere − pocket.
  const faceShell = evaluator.evaluate(sphereBrush, pocket, SUBTRACTION);
  faceShell.updateMatrixWorld();
  // The side ears sit at the face depth. Matching sockets keep the curved
  // cream shell from covering their inner edges.
  const earCutout = new THREE.ExtrudeGeometry(
    [buildSideEarCutoutShape(-1), buildSideEarCutoutShape(1)],
    { depth: 1, bevelEnabled: false, curveSegments: 8 },
  );
  earCutout.translate(0, 0, 0.30);
  const earBrush = new Brush(earCutout, bodyMat);
  earBrush.updateMatrixWorld();
  const result = evaluator.evaluate(faceShell, earBrush, SUBTRACTION);

  const materials = (
    Array.isArray(result.material) ? result.material : [result.material]
  ) as THREE.Material[];
  const slots = materials.map<FillyMaterialKey>((m) =>
    m === plateMat ? "plate" : "body",
  );

  const geometry = result.geometry;
  // Give cut walls the insert colour all round its contour, including
  // under the crown. The cream notch itself stays part of the shell.
  const plateSlot = slots.indexOf("plate");
  if (plateSlot >= 0) {
    const positions = geometry.getAttribute("position");
    const normals = geometry.getAttribute("normal");
    const index = geometry.index;
    const trianglesByMaterial = slots.map(() => [] as number[]);
    for (const group of geometry.groups) {
      const originalSlot = group.materialIndex ?? 0;
      for (let i = group.start; i < group.start + group.count; i += 3) {
        let materialIndex = originalSlot;
        if (slots[originalSlot] === "body") {
          let x = 0, y = 0, z = 0;
          let wall = true;
          for (let corner = 0; corner < 3; corner++) {
            const vertex = index ? index.getX(i + corner) : i + corner;
            x += positions.getX(vertex) / 3;
            y += positions.getY(vertex) / 3;
            z += positions.getZ(vertex) / 3;
            wall &&= Math.abs(normals.getZ(vertex)) < 0.2;
          }
          if (wall && z > 0 && Math.abs(mascotFaceSdf(x, y)) < 0.01) {
            materialIndex = plateSlot;
          }
        }
        const triangles = trianglesByMaterial[materialIndex];
        for (let corner = 0; corner < 3; corner++) {
          triangles.push(index ? index.getX(i + corner) : i + corner);
        }
      }
    }
    // Keep one draw group per material instead of splitting at every rim face.
    geometry.setIndex(trianglesByMaterial.flat());
    geometry.clearGroups();
    let start = 0;
    for (let materialIndex = 0; materialIndex < trianglesByMaterial.length; materialIndex++) {
      const count = trianglesByMaterial[materialIndex].length;
      if (count > 0) geometry.addGroup(start, count, materialIndex);
      start += count;
    }
  }
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  if (!geometry.getAttribute("position") || slots.length === 0) {
    throw new Error("CSG produced an empty geometry");
  }
  // Boolean cuts interpolate normals where triangles meet the inset.
  // Restore unit length without smoothing across the crisp logo boundary.
  geometry.normalizeNormals();
  bakeBodyShading(geometry, slots);

  plusGeo.dispose();
  innerBrush.geometry.dispose();
  sphereBrush.geometry.dispose();
  pocket.geometry.dispose();
  faceShell.geometry.dispose();
  earCutout.dispose();
  bodyMat.dispose();
  plateMat.dispose();
  return { geometry, slots, csg: true };
}

function buildBodyFallback(): BodyGeometry {
  const geometry = new THREE.SphereGeometry(
    BODY_RADIUS,
    BODY_SEGMENTS_W,
    BODY_SEGMENTS_H,
  );
  geometry.scale(BODY_SCALE.x, BODY_SCALE.y, BODY_SCALE.z);
  bakeVerticalGradient(
    geometry,
    -BODY_SCALE.y,
    BODY_SCALE.y,
    BODY_SHADE.bottom,
    BODY_SHADE.top,
  );
  return {
    geometry,
    slots: ["body"],
    csg: false,
    plateDecal: buildPlateDecalGeometry(BODY_RADIUS + 0.004, 0.02, BODY_SCALE),
  };
}

/**
 * Body sphere with the recessed plus face plate, built once with
 * three-bvh-csg and cached module-wide. Falls back to a plain sphere plus a
 * decal if CSG throws, so the character always renders.
 */
export function getBodyGeometry(): BodyGeometry {
  if (bodyCache) return bodyCache;
  try {
    bodyCache = withQuietBvhWarning(buildBodyCSG);
  } catch (err) {
    console.warn("[filly] body CSG failed, using fallback sphere", err);
    bodyCache = buildBodyFallback();
  }
  return bodyCache;
}

// ── small shared primitives ──────────────────────────────────────────────────

const geometryCache = new Map<string, THREE.BufferGeometry>();

function cached<T extends THREE.BufferGeometry>(
  key: string,
  build: () => T,
): T {
  let g = geometryCache.get(key) as T | undefined;
  if (!g) {
    g = build();
    geometryCache.set(key, g);
  }
  return g;
}

/** Rounded box, centred at the origin. */
export function getRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments = 5,
): RoundedBoxGeometry {
  return cached(
    `rbox:${width}:${height}:${depth}:${radius}:${segments}`,
    () => new RoundedBoxGeometry(width, height, depth, segments, radius),
  );
}

/** Shared horn geometry; each model provides its own two-bone skeleton. */
export function getEarTileGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cached(`crownHorn:${side}`, () => buildCrownHornGeometry(side, bodyZ));
}

/** A fine inset line defines the shared horn/forehead border. */
export function getCrownBorderGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cached(`crownBorder:${side}`, () => {
    const curve = new class extends THREE.Curve<THREE.Vector3> {
      constructor() { super(); }
      getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
        const localX = CROWN.halfWidth * Math.sin(Math.PI * (t - 0.5));
        const x = side * CROWN.centerX + localX;
        const y = crownBaseY(localX) - 0.002;
        return target.set(x, y, crownSurfaceZ(x, y) + 0.001);
      }
    }();
    const geometry = new THREE.TubeGeometry(curve, 80, 0.0028, 6, false);
    const colors = new Float32Array(geometry.getAttribute("position").count * 3).fill(1);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
}

export function getSideTileGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cached(`sideEar:${side}`, () => buildSideEarGeometry(side, plateZ, bodyZ));
}

export function getSideBorderGeometry(side: -1 | 1): THREE.BufferGeometry {
  return cached(`sideEarBorder:${side}`, () => {
    const curve = new class extends THREE.Curve<THREE.Vector3> {
      constructor() { super(); }
      getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
        const x = side * (SIDE_EAR.innerX - 0.001);
        const y = THREE.MathUtils.lerp(
          SIDE_EAR.minY + SIDE_EAR.innerRadius,
          SIDE_EAR.maxY - SIDE_EAR.innerRadius,
          t,
        );
        return target.set(x, y, plateZ(x, y) + 0.001);
      }
    }();
    const geometry = new THREE.TubeGeometry(curve, 48, 0.0028, 6, false);
    const colors = new Float32Array(geometry.getAttribute("position").count * 3).fill(1);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
}

/**
 * Unit sphere shared by all ellipsoid parts (arms, feet, eyes, cheeks…). It
 * carries the limb gradient as vertex colours; materials that don't enable
 * `vertexColors` (eyes, cheeks, highlights) ignore it.
 */
export function getUnitSphereGeometry(): THREE.SphereGeometry {
  return cached(
    "sphere:unit",
    () =>
      bakeVerticalColorGradient(
        new THREE.SphereGeometry(1, 48, 32),
        -1,
        1,
        LIMB_SHADE.bottom,
        LIMB_SHADE.top,
      ) as THREE.SphereGeometry,
  );
}

/** A little pear-shaped paw: fuller at the palm, softer at the shoulder. */
export function getHandGeometry(): THREE.BufferGeometry {
  return cached("hand:pear", () => {
    const geometry = getUnitSphereGeometry().clone();
    const positions = geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      const taper = 1 - 0.22 * positions.getY(i);
      positions.setX(i, positions.getX(i) * taper);
      positions.setZ(i, positions.getZ(i) * taper);
    }
    geometry.computeVertexNormals();
    // SphereGeometry has an unused seam vertex at each pole. Keep those
    // normals valid too, since glTF validates the whole attribute.
    const segments = geometry.parameters.widthSegments;
    const normals = geometry.getAttribute("normal");
    normals.setXYZ(segments, 0, 1, 0);
    normals.setXYZ(normals.count - segments - 1, 0, -1, 0);
    geometry.computeBoundingSphere();
    return geometry;
  });
}

/** Feet use a softer, darker gradient than the upright arms. */
export function getFootGeometry(): THREE.SphereGeometry {
  return cached(
    "sphere:foot",
    () =>
      bakeVerticalColorGradient(
        new THREE.SphereGeometry(1, 48, 32),
        -1,
        1,
        FOOT_SHADE.bottom,
        FOOT_SHADE.top,
      ) as THREE.SphereGeometry,
  );
}

/** Flat discs keep cartoon eyes free of lens depth and shaded rims. */
export function getEyePatchGeometry(): THREE.CircleGeometry {
  return cached("eyePatch", () => new THREE.CircleGeometry(1, 64));
}

/** Emerald irises with a deep pupil and a sliver of reflected light.
 * Vertex colours keep the eyes crisp in the browser and in the exported model.
 */
export function getCartoonEyeGeometry(side: -1 | 1): THREE.RingGeometry {
  return cached(`cartoonEye:${side}`, () => {
    const geometry = new THREE.RingGeometry(0, 1, 80, 40);
    const positions = geometry.getAttribute("position");
    const colors = new THREE.BufferAttribute(new Float32Array(positions.count * 3), 3);
    const ink = new THREE.Color(PALETTE.eye);
    const green = new THREE.Color(PALETTE.eyeGlow);
    const lime = new THREE.Color(PALETTE.eyeIris);
    const reflection = new THREE.Color(PALETTE.eyeHighlightSoft);
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const r = Math.hypot(x, y);
      const inside = 1 - smooth01(0.875, 0.95, r);
      const iris = smooth01(0.64, 0.705, Math.hypot(x + side * 0.06, y - 0.105));
      const light = smooth01(0.19, 1.04, -y + 0.26 * x);
      color.lerpColors(green, lime, light ** 2.5);
      color.lerp(ink, 1 - iris * inside * (0.08 + 0.92 * light));
      // The upper dome catches a soft window reflection. The little pool of
      // bounced light below the pupil stays visible even on a small canvas.
      const pool = Math.hypot((x + 0.24) / 0.44, (y + 0.729) / 0.18);
      color.lerp(lime, inside * 0.34 * (1 - smooth01(0.28, 1.1, pool)));
      color.lerp(reflection, 0.018 * inside * smooth01(0.04, 0.76, y - 0.16 * x));
      colors.setXYZ(i, color.r, color.g, color.b);
      // Slightly fuller at the bottom, leaning in towards the smile.
      positions.setX(i, x * (1 - 0.035 * y) + side * 0.012 * (1 - y * y));
    }
    geometry.setAttribute("color", colors);
    geometry.computeBoundingSphere();
    return geometry;
  });
}

/** A flat, round-ended brush stroke for blinks and smiling eyes. */
export function getEyeArcGeometry(): THREE.ShapeGeometry {
  return cached("eyeArc", () => {
    const curve = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(-0.11, 0),
      new THREE.Vector2(0, 0.15),
      new THREE.Vector2(0.11, 0),
    );
    const radius = 0.018;
    const shape = new THREE.Shape();
    for (let i = 0; i <= 32; i++) {
      const point = curve.getPoint(i / 32);
      const tangent = curve.getTangent(i / 32);
      const x = point.x - tangent.y * radius;
      const y = point.y + tangent.x * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    const end = curve.getPoint(1);
    const endAngle = curve.getTangent(1).angle();
    shape.absarc(end.x, end.y, radius,
      endAngle + Math.PI / 2, endAngle - Math.PI / 2, true);
    for (let i = 32; i >= 0; i--) {
      const point = curve.getPoint(i / 32);
      const tangent = curve.getTangent(i / 32);
      shape.lineTo(point.x + tangent.y * radius, point.y - tangent.x * radius);
    }
    const start = curve.getPoint(0);
    const startAngle = curve.getTangent(0).angle();
    shape.absarc(start.x, start.y, radius,
      startAngle - Math.PI / 2, startAngle + Math.PI / 2, true);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 8);
  });
}

/** Short, round-ended painted eyebrows share the blink stroke's softness. */
export function getBrowGeometry(): THREE.ShapeGeometry {
  return cached("brow", () => {
    const geometry = getEyeArcGeometry().clone();
    geometry.scale(0.4, 0.36, 1);
    return geometry;
  });
}

/** Mouth decal plane (world units), aspect matches the 256×208 canvas. */
export const MOUTH_PLANE = { w: 0.4, h: 0.325 } as const;

export function getMouthPlaneGeometry(): THREE.PlaneGeometry {
  return cached(
    "mouthPlane",
    () => new THREE.PlaneGeometry(MOUTH_PLANE.w, MOUTH_PLANE.h),
  );
}

/**
 * Smooth inset surface, fractionally smaller than the CSG opening. The CSG
 * floor remains visible around it as a dark ambient-occlusion seam, which is
 * the strongest depth cue in the reference render.
 */
export function getPlateSurfaceGeometry(): THREE.BufferGeometry {
  return cached("plateSurface", () => {
    const geometry = buildPlateDecalGeometry(
      PLATE_RADIUS + 0.006,
      0.008,
      BODY_SCALE,
      0.992,
    );
    // A smoothly rolled perimeter gives the green insert real thickness.
    // Its outline remains inside the CARE cross; the centre rises toward
    // the eyes while the edge tucks into the cream shell.
    const positions = geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, plateZ(positions.getX(i), positions.getY(i)));
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    // Shade the recessed edge from the same contour as the shell opening.
    // The two top pads overhang it, casting a longer shadow down the brow.
    const colors = new THREE.BufferAttribute(new Float32Array(positions.count * 3), 3);
    for (let i = 0; i < positions.count; i++) {
      const x = Math.abs(positions.getX(i));
      const y = positions.getY(i);
      const edge = -mascotFaceSdf(x, y);
      const depth = crownBaseY(x - CROWN.centerX) - y;
      const inset = 0.46 + 0.54 * smooth01(0, 0.052, edge);
      const underPad = smooth01(0.12, 0.18, x) * (1 - smooth01(0, 0.104, depth));
      const light = inset * (1 - 0.44 * underPad) * (0.82 + 0.22 * smooth01(-0.52, 0, y));
      colors.setXYZ(i, light, light, light);
    }
    geometry.setAttribute("color", colors);
    return geometry;
  });
}

/** Dispose every cached geometry (body CSG result included). */
export function disposeFillyGeometryCache(): void {
  for (const g of geometryCache.values()) g.dispose();
  geometryCache.clear();
  if (bodyCache) {
    bodyCache.geometry.dispose();
    bodyCache.plateDecal?.dispose();
    bodyCache = null;
  }
}
