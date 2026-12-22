import { readFileSync } from "node:fs";
import { Box3, type Mesh, type Object3D, Vector3 } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { repairCatalogBodyCap, repairUnderbodyFuelFiller } from "./modelRepairs";
import { prepareUnderbodyModel, prepareUnderbodyPartModel } from "./underbodyModel";

const MODELS = new URL("../../public/models/vehicles/gol-1995-cli-16/", import.meta.url);

async function loadModel(file: string): Promise<Object3D> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const bytes = readFileSync(new URL(file, MODELS));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const gltf = await loader.parseAsync(buffer as ArrayBuffer, "");
  gltf.scene.updateMatrixWorld(true);
  return gltf.scene;
}

function findNode(root: Object3D, normalized: string): Object3D {
  let found: Object3D | undefined;
  root.traverse((object) => {
    const name = object.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!found && name.includes(normalized)) {
      found = object;
    }
  });
  if (!found) {
    throw new Error(`Nó ${normalized} não encontrado`);
  }
  return found;
}

function nodeBox(root: Object3D, normalized: string): Box3 {
  const node = findNode(root, normalized);
  node.updateMatrixWorld(true);
  return new Box3().setFromObject(node);
}

function regionMaxZ(root: Object3D, minX: number, maxX: number, minY: number, maxY: number) {
  const box = new Box3();
  const positionBox = new Box3();
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!(object as { isMesh?: boolean }).isMesh) {
      return;
    }
    const mesh = object as Mesh;
    const position = mesh.geometry.attributes.position;
    if (!position) {
      return;
    }
    for (let index = 0; index < position.count; index += 1) {
      const vertex = new Vector3()
        .fromBufferAttribute(position, index)
        .applyMatrix4(mesh.matrixWorld);
      if (vertex.x >= minX && vertex.x <= maxX && vertex.y >= minY && vertex.y <= maxY) {
        positionBox.expandByPoint(vertex);
        if (vertex.z > box.max.z) {
          box.max.z = vertex.z;
        }
      }
    }
  });
  return { maxZ: box.max.z, box: positionBox };
}

describe("correções de malha do carro", () => {
  it("alinha a tampa e o bocal de combustível do underbody à lataria", async () => {
    const scene = await loadModel("underbody.glb");
    const rawBox = nodeBox(scene, "partfuelexhausttank");
    // O build atual já exporta bocal e tampa rentes à lataria; a correção em
    // runtime continua como defesa idempotente para GLBs antigos em cache.
    expect(rawBox.min.z).toBeGreaterThanOrEqual(-0.755);
    expect(rawBox.min.z).toBeLessThan(-0.7);

    repairUnderbodyFuelFiller(scene);
    const repairedBox = nodeBox(scene, "partfuelexhausttank");
    expect(repairedBox.min.z).toBeGreaterThanOrEqual(-0.755);
    expect(repairedBox.max.z).toBeLessThanOrEqual(0.5);

    const prepared = prepareUnderbodyModel(scene);
    const fuel = prepared.get("fuel");
    expect(fuel).toBeDefined();
    const fuelTankBox = nodeBox(fuel?.object as Object3D, "partfuelexhausttank");
    expect(fuelTankBox.min.z).toBeGreaterThanOrEqual(-0.755);

    const preview = prepareUnderbodyPartModel(scene, "part.fuel-exhaust.tank");
    expect(preview).not.toBeNull();
    const previewTankBox = nodeBox(preview?.object as Object3D, "partfuelexhausttank");
    expect(previewTankBox.min.z).toBeGreaterThanOrEqual(-0.755);
  });

  it("encosta a tampa de combustível da carroceria do catálogo na lateral", async () => {
    const scene = await loadModel("catalog-parts.glb");
    const shell = findNode(scene, "partbodyshell");
    shell.updateMatrixWorld(true);
    const rawCap = regionMaxZ(shell, 1.4, 1.6, 0.64, 0.8);
    expect(rawCap.maxZ).toBeGreaterThan(0.795);

    repairCatalogBodyCap(shell);
    const repairedCap = regionMaxZ(shell, 1.4, 1.6, 0.64, 0.8);
    expect(repairedCap.maxZ).toBeLessThanOrEqual(0.783);

    const preview = prepareUnderbodyPartModel(scene, "part.body.shell");
    expect(preview).not.toBeNull();
    const previewCap = regionMaxZ(preview?.object as Object3D, 1.4, 1.6, 0.64, 0.8);
    expect(previewCap.maxZ).toBeLessThanOrEqual(0.783);
  });
});
