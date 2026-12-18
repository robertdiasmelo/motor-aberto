import { describe, expect, it } from "vitest";
import { engineFinishFor } from "./engineFinish";
import { scaleSurfaceProfile, surfaceProfileFor } from "./surfaceDetail";

describe("surfaceProfileFor", () => {
  it("diferencia fundição, usinagem, borracha e fibra", () => {
    const iron = surfaceProfileFor("Ferro fundido — bloco/coletor");
    const aluminum = surfaceProfileFor("Alumínio fundido");
    const machined = surfaceProfileFor("Aço usinado");
    const rubber = surfaceProfileFor("Borracha");
    const gasket = surfaceProfileFor("Junta de fibra");

    expect(iron.bump).toBeGreaterThan(rubber.bump);
    expect(gasket.colorJitter).toBeGreaterThan(machined.colorJitter);
    // Usinagem tem grão anisotrópico (mais frequente em Y/Z que em X).
    expect(machined.grainFreq[1]).toBeGreaterThan(machined.grainFreq[0]);
    expect(aluminum.grainFreq[0]).toBeGreaterThan(iron.mottleFreq);
  });

  it("dá pátina de ferrugem mais intensa ao coletor de escape", () => {
    const iron = surfaceProfileFor("Ferro fundido — bloco/coletor");
    const exhaust = surfaceProfileFor("Ferro fundido — escape");
    expect(exhaust.patinaAmount ?? 0).toBeGreaterThan(iron.patinaAmount ?? 0);
    expect(exhaust.patinaColor?.[0] ?? 0).toBeGreaterThan(exhaust.patinaColor?.[2] ?? 0);
    expect(exhaust.heatTintAmount ?? 0).toBeGreaterThan(iron.heatTintAmount ?? 0);
    expect(iron.oilAmount ?? 0).toBeGreaterThan(0.2);
  });

  it("mantém o mesmo perfil para nomes equivalentes do underbody", () => {
    expect(surfaceProfileFor("Mola de aço")).toEqual(surfaceProfileFor("Molas de aço"));
    expect(surfaceProfileFor("Bucha de borracha")).toEqual(surfaceProfileFor("Borracha"));
    expect(surfaceProfileFor("material desconhecido")).toEqual(
      surfaceProfileFor("outro material desconhecido"),
    );
  });

  it("escala a intensidade sem alterar as frequências", () => {
    const base = surfaceProfileFor("Alumínio usinado");
    const soft = scaleSurfaceProfile(base, 0.5);

    expect(soft.bump).toBeCloseTo(base.bump * 0.5);
    expect(soft.roughnessJitter).toBeCloseTo(base.roughnessJitter * 0.5);
    expect(soft.colorJitter).toBeCloseTo(base.colorJitter * 0.5);
    expect(soft.grainFreq).toBe(base.grainFreq);
  });
});

describe("engineFinishFor", () => {
  it("diferencia bloco, cabeçote e coletor de escape", () => {
    const block = engineFinishFor("part.engine.block", "Ferro fundido — bloco/coletor");
    const head = engineFinishFor("part.engine.cylinder-head", "Alumínio fundido");
    const exhaust = engineFinishFor("part.engine.exhaust-manifold", "Ferro fundido escuro");

    expect(block?.color).toBe("#433f3b");
    expect(head?.roughness).toBeLessThan(block?.roughness ?? 1);
    expect(exhaust?.roughness).toBeGreaterThan(0.7);
    expect(exhaust?.color).not.toBe(block?.color);
  });

  it("casa por prefixo e ignora acentos", () => {
    const finish = engineFinishFor("part.engine.cylinder-head", "Aluminio fundido");
    expect(finish).toBeDefined();
    expect(engineFinishFor("part.engine.oil-filter", "Filtro branco")?.color).toBe("#d6d3c5");
    expect(engineFinishFor("part.engine.inexistente", "Aço usinado")?.metalness).toBe(0.88);
    expect(engineFinishFor(undefined, "Material inexistente")).toBeUndefined();
  });
});
