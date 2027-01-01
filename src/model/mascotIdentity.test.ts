import * as THREE from "three";
import { expect, it } from "vitest";
import { DEFAULT_POSE } from "../core/types";
import { CARE_MARK } from "./careMark";
import { FillyModel } from "./FillyModel";
import { disposeFillyGeometryCache } from "./geometry";

it("keeps the CARE crown, notch, side pixels and stem visible from the front", () => {
  const model = new FillyModel();
  try {
    model.applyPose(DEFAULT_POSE, 0);
    model.updateMatrixWorld(true);
    const { bodyGroup, body } = model.parts;
    const { tile, plate, plateShadow } = model.materials;
    // Ignore the expression layers while preserving occlusion between the logo parts.
    const surfaces: THREE.Mesh[] = [];
    bodyGroup.traverseVisible((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      if (part === body || [tile, plate, plateShadow].includes(part.material)) {
        surfaces.push(part);
      }
    });

    const ray = new THREE.Raycaster();
    const step = CARE_MARK.module;
    const row = (y: number) => [-2, -1, 0, 1, 2].map((x) => {
      bodyGroup.localToWorld(ray.ray.origin.set(x * step, y * step, 2));
      const hit = ray.intersectObjects<THREE.Mesh>(surfaces, false)[0];
      if (!hit) return " ";
      const { material } = hit.object;
      const front = Array.isArray(material) ? material[hit.face!.materialIndex] : material;
      if (front === model.materials.body) return "·";
      if (front === tile) return "L";
      return front === plate ? "D" : "?";
    }).join("");

    // Filly broadens the dark face between the light pixels, retaining a cream notch.
    expect([2, 1.5, 0.75, 0, -1].map(row)).toEqual([
      " L·L ",
      " D·D ",
      "LDDDL",
      "·DDD·",
      "··D··",
    ]);
  } finally {
    model.dispose();
    disposeFillyGeometryCache();
  }
});
