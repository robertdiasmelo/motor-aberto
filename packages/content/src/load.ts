import { access, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Part, Procedure, Source, System, Vehicle } from "@motor-aberto/schema";
import {
  PartListSchema,
  ProcedureListSchema,
  SourceListSchema,
  SystemSchema,
  VehicleSchema,
} from "@motor-aberto/schema";
import type { ZodType } from "zod";

export const CONTENT_ROOT = fileURLToPath(new URL("../../../content", import.meta.url));

export type VehicleBundle = {
  vehicle: Vehicle;
  sources: Source[];
  systems: System[];
  parts: Part[];
  procedures: Procedure[];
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

export async function loadBundle(vehicleId: string): Promise<VehicleBundle> {
  const vehicleDir = join(CONTENT_ROOT, "vehicles", vehicleId);
  const vehicle = await readJson(join(vehicleDir, "vehicle.json"), VehicleSchema);
  const sources = await readJson(join(vehicleDir, "sources.json"), SourceListSchema);

  const systemsDir = join(vehicleDir, "systems");
  const systemFiles = (await readdir(systemsDir))
    .filter((file) => file.endsWith(".json"))
    .sort((a, b) => a.localeCompare(b));

  const systems = await Promise.all(
    systemFiles.map((file) => readJson(join(systemsDir, file), SystemSchema)),
  );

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

  return { vehicle, sources, systems, parts, procedures };
}

export function getVehicleDir(vehicleId: string): string {
  return join(CONTENT_ROOT, "vehicles", vehicleId);
}
