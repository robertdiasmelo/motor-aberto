import type { Mesh, MeshStandardMaterial, Object3D } from "three";
import { underbodyFinishFor } from "./carFinish.js";
import type { Vec3 } from "./explode.js";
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

export type UnderbodySubPartInfo = {
  label: string;
  labelPosition: Vec3;
};

/** Subconjuntos com sub-explosão e rótulos próprios no viewer. */
export const UNDERBODY_SUBPART_INFO: Record<string, UnderbodySubPartInfo> = {
  "suspension.front": {
    label: "Suspensão dianteira",
    labelPosition: [-1.14, 0.86, 0.18],
  },
  "suspension.antiroll": {
    label: "Barra estabilizadora",
    labelPosition: [-1.34, 0.42, 0.35],
  },
  "suspension.steering": {
    label: "Direção",
    labelPosition: [-0.72, 0.28, 0.42],
  },
  "suspension.rear": {
    label: "Eixo traseiro",
    labelPosition: [1.18, 0.8, 0.34],
  },
  "brakes.hydraulic": {
    label: "Cilindro mestre e servo",
    labelPosition: [-0.5, 0.98, 0.36],
  },
  "brakes.front": {
    label: "Freios dianteiros",
    labelPosition: [-1.1, 0.66, -0.62],
  },
  "brakes.rear": {
    label: "Tambores traseiros",
    labelPosition: [1.3, 0.62, 0.62],
  },
  "brakes.lines": {
    label: "Linhas e válvula",
    labelPosition: [0.34, 0.36, -0.4],
  },
};

export type UnderbodySubPart = UnderbodySubPartInfo & {
  id: string;
  object: Object3D;
  basePosition: Vec3;
};

export type UnderbodyPart = {
  systemId: UnderbodySystemId;
  object: Object3D;
  materials: MeshStandardMaterial[];
  subParts: UnderbodySubPart[];
};

function sanitized(name: string): string {
  return name.replace(/\s/g, "_").replace(/[[\].:/]/g, "");
}

function normalizedNodeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const SUBPART_BY_NODE = new Map(
  Object.entries(UNDERBODY_SUBPART_INFO).map(([id, info]) => [
    normalizedNodeName(id),
    { id, ...info },
  ]),
);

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
    const subParts: UnderbodySubPart[] = [];

    object.traverse((child) => {
      if (child !== object) {
        const info = SUBPART_BY_NODE.get(normalizedNodeName(child.name));
        if (info) {
          subParts.push({
            id: info.id,
            label: info.label,
            labelPosition: info.labelPosition,
            object: child,
            basePosition: child.position.toArray() as Vec3,
          });
        }
      }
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
        cloned.envMapIntensity = 0.9;
        const finish = underbodyFinishFor(sourceMaterial.name ?? "");
        if (finish) {
          if (finish.color) {
            cloned.color.set(finish.color);
          }
          if (finish.metalness !== undefined) {
            cloned.metalness = finish.metalness;
          }
          if (finish.roughness !== undefined) {
            cloned.roughness = finish.roughness;
          }
          if (finish.envMapIntensity !== undefined) {
            cloned.envMapIntensity = finish.envMapIntensity;
          }
        }
        applySurfaceDetail(
          cloned,
          scaleSurfaceProfile(surfaceProfileFor(sourceMaterial.name), 0.72),
        );
        clone = cloned;
        materialClones.set(sourceMaterial, clone);
        materials.push(clone);
      }
      mesh.material = clone;
    });

    prepared.set(systemId, { systemId, object, materials, subParts });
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
