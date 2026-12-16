import type { Mesh, MeshStandardMaterial, Object3D } from "three";
import { GOL_UNDERBODY_MODEL_URL } from "./modelAssets.js";
import { applySurfaceDetail, scaleSurfaceProfile, surfaceProfileFor } from "./surfaceDetail.js";

export const UNDERBODY_MODEL_URL = GOL_UNDERBODY_MODEL_URL;

export const UNDERBODY_SYSTEM_IDS = [
  "body",
  "exhaust",
  "fuel",
  "transmission",
  "suspension",
  "brakes",
  "cooling",
  "lubrication",
  "ignition",
] as const;

export type UnderbodySystemId = (typeof UNDERBODY_SYSTEM_IDS)[number];

export type UnderbodyPart = {
  systemId: UnderbodySystemId;
  object: Object3D;
  materials: MeshStandardMaterial[];
};

function sanitized(name: string): string {
  return name.replace(/\s/g, "_").replace(/[[\].:/]/g, "");
}

export function prepareUnderbodyModel(source: Object3D): Map<UnderbodySystemId, UnderbodyPart> {
  source.updateMatrixWorld(true);
  const nodes = new Map<string, Object3D>();
  source.traverse((object) => {
    if (object.name) {
      nodes.set(object.name, object);
    }
  });

  const prepared = new Map<UnderbodySystemId, UnderbodyPart>();

  for (const systemId of UNDERBODY_SYSTEM_IDS) {
    const nodeName = `system.${systemId}`;
    const node = nodes.get(nodeName) ?? nodes.get(sanitized(nodeName));
    if (!node) {
      continue;
    }

    const object = node.clone(true);
    const materialClones = new Map<object, MeshStandardMaterial>();
    const materials: MeshStandardMaterial[] = [];

    object.traverse((child) => {
      const mesh = child as Mesh;
      if (!mesh.isMesh) {
        return;
      }
      mesh.userData.systemId = systemId;
      const sourceMaterial = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!sourceMaterial) {
        return;
      }
      let clone = materialClones.get(sourceMaterial);
      if (!clone) {
        const cloned = sourceMaterial.clone() as MeshStandardMaterial;
        cloned.envMapIntensity = 1.45;
        applySurfaceDetail(
          cloned,
          scaleSurfaceProfile(surfaceProfileFor(sourceMaterial.name), 0.58),
        );
        clone = cloned;
        materialClones.set(sourceMaterial, clone);
        materials.push(clone);
      }
      mesh.material = clone;
    });

    prepared.set(systemId, { systemId, object, materials });
  }

  return prepared;
}

export function applyUnderbodyMaterials(
  part: UnderbodyPart,
  opacity: number,
  emissive: string,
  emissiveIntensity: number,
): void {
  for (const material of part.materials) {
    material.transparent = opacity < 1;
    material.opacity = opacity;
    material.depthWrite = opacity > 0.5;
    material.emissive.set(emissive);
    material.emissiveIntensity = emissiveIntensity;
  }
}
