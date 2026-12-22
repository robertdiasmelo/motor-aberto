import { describe, expect, it } from "vitest";
import { listVehicleIds, loadAllBundles, loadBundle, loadVehicleCatalog } from "./load.js";
import { validateBundle } from "./validate.js";

describe("conteúdo do Gol 1995", () => {
  it("carrega o motor AP-1600", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");

    expect(bundle.vehicle.make).toBe("Volkswagen");
    expect(bundle.vehicle.model).toBe("Gol");
    expect(bundle.vehicle.engine?.family).toBe("AP-1600");
    expect(bundle.vehicle.engine?.code).toBe("UNC");
    expect(bundle.vehicle.engine?.powerCv).toBe(81);
    expect(bundle.vehicle.engine?.displacementCc).toBe(1596);
    expect(bundle.vehicle.engine?.fuelSystem).toBe("single_point_injection");
    expect(bundle.vehicle.powertrain).toBe("combustion");
    expect(bundle.systems).toHaveLength(17);
    expect(bundle.systems[0]?.assemblies).toHaveLength(12);
    expect(bundle.parts).toHaveLength(174);
    expect(bundle.procedures).toHaveLength(59);
    expect(bundle.diagnostics).toHaveLength(34);
    expect(bundle.diagnostics.map((d) => d.id)).toEqual([
      "diag.cooling.overheat",
      "diag.ignition.rough-idle",
      "diag.lubrication.oil-pressure",
      "diag.lubrication.oil-leak",
      "diag.ignition.no-start",
      "diag.ignition.no-charge",
      "diag.lighting.dark",
      "diag.instrumentation.panel",
      "diag.hvac.no-air",
      "diag.wipers.fail",
      "diag.cabin.seatbelt",
      "diag.comfort.access",
      "diag.engine.oil-smoke",
      "diag.fuel-exhaust.smell",
      "diag.transmission.gears",
      "diag.wheels.vibration",
      "diag.suspension.noise",
      "diag.brakes.performance",
      "diag.body.water-rust",
      "diag.cooling.fan-fault",
      "diag.cooling.coolant-loss",
      "diag.engine.oil-leak",
      "diag.fuel-exhaust.exhaust",
      "diag.brakes.parking-brake",
      "diag.suspension.pull",
      "diag.transmission.clutch-noise",
      "diag.wheels.bearing-noise",
      "diag.lighting.interior-side",
      "diag.instrumentation.fuel-gauge",
      "diag.hvac.blower-max-only",
      "diag.wipers.park-position",
      "diag.comfort.manual-window",
      "diag.body.hood-alignment",
      "diag.cabin.trim-noise",
    ]);
    expect(bundle.systems[0]?.occurrences).toHaveLength(24);
    expect(bundle.systems[0]?.relations).toHaveLength(27);
    expect(bundle.systems[1]?.id).toBe("cooling");
    expect(bundle.systems[1]?.occurrences).toHaveLength(10);
    expect(bundle.systems[1]?.relations).toHaveLength(9);
    expect(bundle.systems[2]?.id).toBe("ignition");
    expect(bundle.systems[2]?.occurrences).toHaveLength(16);
    expect(bundle.systems[2]?.relations).toHaveLength(19);
    expect(bundle.systems[3]?.id).toBe("fuel-exhaust");
    expect(bundle.systems[3]?.occurrences).toHaveLength(10);
    expect(bundle.systems[3]?.relations).toHaveLength(10);
    expect(bundle.systems[4]?.id).toBe("transmission");
    expect(bundle.systems[4]?.occurrences).toHaveLength(9);
    expect(bundle.systems[4]?.relations).toHaveLength(9);
    expect(bundle.systems[5]?.id).toBe("wheels");
    expect(bundle.systems[5]?.occurrences).toHaveLength(6);
    expect(bundle.systems[5]?.relations).toHaveLength(5);
    expect(bundle.systems[6]?.id).toBe("suspension");
    expect(bundle.systems[6]?.occurrences).toHaveLength(14);
    expect(bundle.systems[6]?.relations).toHaveLength(13);
    expect(bundle.systems[7]?.id).toBe("brakes");
    expect(bundle.systems[7]?.occurrences).toHaveLength(13);
    expect(bundle.systems[7]?.relations).toHaveLength(13);
    expect(bundle.systems[8]?.id).toBe("body");
    expect(bundle.systems[8]?.occurrences).toHaveLength(9);
    expect(bundle.systems[8]?.relations).toHaveLength(8);
    expect(bundle.systems[9]?.id).toBe("lubrication");
    expect(bundle.systems[9]?.occurrences).toHaveLength(9);
    expect(bundle.systems[9]?.relations).toHaveLength(3);
    expect(bundle.systems[10]?.id).toBe("electrical");
    expect(bundle.systems[10]?.occurrences).toHaveLength(8);
    expect(bundle.systems[10]?.relations).toHaveLength(8);
    expect(bundle.systems[11]?.id).toBe("lighting");
    expect(bundle.systems[11]?.occurrences).toHaveLength(10);
    expect(bundle.systems[11]?.relations).toHaveLength(10);
    expect(bundle.systems[12]?.id).toBe("instrumentation");
    expect(bundle.systems[12]?.occurrences).toHaveLength(5);
    expect(bundle.systems[12]?.relations).toHaveLength(6);
    expect(bundle.systems[13]?.id).toBe("hvac");
    expect(bundle.systems[13]?.occurrences).toHaveLength(5);
    expect(bundle.systems[13]?.relations).toHaveLength(4);
    expect(bundle.systems[14]?.id).toBe("wipers");
    expect(bundle.systems[14]?.occurrences).toHaveLength(8);
    expect(bundle.systems[14]?.relations).toHaveLength(7);
    expect(bundle.systems[15]?.id).toBe("cabin");
    expect(bundle.systems[15]?.occurrences).toHaveLength(10);
    expect(bundle.systems[15]?.relations).toHaveLength(8);
    expect(bundle.systems[16]?.id).toBe("comfort");
    expect(bundle.systems[16]?.occurrences).toHaveLength(8);
    expect(bundle.systems[16]?.relations).toHaveLength(7);
    expect(bundle.parts.every((part) => part.kind !== undefined)).toBe(true);
    expect(bundle.parts.every((part) => part.beginner?.description)).toBe(true);
    expect(bundle.parts.every((part) => part.beginner?.analogy)).toBe(true);
    expect(
      bundle.parts.every((part) =>
        part.media.some(
          (item) => item.type === "diagram" && item.url.startsWith("/part-illustrations/"),
        ),
      ),
    ).toBe(true);
    expect(bundle.guidedPath?.steps).toHaveLength(10);
  });

  it("inclui procedimentos de arrefecimento e ignição com torques documentados", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const coolant = bundle.procedures.find(
      (procedure) => procedure.id === "proc.cooling.coolant-check",
    );
    const plugs = bundle.procedures.find(
      (procedure) => procedure.id === "proc.ignition.spark-plugs",
    );
    expect(coolant?.steps).toHaveLength(6);
    expect(plugs?.steps).toHaveLength(8);
    expect(plugs?.steps.find((step) => step.order === 6)?.torque).toMatchObject({
      value: 25,
      unit: "Nm",
    });
    const oilChange = bundle.procedures.find(
      (procedure) => procedure.id === "proc.engine.oil-change",
    );
    expect(oilChange?.steps).toHaveLength(7);
    expect(oilChange?.steps.find((step) => step.order === 4)?.torque).toMatchObject({
      value: 30,
      unit: "Nm",
    });
  });

  it("tem ocorrências com quantidade e relações mecânicas válidas", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const system = bundle.systems[0];
    const headBolts = system?.occurrences.find(
      (occurrence) => occurrence.partId === "part.engine.head-bolts",
    );
    const headGasket = system?.relations.find(
      (relation) => relation.id === "rel.engine.head-gasket.seals",
    );

    expect(headBolts?.quantity).toBe(10);
    expect(headGasket).toMatchObject({
      type: "sealsBetween",
      from: "occ.engine.head-gasket",
      to: ["occ.engine.block", "occ.engine.cylinder-head"],
    });
  });

  it("falha quando uma relação aponta para ocorrência inexistente", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const relation = broken.systems[0]?.relations[0];
    if (!relation) {
      throw new Error("Relação de teste não encontrada.");
    }
    relation.from = "occ.missing";

    const report = validateBundle(broken);
    expect(report.errors.join("\n")).toContain('origem inexistente "occ.missing"');
  });

  it("rejeita trilha guiada apontando para peça ou procedimento inexistente", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const firstStep = broken.guidedPath?.steps[0];
    if (!firstStep) {
      throw new Error("Trilha de teste não encontrada.");
    }
    firstStep.actions.push({ label: "Peça fantasma", kind: "part", targetId: "part.nao.existe" });
    const report = validateBundle(broken);
    expect(report.errors.join("\n")).toContain('peça inexistente "part.nao.existe"');
  });

  it("rejeita missão da trilha sem item de prática válido ou resposta modelo", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const firstStep = broken.guidedPath?.steps[0];
    if (!firstStep) {
      throw new Error("Trilha de teste não encontrada.");
    }
    firstStep.practiceItemIds = ["item.nao.existe"];
    delete firstStep.modelAnswer;
    const errors = validateBundle(broken).errors.join("\n");
    expect(errors).toContain('item de prática inexistente "item.nao.existe"');
    expect(errors).toContain("precisa de modelAnswer");
  });

  it("valida fontes e duplicidade em fatos técnicos, kits e insumos", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const radiator = broken.parts.find((part) => part.id === "part.cooling.radiator");
    if (!radiator) {
      throw new Error("Radiador de teste não encontrado.");
    }
    radiator.technicalFacts.push({
      id: "fact.cooling.radiator.sem-fonte",
      label: "Sem fonte",
      value: "1",
      confidence: "low",
      status: "reviewed",
      sources: [],
    });
    radiator.kits.push({
      id: "kit.cooling.radiator.teste",
      name: "Kit com fonte inexistente",
      type: "seal",
      status: "reviewed",
      sources: ["fonte-que-nao-existe"],
      items: [
        {
          id: "item.cooling.radiator.teste",
          name: "Anel",
          quantity: 1,
          oemNumbers: [],
          status: "reviewed",
          sources: [],
        },
      ],
    });
    radiator.kits.push({
      id: "kit.cooling.radiator.sem-fonte",
      name: "Kit sem fonte",
      type: "seal",
      status: "to-confirm",
      sources: [],
      items: [
        {
          id: "item.cooling.radiator.sem-fonte",
          name: "Anel sem fonte",
          quantity: 1,
          oemNumbers: [],
          status: "reviewed",
          sources: [],
        },
      ],
    });
    broken.systems[1]?.fluidSpecs.push({
      id: "fluid.cooling.sem-fonte",
      name: "Insumo sem fonte",
      specification: "Especificação",
      sources: [],
      status: "reviewed",
    });

    const report = validateBundle(broken);
    const errors = report.errors.join("\n");
    expect(errors).toContain('fato técnico fact.cooling.radiator.sem-fonte: status "reviewed"');
    expect(errors).toContain('fonte inexistente "fonte-que-nao-existe"');
    expect(errors).toContain("item revisado exige fonte");
    expect(errors).toContain('insumo fluid.cooling.sem-fonte: status "reviewed"');
  });

  it("rejeita fatos técnicos ou itens de kit duplicados", async () => {
    const bundle = await loadBundle("gol-1995-cli-16");
    const broken = structuredClone(bundle);
    const radiator = broken.parts.find((part) => part.id === "part.cooling.radiator");
    const fact = radiator?.technicalFacts[0];
    const kit = radiator?.kits[0];
    const firstItem = kit?.items[0];
    if (!radiator || !fact || !kit || !firstItem) {
      throw new Error("Dados de teste do radiador não encontrados.");
    }
    radiator.technicalFacts.push({ ...fact });
    kit.items.push({ ...firstItem });
    const report = validateBundle(broken);
    const errors = report.errors.join("\n");
    expect(errors).toContain(`Fato técnico de ${radiator.id} duplicado`);
    expect(errors).toContain(`Item do kit ${kit.id} duplicado`);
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

describe("coleção de veículos", () => {
  it("descobre os veículos ativos pela pasta de conteúdo", async () => {
    const ids = await listVehicleIds();

    expect(ids).toContain("gol-1995-cli-16");
    expect(ids).toEqual([...ids].sort((a, b) => a.localeCompare(b)));
  });

  it("carrega o manifesto com o Gol ativo e sem laboratórios planejados expostos", async () => {
    const manifest = await loadVehicleCatalog();

    expect(manifest.defaultVehicleId).toBe("gol-1995-cli-16");
    expect(manifest.featured).toEqual(["gol-1995-cli-16"]);
    expect(manifest.planned).toEqual([]);
  });

  it("carrega e valida todos os bundles ativos sem depender do id do Gol", async () => {
    const bundles = await loadAllBundles();

    expect(bundles.length).toBeGreaterThan(0);
    for (const bundle of bundles) {
      expect(validateBundle(bundle).errors).toEqual([]);
      const manifest = await loadVehicleCatalog();
      expect(manifest.featured).toContain(bundle.vehicle.id);
    }
  });

  it("rejeita id de veículo inexistente com erro claro", async () => {
    await expect(loadBundle("nao-existe")).rejects.toThrow();
  });
});
