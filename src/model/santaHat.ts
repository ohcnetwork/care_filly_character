/**
 * A plush Santa hat that covers Filly's whole head. A fluffy brim rings the
 * top of the shell, the red hat body rises from it and flops over to the
 * right, and the pompom hangs beside the right side tile. It is parented to
 * the body group, so it squashes and tilts with the body; the caller hides
 * the crown horns it would otherwise pierce.
 */
import * as THREE from "three";
import { BODY_SCALE } from "./geometry";

const HAT = Object.freeze({
  /** Brim height in body coordinates, just above the face plate's top edge. */
  brimY: 0.49,
  /** Backward tilt (radians): the hat sits back on the head, clear of the face. */
  tilt: -0.18,
  brimRadius: 0.95,
  brimTube: 0.12,
  /** The shell's front-to-back squash, applied to the brim and hat base. */
  depth: BODY_SCALE.z / BODY_SCALE.x,
  /** Hat body radius at the brim and at the floppy tip. */
  baseRadius: 0.92,
  tipRadius: 0.06,
  pompomRadius: 0.15,
});

/** The hat's spine, from the brim centre up, over and down to the right. */
const SPINE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(0.12, 0.55, 0),
    new THREE.Vector3(0.55, 0.72, 0),
    new THREE.Vector3(0.98, 0.4, 0),
  ],
  false,
  "centripetal",
);

const SPINE_SEGMENTS = 64;
const RING_SEGMENTS = 48;

/** Spine fraction that keeps the full brim width, so the hat hugs the head. */
const CROWN_HOLD = 0.12;

/** Radius along the spine: full over the head, easing in to a thin tip. */
function radiusAt(t: number): number {
  const u = Math.max(0, t - CROWN_HOLD) / (1 - CROWN_HOLD);
  const taper = Math.pow(1 - u, 1.35);
  return HAT.tipRadius + (HAT.baseRadius - HAT.tipRadius) * taper;
}

/**
 * Sweep a tapering tube along the planar spine (z = 0). Each ring lies across
 * the spine; near the brim it is squashed front-to-back like the shell.
 */
function buildHatBodyGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const centre = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= SPINE_SEGMENTS; i++) {
    const t = i / SPINE_SEGMENTS;
    SPINE.getPointAt(t, centre);
    SPINE.getTangentAt(t, tangent);
    // In-plane normal, perpendicular to the tangent; z is the other axis.
    normal.crossVectors(Z, tangent).normalize();
    const r = radiusAt(t);
    const depth = THREE.MathUtils.lerp(HAT.depth + 0.04, 1, Math.min(1, t * 1.6));
    for (let j = 0; j < RING_SEGMENTS; j++) {
      const a = (j / RING_SEGMENTS) * Math.PI * 2;
      const n = Math.cos(a) * r;
      const z = Math.sin(a) * r * depth;
      positions.push(centre.x + normal.x * n, centre.y + normal.y * n, z);
    }
  }
  for (let i = 0; i < SPINE_SEGMENTS; i++) {
    for (let j = 0; j < RING_SEGMENTS; j++) {
      const a = i * RING_SEGMENTS + j;
      const b = i * RING_SEGMENTS + ((j + 1) % RING_SEGMENTS);
      const c = a + RING_SEGMENTS;
      const d = b + RING_SEGMENTS;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export interface SantaHat {
  group: THREE.Group;
  dispose(): void;
}

/** Build the hat. The caller parents `group` to the body group. */
export function buildSantaHat(): SantaHat {
  const red = new THREE.MeshStandardMaterial({ color: "#d42a2a", roughness: 0.78 });
  const fur = new THREE.MeshStandardMaterial({ color: "#fbfbf6", roughness: 1 });

  const group = new THREE.Group();
  group.name = "santaHat";
  group.position.y = HAT.brimY;
  group.rotation.x = HAT.tilt;

  const coneGeometry = buildHatBodyGeometry();
  const cone = new THREE.Mesh(coneGeometry, red);
  cone.name = "hatCone";

  // A soft dome under the swept body fills the fold where it bends right.
  const crownGeometry = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const crown = new THREE.Mesh(crownGeometry, red);
  crown.name = "hatCrown";
  crown.scale.set(HAT.baseRadius, 0.58, HAT.baseRadius * (HAT.depth + 0.04));

  const brimGeometry = new THREE.TorusGeometry(HAT.brimRadius, HAT.brimTube, 20, 72);
  const brim = new THREE.Mesh(brimGeometry, fur);
  brim.name = "hatBrim";
  brim.rotation.x = Math.PI / 2;
  brim.scale.set(1, HAT.depth, 1);

  const pompomGeometry = new THREE.IcosahedronGeometry(HAT.pompomRadius, 4);
  const pompom = new THREE.Mesh(pompomGeometry, fur);
  pompom.name = "hatPompom";
  SPINE.getPointAt(1, pompom.position);

  for (const mesh of [cone, crown, brim, pompom]) mesh.castShadow = true;
  group.add(cone, crown, brim, pompom);

  return {
    group,
    dispose() {
      coneGeometry.dispose();
      crownGeometry.dispose();
      brimGeometry.dispose();
      pompomGeometry.dispose();
      red.dispose();
      fur.dispose();
    },
  };
}
