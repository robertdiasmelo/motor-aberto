import { describe, expect, it } from "vitest";
import { GOL_AUXILIARY_SYSTEM_MESHES } from "./golAuxiliarySystems";
import { buildPartGeometry, getPartGeometry } from "./meshGeometry";
import { PART_VIEWS, type PartView } from "./partViews";
import { VEHICLE_SYSTEMS } from "./vehicleSystems";

describe("meshGeometry", () => {
  it("agrupa as malhas por acabamento reduzindo draw calls", () => {
    let totalMeshes = 0;
    let totalBuckets = 0;

    for (const view of PART_VIEWS) {
      const part = buildPartGeometry(view);
      expect(part.buckets.length).toBeGreaterThan(0);
      expect(part.buckets.length).toBeLessThanOrEqual(view.meshes.length);
      totalMeshes += view.meshes.length;
      totalBuckets += part.buckets.length;

      for (const bucket of part.buckets) {
        const geometry = bucket.geometry;
        expect(geometry.getAttribute("position").count).toBeGreaterThan(0);
        expect(geometry.getAttribute("normal").count).toBe(geometry.getAttribute("position").count);
        expect(geometry.boundingSphere?.radius).toBeGreaterThan(0);
        expect(Number.isFinite(bucket.metalness)).toBe(true);
        expect(Number.isFinite(bucket.roughness)).toBe(true);
        geometry.dispose();
      }
    }

    expect(totalBuckets).toBeLessThan(totalMeshes);
  });

  it("gera blockouts para todos os sistemas do veículo", () => {
    expect(VEHICLE_SYSTEMS).toHaveLength(18);

    for (const system of VEHICLE_SYSTEMS) {
      const meshes =
        system.meshes.length > 0 ? system.meshes : (GOL_AUXILIARY_SYSTEM_MESHES[system.id] ?? []);
      const view: PartView = {
        partId: `system.${system.id}`,
        position: [0, 0, 0],
        explode: [0, 0, 0],
        color: system.color,
        metalness: 0.35,
        roughness: 0.5,
        meshes,
      };
      const geometry = buildPartGeometry(view);

      expect(meshes.length).toBeGreaterThan(0);
      expect(geometry.buckets.length).toBeGreaterThan(0);
      for (const bucket of geometry.buckets) {
        expect(bucket.geometry.getAttribute("position").count).toBeGreaterThan(0);
        bucket.geometry.dispose();
      }
    }
  });

  it("reaproveita a geometria em cache para a mesma peça", () => {
    const view = PART_VIEWS[0];
    expect(view).toBeDefined();
    if (!view) return;

    expect(getPartGeometry(view)).toBe(getPartGeometry(view));
  });
});
