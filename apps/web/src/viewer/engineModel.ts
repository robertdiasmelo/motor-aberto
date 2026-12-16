import type { Group, Material, Mesh, MeshStandardMaterial, Object3D } from "three";
import { AP1600_MODEL_URL, PART_MODEL_BY_ID } from "./partModels.js";

export { AP1600_MODEL_URL };

export type EnginePartModel = {
  object: Object3D;
  materials: Material[];
};

const RESERVED_NAME_PATTERN = /[[\].:/]/g;

function sanitizeNodeName(name: string): string {
  return name.replace(/\s/g, "_").replace(RESERVED_NAME_PATTERN, "");
}

/**
 * Extrai cada peça do GLB do AP-1600 (nós nomeados `part.engine.*`) e clona
 * seus materiais para que opacidade/destaque possam variar por peça sem
 * contaminar as demais.
 */
export function prepareEngineModel(source: Object3D): Map<string, EnginePartModel> {
  source.updateMatrixWorld(true);
  const nodeByName = new Map<string, Object3D>();
  source.traverse((object) => {
    if (object.name) {
      nodeByName.set(object.name, object);
    }
  });

  const prepared = new Map<string, EnginePartModel>();

  for (const [partId, model] of PART_MODEL_BY_ID) {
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
        // Acabamento técnico: menos brilho, mais matéria e contraste de forma.
        standard.metalness = Math.min(0.5, standard.metalness * 0.7);
        standard.roughness = Math.min(0.84, Math.max(0.46, standard.roughness + 0.06));
        standard.envMapIntensity = 0.78;
        standard.flatShading = false;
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
