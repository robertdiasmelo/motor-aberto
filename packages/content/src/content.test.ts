import { describe, expect, it } from "vitest";
import { loadBundle } from "./load.js";
import { validateBundle } from "./validate.js";

describe("conteúdo do Gol 1995", () => {
  it("carrega o motor AP-1600", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");

    expect(bundle.vehicle.make).toBe("Volkswagen");
    expect(bundle.vehicle.model).toBe("Gol");
    expect(bundle.vehicle.engine.family).toBe("AP-1600");
    expect(bundle.vehicle.engine.code).toBe("UNC");
    expect(bundle.vehicle.engine.powerCv).toBe(81);
    expect(bundle.vehicle.engine.displacementCc).toBe(1596);
    expect(bundle.systems).toHaveLength(1);
    expect(bundle.systems[0]?.assemblies).toHaveLength(12);
    expect(bundle.parts).toHaveLength(25);
    expect(bundle.procedures).toHaveLength(3);
  });

  it("não tem erros de validação", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const report = validateBundle(bundle);

    expect(report.errors).toEqual([]);
  });

  it("não expõe identificadores privados", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const serialized = JSON.stringify(bundle);

    expect(Object.keys(bundle.vehicle)).not.toContain("vin");
    expect(Object.keys(bundle.vehicle)).not.toContain("plate");
    expect(serialized).not.toMatch(/"vin"\s*:/);
    expect(serialized).not.toMatch(/"plate"\s*:/);
    expect(serialized).not.toMatch(/"renavam"\s*:/);
    expect(serialized).not.toMatch(/"engineNumber"\s*:/);
  });

  it("contém as peças principais do long block", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const names = bundle.parts.map((part) => part.name);

    expect(names).toEqual(
      expect.arrayContaining(["Cárter", "Bloco do motor", "Cabeçote", "Tampa de válvulas"]),
    );
  });

  it("tem procedimentos com passos ordenados", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");

    for (const procedure of bundle.procedures) {
      const orders = procedure.steps.map((step) => step.order);
      expect(orders).toEqual(orders.map((_, index) => index + 1));
    }
  });

  it("preenche os torques de referência dos procedimentos", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const valveCover = bundle.procedures.find(
      (procedure) => procedure.id === "proc.engine.valve-cover-gasket",
    );
    const crankcase = bundle.procedures.find(
      (procedure) => procedure.id === "proc.engine.crankcase-gasket",
    );
    const timingBelt = bundle.procedures.find(
      (procedure) => procedure.id === "proc.engine.timing-belt",
    );

    const valveCoverTorque = valveCover?.steps.find((step) => step.order === 6)?.torque;
    const sumpBoltsTorque = crankcase?.steps.find((step) => step.order === 6)?.torque;
    const drainPlugTorque = crankcase?.steps.find((step) => step.order === 7)?.torque;
    const tensionerTorque = timingBelt?.steps.find((step) => step.order === 6)?.torque;
    const pulleyTorque = timingBelt?.steps.find((step) => step.order === 9)?.torque;

    expect(valveCoverTorque).toMatchObject({ value: 10, unit: "Nm" });
    expect(sumpBoltsTorque).toMatchObject({ value: 20, unit: "Nm" });
    expect(drainPlugTorque).toMatchObject({ value: 30, unit: "Nm" });
    expect(tensionerTorque).toMatchObject({ value: 45, unit: "Nm" });
    expect(pulleyTorque).toMatchObject({ value: 20, unit: "Nm" });
  });
});
