import type { Assembly, Part, Procedure } from "@motor-aberto/schema";
import type { VehicleBundle } from "./load.js";

export type ValidationReport = {
  errors: string[];
  warnings: string[];
};

const PRIVATE_KEYS = new Set([
  "vin",
  "plate",
  "placa",
  "renavam",
  "enginenumber",
  "engine_number",
  "chassis",
  "chassi",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function scanForPrivateKeys(value: unknown, path: string, errors: string[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      scanForPrivateKeys(item, `${path}[${index}]`, errors);
    });
    return;
  }

  if (!isRecord(value)) {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (PRIVATE_KEYS.has(key.toLowerCase())) {
      errors.push(
        `Campo privado "${key}" encontrado em ${path}. Não versione placa, VIN, RENAVAM ou número do motor.`,
      );
    }
    scanForPrivateKeys(child, `${path}.${key}`, errors);
  }
}

function checkUnique(items: ReadonlyArray<{ id: string }>, label: string, errors: string[]): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      errors.push(`${label} duplicado: ${item.id}`);
    }
    seen.add(item.id);
  }
}

function checkReviewRules(
  entityLabel: string,
  entity: { review: { status: string; reviewer?: string }; sources: string[] },
  confidence: "low" | "medium" | "high" | undefined,
  errors: string[],
  warnings: string[],
): void {
  if (entity.review.status === "verified") {
    if (entity.sources.length === 0) {
      errors.push(`${entityLabel}: status "verified" exige pelo menos uma fonte.`);
    }
    if (!entity.review.reviewer) {
      errors.push(`${entityLabel}: status "verified" exige o nome do revisor.`);
    }
  }

  if (entity.review.status === "draft" && confidence === "high") {
    warnings.push(`${entityLabel}: confidence "high" em rascunho; confirme antes de publicar.`);
  }

  if (entity.review.status === "verified" && confidence === "low") {
    warnings.push(`${entityLabel}: verificado com confidence "low"; reavalie a fonte.`);
  }
}

function checkSourceRefs(
  sourceIds: readonly string[],
  knownSources: ReadonlySet<string>,
  context: string,
  errors: string[],
): void {
  for (const sourceId of sourceIds) {
    if (!knownSources.has(sourceId)) {
      errors.push(`${context}: fonte inexistente "${sourceId}".`);
    }
  }
}

function checkAssemblyTree(
  systemId: string,
  assemblies: readonly Assembly[],
  errors: string[],
  warnings: string[],
): void {
  const byId = new Map(assemblies.map((assembly) => [assembly.id, assembly]));
  const orderByParent = new Map<string, number[]>();

  for (const assembly of assemblies) {
    if (assembly.parentId) {
      if (!byId.has(assembly.parentId)) {
        errors.push(`${systemId}/${assembly.id}: parentId inexistente "${assembly.parentId}".`);
      }
      if (assembly.parentId === assembly.id) {
        errors.push(`${systemId}/${assembly.id}: montagem não pode ser pai dela mesma.`);
      }
    }

    const parentKey = assembly.parentId ?? "(raiz)";
    const orders = orderByParent.get(parentKey) ?? [];
    orders.push(assembly.order);
    orderByParent.set(parentKey, orders);
  }

  for (const [parentKey, orders] of orderByParent) {
    const seen = new Set<number>();
    for (const order of orders) {
      if (seen.has(order)) {
        warnings.push(`${systemId}/${parentKey}: ordem ${order} repetida entre montagens irmãs.`);
      }
      seen.add(order);
    }
  }

  for (const assembly of assemblies) {
    let cursor: Assembly | undefined = assembly;
    let steps = 0;
    const visited = new Set<string>();

    while (cursor?.parentId) {
      if (visited.has(cursor.id)) {
        errors.push(`${systemId}/${assembly.id}: ciclo na árvore de montagens.`);
        break;
      }
      visited.add(cursor.id);
      cursor = byId.get(cursor.parentId);
      steps += 1;
      if (steps > assemblies.length) {
        errors.push(`${systemId}/${assembly.id}: ciclo na árvore de montagens.`);
        break;
      }
    }
  }
}

export function validateBundle(bundle: VehicleBundle): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const sourceIds = new Set(bundle.sources.map((source) => source.id));
  checkUnique(bundle.sources, "Fonte", errors);

  const systemIds = new Set(bundle.systems.map((system) => system.id));
  checkUnique(bundle.systems, "Sistema", errors);

  const assemblies = bundle.systems.flatMap((system) =>
    system.assemblies.map((assembly) => ({ systemId: system.id, assembly })),
  );
  checkUnique(
    assemblies.map((entry) => entry.assembly),
    "Montagem",
    errors,
  );

  checkUnique(bundle.parts, "Peça", errors);
  checkUnique(bundle.procedures, "Procedimento", errors);

  checkSourceRefs(bundle.vehicle.sources, sourceIds, `veículo ${bundle.vehicle.id}`, errors);
  checkReviewRules(`veículo ${bundle.vehicle.id}`, bundle.vehicle, undefined, errors, warnings);

  const assemblyIds = new Set(assemblies.map((entry) => entry.assembly.id));
  const partIds = new Set(bundle.parts.map((part) => part.id));
  const assemblyToSystem = new Map(assemblies.map((entry) => [entry.assembly.id, entry.systemId]));

  for (const system of bundle.systems) {
    if (system.vehicleId !== bundle.vehicle.id) {
      errors.push(`${system.id}: vehicleId "${system.vehicleId}" não corresponde ao veículo.`);
    }
    checkAssemblyTree(system.id, system.assemblies, errors, warnings);
  }

  for (const part of bundle.parts) {
    const label = `peça ${part.id}`;
    if (!systemIds.has(part.systemId)) {
      errors.push(`${label}: systemId inexistente "${part.systemId}".`);
    }
    if (!assemblyIds.has(part.assemblyId)) {
      errors.push(`${label}: assemblyId inexistente "${part.assemblyId}".`);
    } else if (assemblyToSystem.get(part.assemblyId) !== part.systemId) {
      errors.push(`${label}: montagem não pertence ao sistema "${part.systemId}".`);
    }

    checkSourceRefs(part.sources, sourceIds, label, errors);
    checkReviewRules(label, part, part.confidence, errors, warnings);
  }

  for (const procedure of bundle.procedures) {
    const label = `procedimento ${procedure.id}`;
    if (procedure.vehicleId !== bundle.vehicle.id) {
      errors.push(`${label}: vehicleId não corresponde ao veículo.`);
    }
    if (!systemIds.has(procedure.systemId)) {
      errors.push(`${label}: systemId inexistente "${procedure.systemId}".`);
    }

    checkSourceRefs(procedure.sources, sourceIds, label, errors);
    checkReviewRules(label, procedure, undefined, errors, warnings);

    for (const partId of procedure.partIds) {
      if (!partIds.has(partId)) {
        errors.push(`${label}: peça inexistente "${partId}".`);
      }
    }

    const stepIds = new Set<string>();
    let expectedOrder = 1;

    for (const step of procedure.steps) {
      if (stepIds.has(step.id)) {
        errors.push(`${label}: passo duplicado "${step.id}".`);
      }
      stepIds.add(step.id);

      if (step.order !== expectedOrder) {
        warnings.push(
          `${label}: passo "${step.id}" fora de ordem (esperado ${expectedOrder}, encontrado ${step.order}).`,
        );
      }
      expectedOrder += 1;

      for (const partId of step.partIds) {
        if (!partIds.has(partId)) {
          errors.push(`${label}/${step.id}: peça inexistente "${partId}".`);
        }
      }
    }
  }

  scanForPrivateKeys(bundle, "bundle", errors);

  return { errors, warnings };
}

export function summarize(bundle: VehicleBundle): {
  systems: number;
  assemblies: number;
  parts: number;
  procedures: number;
  drafts: number;
} {
  const drafts =
    bundle.parts.filter((part: Part) => part.review.status === "draft").length +
    bundle.procedures.filter((procedure: Procedure) => procedure.review.status === "draft").length;

  return {
    systems: bundle.systems.length,
    assemblies: bundle.systems.reduce((sum, system) => sum + system.assemblies.length, 0),
    parts: bundle.parts.length,
    procedures: bundle.procedures.length,
    drafts,
  };
}

export type { Part, Procedure };
