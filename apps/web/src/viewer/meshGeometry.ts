import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Path,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { MeshSpec, PartView, Vec2 } from "./partViews.js";

export type PartMaterialBucket = {
  key: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  envMapIntensity: number;
  geometry: BufferGeometry;
};

export type PartGeometry = {
  buckets: PartMaterialBucket[];
  dispose: () => void;
};

function extrudeFromPoints(
  points: Vec2[],
  depth: number,
  holes: Vec2[][] | undefined,
  options: {
    bevel?: number;
    bevelSegments?: number;
    steps?: number;
    curveSegments?: number;
  },
): BufferGeometry {
  const shape = new Shape();
  const [first, ...rest] = points;

  if (first) {
    shape.moveTo(first[0], first[1]);
    for (const [x, y] of rest) {
      shape.lineTo(x, y);
    }
    shape.closePath();
  }

  for (const hole of holes ?? []) {
    const path = new Path();
    const [holeFirst, ...holeRest] = hole;

    if (!holeFirst) {
      continue;
    }

    path.moveTo(holeFirst[0], holeFirst[1]);
    for (const [x, y] of holeRest) {
      path.lineTo(x, y);
    }
    path.closePath();
    shape.holes.push(path);
  }

  const geometry = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: (options.bevel ?? 0) > 0,
    bevelSize: options.bevel ?? 0,
    bevelThickness: options.bevel ?? 0,
    bevelSegments: options.bevelSegments ?? 2,
    steps: options.steps ?? 1,
    curveSegments: options.curveSegments ?? 8,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function gearGeometry(mesh: Extract<MeshSpec, { type: "gear" }>): BufferGeometry {
  const points: Vec2[] = [];
  const step = (Math.PI * 2) / mesh.teeth;
  const rootRadius = Math.max(0.001, mesh.radius - mesh.toothDepth);

  for (let index = 0; index < mesh.teeth; index += 1) {
    const start = index * step;
    const angles = [
      [start, rootRadius],
      [start + step * 0.18, mesh.radius],
      [start + step * 0.32, mesh.radius],
      [start + step * 0.5, rootRadius],
    ] as const;

    for (const [angle, radius] of angles) {
      points.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
  }

  const holes: Vec2[][] = [];
  if (mesh.holeRadius && mesh.holeRadius > 0) {
    const segments = 24;
    const hole: Vec2[] = [];

    for (let index = segments - 1; index >= 0; index -= 1) {
      const angle = (index / segments) * Math.PI * 2;
      hole.push([Math.cos(angle) * mesh.holeRadius, Math.sin(angle) * mesh.holeRadius]);
    }

    holes.push(hole);
  }

  return extrudeFromPoints(points, mesh.height, holes, {
    bevel: mesh.bevel,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 4,
  });
}

function beltGeometry(mesh: Extract<MeshSpec, { type: "belt" }>): BufferGeometry {
  const closed = mesh.closed ?? true;
  const curve = new CatmullRomCurve3(
    mesh.points.map((point) => new Vector3(...point)),
    closed,
    "catmullrom",
    0.35,
  );
  const samples = closed ? 120 : 80;
  const positions: number[] = [];
  const indices: number[] = [];
  const tangent = new Vector3();
  const side = new Vector3();
  const axis = new Vector3(1, 0, 0);
  const point = new Vector3();
  const halfWidth = mesh.width / 2;
  const halfThickness = mesh.thickness / 2;
  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ] as const;

  for (let index = 0; index < samples; index += 1) {
    const t = index / samples;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent).normalize();
    side.crossVectors(tangent, axis).normalize();

    if (side.lengthSq() < 0.5) {
      side.set(0, 0, 1);
    }

    for (const [axisSign, sideSign] of corners) {
      positions.push(
        point.x + axisSign * halfWidth,
        point.y + side.y * sideSign * halfThickness,
        point.z + side.z * sideSign * halfThickness,
      );
    }

    if (index > 0) {
      const previous = (index - 1) * 4;
      const current = index * 4;

      for (let face = 0; face < 4; face += 1) {
        const nextFace = (face + 1) % 4;
        indices.push(
          previous + face,
          current + face,
          current + nextFace,
          previous + face,
          current + nextFace,
          previous + nextFace,
        );
      }
    }
  }

  if (closed) {
    const previous = (samples - 1) * 4;

    for (let face = 0; face < 4; face += 1) {
      const nextFace = (face + 1) % 4;
      indices.push(previous + face, face, nextFace, previous + face, nextFace, previous + nextFace);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createMeshGeometry(mesh: MeshSpec): BufferGeometry {
  switch (mesh.type) {
    case "box":
      return new BoxGeometry(...mesh.size);
    case "roundedBox": {
      const segments = Math.max(2, Math.min(4, mesh.smoothness ?? 3));
      return new RoundedBoxGeometry(
        mesh.size[0],
        mesh.size[1],
        mesh.size[2],
        segments,
        mesh.radius ?? 0.03,
      );
    }
    case "cylinder":
      return new CylinderGeometry(
        mesh.radiusTop,
        mesh.radiusBottom,
        mesh.height,
        mesh.segments ?? 24,
        1,
        mesh.openEnded ?? false,
      );
    case "torus":
      return new TorusGeometry(
        mesh.radius,
        mesh.tube,
        mesh.radialSegments ?? 12,
        mesh.tubularSegments ?? 32,
      );
    case "sphere":
      return new SphereGeometry(mesh.radius, mesh.widthSegments ?? 24, mesh.heightSegments ?? 16);
    case "tube":
      return new TubeGeometry(
        new CatmullRomCurve3(
          mesh.points.map((point) => new Vector3(...point)),
          mesh.closed ?? false,
          "catmullrom",
          0.4,
        ),
        mesh.tubularSegments ?? 48,
        mesh.radius,
        mesh.radialSegments ?? 8,
        mesh.closed ?? false,
      );
    case "extrude":
      return extrudeFromPoints(mesh.shape, mesh.depth, mesh.holes, mesh);
    case "lathe":
      return new LatheGeometry(
        mesh.profile.map(([x, y]) => new Vector2(x, y)),
        mesh.segments ?? 32,
      );
    case "gear":
      return gearGeometry(mesh);
    case "belt":
      return beltGeometry(mesh);
  }
}

function applyTransform(geometry: BufferGeometry, mesh: MeshSpec) {
  if (!mesh.position && !mesh.rotation && !mesh.scale) {
    return;
  }

  const position = new Vector3(...(mesh.position ?? [0, 0, 0]));
  const rotation = new Quaternion().setFromEuler(new Euler(...(mesh.rotation ?? [0, 0, 0])));
  const scale = new Vector3(...(mesh.scale ?? [1, 1, 1]));
  geometry.applyMatrix4(new Matrix4().compose(position, rotation, scale));
}

function normalizeGeometry(source: BufferGeometry): BufferGeometry {
  const geometry = source.index ? source.toNonIndexed() : source;

  if (geometry !== source) {
    source.dispose();
  }

  for (const name of Object.keys(geometry.attributes)) {
    if (name !== "position" && name !== "normal") {
      geometry.deleteAttribute(name);
    }
  }

  if (!geometry.getAttribute("normal")) {
    geometry.computeVertexNormals();
  }

  geometry.clearGroups();
  return geometry;
}

/**
 * Gera a geometria estática de uma peça agrupada por acabamento (cor, metalness
 * e roughness). Reduz de centenas de malhas/draw calls para alguns lotes por
 * peça, mantendo o mesmo visual e a seleção por `partId`.
 */
export function buildPartGeometry(view: PartView): PartGeometry {
  const buckets = new Map<
    string,
    {
      key: string;
      color: string;
      metalness: number;
      roughness: number;
      clearcoat: number;
      envMapIntensity: number;
      geometries: BufferGeometry[];
    }
  >();

  for (const mesh of view.meshes) {
    const color = mesh.color ?? view.color;
    const metalness = mesh.metalness ?? view.metalness ?? 0.5;
    const roughness = mesh.roughness ?? view.roughness ?? 0.5;
    const clearcoat = mesh.clearcoat ?? 0;
    const envMapIntensity = mesh.envMapIntensity ?? 1;
    const key = `${color}|${metalness}|${roughness}|${clearcoat}|${envMapIntensity}`;
    let bucket = buckets.get(key);

    if (!bucket) {
      bucket = { key, color, metalness, roughness, clearcoat, envMapIntensity, geometries: [] };
      buckets.set(key, bucket);
    }

    const geometry = createMeshGeometry(mesh);
    applyTransform(geometry, mesh);
    bucket.geometries.push(normalizeGeometry(geometry));
  }

  const result: PartMaterialBucket[] = [];

  for (const bucket of buckets.values()) {
    let geometry: BufferGeometry | null;

    if (bucket.geometries.length === 1) {
      geometry = bucket.geometries[0] ?? null;
    } else {
      geometry = mergeGeometries(bucket.geometries, false);
      for (const part of bucket.geometries) {
        part.dispose();
      }
    }

    if (!geometry) {
      continue;
    }

    geometry.computeBoundingSphere();
    result.push({
      key: bucket.key,
      color: bucket.color,
      metalness: bucket.metalness,
      roughness: bucket.roughness,
      clearcoat: bucket.clearcoat,
      envMapIntensity: bucket.envMapIntensity,
      geometry,
    });
  }

  return {
    buckets: result,
    dispose: () => {
      for (const bucket of result) {
        bucket.geometry.dispose();
      }
    },
  };
}

const geometryCache = new WeakMap<PartView, PartGeometry>();

/** Cache por peça: evita reconstruir malhas a cada troca de aba ou StrictMode. */
export function getPartGeometry(view: PartView): PartGeometry {
  let geometry = geometryCache.get(view);

  if (!geometry) {
    geometry = buildPartGeometry(view);
    geometryCache.set(view, geometry);
  }

  return geometry;
}
