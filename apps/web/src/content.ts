import type {
  Assembly,
  Diagnostic,
  GuidedPath,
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
  DiagnosticListSchema,
  GuidedPathSchema,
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
  diagnostics: Diagnostic[];
  guidedPath?: GuidedPath | null;
};

type BundleDraft = {
  vehicle?: unknown;
  rawSources: unknown[];
  rawSystems: { path: string; value: unknown }[];
  rawParts: { path: string; value: unknown }[];
  rawProcedures: { path: string; value: unknown }[];
  rawDiagnostics: { path: string; value: unknown }[];
  rawGuidedPath?: unknown;
};

type JsonModuleLoader = () => Promise<unknown>;

type ContentPaths = {
  sources: string[];
  systems: string[];
  parts: string[];
  procedures: string[];
  diagnostics: string[];
  guidedPath: string[];
};

// Metadados leves de todos os veículos entram no bundle principal para o
// seletor de coleção; fontes, sistemas, peças e procedimentos são carregados
// sob demanda por veículo em chunks próprios.
const vehicleModules = import.meta.glob("../../../content/vehicles/*/vehicle.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;
const sourceModules = import.meta.glob("../../../content/vehicles/*/sources.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const systemModules = import.meta.glob("../../../content/vehicles/*/systems/*.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const partModules = import.meta.glob("../../../content/vehicles/*/parts/*.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const procedureModules = import.meta.glob("../../../content/vehicles/*/procedures/*.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const diagnosticModules = import.meta.glob("../../../content/vehicles/*/diagnostics.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const guidedPathModules = import.meta.glob("../../../content/vehicles/*/guided-path.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;

function vehicleIdFromPath(path: string): string {
  const segments = path.split("/");
  const index = segments.indexOf("vehicles");
  const id = index >= 0 ? segments[index + 1] : undefined;
  if (!id) {
    throw new Error(`Caminho de conteúdo sem id de veículo: ${path}`);
  }
  return id;
}

const pathsByVehicleId = new Map<string, ContentPaths>();

function pathsFor(vehicleId: string): ContentPaths {
  let paths = pathsByVehicleId.get(vehicleId);
  if (!paths) {
    paths = {
      sources: [],
      systems: [],
      parts: [],
      procedures: [],
      diagnostics: [],
      guidedPath: [],
    };
    pathsByVehicleId.set(vehicleId, paths);
  }
  return paths;
}

for (const path of Object.keys(sourceModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).sources.push(path);
}
for (const path of Object.keys(systemModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).systems.push(path);
}
for (const path of Object.keys(partModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).parts.push(path);
}
for (const path of Object.keys(procedureModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).procedures.push(path);
}
for (const path of Object.keys(diagnosticModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).diagnostics.push(path);
}
for (const path of Object.keys(guidedPathModules).sort((a, b) => a.localeCompare(b))) {
  pathsFor(vehicleIdFromPath(path)).guidedPath.push(path);
}

const vehicleRawById = new Map<string, unknown>();
for (const [path, value] of Object.entries(vehicleModules)) {
  const id = vehicleIdFromPath(path);
  if (vehicleRawById.has(id)) {
    throw new Error(`Veículo "${id}" tem mais de um vehicle.json.`);
  }
  vehicleRawById.set(id, value);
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

  const systemRank = new Map(systems.map((system, index) => [system.id, index]));
  const assemblyRank = new Map(
    systems.flatMap((system) => system.assemblies).map((assembly, index) => [assembly.id, index]),
  );
  const parts = draft.rawParts
    .flatMap(({ value }) => PartListSchema.parse(value))
    .sort(
      (a, b) =>
        (systemRank.get(a.systemId) ?? systems.length) -
          (systemRank.get(b.systemId) ?? systems.length) ||
        (assemblyRank.get(a.assemblyId) ?? Number.MAX_SAFE_INTEGER) -
          (assemblyRank.get(b.assemblyId) ?? Number.MAX_SAFE_INTEGER),
    );
  const procedures = draft.rawProcedures
    .flatMap(({ value }) => ProcedureListSchema.parse(value))
    .sort(
      (a, b) =>
        (systemRank.get(a.systemId) ?? systems.length) -
        (systemRank.get(b.systemId) ?? systems.length),
    );

  const diagnostics = draft.rawDiagnostics
    .flatMap(({ value }) => DiagnosticListSchema.parse(value))
    .sort((a, b) => a.order - b.order);
  const guidedPath =
    draft.rawGuidedPath === undefined ? null : GuidedPathSchema.parse(draft.rawGuidedPath);

  return { vehicle, sources, systems, parts, procedures, diagnostics, guidedPath };
}

const manifest = VehicleCatalogManifestSchema.parse(catalogJson);
if (!manifest.featured.includes(manifest.defaultVehicleId)) {
  throw new Error("defaultVehicleId precisa estar em featured.");
}

const vehiclePreviewById = new Map<string, Vehicle>();
for (const id of manifest.featured) {
  const raw = vehicleRawById.get(id);
  if (!raw) {
    throw new Error(`Veículo ativo "${id}" não tem conteúdo em content/vehicles/${id}.`);
  }
  const vehicle = VehicleSchema.parse(raw);
  if (vehicle.id !== id) {
    throw new Error(`Veículo "${id}": id "${vehicle.id}" não corresponde à pasta de conteúdo.`);
  }
  const paths = pathsByVehicleId.get(id);
  if (paths?.sources.length !== 1) {
    throw new Error(`Veículo "${id}" precisa de exatamente um sources.json.`);
  }
  vehiclePreviewById.set(id, vehicle);
}
for (const id of vehicleRawById.keys()) {
  if (!manifest.featured.includes(id)) {
    throw new Error(
      `Veículo "${id}" tem conteúdo mas não está em featured no catálogo de veículos.`,
    );
  }
}
for (const planned of manifest.planned) {
  if (vehicleRawById.has(planned.id)) {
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
  diagnostics: Diagnostic[];
  guidedPath: GuidedPath | null;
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
  const { vehicle, sources, systems, parts, procedures, diagnostics, guidedPath } = bundle;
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
    diagnostics,
    guidedPath: guidedPath ?? null,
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

/** Metadados leves (vehicle.json) já disponíveis para o seletor de coleção. */
export function getVehiclePreview(vehicleId: string): Vehicle | undefined {
  return vehiclePreviewById.get(vehicleId);
}

const catalogCache = new Map<string, VehicleCatalogModel>();
const pendingCatalogs = new Map<string, Promise<VehicleCatalogModel>>();

/** Só devolve o catálogo se ele já tiver sido carregado (sem disparar rede). */
export function getCachedVehicleCatalog(vehicleId: string): VehicleCatalogModel | undefined {
  return catalogCache.get(vehicleId);
}

async function loadJsonModule(
  loaders: Record<string, JsonModuleLoader>,
  path: string,
  vehicleId: string,
): Promise<unknown> {
  const loader = loaders[path];
  if (!loader) {
    throw new Error(`Conteúdo ausente para "${vehicleId}": ${path}`);
  }
  try {
    return await loader();
  } catch (error) {
    throw new Error(`Falha ao carregar "${path}" do veículo "${vehicleId}".`, { cause: error });
  }
}

async function loadVehicleBundle(vehicleId: string): Promise<VehicleBundle> {
  if (!manifest.featured.includes(vehicleId)) {
    throw new Error(`Veículo "${vehicleId}" não está ativo no catálogo.`);
  }
  const paths = pathsByVehicleId.get(vehicleId);
  const defaultSourcePath = paths?.sources[0];
  if (!paths || !defaultSourcePath) {
    throw new Error(
      `Veículo ativo "${vehicleId}" não tem conteúdo em content/vehicles/${vehicleId}.`,
    );
  }

  const [rawSource, rawSystems, rawParts, rawProcedures, rawDiagnostics, rawGuidedPath] =
    await Promise.all([
      loadJsonModule(sourceModules, defaultSourcePath, vehicleId),
      Promise.all(paths.systems.map((path) => loadJsonModule(systemModules, path, vehicleId))),
      Promise.all(paths.parts.map((path) => loadJsonModule(partModules, path, vehicleId))),
      Promise.all(
        paths.procedures.map((path) => loadJsonModule(procedureModules, path, vehicleId)),
      ),
      Promise.all(
        paths.diagnostics.map((path) => loadJsonModule(diagnosticModules, path, vehicleId)),
      ),
      paths.guidedPath[0]
        ? loadJsonModule(guidedPathModules, paths.guidedPath[0], vehicleId)
        : Promise.resolve(undefined),
    ]);

  return parseBundle(vehicleId, {
    vehicle: vehicleRawById.get(vehicleId),
    rawSources: [rawSource],
    rawSystems: paths.systems.map((path, index) => ({
      path,
      value: rawSystems[index],
    })),
    rawParts: paths.parts.map((path, index) => ({ path, value: rawParts[index] })),
    rawProcedures: paths.procedures.map((path, index) => ({
      path,
      value: rawProcedures[index],
    })),
    rawDiagnostics: paths.diagnostics.map((path, index) => ({
      path,
      value: rawDiagnostics[index],
    })),
    rawGuidedPath,
  });
}

/**
 * Carrega e indexa o catálogo de um veículo sob demanda. Cada veículo ativo
 * fica em seus próprios chunks (fontes/sistemas/peças/procedimentos); o
 * resultado é cacheado em memória para trocas de veículo instantâneas.
 */
export function loadVehicleCatalog(vehicleId: string): Promise<VehicleCatalogModel> {
  const cached = catalogCache.get(vehicleId);
  if (cached) {
    return Promise.resolve(cached);
  }
  const pending = pendingCatalogs.get(vehicleId);
  if (pending) {
    return pending;
  }

  const promise = loadVehicleBundle(vehicleId)
    .then(buildVehicleCatalog)
    .then((model) => {
      catalogCache.set(vehicleId, model);
      return model;
    })
    .finally(() => {
      pendingCatalogs.delete(vehicleId);
    });
  pendingCatalogs.set(vehicleId, promise);
  return promise;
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
