import { describe, expect, it } from "vitest";

import {
  GuidedPathSchema,
  MediaSchema,
  OccurrenceSchema,
  PartSchema,
  ProcedureSchema,
  RelationSchema,
  SourceSchema,
  SystemSchema,
  VehicleCatalogManifestSchema,
  VehicleSchema,
} from "./index.js";

const validPart = {
  id: "part.test.example",
  systemId: "engine",
  assemblyId: "asm.test.example",
  name: "Peça de teste",
  slug: "peca-de-teste",
  function: "Função de teste.",
  location: "Local de teste.",
  review: { status: "draft" },
  confidence: "medium",
};

const validProcedure = {
  id: "proc.test.example",
  vehicleId: "gol-1995-cli-16",
  systemId: "engine",
  title: "Procedimento de teste",
  slug: "procedimento-de-teste",
  difficulty: 1,
  estimatedMinutes: 10,
  steps: [
    {
      id: "proc.test.example.step-1",
      order: 1,
      title: "Passo de teste",
      instruction: "Faça algo simples.",
    },
  ],
  review: { status: "draft" },
};

describe("PartSchema", () => {
  it("aceita uma peça mínima válida", () => {
    const result = PartSchema.safeParse(validPart);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.kind).toBe("other");
    }
  });

  it("rejeita peça sem função", () => {
    const { function: _ignored, ...withoutFunction } = validPart;
    const result = PartSchema.safeParse(withoutFunction);
    expect(result.success).toBe(false);
  });

  it("rejeita campo desconhecido", () => {
    const result = PartSchema.safeParse({ ...validPart, campoExtra: true });
    expect(result.success).toBe(false);
  });

  it("aceita marcação de conteúdo Nível 2/oficina", () => {
    const result = PartSchema.safeParse({ ...validPart, workshopOnly: true });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.workshopOnly).toBe(true);
  });

  it("aceita descrição amigável e analogia opcional", () => {
    const result = PartSchema.safeParse({
      ...validPart,
      beginner: {
        description: "Uma explicação simples para quem está começando.",
        analogy: "Como uma alavanca que facilita o esforço.",
      },
    });
    expect(result.success).toBe(true);
    expect(PartSchema.safeParse({ ...validPart, beginner: { description: "" } }).success).toBe(
      false,
    );
  });
});

describe("detalhe progressivo: fatos, kits e insumos", () => {
  it("aceita fatos técnicos, kits com micro-peças e aplicabilidade", () => {
    const result = PartSchema.safeParse({
      ...validPart,
      technicalFacts: [
        {
          id: "fact.test.torque",
          label: "Torque de fixação",
          value: "10",
          unit: "Nm",
          sources: ["manual.teste"],
          confidence: "medium",
          status: "reviewed",
        },
      ],
      kits: [
        {
          id: "kit.test.fixacao",
          name: "Kit de fixação",
          type: "fastener",
          status: "to-confirm",
          applicability: { status: "to-confirm", note: "Confirmar na unidade." },
          items: [
            {
              id: "item.test.parafuso",
              name: "Parafuso",
              quantity: 2,
              specification: "M6",
              position: "Suporte",
              status: "to-confirm",
            },
          ],
        },
      ],
      applicability: { status: "optional" },
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.kits[0]?.items[0]?.quantity).toBe(2);
      expect(result.data.technicalFacts[0]?.unit).toBe("Nm");
    }
  });

  it("rejeita kit sem itens, quantidade inválida e status desconhecido", () => {
    expect(
      PartSchema.safeParse({
        ...validPart,
        kits: [{ id: "kit.vazio", name: "Vazio", type: "fastener", status: "reviewed", items: [] }],
      }).success,
    ).toBe(false);
    expect(
      PartSchema.safeParse({
        ...validPart,
        kits: [
          {
            id: "kit.qtd",
            name: "Kit",
            type: "seal",
            status: "reviewed",
            items: [{ id: "item.a", name: "Anel", quantity: 0, status: "reviewed" }],
          },
        ],
      }).success,
    ).toBe(false);
    expect(
      PartSchema.safeParse({
        ...validPart,
        technicalFacts: [
          {
            id: "fact.a",
            label: "Folga",
            value: "0,1",
            confidence: "high",
            status: "inventado",
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("aceita insumos e capacidades no sistema", () => {
    const result = SystemSchema.safeParse({
      id: "cooling",
      vehicleId: "gol-1995-cli-16",
      name: "Arrefecimento",
      slug: "arrefecimento",
      description: "Circuito de arrefecimento.",
      order: 1,
      assemblies: [{ id: "asm.a", name: "Conjunto", slug: "conjunto", description: "A", order: 1 }],
      fluidSpecs: [
        {
          id: "fluid.cooling.coolant",
          name: "Líquido de arrefecimento",
          capacity: "~6,0 L",
          specification: "40% aditivo + 60% água",
          sources: ["manual.teste"],
          status: "reviewed",
        },
      ],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.fluidSpecs[0]?.capacity).toBe("~6,0 L");
    }
  });
});

describe("URLs de fontes e mídias", () => {
  it("aceita links http(s) e ilustrações locais seguras", () => {
    for (const url of ["http://example.com/catalogo", "https://example.com/manual.pdf"]) {
      const result = SourceSchema.safeParse({
        id: "source.test",
        type: "web",
        title: "Fonte de teste",
        url,
      });
      expect(result.success).toBe(true);
    }

    for (const url of [
      "https://example.com/diagrama.png",
      "/part-illustrations/part.engine.crankshaft.svg",
    ]) {
      expect(
        MediaSchema.safeParse({
          id: "media.test",
          type: "diagram",
          url,
          alt: "Diagrama de teste",
        }).success,
      ).toBe(true);
    }
  });

  it("rejeita esquemas perigosos e caminhos relativos inseguros", () => {
    const blocked = [
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "file:///etc/passwd",
      "caminho/relativo.png",
      "//evil.example/imagem.svg",
      "/part-illustrations/../segredo.svg",
      "ftp://example.com/arquivo",
      "",
    ];

    for (const url of blocked) {
      expect(
        SourceSchema.safeParse({
          id: "source.test",
          type: "web",
          title: "Fonte de teste",
          url,
        }).success,
      ).toBe(false);

      expect(
        MediaSchema.safeParse({
          id: "media.test",
          type: "image",
          url,
          alt: "Imagem de teste",
        }).success,
      ).toBe(false);
    }
  });
});

describe("OccurrenceSchema", () => {
  it("aceita ocorrência mínima com quantidade padrão", () => {
    const result = OccurrenceSchema.safeParse({
      id: "occ.engine.example",
      assemblyId: "asm.engine.example",
      partId: "part.engine.example",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantity).toBe(1);
    }
  });

  it("rejeita quantidade zero", () => {
    const result = OccurrenceSchema.safeParse({
      id: "occ.engine.example",
      assemblyId: "asm.engine.example",
      partId: "part.engine.example",
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });
});

describe("RelationSchema", () => {
  it("aceita relação entre ocorrências", () => {
    const result = RelationSchema.safeParse({
      id: "rel.engine.example.seals",
      type: "sealsBetween",
      from: "occ.engine.gasket",
      to: ["occ.engine.block", "occ.engine.head"],
      description: "Veda o conjunto.",
    });

    expect(result.success).toBe(true);
  });

  it("rejeita relação sem destino", () => {
    const result = RelationSchema.safeParse({
      id: "rel.engine.example.seals",
      type: "sealsBetween",
      from: "occ.engine.gasket",
      to: [],
    });

    expect(result.success).toBe(false);
  });
});

describe("ProcedureSchema", () => {
  it("aceita um procedimento mínimo válido", () => {
    const result = ProcedureSchema.safeParse(validProcedure);
    expect(result.success).toBe(true);
  });

  it("rejeita procedimento sem passos", () => {
    const result = ProcedureSchema.safeParse({ ...validProcedure, steps: [] });
    expect(result.success).toBe(false);
  });

  it("rejeita passo fora do formato", () => {
    const result = ProcedureSchema.safeParse({
      ...validProcedure,
      steps: [{ id: "step", order: "um", title: "x", instruction: "y" }],
    });
    expect(result.success).toBe(false);
  });
});

const validVehicleBase = {
  id: "veiculo-teste",
  make: "Marca",
  model: "Modelo",
  generation: "Geração",
  year: 2020,
  modelYear: 2020,
  trim: "Versão",
  market: "BR",
  bodyStyle: "hatch",
  doors: 4,
  color: "branco",
  transmission: "automático",
  drivetrain: "FWD",
  fuel: "gasolina",
  powertrain: "combustion",
  engine: {
    code: "TST",
    family: "Teste-1.0",
    displacementCc: 999,
    cylinders: 3,
    valves: 12,
    aspiration: "turbo",
    fuelSystem: "direct_injection",
    induction: "injeção direta turbo",
    powerCv: 120,
    fuel: "gasolina",
  },
  review: { status: "draft" },
};

describe("VehicleSchema", () => {
  it("aceita combustão, carburado e híbrido", () => {
    expect(VehicleSchema.safeParse(validVehicleBase).success).toBe(true);

    const carbureted = VehicleSchema.safeParse({
      ...validVehicleBase,
      engine: {
        ...validVehicleBase.engine,
        aspiration: "natural",
        fuelSystem: "carburetor",
        induction: "carburador de corpo simples",
      },
    });
    expect(carbureted.success).toBe(true);

    const hybrid = VehicleSchema.safeParse({
      ...validVehicleBase,
      powertrain: "hybrid",
      electricMotor: { type: "permanent_magnet", powerKw: 40, torqueNm: 100 },
      battery: { chemistry: "lítio-íon", capacityKwh: 1.5 },
    });
    expect(hybrid.success).toBe(true);
  });

  it("aceita elétrico sem engine, com motor e bateria", () => {
    const { engine: _engine, ...withoutEngine } = validVehicleBase;
    const result = VehicleSchema.safeParse({
      ...withoutEngine,
      fuel: "eletricidade",
      powertrain: "electric",
      electricMotor: { type: "permanent_magnet", count: 1, powerKw: 100, torqueNm: 220 },
      battery: { chemistry: "LFP", capacityKwh: 40, nominalVoltageV: 350 },
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.engine).toBeUndefined();
      expect(result.data.electricMotor?.powerKw).toBe(100);
    }
  });

  it("rejeita combinações incoerentes de trem de força", () => {
    expect(VehicleSchema.safeParse({ ...validVehicleBase, engine: undefined }).success).toBe(false);
    expect(VehicleSchema.safeParse({ ...validVehicleBase, powertrain: "hybrid" }).success).toBe(
      false,
    );
    const { engine: _engine, ...withoutEngine } = validVehicleBase;
    expect(
      VehicleSchema.safeParse({
        ...withoutEngine,
        fuel: "eletricidade",
        powertrain: "electric",
        electricMotor: { powerKw: 80 },
      }).success,
    ).toBe(false);
    expect(
      VehicleSchema.safeParse({
        ...withoutEngine,
        powertrain: "electric",
        fuel: "gasolina",
        electricMotor: { powerKw: 80 },
        battery: { chemistry: "LFP", capacityKwh: 30 },
      }).success,
    ).toBe(false);
  });
});

describe("VehicleCatalogManifestSchema", () => {
  const planned = {
    id: "planned-electric",
    title: "Elétrico",
    era: "Atual",
    powertrain: "electric",
    fuel: "eletricidade",
    headline: "Bateria e motor elétrico",
    learningFocus: ["Bateria de tração"],
  };

  it("aceita coleção com ativos e planejados", () => {
    const result = VehicleCatalogManifestSchema.safeParse({
      defaultVehicleId: "gol-1995-cli-16",
      featured: ["gol-1995-cli-16"],
      planned: [planned],
    });
    expect(result.success).toBe(true);
  });

  it("rejeita default fora dos ativos e id ativo repetido nos planejados", () => {
    expect(
      VehicleCatalogManifestSchema.safeParse({
        defaultVehicleId: "gol-1995-cli-16",
        featured: ["outro"],
        planned: [],
      }).success,
    ).toBe(false);

    expect(
      VehicleCatalogManifestSchema.safeParse({
        defaultVehicleId: "gol-1995-cli-16",
        featured: ["gol-1995-cli-16"],
        planned: [{ ...planned, id: "gol-1995-cli-16" }],
      }).success,
    ).toBe(false);
  });
});

describe("GuidedPathSchema", () => {
  const step = {
    id: "path.step.one",
    order: 1,
    level: 1,
    levelLabel: "Nível 1",
    title: "Primeira etapa",
    slug: "primeira-etapa",
    summary: "Resumo amigável.",
    readMinutes: 3,
    explanation: ["Explicação em português simples."],
    goals: ["Entender o básico"],
    checkpoint: "Pergunta de verificação?",
    actions: [
      { label: "Ver peça", kind: "part", targetId: "part.engine.block" },
      { label: "Ir ao quiz", kind: "quiz" },
      { label: "Ver carro", kind: "system3d" },
    ],
  };

  it("aceita passos progressivos com atividades", () => {
    const result = GuidedPathSchema.safeParse({
      vehicleId: "gol-1995-cli-16",
      title: "Trilha",
      introduction: "Comece do zero.",
      steps: [step],
    });
    expect(result.success).toBe(true);
  });

  it("exige destino em peça/procedimento/diagnóstico e rejeita destino em quiz", () => {
    expect(
      GuidedPathSchema.safeParse({
        vehicleId: "gol-1995-cli-16",
        title: "Trilha",
        introduction: "Comece do zero.",
        steps: [{ ...step, actions: [{ label: "Peça sem destino", kind: "part" }] }],
      }).success,
    ).toBe(false);
    expect(
      GuidedPathSchema.safeParse({
        vehicleId: "gol-1995-cli-16",
        title: "Trilha",
        introduction: "Comece do zero.",
        steps: [{ ...step, actions: [{ label: "Quiz com destino", kind: "quiz", targetId: "x" }] }],
      }).success,
    ).toBe(false);
  });
});
