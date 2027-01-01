import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { FillyAnimator } from "../animation/FillyAnimator";
import { BOUNCE_HEIGHT, BOUNCE_PERIOD } from "../animation/modulators";
import { FillyModel } from "./FillyModel";
import { disposeFillyGeometryCache } from "./geometry";
import { FOOT } from "./limbs";

describe("Filly's footing", () => {
  afterAll(() => disposeFillyGeometryCache());

  it("keeps both soles planted through the listening tilt and sleepy breathing", () => {
    const model = new FillyModel();
    const { footL, footR } = model.parts;
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    try {
      for (const state of ["listening", "sleepy"] as const) {
        const animator = new FillyAnimator({ initialState: state });
        for (const time of [0, 0.6, 1.8, 3.5]) {
          const pose = animator.stepTo(time);
          model.applyPose(pose, time);
          model.updateMatrixWorld(true);
          for (const foot of [footL, footR]) {
            const side = foot === footL ? -1 : 1;
            expect(foot.getWorldPosition(center).x).toBeCloseTo(side * FOOT.x * pose.bodyScaleX, 5);
            expect(box.setFromObject(foot, true).min.y).toBeCloseTo(-1, 3);
          }
        }
      }
    } finally {
      model.dispose();
    }
  });

  it("lifts both feet for a bounce while the shadow fades in place", () => {
    const model = new FillyModel();
    const { footL, footR, shadow } = model.parts;
    const animator = new FillyAnimator({ initialState: "happy" });
    const box = new THREE.Box3();
    const material = shadow.material as THREE.MeshBasicMaterial;
    try {
      model.applyPose(animator.update(0));
      const ground = shadow.getWorldPosition(new THREE.Vector3());
      const opacity = material.opacity;
      for (const [time, lift] of [[BOUNCE_PERIOD / 2, BOUNCE_HEIGHT], [BOUNCE_PERIOD, 0]]) {
        model.applyPose(animator.stepTo(time), time);
        model.updateMatrixWorld(true);
        for (const foot of [footL, footR]) {
          expect(box.setFromObject(foot, true).min.y).toBeCloseTo(-1 + lift, 3);
        }
        expect(shadow.getWorldPosition(new THREE.Vector3())).toEqual(ground);
        if (lift > 0) expect(material.opacity).toBeLessThan(opacity);
        else expect(material.opacity).toBeCloseTo(opacity);
      }
    } finally {
      model.dispose();
    }
  });
});
