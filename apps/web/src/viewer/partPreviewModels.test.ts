import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";
import { buildPartGeometry } from "./meshGeometry";
import {
  GOL_CATALOG_PARTS_MODEL_URL,
  GOL_UNDERBODY_MODEL_URL,
  GOL_WHEEL_CATALOG_MODEL_URL,
} from "./modelAssets";
import { PART_PREVIEW_MODELS } from "./partPreviewModels";
import { PART_VIEWS } from "./partViews";
import { SCENE_PART_MODEL_BY_ID } from "./scenePartModels";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

function glbNodeNames(url: URL): Set<string> {
  const bytes = readFileSync(url);
  const jsonLength = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString("utf8")) as {
    nodes?: Array<{ name?: string }>;
  };
  return new Set((json.nodes ?? []).map((node) => node.name ?? ""));
}

function modelFileUrl(modelUrl: string): URL {
  if (modelUrl === GOL_UNDERBODY_MODEL_URL) {
    return new URL("../../public/models/vehicles/gol-1995-cli-16/underbody.glb", import.meta.url);
  }
  if (modelUrl === GOL_WHEEL_CATALOG_MODEL_URL) {
    return new URL(
      "../../public/models/vehicles/gol-1995-cli-16/wheel-catalog.glb",
      import.meta.url,
    );
  }
  if (modelUrl === GOL_CATALOG_PARTS_MODEL_URL) {
    return new URL(
      "../../public/models/vehicles/gol-1995-cli-16/catalog-parts.glb",
      import.meta.url,
    );
  }
  throw new Error(`GLB de cena sem caminho de teste: ${modelUrl}`);
}

describe("modelos 3D de prévia do catálogo", () => {
  it("cobre exatamente as peças sem malha no motor nem nó próprio de cena", () => {
    const detailedIds = new Set(PART_VIEWS.map((view) => view.partId));
    const sceneIds = new Set(SCENE_PART_MODEL_BY_ID.keys());
    const modelIds = new Set(Object.keys(PART_PREVIEW_MODELS));
    const expected = catalog.parts
      .filter((part) => !detailedIds.has(part.id) && !sceneIds.has(part.id))
      .map((part) => part.id);

    expect(expected).toHaveLength(14);
    expect(sceneIds.size).toBe(64);
    expect([...modelIds].sort()).toEqual([...expected].sort());
    for (const id of detailedIds) {
      expect(modelIds.has(id)).toBe(false);
      expect(sceneIds.has(id)).toBe(false);
    }
    for (const id of sceneIds) {
      expect(
        catalog.parts.some((part) => part.id === id),
        id,
      ).toBe(true);
      expect(detailedIds.has(id), id).toBe(false);
    }
    expect(detailedIds.size + sceneIds.size + modelIds.size).toBe(catalog.parts.length);
  });

  it("exporta nos GLBs de cena um nó part.* para cada peça migrada", () => {
    const nodeSets = new Map<string, Set<string>>();
    for (const url of [
      GOL_UNDERBODY_MODEL_URL,
      GOL_WHEEL_CATALOG_MODEL_URL,
      GOL_CATALOG_PARTS_MODEL_URL,
    ]) {
      nodeSets.set(url, glbNodeNames(modelFileUrl(url)));
    }
    for (const [partId, model] of SCENE_PART_MODEL_BY_ID) {
      const nodes = nodeSets.get(model.url);
      expect(nodes, `${partId} (${model.url})`).toBeDefined();
      expect(nodes?.has(model.nodeName), partId).toBe(true);
      if (model.url === GOL_UNDERBODY_MODEL_URL) {
        expect(nodes?.has(`system.${model.systemId}`), `${partId} (sistema)`).toBe(true);
      }
    }
  });

  it("gera geometria válida e com dimensões finitas para todos os modelos", () => {
    for (const [partId, meshes] of Object.entries(PART_PREVIEW_MODELS)) {
      expect(meshes.length, partId).toBeGreaterThan(0);
      const geometry = buildPartGeometry({
        partId,
        position: [0, 0, 0],
        explode: [0, 0, 0],
        color: "#9aa3ab",
        meshes,
      });
      expect(geometry.buckets.length, partId).toBeGreaterThan(0);
      for (const bucket of geometry.buckets) {
        const position = bucket.geometry.getAttribute("position");
        expect(position.count, partId).toBeGreaterThan(0);
        for (let index = 0; index < position.count; index += 1) {
          expect(Number.isFinite(position.getX(index))).toBe(true);
          expect(Number.isFinite(position.getY(index))).toBe(true);
          expect(Number.isFinite(position.getZ(index))).toBe(true);
        }
        bucket.geometry.dispose();
      }
    }
  }, 30_000);
});
