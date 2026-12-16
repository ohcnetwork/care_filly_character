import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { createPose } from "@/core/types";
import { FillyModel } from "./FillyModel";
import { disposeFillyGeometryCache } from "./geometry";

function worldBox(obj: THREE.Object3D): THREE.Box3 {
  obj.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(obj);
}

describe("santa hat", () => {
  afterAll(() => disposeFillyGeometryCache());

  it("is absent by default and the horns show", () => {
    const model = new FillyModel();
    expect(model.parts.hat).toBeUndefined();
    expect(model.getObjectByName("santaHat")).toBeUndefined();
    expect(model.parts.earL.visible).toBe(true);
    expect(model.parts.earR.visible).toBe(true);
    model.dispose();
  });

  it("covers the head: a cone, crown, brim and pompom on the body, horns tucked away", () => {
    const model = new FillyModel({ hat: "santa" });
    const hat = model.parts.hat!;
    expect(hat).toBeInstanceOf(THREE.Group);
    expect(hat.parent).toBe(model.parts.bodyGroup);
    const names: string[] = [];
    hat.traverse((o) => {
      if (o instanceof THREE.Mesh) names.push(o.name);
    });
    expect(names.sort()).toEqual(["hatBrim", "hatCone", "hatCrown", "hatPompom"]);
    expect(model.parts.earL.visible).toBe(false);
    expect(model.parts.earR.visible).toBe(false);
    model.dispose();
  });

  it("sits over the top of the body, flops right, and stays finite through a pose", () => {
    const model = new FillyModel({ hat: "santa" });
    model.applyPose(createPose({ bodyRoll: 0.2, bodyScaleY: 1.1 }), 0);
    const hat = worldBox(model.parts.hat!);
    for (const v of [hat.min, hat.max]) {
      expect(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)).toBe(true);
    }
    const body = worldBox(model.parts.body);
    expect(hat.max.y).toBeGreaterThan(body.max.y);
    expect(hat.min.y).toBeLessThan(body.max.y);
    const pompom = worldBox(model.getObjectByName("hatPompom")!);
    expect(pompom.getCenter(new THREE.Vector3()).x).toBeGreaterThan(0.4);
    model.dispose();
    expect(() => model.dispose()).not.toThrow();
  });
});
