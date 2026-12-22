import type {
  Assembly,
  Diagnostic,
  Occurrence,
  Part,
  Procedure,
  System,
} from "@motor-aberto/schema";
import {
  collectContentRefs,
  hasAbsoluteClue,
  normalizeLearningText,
  optionLengthRatio,
  promptLeaksAnswer,
  validateLearning,
} from "./learning.js";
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

function checkOccurrencesAndRelations(
  systems: readonly System[],
  assemblies: readonly { systemId: string; assembly: Assembly }[],
  parts: readonly Part[],
  errors: string[],
): void {
  const assemblyToSystem = new Map(assemblies.map((entry) => [entry.assembly.id, entry.systemId]));
  const partById = new Map(parts.map((part) => [part.id, part]));
  const occurrenceById = new Map<string, Occurrence>();
  const occurrences = systems.flatMap((system) =>
    system.occurrences.map((occurrence) => ({ systemId: system.id, occurrence })),
  );

  checkUnique(
    occurrences.map((entry) => entry.occurrence),
    "Ocorrência",
    errors,
  );

  for (const { systemId, occurrence } of occurrences) {
    const label = `ocorrência ${occurrence.id}`;
    if (assemblyToSystem.get(occurrence.assemblyId) !== systemId) {
      errors.push(`${label}: montagem não pertence ao sistema "${systemId}".`);
    }

    const part = partById.get(occurrence.partId);
    if (!part) {
      errors.push(`${label}: peça inexistente "${occurrence.partId}".`);
    } else {
      if (part.systemId !== systemId) {
        errors.push(`${label}: peça não pertence ao sistema "${systemId}".`);
      }
      if (part.assemblyId !== occurrence.assemblyId) {
        errors.push(`${label}: montagem diferente da peça "${part.assemblyId}".`);
      }
    }

    if (occurrence.nodeNames && occurrence.nodeNames.length !== occurrence.quantity) {
      errors.push(
        `${label}: quantidade ${occurrence.quantity} não corresponde a ${occurrence.nodeNames.length} nós 3D.`,
      );
    }

    occurrenceById.set(occurrence.id, occurrence);
  }

  for (const part of parts) {
    const hasOccurrence = occurrences.some((entry) => entry.occurrence.partId === part.id);
    if (!hasOccurrence) {
      errors.push(`peça ${part.id}: nenhuma ocorrência na montagem.`);
    }
  }

  const relations = systems.flatMap((system) =>
    system.relations.map((relation) => ({ systemId: system.id, relation })),
  );
  checkUnique(
    relations.map((entry) => entry.relation),
    "Relação",
    errors,
  );

  for (const { relation } of relations) {
    const label = `relação ${relation.id}`;
    if (!occurrenceById.has(relation.from)) {
      errors.push(`${label}: origem inexistente "${relation.from}".`);
    }
    if (relation.to.includes(relation.from)) {
      errors.push(`${label}: origem não pode aparecer também como destino.`);
    }
    for (const target of relation.to) {
      if (!occurrenceById.has(target)) {
        errors.push(`${label}: destino inexistente "${target}".`);
      }
    }
  }
}

export function validateBundle(bundle: VehicleBundle): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const sourceIds = new Set(bundle.sources.map((source) => source.id));
  const validContentRefs = collectContentRefs(bundle);
  const learningSkillIds = new Set(bundle.learning.skills.map((skill) => skill.id));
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
  checkUnique(bundle.diagnostics, "Diagnóstico", errors);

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
    checkUnique(system.fluidSpecs, `Insumo do sistema ${system.id}`, errors);
    for (const fluid of system.fluidSpecs) {
      const label = `insumo ${fluid.id}`;
      checkSourceRefs(fluid.sources, sourceIds, label, errors);
      if (fluid.status === "reviewed" && fluid.sources.length === 0) {
        errors.push(`${label}: status "reviewed" exige pelo menos uma fonte.`);
      }
    }
  }

  checkOccurrencesAndRelations(bundle.systems, assemblies, bundle.parts, errors);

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

    checkUnique(part.technicalFacts, `Fato técnico de ${part.id}`, errors);
    for (const fact of part.technicalFacts) {
      const factLabel = `fato técnico ${fact.id}`;
      checkSourceRefs(fact.sources, sourceIds, factLabel, errors);
      if (fact.status === "reviewed" && fact.sources.length === 0) {
        errors.push(`${factLabel}: status "reviewed" exige pelo menos uma fonte.`);
      }
    }

    checkUnique(part.kits, `Kit de ${part.id}`, errors);
    for (const kit of part.kits) {
      const kitLabel = `kit ${kit.id}`;
      checkSourceRefs(kit.sources, sourceIds, kitLabel, errors);
      if (
        kit.status === "reviewed" &&
        kit.sources.length === 0 &&
        !kit.items.some((item) => item.sources.length > 0)
      ) {
        errors.push(`${kitLabel}: status "reviewed" exige pelo menos uma fonte.`);
      }
      checkUnique(kit.items, `Item do kit ${kit.id}`, errors);
      for (const item of kit.items) {
        const itemLabel = `item ${item.id}`;
        checkSourceRefs(item.sources, sourceIds, itemLabel, errors);
        if (item.status === "reviewed" && item.sources.length === 0 && kit.sources.length === 0) {
          errors.push(`${itemLabel}: item revisado exige fonte no item ou no kit.`);
        }
      }
    }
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

    const decisionIds = new Set<string>();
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

      for (const decision of step.decisions) {
        const decisionLabel = `${label}/${decision.id}`;
        if (decisionIds.has(decision.id)) {
          errors.push(`${label}: decisão duplicada "${decision.id}".`);
        }
        decisionIds.add(decision.id);
        if (decision.sourceIds.length === 0) {
          errors.push(`${decisionLabel}: decisão exige pelo menos uma fonte.`);
        }
        checkSourceRefs(decision.sourceIds, sourceIds, decisionLabel, errors);
        for (const skillId of decision.skillIds) {
          if (!learningSkillIds.has(skillId)) {
            errors.push(`${decisionLabel}: skill inexistente "${skillId}".`);
          }
        }
        if (decision.options.length < 3 || decision.options.length > 4) {
          errors.push(`${decisionLabel}: precisa ter 3 ou 4 alternativas.`);
        }
        const correctOptions = decision.options.filter((option) => option.correct);
        if (correctOptions.length !== 1) {
          errors.push(`${decisionLabel}: precisa ter exatamente uma alternativa correta.`);
        }
        const optionIds = new Set<string>();
        const optionTexts = new Set<string>();
        for (const option of decision.options) {
          const optionLabel = `${decisionLabel}/${option.id}`;
          if (optionIds.has(option.id)) {
            errors.push(`${decisionLabel}: alternativa duplicada "${option.id}".`);
          }
          optionIds.add(option.id);
          const normalized = option.text
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
          if (optionTexts.has(normalized)) {
            errors.push(`${decisionLabel}: alternativas com texto equivalente.`);
          }
          optionTexts.add(normalized);
          checkSourceRefs(option.sourceIds, sourceIds, optionLabel, errors);
          for (const ref of option.contentRefs) {
            if (!validContentRefs.has(ref)) {
              errors.push(`${optionLabel}: contentRef inexistente "${ref}".`);
            }
          }
          if (!option.correct) {
            if (!option.misconception?.trim()) {
              errors.push(`${optionLabel}: distrator exige misconception.`);
            }
            if (!option.consequence?.trim()) {
              errors.push(`${optionLabel}: distrator exige consequence.`);
            }
            if (promptLeaksAnswer(decision.prompt, option.text)) {
              errors.push(`${optionLabel}: enunciado contém o texto da alternativa.`);
            }
          } else if (option.misconception) {
            errors.push(`${optionLabel}: alternativa correta não deve ter misconception.`);
          }
          if (hasAbsoluteClue(option.text) || hasAbsoluteClue(option.feedback)) {
            errors.push(`${optionLabel}: pista absoluta proibida em alternativa.`);
          }
          if (option.feedback.trim().length < 12) {
            errors.push(`${optionLabel}: feedback curto demais para ensinar.`);
          }
        }
        if (correctOptions[0] && promptLeaksAnswer(decision.prompt, correctOptions[0].text)) {
          errors.push(`${decisionLabel}: enunciado vaza a alternativa correta.`);
        }
        const ratio = optionLengthRatio(decision.options);
        if (ratio > 1.25 + 0.0001) {
          errors.push(
            `${decisionLabel}: alternativas desbalanceadas (razão ${ratio.toFixed(2)} > 1.25).`,
          );
        }
        if (decision.explanation.trim().length < 20) {
          errors.push(`${decisionLabel}: explicação curta demais para ensinar.`);
        }
        const normalizedExplanation = normalizeLearningText(decision.explanation);
        if (
          normalizedExplanation === normalizeLearningText(decision.prompt) ||
          (correctOptions[0] &&
            normalizedExplanation === normalizeLearningText(correctOptions[0].text))
        ) {
          errors.push(`${decisionLabel}: explicação repete o enunciado ou a alternativa correta.`);
        }
      }
    }
    const allDecisions = procedure.steps.flatMap((step) => step.decisions);
    if (allDecisions.length > 0 && procedure.sources.length === 0) {
      errors.push(`${label}: procedimento com decisões exige fontes.`);
    }
  }

  for (const diagnostic of bundle.diagnostics) {
    const label = `diagnóstico ${diagnostic.id}`;
    if (diagnostic.vehicleId !== bundle.vehicle.id) {
      errors.push(`${label}: vehicleId não corresponde ao veículo.`);
    }
    if (!systemIds.has(diagnostic.systemId)) {
      errors.push(`${label}: systemId inexistente "${diagnostic.systemId}".`);
    }
    checkSourceRefs(diagnostic.sources, sourceIds, label, errors);
    checkReviewRules(label, diagnostic, undefined, errors, warnings);

    const checkIds = new Set<string>();
    let expectedOrder = 1;
    for (const check of diagnostic.checks) {
      if (checkIds.has(check.id)) {
        errors.push(`${label}: verificação duplicada "${check.id}".`);
      }
      checkIds.add(check.id);
      if (check.order !== expectedOrder) {
        warnings.push(
          `${label}: verificação "${check.id}" fora de ordem (esperado ${expectedOrder}, encontrado ${check.order}).`,
        );
      }
      expectedOrder += 1;
      for (const partId of check.partIds) {
        if (!partIds.has(partId)) {
          errors.push(`${label}/${check.id}: peça inexistente "${partId}".`);
        }
      }
    }
  }

  if (bundle.guidedPath) {
    if (bundle.guidedPath.vehicleId !== bundle.vehicle.id) {
      errors.push("trilha guiada: vehicleId não corresponde ao veículo.");
    }
    const procedureIds = new Set(bundle.procedures.map((procedure) => procedure.id));
    const diagnosticIds = new Set(bundle.diagnostics.map((diagnostic) => diagnostic.id));
    const learningItems = new Map(bundle.learning.items.map((item) => [item.id, item]));
    const vehicleSystemIds = new Set([
      ...systemIds,
      "body",
      "engine",
      "cooling",
      "lubrication",
      "fuel",
      "ignition",
      "exhaust",
      "transmission",
      "wheels",
      "suspension",
      "brakes",
    ]);
    checkUnique(bundle.guidedPath.steps, "Etapa da trilha", errors);
    let expectedStep = 1;
    for (const step of bundle.guidedPath.steps) {
      if (step.order !== expectedStep) {
        warnings.push(
          `trilha guiada: etapa "${step.id}" fora de ordem (esperado ${expectedStep}, encontrado ${step.order}).`,
        );
      }
      expectedStep += 1;
      if (step.practiceItemIds.length === 0) {
        errors.push(
          `trilha guiada/${step.id}: etapa precisa de ao menos um item de prática (practiceItemIds).`,
        );
      }
      if (!step.modelAnswer) {
        errors.push(
          `trilha guiada/${step.id}: etapa precisa de modelAnswer para “Pense e explique”.`,
        );
      }
      for (const itemId of step.practiceItemIds) {
        const practiceItem = learningItems.get(itemId);
        if (!practiceItem) {
          errors.push(`trilha guiada/${step.id}: item de prática inexistente "${itemId}".`);
        } else if (practiceItem.status === "draft") {
          errors.push(`trilha guiada/${step.id}: item de prática "${itemId}" está em rascunho.`);
        }
      }
      for (const action of step.actions) {
        if (action.kind === "part" && action.targetId && !partIds.has(action.targetId)) {
          errors.push(`trilha guiada/${step.id}: peça inexistente "${action.targetId}".`);
        }
        if (
          action.kind === "system3d" &&
          action.targetId &&
          !vehicleSystemIds.has(action.targetId)
        ) {
          errors.push(`trilha guiada/${step.id}: sistema 3D inexistente "${action.targetId}".`);
        }
        if (action.kind === "procedure" && action.targetId && !procedureIds.has(action.targetId)) {
          errors.push(`trilha guiada/${step.id}: procedimento inexistente "${action.targetId}".`);
        }
        if (
          action.kind === "diagnostic" &&
          action.targetId &&
          !diagnosticIds.has(action.targetId)
        ) {
          errors.push(`trilha guiada/${step.id}: diagnóstico inexistente "${action.targetId}".`);
        }
      }
    }
  }

  const learningReport = validateLearning(bundle, bundle.learning);
  errors.push(...learningReport.errors);
  warnings.push(...learningReport.warnings);

  scanForPrivateKeys(bundle, "bundle", errors);

  return { errors, warnings };
}

export function summarize(bundle: VehicleBundle): {
  systems: number;
  assemblies: number;
  parts: number;
  occurrences: number;
  relations: number;
  procedures: number;
  diagnostics: number;
  guidedSteps: number;
  skills: number;
  learningItems: number;
  drafts: number;
} {
  const drafts =
    bundle.parts.filter((part: Part) => part.review.status === "draft").length +
    bundle.procedures.filter((procedure: Procedure) => procedure.review.status === "draft").length +
    bundle.diagnostics.filter((diagnostic: Diagnostic) => diagnostic.review.status === "draft")
      .length;

  return {
    systems: bundle.systems.length,
    assemblies: bundle.systems.reduce((sum, system) => sum + system.assemblies.length, 0),
    parts: bundle.parts.length,
    occurrences: bundle.systems.reduce((sum, system) => sum + system.occurrences.length, 0),
    relations: bundle.systems.reduce((sum, system) => sum + system.relations.length, 0),
    procedures: bundle.procedures.length,
    diagnostics: bundle.diagnostics.length,
    guidedSteps: bundle.guidedPath?.steps.length ?? 0,
    skills: bundle.learning.skills.length,
    learningItems: bundle.learning.items.length,
    drafts,
  };
}

export type { Diagnostic, Part, Procedure };
