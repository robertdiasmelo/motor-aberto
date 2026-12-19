import { Group, type Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { golDetailFinishFor, underbodyFinishFor } from "./carFinish.js";
import type { Vec3 } from "./explode.js";
import { GOL_UNDERBODY_MODEL_URL } from "./modelAssets.js";
import { repairCatalogBodyCap, repairUnderbodyFuelFiller } from "./modelRepairs.js";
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

export type UnderbodyPreparedPart = {
  object: Object3D;
  materials: MeshStandardMaterial[];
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

function prepareUnderbodyMaterial(
  sourceMaterial: MeshStandardMaterial,
  materialClones: Map<MeshStandardMaterial, MeshStandardMaterial>,
  materials: MeshStandardMaterial[],
): MeshStandardMaterial {
  const cached = materialClones.get(sourceMaterial);
  if (cached) {
    return cached;
  }
  const cloned = sourceMaterial.clone();
  cloned.envMapIntensity = 0.9;
  const materialName = sourceMaterial.name ?? "";
  const finish = underbodyFinishFor(materialName) ?? golDetailFinishFor(materialName);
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
  applySurfaceDetail(cloned, scaleSurfaceProfile(surfaceProfileFor(sourceMaterial.name), 0.72));
  materialClones.set(sourceMaterial, cloned);
  materials.push(cloned);
  return cloned;
}

export type ScenePartNodeSelector = {
  nodeName?: string;
  nodePrefixes?: readonly string[];
  nodeExcludes?: readonly string[];
};

function matchesScenePartSelector(name: string, selector: ScenePartNodeSelector): boolean {
  const normalized = normalizedNodeName(name);
  if (selector.nodeName) {
    return normalized === normalizedNodeName(selector.nodeName);
  }
  const prefixes = selector.nodePrefixes ?? [];
  if (prefixes.length === 0) {
    return false;
  }
  const matchesPrefix = prefixes.some(
    (prefix) => name.startsWith(prefix) || normalized.startsWith(normalizedNodeName(prefix)),
  );
  if (!matchesPrefix) {
    return false;
  }
  return !(selector.nodeExcludes ?? []).some(
    (exclude) => name.startsWith(exclude) || normalized.startsWith(normalizedNodeName(exclude)),
  );
}

/**
 * Isola um nó `part.*` (ou um conjunto de nós por prefixo, ex.: peças do
 * interior em `gol-details.glb`) para a prévia 3D da ficha, com o mesmo
 * acabamento PBR/micro-relevo usado no carro.
 */
export function prepareUnderbodyPartModel(
  source: Object3D,
  selector: string | ScenePartNodeSelector,
): UnderbodyPreparedPart | null {
  source.updateMatrixWorld(true);
  const config: ScenePartNodeSelector =
    typeof selector === "string" ? { nodeName: selector } : selector;
  const matched: Object3D[] = [];
  source.traverse((object) => {
    if (object.name && matchesScenePartSelector(object.name, config)) {
      matched.push(object);
    }
  });
  if (matched.length === 0) {
    return null;
  }

  const first = matched[0];
  let object: Object3D;
  if (matched.length === 1 && first) {
    object = first.clone(true);
  } else {
    object = new Group();
    for (const node of matched) {
      object.add(node.clone(true));
    }
  }
  object.position.set(0, 0, 0);
  object.quaternion.identity();
  object.scale.set(1, 1, 1);
  object.traverse((child) => {
    // nós raiz clonados de GLBs de catálogo mantêm identidade; só garantimos
    // que filhos diretos múltiplos não carreguem deslocamento do contêiner.
    if (child !== object && matched.length > 1) {
      child.position.set(0, 0, 0);
      child.quaternion.identity();
      child.scale.set(1, 1, 1);
    }
  });

  object.updateMatrixWorld(true);
  repairUnderbodyFuelFiller(object);
  repairCatalogBodyCap(object);

  const materialClones = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const materials: MeshStandardMaterial[] = [];
  object.traverse((child) => {
    const mesh = child as Mesh;
    if (!mesh.isMesh) {
      return;
    }
    const sourceMaterial = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!sourceMaterial) {
      return;
    }
    mesh.material = prepareUnderbodyMaterial(
      sourceMaterial as MeshStandardMaterial,
      materialClones,
      materials,
    );
  });

  return { object, materials };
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
    object.updateMatrixWorld(true);
    repairUnderbodyFuelFiller(object);
    const materialClones = new Map<MeshStandardMaterial, MeshStandardMaterial>();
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
      mesh.material = prepareUnderbodyMaterial(
        sourceMaterial as MeshStandardMaterial,
        materialClones,
        materials,
      );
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
