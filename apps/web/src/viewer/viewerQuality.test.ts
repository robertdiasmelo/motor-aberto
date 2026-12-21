import { describe, expect, it } from "vitest";
import {
  createFpsSample,
  initialViewerTier,
  nextQualityTier,
  recordFpsFrame,
  shouldDegradeForFps,
  VIEWER_QUALITY_PROFILES,
} from "./viewerQuality";

describe("perfis de qualidade do viewer", () => {
  it("reduz custo de renderização de high para low", () => {
    const { high, medium, low } = VIEWER_QUALITY_PROFILES;

    expect(high.dpr).toEqual([1, 1.75]);
    expect(medium.dpr).toEqual([1, 1.5]);
    expect(low.dpr).toEqual([1, 1.25]);
    expect(high.dpr[1]).toBeGreaterThan(medium.dpr[1]);
    expect(medium.dpr[1]).toBeGreaterThan(low.dpr[1]);
    expect(high.multisampling).toBe(4);
    expect(medium.multisampling).toBe(0);
    expect(low.multisampling).toBe(0);
    expect(high.ambientOcclusion).toBe(true);
    expect(medium.ambientOcclusion).toBe(true);
    expect(low.ambientOcclusion).toBe(false);
    expect(high.directionalShadows).toBe(true);
    expect(low.directionalShadows).toBe(false);
    expect(high.shadowMapSize).toBeGreaterThan(medium.shadowMapSize);
    expect(high.adaptiveDpr).toBe(true);
    expect(high.smoothCamera).toBe(true);
    expect(low.smoothCamera).toBe(false);
  });

  it("mantém DPR acima de 1 no celular e começa compacto/touch em medium", () => {
    expect(VIEWER_QUALITY_PROFILES.low.dpr[1]).toBeGreaterThan(1);
    expect(initialViewerTier({ compact: true, coarsePointer: false })).toBe("medium");
    expect(initialViewerTier({ compact: false, coarsePointer: true })).toBe("medium");
    expect(initialViewerTier({ compact: true, coarsePointer: true })).toBe("medium");
    expect(initialViewerTier({ compact: false, coarsePointer: false })).toBe("high");
  });

  it("degrada em no máximo dois passos e só com FPS baixo válido", () => {
    expect(nextQualityTier("high")).toBe("medium");
    expect(nextQualityTier("medium")).toBe("low");
    expect(nextQualityTier("low")).toBeNull();

    expect(shouldDegradeForFps(18)).toBe(true);
    expect(shouldDegradeForFps(24)).toBe(false);
    expect(shouldDegradeForFps(60)).toBe(false);
    expect(shouldDegradeForFps(Number.NaN)).toBe(false);
    expect(shouldDegradeForFps(0)).toBe(false);
  });

  it("mede FPS por janela ignorando pausas do frameloop demand", () => {
    const sample = createFpsSample();
    expect(recordFpsFrame(sample, 0.5)).toBeNull();
    expect(recordFpsFrame(sample, 0)).toBeNull();

    for (let index = 0; index < 44; index += 1) {
      expect(recordFpsFrame(sample, 1 / 30)).toBeNull();
    }
    const fps = recordFpsFrame(sample, 1 / 30);
    expect(fps).toBeCloseTo(30, 5);
    expect(sample.frames).toBe(0);
    expect(sample.elapsed).toBe(0);
  });
});
