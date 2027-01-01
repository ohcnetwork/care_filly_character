/**
 * Soft contact shadow: a radial-gradient plane lying just below the feet.
 */
import * as THREE from "three";
import { createCanvasSurface } from "./canvas";
import type { FillyMaterials } from "./materials";

/** Extra depth keeps a soft edge visible from the low studio camera. */
export const SHADOW = { w: 2.02, h: 1.42, y: -1.003, z: 0.28, opacity: 0.34 } as const;

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Contact shadow mesh with pose-driven fade/shrink. */
export class ContactShadow {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.MeshBasicMaterial;
  private readonly texture: THREE.CanvasTexture | null;
  private readonly geometry: THREE.PlaneGeometry;

  constructor(materials: FillyMaterials) {
    this.material = materials.shadow.clone();
    this.material.transparent = true;
    this.material.depthWrite = false;
    this.material.opacity = SHADOW.opacity;

    const surface = createCanvasSurface(128, 128);
    if (surface) {
      const { ctx } = surface;
      // One broad pool under the shell and two softer edges at the soles.
      const spot = (x: number, y: number, radius: number, strength: number) => {
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(0.35, "rgba(255,255,255,0.6)");
        grad.addColorStop(0.7, "rgba(255,255,255,0.15)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = strength;
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
      };
      spot(64, 64, 64, 0.8);
      spot(40, 75, 25, 0.8);
      spot(88, 75, 25, 0.8);
      surface.texture.needsUpdate = true;
      // White gradient (RGB) × material colour = tinted shadow; alpha falls off.
      this.material.map = surface.texture;
      this.material.needsUpdate = true;
      this.texture = surface.texture;
    } else {
      this.texture = null;
      this.material.opacity = SHADOW.opacity * 0.5;
    }

    this.geometry = new THREE.PlaneGeometry(SHADOW.w, SHADOW.h);
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.name = "shadow";
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.set(0, SHADOW.y, SHADOW.z);
    this.mesh.renderOrder = -1;
  }

  /** Shrink + fade as the body rises; widen with horizontal squash. */
  update(bodyY: number, bodyScaleX: number): void {
    const lift = clamp01(bodyY);
    const s = 1 - 0.4 * lift;
    this.mesh.scale.set(s * bodyScaleX, s, 1);
    this.material.opacity = SHADOW.opacity * (1 - 0.75 * clamp01(3 * lift));
  }

  dispose(): void {
    this.texture?.dispose();
    this.material.dispose();
    this.geometry.dispose();
  }
}
