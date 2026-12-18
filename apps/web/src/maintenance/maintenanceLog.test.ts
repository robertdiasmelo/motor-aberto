import { describe, expect, it } from "vitest";
import {
  addMaintenanceEntry,
  formatMaintenanceDate,
  isValidMaintenanceDate,
  maintenanceLogToCsv,
  parseMaintenanceLog,
  removeMaintenanceEntry,
  todayIsoDate,
  validateMaintenanceDraft,
} from "./maintenanceLog";

describe("diário de manutenção", () => {
  it("valida datas, quilometragem e observação", () => {
    expect(isValidMaintenanceDate("2026-12-18")).toBe(true);
    expect(isValidMaintenanceDate("2026-02-30")).toBe(false);
    expect(isValidMaintenanceDate("18/12/2026")).toBe(false);
    expect(validateMaintenanceDraft({ date: "2026-12-18" })).toContain(
      "procedimento ou uma observação",
    );
    expect(validateMaintenanceDraft({ date: "2026-12-18", km: -1, note: "x" })).toContain(
      "quilometragem",
    );
    expect(
      validateMaintenanceDraft({ date: "2026-12-18", procedureId: "proc.engine.oil-change" }),
    ).toBeNull();
  });

  it("adiciona, ordena por data e remove registros", () => {
    const first = addMaintenanceEntry(
      [],
      { date: "2026-01-10", km: 120000, procedureId: "proc.engine.oil-change" },
      "mnt-1",
    );
    const second = addMaintenanceEntry(
      first,
      { date: "2026-06-15", km: 125500.9, note: "  Pastilhas conferidas  " },
      "mnt-2",
    );
    expect(second.map((entry) => entry.id)).toEqual(["mnt-2", "mnt-1"]);
    expect(second[0]).toMatchObject({ km: 125500, note: "Pastilhas conferidas" });
    expect(second[1]).toMatchObject({ procedureId: "proc.engine.oil-change" });
    expect(removeMaintenanceEntry(second, "mnt-1").map((entry) => entry.id)).toEqual(["mnt-2"]);
  });

  it("ignora entradas inválidas no parse e formata data", () => {
    const entries = parseMaintenanceLog(
      JSON.stringify([
        { id: "ok", date: "2026-03-04", km: 10, note: "ok" },
        { id: "bad-date", date: "2026-99-99" },
        { nothing: true },
      ]),
    );
    expect(entries).toHaveLength(1);
    expect(formatMaintenanceDate("2026-03-04")).toBe("04/03/2026");
    expect(formatMaintenanceDate("x")).toBe("x");
    expect(parseMaintenanceLog("não-json")).toEqual([]);
    expect(todayIsoDate(new Date("2026-12-18T10:00:00Z"))).toMatch(/^2026-12-18$/);
  });

  it("gera CSV com cabeçalho, escape e título do procedimento", () => {
    const csv = maintenanceLogToCsv(
      [
        {
          id: "a",
          date: "2026-12-18",
          km: 125500,
          procedureId: "proc.x",
          note: 'Troca de "óleo" e filtro',
        },
      ],
      new Map([["proc.x", "Trocar óleo"]]),
    );
    expect(csv.split("\r\n")[0]).toBe('"Data";"Km";"Procedimento";"Observação"');
    expect(csv).toContain('"18/12/2026";"125500";"Trocar óleo";"Troca de ""óleo"" e filtro"');
  });
});
