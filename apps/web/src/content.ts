import type { Assembly, Occurrence, Relation, Source } from "@motor-aberto/schema";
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

const allAssemblies = systems.flatMap((entry) => entry.assemblies);
const assemblyById = new Map(allAssemblies.map((assembly) => [assembly.id, assembly]));
const sourceById = new Map(sources.map((source) => [source.id, source]));
const childrenByParent = new Map<string | undefined, Assembly[]>();

for (const assembly of allAssemblies) {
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

const occurrences = systems.flatMap((entry) => entry.occurrences);
const relations = systems.flatMap((entry) => entry.relations);
const occurrenceById = new Map(occurrences.map((occurrence) => [occurrence.id, occurrence]));
const partById = new Map(parts.map((part) => [part.id, part]));
const occurrencesByPartId = new Map<string, Occurrence[]>();

for (const occurrence of occurrences) {
  const entries = occurrencesByPartId.get(occurrence.partId) ?? [];
  entries.push(occurrence);
  occurrencesByPartId.set(occurrence.partId, entries);
}

export type PartConnection = {
  id: string;
  type: Relation["type"];
  direction: "from" | "to";
  otherOccurrences: Occurrence[];
  otherNames: string[];
  description?: string;
};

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
  occurrences,
  relations,
  occurrenceById,
  occurrencesByPartId,
  roots: childrenByParent.get(undefined) ?? [],
};

export function getPartConnections(partId: string): PartConnection[] {
  const ownOccurrences = occurrencesByPartId.get(partId) ?? [];
  const connections: PartConnection[] = [];

  for (const relation of relations) {
    const sourceOwn = ownOccurrences.some((occurrence) => occurrence.id === relation.from);
    const targetOwn = ownOccurrences.filter((occurrence) => relation.to.includes(occurrence.id));

    if (sourceOwn) {
      const others = relation.to
        .map((id) => occurrenceById.get(id))
        .filter((occurrence): occurrence is Occurrence => occurrence !== undefined);
      connections.push({
        id: relation.id,
        type: relation.type,
        direction: "from",
        otherOccurrences: others,
        otherNames: others
          .map((occurrence) => partById.get(occurrence.partId)?.name)
          .filter((name): name is string => Boolean(name)),
        description: relation.description,
      });
    }

    if (targetOwn.length > 0) {
      const source = occurrenceById.get(relation.from);
      const others = source
        ? [source]
        : ownOccurrences.filter((occurrence) => relation.to.includes(occurrence.id));
      connections.push({
        id: `${relation.id}.incoming`,
        type: relation.type,
        direction: "to",
        otherOccurrences: others,
        otherNames: others
          .map((occurrence) => partById.get(occurrence.partId)?.name)
          .filter((name): name is string => Boolean(name)),
        description: relation.description,
      });
    }
  }

  return connections;
}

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
