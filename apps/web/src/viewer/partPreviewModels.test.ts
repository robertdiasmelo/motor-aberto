import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";
import { buildPartGeometry } from "./meshGeometry";
import { PART_PREVIEW_MODELS } from "./partPreviewModels";
import { PART_VIEWS } from "./partViews";
import { UNDERBODY_PART_MODEL_BY_ID } from "./underbodyPartModels";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

function glbNodeNames(url: URL): Set<string> {
  const bytes = readFileSync(url);
  const jsonLength = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString("utf8")) as {
    nodes?: Array<{ name?: string }>;
  };
  return new Set((json.nodes ?? []).map((node) => node.name ?? ""));
}

describe("modelos 3D de prévia do catálogo", () => {
  it("cobre exatamente as peças sem malha no motor nem nó próprio no underbody", () => {
    const detailedIds = new Set(PART_VIEWS.map((view) => view.partId));
    const underbodyIds = new Set(UNDERBODY_PART_MODEL_BY_ID.keys());
    const modelIds = new Set(Object.keys(PART_PREVIEW_MODELS));
    const expected = catalog.parts
      .filter((part) => !detailedIds.has(part.id) && !underbodyIds.has(part.id))
      .map((part) => part.id);

    expect(expected).toHaveLength(72);
    expect(underbodyIds.size).toBe(6);
    expect([...modelIds].sort()).toEqual([...expected].sort());
    for (const id of detailedIds) {
      expect(modelIds.has(id)).toBe(false);
      expect(underbodyIds.has(id)).toBe(false);
    }
    for (const id of underbodyIds) {
      expect(
        catalog.parts.some((part) => part.id === id),
        id,
      ).toBe(true);
      expect(detailedIds.has(id), id).toBe(false);
    }
    expect(detailedIds.size + underbodyIds.size + modelIds.size).toBe(catalog.parts.length);
  });

  it("exporta no underbody.glb um nó part.* para cada peça do piloto 3D", () => {
    const nodes = glbNodeNames(
      new URL("../../public/models/vehicles/gol-1995-cli-16/underbody.glb", import.meta.url),
    );
    for (const [partId, model] of UNDERBODY_PART_MODEL_BY_ID) {
      expect(nodes.has(model.nodeName), partId).toBe(true);
      expect(nodes.has(`system.${model.systemId}`), `${partId} (sistema)`).toBe(true);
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
