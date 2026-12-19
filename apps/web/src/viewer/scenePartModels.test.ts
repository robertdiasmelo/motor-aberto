import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";
import {
  GOL_CATALOG_PARTS_MODEL_URL,
  GOL_DETAILS_MODEL_URL,
  GOL_UNDERBODY_MODEL_URL,
  GOL_WHEEL_CATALOG_MODEL_URL,
} from "./modelAssets";
import { PART_PREVIEW_ALIAS_BY_ID } from "./partModels";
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
  const files: Record<string, string> = {
    [GOL_UNDERBODY_MODEL_URL]: "underbody.glb",
    [GOL_WHEEL_CATALOG_MODEL_URL]: "wheel-catalog.glb",
    [GOL_CATALOG_PARTS_MODEL_URL]: "catalog-parts.glb",
    [GOL_DETAILS_MODEL_URL]: "gol-details.glb",
  };
  const file = files[modelUrl];
  if (!file) {
    throw new Error(`GLB de cena sem caminho de teste: ${modelUrl}`);
  }
  return new URL(`../../public/models/vehicles/gol-1995-cli-16/${file}`, import.meta.url);
}

describe("modelos 3D de prévia do catálogo", () => {
  it("cobre todas as 174 peças sem modelos procedurais", () => {
    const detailedIds = new Set(PART_VIEWS.map((view) => view.partId));
    const sceneIds = new Set(SCENE_PART_MODEL_BY_ID.keys());
    const aliasIds = new Set(PART_PREVIEW_ALIAS_BY_ID.keys());

    expect(catalog.parts).toHaveLength(174);
    expect(detailedIds.size).toBe(25);
    expect(sceneIds.size).toBe(139);
    expect(aliasIds.size).toBe(10);
    for (const part of catalog.parts) {
      const aliasBase = PART_PREVIEW_ALIAS_BY_ID.get(part.id);
      expect(
        detailedIds.has(part.id) ||
          sceneIds.has(part.id) ||
          (aliasBase !== undefined && detailedIds.has(aliasBase)),
        part.id,
      ).toBe(true);
    }
    for (const id of detailedIds) {
      expect(sceneIds.has(id), id).toBe(false);
    }
    for (const [aliasId, baseId] of PART_PREVIEW_ALIAS_BY_ID) {
      expect(detailedIds.has(baseId), baseId).toBe(true);
      expect(detailedIds.has(aliasId) || sceneIds.has(aliasId), aliasId).toBe(false);
    }
    expect(detailedIds.size + sceneIds.size + aliasIds.size).toBe(catalog.parts.length);
  });

  it("exporta nos GLBs de cena os nós/prefixos de cada peça migrada", () => {
    const nodeSets = new Map<string, Set<string>>();
    for (const url of [
      GOL_UNDERBODY_MODEL_URL,
      GOL_WHEEL_CATALOG_MODEL_URL,
      GOL_CATALOG_PARTS_MODEL_URL,
      GOL_DETAILS_MODEL_URL,
    ]) {
      nodeSets.set(url, glbNodeNames(modelFileUrl(url)));
    }
    for (const [partId, model] of SCENE_PART_MODEL_BY_ID) {
      const nodes = nodeSets.get(model.url);
      expect(nodes, `${partId} (${model.url})`).toBeDefined();
      if (!nodes) {
        continue;
      }
      if (model.nodeName) {
        expect(nodes.has(model.nodeName), partId).toBe(true);
      } else {
        const prefixes = model.nodePrefixes ?? [];
        const matches = [...nodes].filter(
          (name) =>
            prefixes.some((prefix) => name.startsWith(prefix)) &&
            !(model.nodeExcludes ?? []).some((exclude) => name.startsWith(exclude)),
        );
        expect(matches.length, `${partId} (${model.url})`).toBeGreaterThan(0);
      }
      if (model.url === GOL_UNDERBODY_MODEL_URL) {
        expect(nodes.has(`system.${model.systemId}`), `${partId} (sistema)`).toBe(true);
      }
    }
  });
});
