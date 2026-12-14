import type { Assembly, Source } from "@motor-aberto/schema";
import {
  PartListSchema,
  ProcedureListSchema,
  SourceListSchema,
  SystemSchema,
  VehicleSchema,
} from "@motor-aberto/schema";
import enginePartsJson from "../../../content/vehicles/gol-1995-cli-16/parts/engine.json";
import engineProceduresJson from "../../../content/vehicles/gol-1995-cli-16/procedures/engine.json";
import sourcesJson from "../../../content/vehicles/gol-1995-cli-16/sources.json";
import engineSystemJson from "../../../content/vehicles/gol-1995-cli-16/systems/engine.json";
import vehicleJson from "../../../content/vehicles/gol-1995-cli-16/vehicle.json";

const vehicle = VehicleSchema.parse(vehicleJson);
const sources = SourceListSchema.parse(sourcesJson);
const systems = [SystemSchema.parse(engineSystemJson)];
const parts = PartListSchema.parse(enginePartsJson);
const procedures = ProcedureListSchema.parse(engineProceduresJson);

const system = systems[0];
if (!system) {
  throw new Error("Sistema do motor não encontrado no conteúdo.");
}

const assemblyById = new Map(system.assemblies.map((assembly) => [assembly.id, assembly]));
const sourceById = new Map(sources.map((source) => [source.id, source]));
const childrenByParent = new Map<string | undefined, Assembly[]>();

for (const assembly of system.assemblies) {
  const siblings = childrenByParent.get(assembly.parentId) ?? [];
  siblings.push(assembly);
  childrenByParent.set(assembly.parentId, siblings);
}

for (const siblings of childrenByParent.values()) {
  siblings.sort((a, b) => a.order - b.order);
}

const partCountByAssembly = new Map<string, number>();

for (const part of parts) {
  let cursor: Assembly | undefined = assemblyById.get(part.assemblyId);
  while (cursor) {
    partCountByAssembly.set(cursor.id, (partCountByAssembly.get(cursor.id) ?? 0) + 1);
    cursor = cursor.parentId ? assemblyById.get(cursor.parentId) : undefined;
  }
}

export const catalog = {
  vehicle,
  system,
  systems,
  parts,
  procedures,
  sources,
  assemblyById,
  sourceById,
  childrenByParent,
  partCountByAssembly,
  roots: childrenByParent.get(undefined) ?? [],
};

export function collectDescendantIds(assemblyId: string): string[] {
  const ids: string[] = [];

  const visit = (id: string): void => {
    ids.push(id);
    for (const child of childrenByParent.get(id) ?? []) {
      visit(child.id);
    }
  };

  visit(assemblyId);
  return ids;
}

export type { Assembly, Source };
