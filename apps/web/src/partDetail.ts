import type { Kit, Part, TechnicalFact } from "@motor-aberto/schema";
import { matchesText } from "./search";
import { readVehicleStorage, type StorageLike, writeVehicleStorage } from "./storage";

export type DetailLayer = "understand" | "car" | "workshop";
export type DetailDensity = "essential" | "workshop";

export const DETAIL_DENSITY_KEY = "detail-density";
export const DEFAULT_DETAIL_DENSITY: DetailDensity = "essential";

export function parseDetailDensity(raw: string | null): DetailDensity {
  return raw === "workshop" ? "workshop" : "essential";
}

export function readDetailDensity(vehicleId: string, storage?: StorageLike): DetailDensity {
  return parseDetailDensity(readVehicleStorage(vehicleId, DETAIL_DENSITY_KEY, storage));
}

export function writeDetailDensity(
  vehicleId: string,
  density: DetailDensity,
  storage?: StorageLike,
): void {
  writeVehicleStorage(vehicleId, DETAIL_DENSITY_KEY, density, storage);
}

export function defaultLayerForDensity(density: DetailDensity): DetailLayer {
  return density === "workshop" ? "workshop" : "understand";
}

/**
 * Fichas Nível 2/oficina ficam fora do catálogo padrão (Essencial) e só
 * aparecem quando a densidade Oficina está ativa no aparelho.
 */
export function filterVisibleParts(parts: readonly Part[], density: DetailDensity): Part[] {
  return parts.filter((part) => !part.workshopOnly || density === "workshop");
}

/** Campos pesquisáveis da peça, incluindo fatos técnicos e micro-peças dos kits. */
export function partSearchFields(part: Part): string[] {
  const fields: string[] = [
    part.name,
    ...part.aliases,
    ...part.tags,
    part.function,
    part.location,
    part.material ?? "",
    ...part.serviceNotes,
    ...part.oemNumbers,
    ...part.tools,
  ];

  for (const fact of part.technicalFacts) {
    fields.push(fact.label, fact.value, fact.unit ?? "", fact.note ?? "");
  }

  for (const kit of part.kits) {
    fields.push(kit.name, kit.description ?? "");
    for (const item of kit.items) {
      fields.push(
        item.name,
        item.specification ?? "",
        item.position ?? "",
        item.torque ?? "",
        ...item.oemNumbers,
        item.note ?? "",
      );
    }
  }

  return fields;
}

export type PartKitMatch = {
  part: Part;
  kit: Kit;
};

export type PartFactMatch = {
  part: Part;
  fact: TechnicalFact;
};

/**
 * Busca agrupada em dados de oficina: kits/micro-peças e medidas/torques.
 * As peças em si continuam sendo filtradas pelo catálogo principal.
 */
export function searchPartDetails(
  parts: readonly Part[],
  query: string,
): { kits: PartKitMatch[]; facts: PartFactMatch[] } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { kits: [], facts: [] };
  }

  const kits: PartKitMatch[] = [];
  const facts: PartFactMatch[] = [];

  for (const part of parts) {
    for (const kit of part.kits) {
      const fields = [
        kit.name,
        kit.description ?? "",
        ...kit.items.flatMap((item) => [
          item.name,
          item.specification ?? "",
          item.position ?? "",
          item.torque ?? "",
          ...item.oemNumbers,
          item.note ?? "",
        ]),
      ];
      if (matchesText(trimmed, [fields.join(" ")])) {
        kits.push({ part, kit });
      }
    }

    for (const fact of part.technicalFacts) {
      if (
        matchesText(trimmed, [[fact.label, fact.value, fact.unit ?? "", fact.note ?? ""].join(" ")])
      ) {
        facts.push({ part, fact });
      }
    }
  }

  return { kits, facts };
}
