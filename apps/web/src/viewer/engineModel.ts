import type { Group, Material, Mesh, MeshStandardMaterial, Object3D } from "three";
import { engineFinishFor } from "./engineFinish.js";
import type { PartModel } from "./partModels.js";
import { applySurfaceDetail, scaleSurfaceProfile, surfaceProfileFor } from "./surfaceDetail.js";

export type EnginePartModel = {
  object: Object3D;
  materials: Material[];
};

const RESERVED_NAME_PATTERN = /[[\].:/]/g;

function sanitizeNodeName(name: string): string {
  return name.replace(/\s/g, "_").replace(RESERVED_NAME_PATTERN, "");
}

/**
 * Extrai cada peça do GLB do motor (nós nomeados `part.<sistema>.*`) a partir
 * do manifesto do perfil e clona seus materiais para que opacidade/destaque
 * possam variar por peça sem contaminar as demais.
 */
export function prepareEngineModel(
  source: Object3D,
  partModels: ReadonlyMap<string, PartModel>,
): Map<string, EnginePartModel> {
  source.updateMatrixWorld(true);
  const nodeByName = new Map<string, Object3D>();
  source.traverse((object) => {
    if (object.name) {
      nodeByName.set(object.name, object);
    }
  });

  const prepared = new Map<string, EnginePartModel>();

  for (const [partId, model] of partModels) {
    const node =
      nodeByName.get(model.nodeName) ??
      nodeByName.get(sanitizeNodeName(model.nodeName)) ??
      nodeByName.get(model.nodeName.replace(/\./g, ""));
    if (!node) {
      continue;
    }

    const object = node.clone(true);
    object.position.set(0, 0, 0);
    object.quaternion.identity();
    object.scale.set(1, 1, 1);

    const materialClones = new Map<Material, Material>();
    const materials: Material[] = [];

    object.traverse((child) => {
      const mesh = child as Mesh;
      if (!mesh.isMesh) {
        return;
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const sourceMaterial = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!sourceMaterial) {
        return;
      }

      let clone = materialClones.get(sourceMaterial);
      if (!clone) {
        clone = sourceMaterial.clone();
        clone.name = `${sourceMaterial.name || "material"}-${partId}`;
        const standard = clone as MeshStandardMaterial;
        // Acabamento técnico: brilho controlado, mas com contraste real entre
        // fundido fosco, alumínio acetinado, aço usinado e borracha.
        standard.metalness = Math.min(0.62, standard.metalness * 0.92);
        standard.roughness = Math.min(0.88, Math.max(0.24, standard.roughness + 0.02));
        standard.envMapIntensity = 0.92;
        standard.flatShading = false;

        const finish = engineFinishFor(partId, sourceMaterial.name);
        if (finish) {
          if (finish.color) {
            standard.color.set(finish.color);
          }
          if (finish.metalness !== undefined) {
            standard.metalness = finish.metalness;
          }
          if (finish.roughness !== undefined) {
            standard.roughness = finish.roughness;
          }
          if (finish.envMapIntensity !== undefined) {
            standard.envMapIntensity = finish.envMapIntensity;
          }
        }

        const profileMaterial =
          partId === "part.engine.exhaust-manifold"
            ? "Ferro fundido — escape"
            : sourceMaterial.name;
        const baseProfile = surfaceProfileFor(profileMaterial);
        const isCastBody = partId === "part.engine.block" || partId === "part.engine.crankcase";
        const tunedProfile =
          partId === "part.engine.exhaust-manifold"
            ? scaleSurfaceProfile(
                {
                  ...baseProfile,
                  grainFreq: [62, 62, 62],
                  bump: 0.042,
                  macroBump: 0.085,
                  pitAmount: 0.16,
                  grimeAmount: 0.18,
                  dustAmount: 0.04,
                  patinaAmount: 0.12,
                  patinaColor: [0.16, 0.13, 0.1],
                  oilAmount: 0.05,
                  heatTintAmount: 0.24,
                },
                0.95,
              )
            : scaleSurfaceProfile(baseProfile, isCastBody ? 0.78 : 0.9);
        applySurfaceDetail(standard, tunedProfile);
        materialClones.set(sourceMaterial, clone);
        materials.push(clone);
      }
      mesh.material = clone;
      mesh.userData.partId = partId;
    });

    prepared.set(partId, { object, materials });
  }

  return prepared;
}

export function applyEnginePartMaterials(
  model: EnginePartModel,
  opacity: number,
  emissive: string,
  emissiveIntensity: number,
): void {
  for (const material of model.materials) {
    material.transparent = opacity < 1;
    material.opacity = opacity;
    material.depthWrite = opacity > 0.5;
    const lit = material as Material & {
      emissive?: { set: (value: string) => void };
      emissiveIntensity?: number;
    };
    if (lit.emissive) {
      lit.emissive.set(emissive);
      lit.emissiveIntensity = emissiveIntensity;
    }
  }
}

export function asGroup(object: Object3D): Group {
  return object as Group;
}
