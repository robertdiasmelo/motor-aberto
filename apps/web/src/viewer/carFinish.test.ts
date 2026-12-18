import { MeshPhysicalMaterial } from "three";
import { describe, expect, it } from "vitest";
import { applyCarPaintDetail, UNDERBODY_FINISH, underbodyFinishFor } from "./carFinish";

describe("underbodyFinishFor", () => {
  it("mapeia materiais do underbody para acabamentos realistas", () => {
    const undercoat = underbodyFinishFor("Fundo protetor (antivibração)");
    const disc = underbodyFinishFor("Disco de freio usinado");
    const caliper = underbodyFinishFor("Pinça pintada");

    expect(undercoat).toBeDefined();
    expect(disc).toBeDefined();
    expect(caliper).toBeDefined();
    expect(undercoat?.roughness ?? 0).toBeGreaterThan(0.7);
    expect(disc?.metalness ?? 0).toBeGreaterThan(0.8);
    expect(disc?.roughness ?? 1).toBeLessThan(undercoat?.roughness ?? 0);
    expect(underbodyFinishFor("Material inexistente")).toBeUndefined();
  });

  it("mantém brilho controlado para não estourar o underbody", () => {
    for (const finish of Object.values(UNDERBODY_FINISH)) {
      expect(finish.envMapIntensity ?? 1).toBeLessThanOrEqual(1.2);
      expect(finish.roughness ?? 0).toBeGreaterThanOrEqual(0.2);
    }
  });
});

describe("applyCarPaintDetail", () => {
  it("injeta o shader procedural de pintura com chave de cache própria", () => {
    const paint = new MeshPhysicalMaterial({ color: "#8e1f1b", clearcoat: 1 });
    const version = paint.version;
    applyCarPaintDetail(paint, -0.95);
    expect(typeof paint.onBeforeCompile).toBe("function");
    expect(paint.customProgramCacheKey()).toBe("motor-aberto-car-paint-v1");
    expect(paint.version).toBeGreaterThan(version);
  });
});
