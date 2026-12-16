import { describe, expect, it } from "vitest";
import { nextQualityTier, shouldDegradeForFps, VIEWER_QUALITY_PROFILES } from "./viewerQuality";

describe("perfis de qualidade do viewer", () => {
  it("reduz custo de renderização de high para low", () => {
    const { high, medium, low } = VIEWER_QUALITY_PROFILES;

    expect(high.dpr[1]).toBeGreaterThan(medium.dpr[1]);
    expect(medium.dpr[1]).toBeGreaterThan(low.dpr[1]);
    expect(high.multisampling).toBe(4);
    expect(medium.multisampling).toBe(0);
    expect(low.multisampling).toBe(0);
    expect(high.directionalShadows).toBe(true);
    expect(low.directionalShadows).toBe(false);
    expect(high.shadowMapSize).toBeGreaterThan(medium.shadowMapSize);
    expect(high.adaptiveDpr).toBe(true);
    expect(low.smoothCamera).toBe(false);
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
});
