import type {
  Assembly,
  Occurrence,
  Part,
  Procedure,
  Relation,
  Source,
  System,
  Vehicle,
  VehicleCatalogManifest,
} from "@motor-aberto/schema";
import {
  PartListSchema,
  ProcedureListSchema,
  SourceListSchema,
  SystemSchema,
  VehicleCatalogManifestSchema,
  VehicleSchema,
} from "@motor-aberto/schema";
import catalogJson from "../../../content/vehicles/catalog.json";

export type VehicleBundle = {
  vehicle: Vehicle;
  sources: Source[];
  systems: System[];
  parts: Part[];
  procedures: Procedure[];
};

type BundleDraft = {
  vehicle?: unknown;
  rawSources: unknown[];
  rawSystems: { path: string; value: unknown }[];
  rawParts: { path: string; value: unknown }[];
  rawProcedures: { path: string; value: unknown }[];
};

const vehicleModules = import.meta.glob("../../../content/vehicles/*/vehicle.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;
const sourcesModules = import.meta.glob("../../../content/vehicles/*/sources.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;
const systemModules = import.meta.glob("../../../content/vehicles/*/systems/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;
const partModules = import.meta.glob("../../../content/vehicles/*/parts/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;
const procedureModules = import.meta.glob("../../../content/vehicles/*/procedures/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

const draftByVehicleId = new Map<string, BundleDraft>();

function vehicleIdFromPath(path: string): string {
  const segments = path.split("/");
  const index = segments.indexOf("vehicles");
  const id = index >= 0 ? segments[index + 1] : undefined;
  if (!id) {
    throw new Error(`Caminho de conteúdo sem id de veículo: ${path}`);
  }
  return id;
}

function draftFor(vehicleId: string): BundleDraft {
  let draft = draftByVehicleId.get(vehicleId);
  if (!draft) {
    draft = { rawSources: [], rawSystems: [], rawParts: [], rawProcedures: [] };
    draftByVehicleId.set(vehicleId, draft);
  }
  return draft;
}

for (const [path, value] of Object.entries(vehicleModules)) {
  draftFor(vehicleIdFromPath(path)).vehicle = value;
}
for (const [path, value] of Object.entries(sourcesModules)) {
  draftFor(vehicleIdFromPath(path)).rawSources.push(value);
}
for (const [path, value] of Object.entries(systemModules).sort(([a], [b]) => a.localeCompare(b))) {
  draftFor(vehicleIdFromPath(path)).rawSystems.push({ path, value });
}
for (const [path, value] of Object.entries(partModules).sort(([a], [b]) => a.localeCompare(b))) {
  draftFor(vehicleIdFromPath(path)).rawParts.push({ path, value });
}
for (const [path, value] of Object.entries(procedureModules).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  draftFor(vehicleIdFromPath(path)).rawProcedures.push({ path, value });
}

function parseBundle(vehicleId: string, draft: BundleDraft): VehicleBundle {
  if (!draft.vehicle) {
    throw new Error(`Veículo "${vehicleId}" sem vehicle.json.`);
  }
  if (draft.rawSources.length !== 1) {
    throw new Error(`Veículo "${vehicleId}" precisa de exatamente um sources.json.`);
  }

  const vehicle = VehicleSchema.parse(draft.vehicle);
  if (vehicle.id !== vehicleId) {
    throw new Error(
      `Veículo "${vehicleId}": id "${vehicle.id}" não corresponde à pasta de conteúdo.`,
    );
  }

  const sources = SourceListSchema.parse(draft.rawSources[0]);
  const systems = draft.rawSystems
    .map(({ value }) => SystemSchema.parse(value))
    .sort((a, b) => a.order - b.order);
  if (systems.length === 0) {
    throw new Error(`Veículo "${vehicleId}" precisa de pelo menos um sistema.`);
  }

  const parts = draft.rawParts.flatMap(({ value }) => PartListSchema.parse(value));
  const procedures = draft.rawProcedures.flatMap(({ value }) => ProcedureListSchema.parse(value));

  return { vehicle, sources, systems, parts, procedures };
}

const bundlesById = new Map<string, VehicleBundle>();
for (const vehicleId of [...draftByVehicleId.keys()].sort((a, b) => a.localeCompare(b))) {
  const draft = draftByVehicleId.get(vehicleId);
  if (draft) {
    bundlesById.set(vehicleId, parseBundle(vehicleId, draft));
  }
}

const manifest = VehicleCatalogManifestSchema.parse(catalogJson);
if (!manifest.featured.includes(manifest.defaultVehicleId)) {
  throw new Error("defaultVehicleId precisa estar em featured.");
}
for (const id of manifest.featured) {
  if (!bundlesById.has(id)) {
    throw new Error(`Veículo ativo "${id}" não tem conteúdo em content/vehicles/${id}.`);
  }
}
for (const id of bundlesById.keys()) {
  if (!manifest.featured.includes(id)) {
    throw new Error(
      `Veículo "${id}" tem conteúdo mas não está em featured no catálogo de veículos.`,
    );
  }
}
for (const planned of manifest.planned) {
  if (bundlesById.has(planned.id)) {
    throw new Error(
      `Veículo planejado "${planned.id}" já tem conteúdo ativo; mova para featured e remova de planned.`,
    );
  }
}

export type VehicleCatalogModel = {
  vehicle: Vehicle;
  /** Primeiro sistema do veículo (compatibilidade com o vertical slice do motor). */
  system: System;
  systems: System[];
  systemById: ReadonlyMap<string, System>;
  parts: Part[];
  procedures: Procedure[];
  sources: Source[];
  assemblies: Assembly[];
  assemblyById: Map<string, Assembly>;
  sourceById: Map<string, Source>;
  childrenByParent: Map<string | undefined, Assembly[]>;
  partCountByAssembly: Map<string, number>;
  partById: Map<string, Part>;
  occurrences: Occurrence[];
  relations: Relation[];
  occurrenceById: Map<string, Occurrence>;
  occurrencesByPartId: Map<string, Occurrence[]>;
  roots: Assembly[];
};

/**
 * Indexa um bundle de veículo para o app. Funciona para qualquer quantidade
 * de sistemas/peças, mantendo o contrato usado pelo catálogo, procedimentos e
 * quiz. Exportado para testes com veículos sintéticos (híbrido/elétrico etc.).
 */
export function buildVehicleCatalog(bundle: VehicleBundle): VehicleCatalogModel {
  const { vehicle, sources, systems, parts, procedures } = bundle;
  const system = systems[0];
  if (!system) {
    throw new Error(`Veículo ${vehicle.id}: nenhum sistema encontrado.`);
  }
  const systemById = new Map(systems.map((entry) => [entry.id, entry]));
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

  return {
    vehicle,
    system,
    systems,
    systemById,
    parts,
    procedures,
    sources,
    assemblies: allAssemblies,
    assemblyById,
    sourceById,
    childrenByParent,
    partCountByAssembly,
    partById,
    occurrences,
    relations,
    occurrenceById,
    occurrencesByPartId,
    roots: childrenByParent.get(undefined) ?? [],
  };
}

export type PartConnection = {
  id: string;
  type: Relation["type"];
  direction: "from" | "to";
  otherOccurrences: Occurrence[];
  otherNames: string[];
  description?: string;
};

export const vehicleCatalogManifest: VehicleCatalogManifest = manifest;
export const vehicleBundles: ReadonlyMap<string, VehicleBundle> = bundlesById;
export const vehicleCatalogs: ReadonlyMap<string, VehicleCatalogModel> = new Map(
  manifest.featured.map((vehicleId) => {
    const bundle = bundlesById.get(vehicleId);
    if (!bundle) {
      throw new Error(`Veículo ativo "${vehicleId}" sem bundle.`);
    }
    return [vehicleId, buildVehicleCatalog(bundle)];
  }),
);

/** Catálogo padrão (Gol G2) para consumidores que ainda são específicos dele. */
export const catalog: VehicleCatalogModel = (() => {
  const model = vehicleCatalogs.get(manifest.defaultVehicleId);
  if (!model) {
    throw new Error(`Veículo padrão "${manifest.defaultVehicleId}" sem catálogo.`);
  }
  return model;
})();

export function getVehicleCatalog(vehicleId: string): VehicleCatalogModel | undefined {
  return vehicleCatalogs.get(vehicleId);
}

export function getPartConnections(model: VehicleCatalogModel, partId: string): PartConnection[] {
  const ownOccurrences = model.occurrencesByPartId.get(partId) ?? [];
  const connections: PartConnection[] = [];

  for (const relation of model.relations) {
    const sourceOwn = ownOccurrences.some((occurrence) => occurrence.id === relation.from);
    const targetOwn = ownOccurrences.filter((occurrence) => relation.to.includes(occurrence.id));

    if (sourceOwn) {
      const others = relation.to
        .map((id) => model.occurrenceById.get(id))
        .filter((occurrence): occurrence is Occurrence => occurrence !== undefined);
      connections.push({
        id: relation.id,
        type: relation.type,
        direction: "from",
        otherOccurrences: others,
        otherNames: others
          .map((occurrence) => model.partById.get(occurrence.partId)?.name)
          .filter((name): name is string => Boolean(name)),
        description: relation.description,
      });
    }

    if (targetOwn.length > 0) {
      const source = model.occurrenceById.get(relation.from);
      const others = source
        ? [source]
        : ownOccurrences.filter((occurrence) => relation.to.includes(occurrence.id));
      connections.push({
        id: `${relation.id}.incoming`,
        type: relation.type,
        direction: "to",
        otherOccurrences: others,
        otherNames: others
          .map((occurrence) => model.partById.get(occurrence.partId)?.name)
          .filter((name): name is string => Boolean(name)),
        description: relation.description,
      });
    }
  }

  return connections;
}

export function collectDescendantIds(model: VehicleCatalogModel, assemblyId: string): string[] {
  const ids: string[] = [];

  const visit = (id: string): void => {
    ids.push(id);
    for (const child of model.childrenByParent.get(id) ?? []) {
      visit(child.id);
    }
  };

  visit(assemblyId);
  return ids;
}

export type { Assembly, Source };
