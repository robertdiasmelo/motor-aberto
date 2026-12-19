import {
  PartListSchema,
  SourceListSchema,
  SystemSchema,
  VehicleSchema,
} from "@motor-aberto/schema";
import { describe, expect, it } from "vitest";
import { buildVehicleCatalog, getPartConnections, loadVehicleCatalog } from "./content";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

describe("modelo Lego do motor", () => {
  it("expõe ocorrências com quantidade e relações por peça", () => {
    const headBolts = catalog.occurrencesByPartId.get("part.engine.head-bolts") ?? [];
    const headGasketConnections = getPartConnections(catalog, "part.engine.head-gasket");

    expect(catalog.occurrences).toHaveLength(149);
    expect(catalog.relations).toHaveLength(141);
    expect(catalog.diagnostics).toHaveLength(32);
    expect(catalog.vehicle.dimensions).toMatchObject({
      lengthMm: 3807,
      widthMm: 1647,
      heightMm: 1411,
      wheelbaseMm: 2468,
      frontTrackMm: 1388,
      rearTrackMm: 1384,
      groundClearanceMm: 120,
    });
    expect(catalog.vehicle.wheels).toMatchObject({
      tire: "175/70 R13",
      tireWidthMm: 175,
      tireDiameterMm: 575.2,
      rimDiameterMm: 330.2,
      boltPattern: "4x100",
      centerBoreMm: 57.1,
    });
    expect(headBolts[0]?.quantity).toBe(10);
    expect(headGasketConnections).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: "sealsBetween",
          direction: "from",
          otherNames: expect.arrayContaining(["Bloco do motor", "Cabeçote"]),
        }),
      ]),
    );
  });

  it("mostra as relações recebidas pela peça", () => {
    const blockConnections = getPartConnections(catalog, "part.engine.block");
    const incomingHeadGasket = blockConnections.find(
      (connection) => connection.id === "rel.engine.head-gasket.seals.incoming",
    );

    expect(incomingHeadGasket).toMatchObject({
      type: "sealsBetween",
      direction: "to",
      otherNames: ["Junta do cabeçote"],
    });
  });

  it("indexa um veículo elétrico sintético com múltiplos sistemas", () => {
    const vehicle = VehicleSchema.parse({
      id: "ev-teste",
      make: "Teste",
      model: "EV",
      generation: "G1",
      year: 2026,
      modelYear: 2026,
      trim: "Base",
      market: "BR",
      bodyStyle: "hatch",
      doors: 4,
      color: "branco",
      fuel: "eletricidade",
      powertrain: "electric",
      transmission: "redução única",
      drivetrain: "FWD",
      electricMotor: { type: "permanent_magnet", count: 1, powerKw: 100, torqueNm: 220 },
      battery: { chemistry: "LFP", capacityKwh: 40, nominalVoltageV: 350 },
      review: { status: "draft" },
    });
    const sources = SourceListSchema.parse([
      { id: "source.ev.test", type: "other", title: "Fonte de teste" },
    ]);
    const systems = [
      SystemSchema.parse({
        id: "ev.battery",
        vehicleId: "ev-teste",
        name: "Bateria de tração",
        slug: "bateria-de-tracao",
        description: "Bateria, BMS e carregamento.",
        order: 1,
        assemblies: [
          {
            id: "asm.ev.battery",
            name: "Conjunto da bateria",
            slug: "conjunto-da-bateria",
            description: "Células, módulos e BMS.",
            order: 1,
          },
        ],
        occurrences: [
          {
            id: "occ.ev.battery",
            assemblyId: "asm.ev.battery",
            partId: "part.ev.battery",
            quantity: 1,
          },
        ],
      }),
      SystemSchema.parse({
        id: "ev.drive",
        vehicleId: "ev-teste",
        name: "Motor e inversor",
        slug: "motor-e-inversor",
        description: "Motor elétrico, inversor e redução.",
        order: 2,
        assemblies: [
          {
            id: "asm.ev.drive",
            name: "Conjunto de tração",
            slug: "conjunto-de-tracao",
            description: "Motor elétrico e inversor.",
            order: 1,
          },
        ],
        occurrences: [
          {
            id: "occ.ev.motor",
            assemblyId: "asm.ev.drive",
            partId: "part.ev.motor",
            quantity: 1,
          },
        ],
      }),
    ];
    const parts = [
      {
        id: "part.ev.battery",
        systemId: "ev.battery",
        assemblyId: "asm.ev.battery",
        kind: "battery",
        name: "Bateria de tração",
        slug: "bateria-de-tracao",
        function: "Armazena energia.",
        location: "Assoalho.",
        review: { status: "draft" },
        confidence: "medium",
      },
      {
        id: "part.ev.motor",
        systemId: "ev.drive",
        assemblyId: "asm.ev.drive",
        kind: "electric_motor",
        name: "Motor elétrico",
        slug: "motor-eletrico",
        function: "Converte eletricidade em movimento.",
        location: "Eixo dianteiro.",
        review: { status: "draft" },
        confidence: "medium",
      },
    ];

    const model = buildVehicleCatalog({
      vehicle,
      sources,
      systems,
      parts: PartListSchema.parse(parts.map((part) => ({ ...part, kind: part.kind }))),
      procedures: [],
      diagnostics: [],
    });

    expect(model.vehicle.engine).toBeUndefined();
    expect(model.systems).toHaveLength(2);
    expect(model.roots.map((assembly) => assembly.id)).toEqual(["asm.ev.battery", "asm.ev.drive"]);
    expect(model.parts.map((part) => part.id)).toContain("part.ev.motor");
    expect(getPartConnections(model, "part.ev.battery")).toEqual([]);
  });
});
