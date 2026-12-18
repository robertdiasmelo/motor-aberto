import {
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Vector3,
} from "three";
import { applyCarPaintDetail, golDetailFinishFor } from "./carFinish.js";
import { GOL_VEHICLE_MODEL_URL } from "./modelAssets.js";
import { applySurfaceDetail, scaleSurfaceProfile, surfaceProfileFor } from "./surfaceDetail.js";
import { BODY_GROUND_OFFSET, VEHICLE_DIMENSIONS } from "./vehicleSystems.js";

export const GOL_MODEL_URL = GOL_VEHICLE_MODEL_URL;

export type WheelCornerName = "front-left" | "front-right" | "rear-left" | "rear-right";

export type WheelCorner = {
  name: WheelCornerName;
  group: Group;
};

export type GolModelParts = {
  root: Group;
  body: Group;
  wheels: Group;
  wheelCorners: WheelCorner[];
};

/** Vidro fumê translúcido: deixa ver o interior sem perder os reflexos. */
const GLASS_OPACITY = 0.4;

function openBlackUnderside(mesh: Mesh, worldMatrix: import("three").Matrix4): void {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  if (!pos) {
    return;
  }
  const index = geo.index;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const ab = new Vector3();
  const ac = new Vector3();

  const isUnderside = (i0: number, i1: number, i2: number): boolean => {
    a.fromBufferAttribute(pos, i0).applyMatrix4(worldMatrix);
    b.fromBufferAttribute(pos, i1).applyMatrix4(worldMatrix);
    c.fromBufferAttribute(pos, i2).applyMatrix4(worldMatrix);
    if (a.y >= 0.17 || b.y >= 0.17 || c.y >= 0.17) {
      return false;
    }
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    return ab.cross(ac).y < -0.01;
  };

  if (index) {
    const kept: number[] = [];
    for (let t = 0; t < index.count; t += 3) {
      const i0 = index.getX(t);
      const i1 = index.getX(t + 1);
      const i2 = index.getX(t + 2);
      if (!isUnderside(i0, i1, i2)) {
        kept.push(i0, i1, i2);
      }
    }
    if (kept.length === index.count) {
      return;
    }
    geo.setIndex(kept);
  } else {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const normal = geo.attributes.normal;
    const uv = geo.attributes.uv;
    for (let t = 0; t < pos.count; t += 3) {
      if (isUnderside(t, t + 1, t + 2)) {
        continue;
      }
      for (const i of [t, t + 1, t + 2]) {
        positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
        if (normal) {
          normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        }
        if (uv) {
          uvs.push(uv.getX(i), uv.getY(i));
        }
      }
    }
    const updated = new BufferGeometry();
    updated.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    if (normal && normals.length) {
      updated.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
    }
    if (uv && uvs.length) {
      updated.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
    }
    mesh.geometry = updated;
    return;
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

/**
 * O GLB licenciado do Gol traz um escapamento/ silencioso próprio na traseira
 * (malha `metal` de ~96 triângulos e a ponta escura em `Black`). O Motor Aberto
 * já adiciona o escapamento completo e selecionável no `underbody.glb`, então
 * essa malha original é descartada para não aparecer uma segunda saída.
 */
export function isLegacyExhaustMesh(
  materialName: string,
  center: { x: number; y: number; z: number },
  size: { x: number; y: number; z: number },
): boolean {
  const rearUnderbody =
    center.x > 1.1 && center.y > 0.05 && center.y < 0.55 && Math.abs(center.z) > 0.15;
  if (materialName === "metal") {
    return (
      rearUnderbody && size.x > 0.2 && size.x < 1 && size.y < 0.3 && size.z > 0.1 && size.z < 0.6
    );
  }
  if (materialName === "Black") {
    return center.x > 1.5 && center.y < 0.5 && Math.abs(center.z) > 0.2 && size.x < 0.2;
  }
  return false;
}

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
  const paint = new MeshPhysicalMaterial({
    name: "Gol vermelho — pintura",
    color: "#8e1f1b",
    metalness: 0.42,
    roughness: 0.19,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.34,
  });
  applyCarPaintDetail(paint, BODY_GROUND_OFFSET);
  return paint;
}

function createGlassMaterial(): MeshPhysicalMaterial {
  const glass = new MeshPhysicalMaterial({
    name: "Vidros — vidro fumê",
    color: "#33434c",
    metalness: 0,
    roughness: 0.045,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.85,
    transparent: true,
    opacity: GLASS_OPACITY,
    depthWrite: false,
    side: DoubleSide,
    ior: 1.5,
  });
  glass.userData.baseOpacity = GLASS_OPACITY;
  return glass;
}

function createRimMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    name: "Rodas — preto metálico",
    color: "#1b2026",
    metalness: 0.84,
    roughness: 0.26,
    envMapIntensity: 1.08,
  });
}

function createTrimMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    name: "Plástico preto semibrilho",
    color: "#15171a",
    metalness: 0.05,
    roughness: 0.54,
    envMapIntensity: 0.62,
  });
}

function createChromeMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    name: "Cromado/aço polido",
    color: "#b8bec4",
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.28,
  });
}

/**
 * Separa uma geometria de roda que contenha os dois lados do carro (os pneus
 * e aros do GLB licenciado vêm em pares por eixo) em duas geometrias, uma por
 * lado do plano Z=0. As atribuições de vértice são compartilhadas; só o índice
 * muda, então o custo é baixo e cada roda pode seguir seu próprio canto na
 * vista explodida.
 */
export function splitWheelGeometryBySide(mesh: Mesh): [BufferGeometry, BufferGeometry] | null {
  mesh.updateMatrixWorld(true);
  const geometry = mesh.geometry;
  const position = geometry.attributes.position;
  if (!position || position.count === 0) {
    return null;
  }
  const matrix = mesh.matrixWorld;
  const point = new Vector3();
  const worldZ = (index: number): number =>
    point.fromBufferAttribute(position, index).applyMatrix4(matrix).z;

  const sourceIndex = geometry.index;
  const triangleCount = sourceIndex ? sourceIndex.count / 3 : position.count / 3;
  const negative: number[] = [];
  const positive: number[] = [];

  for (let triangle = 0; triangle < triangleCount; triangle += 1) {
    const offset = triangle * 3;
    const i0 = sourceIndex ? sourceIndex.getX(offset) : offset;
    const i1 = sourceIndex ? sourceIndex.getX(offset + 1) : offset + 1;
    const i2 = sourceIndex ? sourceIndex.getX(offset + 2) : offset + 2;
    const centroidZ = (worldZ(i0) + worldZ(i1) + worldZ(i2)) / 3;
    const target = centroidZ < 0 ? negative : positive;
    target.push(i0, i1, i2);
  }

  if (negative.length === 0 || positive.length === 0) {
    return null;
  }

  const build = (indices: number[]): BufferGeometry => {
    const piece = new BufferGeometry();
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
      piece.setAttribute(name, attribute);
    }
    piece.setIndex(indices);
    piece.computeBoundingBox();
    piece.computeBoundingSphere();
    return piece;
  };

  return [build(negative), build(positive)];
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
  const glass = createGlassMaterial();
  const trim = createTrimMaterial();
  const chrome = createChromeMaterial();
  const surfaceClones = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const surfaceFor = (source: MeshStandardMaterial): MeshStandardMaterial => {
    let clone = surfaceClones.get(source);
    if (clone) {
      return clone;
    }
    clone = source.clone();
    const name = source.name ?? "";
    if (name === "material_1") {
      clone.name = "Pneus — borracha";
      clone.metalness = 0;
      clone.roughness = Math.max(0.8, clone.roughness);
      clone.envMapIntensity = 0.52;
    } else if (name === "material_3") {
      const lens = new MeshPhysicalMaterial({
        name: "Lanternas — lente",
        map: source.map,
        color: source.color,
        metalness: 0,
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.5,
        ior: 1.5,
        transparent: source.transparent,
        opacity: source.opacity,
        side: source.side,
        alphaTest: source.alphaTest,
      });
      lens.customProgramCacheKey = () => "motor-aberto-gol-lens-v1";
      clone = lens;
    } else if (name === "material_0") {
      clone.name = "Emblemas — metal";
      clone.envMapIntensity = 1.3;
    } else if (name === "material_2") {
      clone.name = "Acabamento texturizado";
      clone.roughness = 0.56;
      clone.envMapIntensity = 0.68;
    }
    surfaceClones.set(source, clone);
    return clone;
  };
  const wheelBox = new Box3();
  const wheelCenter = new Vector3();
  const wheelSize = new Vector3();
  let wheelMeshes: Mesh[] = [];

  for (const mesh of meshes) {
    wheelBox.setFromObject(mesh);
    wheelBox.getCenter(wheelCenter);
    wheelBox.getSize(wheelSize);

    const wheel = isWheelMesh(mesh, wheelCenter, wheelSize);
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const materialName = material?.name ?? "";
    if (isLegacyExhaustMesh(materialName, wheelCenter, wheelSize)) {
      mesh.removeFromParent();
      continue;
    }
    // O GLB original usa "Black" para vidros e peças internas; a malha
    // grande ao longo de todo o carro é o conjunto de vidros, que vira vidro
    // fumê translúcido para revelar o interior.
    const isGlass = !wheel && materialName === "Black" && wheelSize.x > 2.5;

    if (!wheel && materialName === "Black" && !isGlass) {
      openBlackUnderside(mesh, mesh.matrix.clone());
    }

    if (isGlass) {
      mesh.material = glass;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.renderOrder = 2;
    } else if (wheel && materialName === "Metallic") {
      mesh.material = rim;
    } else if (wheel && materialName === "material_0" && material) {
      const badge = material.clone() as MeshStandardMaterial;
      badge.name = "Centro das rodas — preto";
      badge.color.set("#2d3339");
      badge.metalness = 0.76;
      badge.roughness = 0.3;
      badge.envMapIntensity = 1.04;
      mesh.material = badge;
    } else if (!wheel && (materialName === "Metallic" || materialName === "Paint")) {
      mesh.material = paint;
    } else if (
      materialName === "Black" ||
      materialName === "Plastic" ||
      materialName === "plastic"
    ) {
      mesh.material = trim;
    } else if (materialName === "metal") {
      mesh.material = chrome;
    } else if (
      materialName === "material_0" ||
      materialName === "material_1" ||
      materialName === "material_2" ||
      materialName === "material_3"
    ) {
      mesh.material = surfaceFor(material as MeshStandardMaterial);
    }

    mesh.userData.systemId = wheel ? "wheels" : "body";
    if (!isGlass) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    (wheel ? wheels : body).add(mesh);
    if (wheel) {
      wheelMeshes.push(mesh);
    }
  }

  root.remove(content);
  root.updateMatrixWorld(true);

  // Os pneus e aros do GLB base vêm em pares (lado esquerdo + direito) por
  // eixo. Separa cada malha em duas para que as quatro rodas possam ir para
  // cantos próprios na vista explodida.
  const splitWheels: Mesh[] = [];
  for (const mesh of wheelMeshes) {
    const pieces = splitWheelGeometryBySide(mesh);
    if (!pieces) {
      splitWheels.push(mesh);
      continue;
    }
    mesh.parent?.remove(mesh);
    for (const geometry of pieces) {
      const piece = new Mesh(geometry, mesh.material);
      piece.name = mesh.name;
      piece.position.copy(mesh.position);
      piece.quaternion.copy(mesh.quaternion);
      piece.scale.copy(mesh.scale);
      piece.castShadow = mesh.castShadow;
      piece.receiveShadow = mesh.receiveShadow;
      piece.userData = { ...mesh.userData };
      wheels.add(piece);
      splitWheels.push(piece);
    }
  }
  wheelMeshes = splitWheels;
  root.updateMatrixWorld(true);

  // Separa as quatro rodas em grupos próprios para a vista explodida do carro.
  const cornerNames: WheelCornerName[] = ["front-left", "front-right", "rear-left", "rear-right"];
  const cornerGroups = new Map<WheelCornerName, Group>();
  for (const name of cornerNames) {
    const group = new Group();
    group.name = `gol-wheel-${name}`;
    wheels.add(group);
    cornerGroups.set(name, group);
  }
  for (const mesh of wheelMeshes) {
    wheelBox.setFromObject(mesh);
    wheelBox.getCenter(wheelCenter);
    const name: WheelCornerName = `${wheelCenter.x < 0 ? "front" : "rear"}-${wheelCenter.z < 0 ? "left" : "right"}`;
    cornerGroups.get(name)?.add(mesh);
  }
  const wheelCorners = cornerNames.map((name) => ({
    name,
    group: cornerGroups.get(name) as Group,
  }));

  return { root, body, wheels, wheelCorners };
}

export type GolMaterialState = {
  opacity: number;
  emissive?: string;
  emissiveIntensity?: number;
};

/**
 * Acopla o GLB próprio de acabamentos externos (faixas laterais e placas) ao
 * corpo do carro. O detalhe já vem em coordenadas normalizadas do veículo
 * (frente −X, solo Y=0), então recebe a inversa da transformação do root do
 * GLB licenciado e passa a acompanhar opacidade/raio-X/seleção da carroceria.
 */
export function prepareGolDetails(source: Object3D, car: GolModelParts): Group {
  const existing = car.body.getObjectByName("gol-g2-details");
  if (existing instanceof Group) {
    return existing;
  }
  const details = new Group();
  details.name = "gol-g2-details";
  const inverse = new Matrix4().copy(car.root.matrix).invert();
  inverse.decompose(details.position, details.quaternion, details.scale);

  const clone = source.clone(true);
  clone.updateMatrixWorld(true);
  const materialClones = new Map<MeshStandardMaterial, MeshStandardMaterial>();

  clone.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    object.castShadow = true;
    object.receiveShadow = true;
    object.userData.systemId = "body";
    let ancestor: Object3D | null = object;
    let detailName = "";
    while (ancestor) {
      if (ancestor.name) {
        detailName = ancestor.name;
        break;
      }
      ancestor = ancestor.parent;
    }
    const isBodyOnlyDetail = /^(faixa-lateral|placa-|emblema-|para-barro)/.test(detailName);
    object.userData.systemDetail = !isBodyOnlyDetail;

    const sourceMaterial = Array.isArray(object.material) ? object.material[0] : object.material;
    if (!sourceMaterial) {
      return;
    }

    let cloneMaterial = materialClones.get(sourceMaterial as MeshStandardMaterial);
    if (!cloneMaterial) {
      cloneMaterial = sourceMaterial.clone() as MeshStandardMaterial;
      cloneMaterial.envMapIntensity = 0.9;
      const finish = golDetailFinishFor(sourceMaterial.name ?? "");
      if (finish) {
        if (finish.color) {
          cloneMaterial.color.set(finish.color);
        }
        if (finish.metalness !== undefined) {
          cloneMaterial.metalness = finish.metalness;
        }
        if (finish.roughness !== undefined) {
          cloneMaterial.roughness = finish.roughness;
        }
        if (finish.envMapIntensity !== undefined) {
          cloneMaterial.envMapIntensity = finish.envMapIntensity;
        }
      }
      const detailName = sourceMaterial.name ?? "";
      if (
        /tecido|carpete|emborrachado|plástico interno|volante|para-barro|palheta|faixa protetora|cinto|grade/i.test(
          detailName,
        )
      ) {
        applySurfaceDetail(cloneMaterial, scaleSurfaceProfile(surfaceProfileFor(detailName), 0.55));
      }
      materialClones.set(sourceMaterial as MeshStandardMaterial, cloneMaterial);
    }
    object.material = cloneMaterial;
  });

  details.add(clone);
  car.body.add(details);
  return details;
}

/**
 * Acopla o GLB próprio de detalhes das rodas (banda de rodagem, flancos, aro,
 * cubo, porcas e válvulas) aos quatro grupos de roda já separados, para que
 * acompanhem a seleção de "Rodas e pneus", o raio-X e a vista explodida.
 */
export function prepareGolWheels(source: Object3D, car: GolModelParts): Group {
  const markerName = "gol-g2-wheel-details";
  const existing = car.wheels.getObjectByName(markerName);
  if (existing instanceof Group) {
    return existing;
  }
  const marker = new Group();
  marker.name = markerName;
  car.wheels.add(marker);

  const inverseRoot = new Matrix4().copy(car.root.matrix).invert();
  const wrappers = new Map<WheelCornerName, Group>();
  for (const corner of car.wheelCorners) {
    const wrapper = new Group();
    wrapper.name = `gol-wheel-details-${corner.name}`;
    inverseRoot.decompose(wrapper.position, wrapper.quaternion, wrapper.scale);
    corner.group.add(wrapper);
    wrappers.set(corner.name, wrapper);
  }

  source.updateMatrixWorld(true);
  const materialClones = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const center = new Vector3();
  const box = new Box3();

  source.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }
    box.setFromObject(object);
    box.getCenter(center);
    const cornerName: WheelCornerName = `${center.x < 0 ? "front" : "rear"}-${center.z < 0 ? "left" : "right"}`;
    const wrapper = wrappers.get(cornerName);
    if (!wrapper) {
      return;
    }
    const sourceMaterial = Array.isArray(object.material) ? object.material[0] : object.material;
    if (!sourceMaterial) {
      return;
    }
    let materialClone = materialClones.get(sourceMaterial as MeshStandardMaterial);
    if (!materialClone) {
      materialClone = sourceMaterial.clone() as MeshStandardMaterial;
      const name = sourceMaterial.name ?? "";
      if (name === "Aro usinado") {
        materialClone.color.set("#4b535d");
        materialClone.metalness = 0.88;
        materialClone.roughness = 0.22;
        materialClone.envMapIntensity = 1.18;
      } else if (name === "Porca de roda") {
        materialClone.color.set("#c0c5c9");
        materialClone.metalness = 0.9;
        materialClone.roughness = 0.22;
        materialClone.envMapIntensity = 1.22;
      } else if (name === "Cubo central") {
        materialClone.color.set("#2a3036");
        materialClone.metalness = 0.84;
        materialClone.roughness = 0.28;
        materialClone.envMapIntensity = 1.06;
      } else if (name === "Banda de rodagem" || name === "Flanco do pneu") {
        materialClone.envMapIntensity = 0.4;
        applySurfaceDetail(materialClone, scaleSurfaceProfile(surfaceProfileFor(name), 0.5));
      } else {
        materialClone.envMapIntensity = 0.86;
      }
      materialClones.set(sourceMaterial as MeshStandardMaterial, materialClone);
    }
    const mesh = new Mesh(object.geometry, materialClone);
    mesh.name = object.name;
    object.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.systemId = "wheels";
    wrapper.add(mesh);
  });

  return marker;
}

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
      const baseOpacity = Number(material.userData.baseOpacity ?? 1);
      const nextOpacity = opacity * baseOpacity;
      const nextTransparent = nextOpacity < 1;
      const nextDepthWrite = opacity > 0.5 && baseOpacity >= 1;
      if (material.transparent !== nextTransparent || material.depthWrite !== nextDepthWrite) {
        material.transparent = nextTransparent;
        material.depthWrite = nextDepthWrite;
        material.needsUpdate = true;
      }
      material.opacity = nextOpacity;

      if ("emissive" in material) {
        const standard = material as MeshStandardMaterial;
        standard.emissive = new Color(emissive);
        standard.emissiveIntensity = emissiveIntensity;
      }
    }
  });
}
