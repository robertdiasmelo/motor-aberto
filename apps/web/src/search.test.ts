import { describe, expect, it } from "vitest";
import { matchesText, normalizeSearch } from "./search";

describe("normalizeSearch", () => {
  it("remove acentos e normaliza a caixa", () => {
    expect(normalizeSearch("Cárter")).toBe("carter");
    expect(normalizeSearch("Válvulas")).toBe("valvulas");
    expect(normalizeSearch("  Bomba d'água  ")).toBe("bomba d'agua");
  });
});

describe("matchesText", () => {
  it("encontra termos normalizados sem diferenciar acentos e caixa", () => {
    expect(matchesText("carter", ["Cárter de óleo"])).toBe(true);
    expect(matchesText("SUPERAQUECE", ["Motor superaquece"])).toBe(true);
    expect(matchesText("", ["qualquer"])).toBe(false);
    expect(matchesText("inexistente", ["Cárter", "Bloco"])).toBe(false);
  });
});
