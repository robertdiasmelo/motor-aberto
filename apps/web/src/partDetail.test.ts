import type { Part } from "@motor-aberto/schema";
import { describe, expect, it } from "vitest";
import {
  DETAIL_DENSITY_KEY,
  defaultLayerForDensity,
  filterVisibleParts,
  parseDetailDensity,
  partSearchFields,
  readDetailDensity,
  searchPartDetails,
  writeDetailDensity,
} from "./partDetail";
import { vehicleStorageKey } from "./storage";

const part = {
  id: "part.cooling.radiator",
  systemId: "cooling",
  assemblyId: "asm.cooling.radiator",
  kind: "other",
  name: "Radiador",
  slug: "radiador",
  aliases: [],
  function: "Troca calor.",
  location: "Atrás da grade.",
  material: "Alumínio",
  oemNumbers: [],
  serviceNotes: [],
  tools: [],
  warnings: [],
  media: [],
  sources: [],
  technicalFacts: [
    {
      id: "fact.cooling.radiator.torque",
      label: "Parafusos de fixação do radiador",
      value: "10",
      unit: "Nm",
      sources: ["manual-ap1800-vw-ford"],
      confidence: "medium",
      status: "reviewed",
    },
  ],
  kits: [
    {
      id: "kit.cooling.radiator.mounts",
      name: "Buchas, coxins e fixação do radiador",
      type: "fastener",
      status: "to-confirm",
      sources: [],
      items: [
        {
          id: "item.cooling.radiator.mounts.bolt",
          name: "Parafuso de fixação do radiador",
          quantity: 2,
          position: "Suportes superiores",
          torque: "10 Nm",
          oemNumbers: [],
          sources: [],
          status: "reviewed",
        },
      ],
    },
  ],
  review: { status: "reviewed" },
  confidence: "medium",
  tags: ["arrefecimento"],
} satisfies Part;

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe("densidade da ficha", () => {
  it("usa Essencial como padrão e Oficina quando escolhido", () => {
    expect(parseDetailDensity(null)).toBe("essential");
    expect(parseDetailDensity("workshop")).toBe("workshop");
    expect(parseDetailDensity("qualquer")).toBe("essential");
    expect(defaultLayerForDensity("essential")).toBe("understand");
    expect(defaultLayerForDensity("workshop")).toBe("workshop");
  });

  it("mostra fichas Nível 2/oficina somente na densidade Oficina", () => {
    const workshopPart = { ...part, id: "part.engine.bearings", workshopOnly: true };
    expect(filterVisibleParts([part, workshopPart], "essential").map((item) => item.id)).toEqual([
      "part.cooling.radiator",
    ]);
    expect(filterVisibleParts([part, workshopPart], "workshop").map((item) => item.id)).toEqual([
      "part.cooling.radiator",
      "part.engine.bearings",
    ]);
  });

  it("persiste a preferência por veículo", () => {
    const storage = memoryStorage();
    writeDetailDensity("gol-1995-cli-16", "workshop", storage);
    expect(storage.values.get(vehicleStorageKey("gol-1995-cli-16", DETAIL_DENSITY_KEY))).toBe(
      "workshop",
    );
    expect(readDetailDensity("gol-1995-cli-16", storage)).toBe("workshop");
    expect(readDetailDensity("outro-veiculo", storage)).toBe("essential");
  });
});

describe("busca agrupada de oficina", () => {
  it("encontra fatos e kits por medida, posição ou nome da micro-peça", () => {
    const torque = searchPartDetails([part], "10 Nm");
    expect(torque.facts.map((match) => match.fact.id)).toEqual(["fact.cooling.radiator.torque"]);
    expect(torque.kits.map((match) => match.kit.id)).toEqual(["kit.cooling.radiator.mounts"]);

    const micro = searchPartDetails([part], "bucha");
    expect(micro.kits).toHaveLength(1);
    expect(micro.kits[0]?.part.name).toBe("Radiador");
    expect(searchPartDetails([part], "   ")).toEqual({ kits: [], facts: [] });
  });

  it("inclui fatos e kits nos campos pesquisáveis da peça", () => {
    const fields = partSearchFields(part).join(" ").toLowerCase();
    expect(fields).toContain("10 nm");
    expect(fields).toContain("parafuso de fixação do radiador");
  });
});
