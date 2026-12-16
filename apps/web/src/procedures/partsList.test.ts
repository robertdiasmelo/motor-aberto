import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";

import { buildPartsList, partsListToCsv, partsListToText } from "./partsList";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

const procedure = catalog.procedures[0];

if (!procedure) {
  throw new Error("Nenhum procedimento encontrado no catálogo.");
}

const partsById = new Map(catalog.parts.map((part) => [part.id, part]));
const assemblyById = new Map(catalog.system.assemblies.map((assembly) => [assembly.id, assembly]));

describe("partsList", () => {
  it("monta a lista do procedimento com OEM", () => {
    const rows = buildPartsList(procedure, partsById, assemblyById);

    expect(rows).toHaveLength(procedure.partIds.length);
    expect(rows.some((row) => row.oem.includes("026 103 469 26"))).toBe(true);
    expect(rows.every((row) => row.assemblyName !== "—")).toBe(true);
  });

  it("gera texto legível", () => {
    const rows = buildPartsList(procedure, partsById, assemblyById);
    const text = partsListToText(procedure, rows);

    expect(text).toContain("Lista de peças");
    expect(text).toContain("026 103 469 26");
  });

  it("gera CSV com cabeçalho e campos escapados", () => {
    const rows = buildPartsList(procedure, partsById, assemblyById);
    const csv = partsListToCsv(rows);

    expect(csv.split("\r\n")[0]).toBe('"Peça";"OEM";"Montagem";"Observação"');
    expect(csv).toContain("026 103 469 26");
  });
});
