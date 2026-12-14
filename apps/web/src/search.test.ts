import { describe, expect, it } from "vitest";
import { normalizeSearch } from "./search";

describe("normalizeSearch", () => {
  it("remove acentos e normaliza a caixa", () => {
    expect(normalizeSearch("Cárter")).toBe("carter");
    expect(normalizeSearch("Válvulas")).toBe("valvulas");
    expect(normalizeSearch("  Bomba d'água  ")).toBe("bomba d'agua");
  });
});
