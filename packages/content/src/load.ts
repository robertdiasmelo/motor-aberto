import { access, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  Diagnostic,
  GuidedPath,
  Part,
  Procedure,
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
import type { ZodType } from "zod";

export const CONTENT_ROOT = fileURLToPath(new URL("../../../content", import.meta.url));
export const VEHICLES_ROOT = join(CONTENT_ROOT, "vehicles");

export type VehicleBundle = {
  vehicle: Vehicle;
  sources: Source[];
  systems: System[];
  parts: Part[];
  procedures: Procedure[];
  diagnostics: Diagnostic[];
  guidedPath: GuidedPath | null;
};

export class ContentLoadError extends Error {
  readonly file: string;
  readonly issues: readonly string[];

  constructor(file: string, issues: readonly string[]) {
    super(`Falha ao carregar ${file}:\n${issues.join("\n")}`);
    this.name = "ContentLoadError";
    this.file = file;
    this.issues = issues;
  }
}

async function pathExists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function readJson<T>(file: string, schema: ZodType<T>): Promise<T> {
  const raw = JSON.parse(await readFile(file, "utf8")) as unknown;
  const result = schema.safeParse(raw);

  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(raiz)";
      return `${path}: ${issue.message}`;
    });
    throw new ContentLoadError(file, issues);
  }

  return result.data;
}

async function readJsonArray<T>(file: string, schema: ZodType<T[]>): Promise<T[]> {
  if (!(await pathExists(file))) {
    return [];
  }
  return readJson(file, schema);
}

export async function listVehicleIds(): Promise<string[]> {
  const entries = await readdir(VEHICLES_ROOT, { withFileTypes: true });
  const ids: string[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    if (await pathExists(join(VEHICLES_ROOT, entry.name, "vehicle.json"))) {
      ids.push(entry.name);
    }
  }

  return ids.sort((a, b) => a.localeCompare(b));
}

export async function loadVehicleCatalog(): Promise<VehicleCatalogManifest> {
  const file = join(VEHICLES_ROOT, "catalog.json");
  const manifest = await readJson(file, VehicleCatalogManifestSchema);
  const activeIds = await listVehicleIds();
  const activeSet = new Set(activeIds);
  const issues: string[] = [];

  for (const id of manifest.featured) {
    if (!activeSet.has(id)) {
      issues.push(
        `featured "${id}" não tem pasta de veículo com vehicle.json em content/vehicles/${id}.`,
      );
    }
  }

  for (const planned of manifest.planned) {
    if (activeSet.has(planned.id)) {
      issues.push(
        `planned "${planned.id}" já tem conteúdo ativo; remova de planned e inclua em featured.`,
      );
    }
  }

  const featuredSet = new Set(manifest.featured);
  for (const id of activeIds) {
    if (!featuredSet.has(id)) {
      issues.push(
        `veículo "${id}" tem conteúdo ativo mas não está em featured no catálogo de veículos.`,
      );
    }
  }

  if (issues.length > 0) {
    throw new ContentLoadError(file, issues);
  }

  return manifest;
}

export async function loadBundle(vehicleId: string): Promise<VehicleBundle> {
  const vehicleDir = join(VEHICLES_ROOT, vehicleId);
  const vehicleFile = join(vehicleDir, "vehicle.json");
  const vehicle = await readJson(vehicleFile, VehicleSchema);

  if (vehicle.id !== vehicleId) {
    throw new ContentLoadError(vehicleFile, [
      `id "${vehicle.id}" não corresponde à pasta do veículo "${vehicleId}".`,
    ]);
  }

  const sources = await readJson(join(vehicleDir, "sources.json"), SourceListSchema);

  const systemsDir = join(vehicleDir, "systems");
  const systemFiles = (await readdir(systemsDir))
    .filter((file) => file.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  const systems = (
    await Promise.all(systemFiles.map((file) => readJson(join(systemsDir, file), SystemSchema)))
  ).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  const parts: Part[] = [];
  const procedures: Procedure[] = [];

  for (const system of systems) {
    const systemParts = await readJsonArray(
      join(vehicleDir, "parts", `${system.id}.json`),
      PartListSchema,
    );
    parts.push(...systemParts);

    const systemProcedures = await readJsonArray(
      join(vehicleDir, "procedures", `${system.id}.json`),
      ProcedureListSchema,
    );
    procedures.push(...systemProcedures);
  }

  const diagnostics = await readJsonArray(
    join(vehicleDir, "diagnostics.json"),
    DiagnosticListSchema,
  );
  const guidedPathFile = join(vehicleDir, "guided-path.json");
  const guidedPath = (await pathExists(guidedPathFile))
    ? await readJson(guidedPathFile, GuidedPathSchema)
    : null;

  return { vehicle, sources, systems, parts, procedures, diagnostics, guidedPath };
}

export async function loadAllBundles(): Promise<VehicleBundle[]> {
  const ids = await listVehicleIds();
  return Promise.all(ids.map((id) => loadBundle(id)));
}

export function getVehicleDir(vehicleId: string): string {
  return join(VEHICLES_ROOT, vehicleId);
}
