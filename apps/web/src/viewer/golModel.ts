import {
  Box3,
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Vector3,
} from "three";
import { VEHICLE_DIMENSIONS } from "./vehicleSystems.js";

export const GOL_MODEL_URL = "/models/gol-g2.glb";

export type GolModelParts = {
  root: Group;
  body: Group;
  wheels: Group;
};

const PAINT_COLOR = "#a52822";

function isWheelMesh(mesh: Mesh, center: Vector3, size: Vector3): boolean {
  const materialName = Array.isArray(mesh.material) ? mesh.material[0]?.name : mesh.material.name;

  if (materialName === "material_0" || materialName === "material_1") {
    return true;
  }

  return (
    materialName === "Metallic" &&
    size.y < 0.8 &&
    size.x < 0.8 &&
    center.y < 0.7 &&
    Math.abs(center.x) < 1.65
  );
}

function createBodyPaint(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    name: "Gol vermelho — pintura",
    color: PAINT_COLOR,
    metalness: 0.34,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.15,
  });
}

function createRimMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    name: "Rodas — preto metálico",
    color: "#16191d",
    metalness: 0.78,
    roughness: 0.3,
    envMapIntensity: 0.95,
  });
}

/**
 * Prepara o GLB licenciado do Gol G2 para o referencial do Motor Aberto:
 * frente em -X, solo em Y=0, comprimento real de 3,807 m. A malha é separada
 * em carroceria e rodas para manter a seleção de sistemas e o raio-X.
 */
export function prepareGolModel(source: Object3D): GolModelParts {
  const root = new Group();
  root.name = "gol-g2-model";
  const body = new Group();
  body.name = "gol-g2-body";
  const wheels = new Group();
  wheels.name = "gol-g2-wheels";
  root.add(body, wheels);

  const content = new Group();
  content.name = "gol-g2-content";
  root.add(content);

  const clone = source.clone(true);
  clone.updateMatrixWorld(true);

  const meshes: Mesh[] = [];
  clone.traverse((object) => {
    if (object instanceof Mesh) {
      meshes.push(object);
    }
  });

  for (const mesh of meshes) {
    // Achata a hierarquia do Sketchfab preservando a transformação global de
    // cada malha; mover durante traverse() corromperia a lista de filhos.
    mesh.matrix.copy(mesh.matrixWorld);
    mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
    content.add(mesh);
  }

  const rawBox = new Box3().setFromObject(content);
  const rawSize = rawBox.getSize(new Vector3());
  const longestAxis = Math.max(rawSize.x, rawSize.z);
  const scale = VEHICLE_DIMENSIONS.length / longestAxis;

  root.rotation.y = Math.PI / 2;
  root.scale.setScalar(scale);
  root.updateMatrixWorld(true);

  const box = new Box3().setFromObject(content);
  const center = box.getCenter(new Vector3());
  root.position.set(-center.x, -box.min.y, -center.z);
  root.updateMatrixWorld(true);

  const paint = createBodyPaint();
  const rim = createRimMaterial();
  const wheelBox = new Box3();
  const wheelCenter = new Vector3();
  const wheelSize = new Vector3();

  for (const mesh of meshes) {
    wheelBox.setFromObject(mesh);
    wheelBox.getCenter(wheelCenter);
    wheelBox.getSize(wheelSize);

    const wheel = isWheelMesh(mesh, wheelCenter, wheelSize);
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const materialName = material?.name ?? "";

    if (wheel && materialName === "Metallic") {
      mesh.material = rim;
    } else if (wheel && materialName === "material_0" && material) {
      const badge = material.clone() as MeshStandardMaterial;
      badge.name = "Centro das rodas — preto";
      badge.color.set("#454b52");
      badge.metalness = 0.72;
      badge.roughness = 0.36;
      mesh.material = badge;
    } else if (!wheel && (materialName === "Metallic" || materialName === "Paint")) {
      mesh.material = paint;
    }

    mesh.userData.systemId = wheel ? "wheels" : "body";
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (wheel ? wheels : body).add(mesh);
  }

  root.remove(content);
  return { root, body, wheels };
}

export type GolMaterialState = {
  opacity: number;
  emissive?: string;
  emissiveIntensity?: number;
};

export function applyGolMaterialState(
  group: Object3D,
  { opacity, emissive = "#000000", emissiveIntensity = 0 }: GolMaterialState,
): void {
  group.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      material.transparent = opacity < 1;
      material.opacity = opacity;
      material.depthWrite = opacity > 0.5;

      if ("emissive" in material) {
        const standard = material as MeshStandardMaterial;
        standard.emissive = new Color(emissive);
        standard.emissiveIntensity = emissiveIntensity;
      }
    }
  });
}
