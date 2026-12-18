import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";
import { buildPartGeometry } from "./meshGeometry";
import { PART_PREVIEW_MODELS } from "./partPreviewModels";
import { PART_VIEWS } from "./partViews";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

describe("modelos 3D de prévia do catálogo", () => {
  it("cobre exatamente as peças sem malha própria no motor", () => {
    const detailedIds = new Set(PART_VIEWS.map((view) => view.partId));
    const modelIds = new Set(Object.keys(PART_PREVIEW_MODELS));
    const expected = catalog.parts
      .filter((part) => !detailedIds.has(part.id))
      .map((part) => part.id);

    expect(expected).toHaveLength(78);
    expect([...modelIds].sort()).toEqual([...expected].sort());
    for (const id of detailedIds) {
      expect(modelIds.has(id)).toBe(false);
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
