import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type OemCatalogData, searchOemCatalog } from "./oemCatalog";

const fixture: Pick<OemCatalogData, "entries" | "groups"> = {
  groups: {
    "100-05": { systemId: "engine", header: "MOTOR - AP" },
    "109-01": { systemId: "engine", header: "POLIA, CORRENTE" },
  },
  entries: [
    [
      9,
      "100-05",
      "026/ 100066/50/",
      "MOTOR COMPLETO AP 1.6L CFI",
      "GOL 2 PORTAS 505 01 01.09.94 30.09.96",
    ],
    [9, "100-05", "030/ 100011/14/", "MOTOR COMPLETO 1.0L", "GOL 4 PORTAS 211"],
    [20, "109-01", "029/ 109117/1 /", "CORRENTE DE DISTRIBUICAO", "GOL 2 PORTAS 503"],
  ],
};

describe("busca no catálogo OEM (Nível 3)", () => {
  it("encontra número OEM com ou sem barras/espaços e por descrição", () => {
    expect(searchOemCatalog(fixture, "026 100 066 50").results[0]?.description).toBe(
      "MOTOR COMPLETO AP 1.6L CFI",
    );
    expect(searchOemCatalog(fixture, "corrente de distribuição").total).toBe(1);
    expect(searchOemCatalog(fixture, "1.0L").results[0]?.groupHeader).toBe("MOTOR - AP");
  });

  it("filtra aplicação 505 e respeita o limite informando o total", () => {
    expect(searchOemCatalog(fixture, "motor", { only505: true }).total).toBe(1);
    const limited = searchOemCatalog(fixture, "motor", { limit: 1 });
    expect(limited.total).toBe(2);
    expect(limited.results).toHaveLength(1);
  });

  it("ignora consultas curtas", () => {
    expect(searchOemCatalog(fixture, " ")).toEqual({ total: 0, results: [] });
    expect(searchOemCatalog(fixture, "c")).toEqual({ total: 0, results: [] });
  });

  it("índice gerado tem entradas, grupos e aplicação 505", () => {
    const raw = readFileSync(
      new URL("../public/catalog/gol-g2-2008-oem.json", import.meta.url),
      "utf8",
    );
    const data = JSON.parse(raw) as OemCatalogData;
    expect(data.schemaVersion).toBe(1);
    expect(data.entryCount).toBe(data.entries.length);
    expect(data.entryCount).toBeGreaterThan(10000);
    expect(data.hits505Count).toBeGreaterThan(0);
    expect(Object.keys(data.groups).length).toBeGreaterThan(200);
    expect(searchOemCatalog(data, "026 100 066 50", { only505: true }).total).toBeGreaterThan(0);
  });
});
