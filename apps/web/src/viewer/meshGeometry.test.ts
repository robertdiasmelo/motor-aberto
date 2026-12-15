import { describe, expect, it } from "vitest";
import { buildPartGeometry, getPartGeometry } from "./meshGeometry";
import { PART_VIEWS } from "./partViews";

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

  it("reaproveita a geometria em cache para a mesma peça", () => {
    const view = PART_VIEWS[0];
    expect(view).toBeDefined();
    if (!view) return;

    expect(getPartGeometry(view)).toBe(getPartGeometry(view));
  });
});
