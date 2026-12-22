import type { LearningItem, LearningSkill } from "@motor-aberto/schema";
import type { VehicleBundle } from "./load.js";
import type { ValidationReport } from "./validate.js";

export type LearningData = {
  skills: LearningSkill[];
  items: LearningItem[];
};

const MAX_OPTION_LENGTH_RATIO = 1.25;
const MIN_FEEDBACK_LENGTH = 12;
const MIN_EXPLANATION_LENGTH = 20;
const ABSOLUTE_CLUE_PATTERN = /\b(sempre|nunca|apenas)\b/;
const ABOVE_ALL_PATTERN = /\b(todas|nenhuma) (das|as) (acima|alternativas|opcoes)\b/;

/** Normaliza para comparação didática: sem acentos, caixa baixa e pontuação. */
export function normalizeLearningText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Verdadeiro quando o texto da alternativa correta aparece no enunciado. */
export function promptLeaksAnswer(prompt: string, answer: string): boolean {
  const promptText = normalizeLearningText(prompt);
  const answerText = normalizeLearningText(answer);
  if (!answerText) {
    return false;
  }
  if (promptText.includes(answerText)) {
    return true;
  }
  const promptCompact = promptText.replace(/\s+/g, "");
  const answerCompact = answerText.replace(/\s+/g, "");
  return answerCompact.length >= 10 && promptCompact.includes(answerCompact);
}

export function optionLengthRatio(options: readonly { text: string }[]): number {
  const lengths = options.map((option) => option.text.trim().length).filter((length) => length > 0);
  if (lengths.length === 0) {
    return 1;
  }
  const smallest = Math.min(...lengths);
  const largest = Math.max(...lengths);
  return smallest === 0 ? Number.POSITIVE_INFINITY : largest / smallest;
}

export function hasAbsoluteClue(text: string): boolean {
  const normalized = normalizeLearningText(text);
  return ABSOLUTE_CLUE_PATTERN.test(normalized) || ABOVE_ALL_PATTERN.test(normalized);
}

export function collectContentRefs(bundle: VehicleBundle): Set<string> {
  const refs = new Set<string>();
  for (const system of bundle.systems) {
    refs.add(system.id);
    for (const fluid of system.fluidSpecs) {
      refs.add(fluid.id);
    }
  }
  for (const part of bundle.parts) {
    refs.add(part.id);
    for (const kit of part.kits) {
      refs.add(kit.id);
      for (const item of kit.items) {
        refs.add(item.id);
      }
    }
  }
  for (const procedure of bundle.procedures) {
    refs.add(procedure.id);
    for (const step of procedure.steps) {
      refs.add(step.id);
    }
  }
  for (const diagnostic of bundle.diagnostics) {
    refs.add(diagnostic.id);
    for (const check of diagnostic.checks) {
      refs.add(check.id);
    }
  }
  if (bundle.guidedPath) {
    for (const step of bundle.guidedPath.steps) {
      refs.add(step.id);
    }
  }
  return refs;
}

function validateSkills(
  bundle: VehicleBundle,
  skills: readonly LearningSkill[],
  errors: string[],
): Map<string, LearningSkill> {
  const systemIds = new Set(bundle.systems.map((system) => system.id));
  const byId = new Map<string, LearningSkill>();

  for (const skill of skills) {
    if (byId.has(skill.id)) {
      errors.push(`skill duplicada: ${skill.id}`);
    }
    byId.set(skill.id, skill);
    if (!systemIds.has(skill.systemId)) {
      errors.push(`skill ${skill.id}: systemId inexistente "${skill.systemId}".`);
    }
  }

  for (const skill of skills) {
    for (const prerequisiteId of skill.prerequisiteIds) {
      if (!byId.has(prerequisiteId)) {
        errors.push(`skill ${skill.id}: pré-requisito inexistente "${prerequisiteId}".`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const hasCycle = (skillId: string): boolean => {
    if (visiting.has(skillId)) {
      return true;
    }
    if (visited.has(skillId)) {
      return false;
    }
    visiting.add(skillId);
    const skill = byId.get(skillId);
    for (const prerequisiteId of skill?.prerequisiteIds ?? []) {
      if (byId.has(prerequisiteId) && hasCycle(prerequisiteId)) {
        return true;
      }
    }
    visiting.delete(skillId);
    visited.add(skillId);
    return false;
  };

  for (const skill of skills) {
    if (hasCycle(skill.id)) {
      errors.push(`skill ${skill.id}: ciclo nos pré-requisitos.`);
      break;
    }
  }

  return byId;
}

function validateItem(
  bundle: VehicleBundle,
  item: LearningItem,
  skillById: ReadonlyMap<string, LearningSkill>,
  sourceIds: ReadonlySet<string>,
  validContentRefs: ReadonlySet<string>,
  errors: string[],
  warnings: string[],
): void {
  const label = `item ${item.id}`;
  if (item.vehicleId !== bundle.vehicle.id) {
    errors.push(`${label}: vehicleId não corresponde ao veículo.`);
  }
  if (!bundle.systems.some((system) => system.id === item.systemId)) {
    errors.push(`${label}: systemId inexistente "${item.systemId}".`);
  }
  for (const skillId of item.skillIds) {
    if (!skillById.has(skillId)) {
      errors.push(`${label}: skill inexistente "${skillId}".`);
    }
  }
  if (item.status === "draft") {
    errors.push(`${label}: itens publicados precisam de status "reviewed" ou "verified".`);
  }
  for (const sourceId of item.sourceIds) {
    if (!sourceIds.has(sourceId)) {
      errors.push(`${label}: fonte inexistente "${sourceId}".`);
    }
  }

  const evidenceIds = new Set<string>();
  for (const evidence of item.evidence) {
    if (evidenceIds.has(evidence.id)) {
      errors.push(`${label}: evidência duplicada "${evidence.id}".`);
    }
    evidenceIds.add(evidence.id);
    for (const sourceId of evidence.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`${label}/${evidence.id}: fonte inexistente "${sourceId}".`);
      }
    }
    if (evidence.status === "to-confirm") {
      errors.push(`${label}/${evidence.id}: dado "to-confirm" não pode fechar gabarito avaliável.`);
    }
    if (evidence.status === "reviewed" && evidence.sourceIds.length === 0) {
      errors.push(`${label}/${evidence.id}: evidência revisada exige pelo menos uma fonte.`);
    }
  }

  if (item.options.length < 3 || item.options.length > 4) {
    errors.push(`${label}: precisa ter 3 ou 4 alternativas.`);
  }

  const ids = new Set<string>();
  const normalizedTexts = new Set<string>();
  const correctOptions = item.options.filter((option) => option.correct);
  if (correctOptions.length !== 1) {
    errors.push(`${label}: precisa ter exatamente uma alternativa correta.`);
  }

  for (const option of item.options) {
    const optionLabel = `${label}/${option.id}`;
    if (ids.has(option.id)) {
      errors.push(`${label}: alternativa duplicada "${option.id}".`);
    }
    ids.add(option.id);

    const normalized = normalizeLearningText(option.text);
    if (normalizedTexts.has(normalized)) {
      errors.push(`${label}: alternativas com texto equivalente ("${option.text}").`);
    }
    normalizedTexts.add(normalized);

    if (option.feedback.trim().length < MIN_FEEDBACK_LENGTH) {
      errors.push(`${optionLabel}: feedback curto demais para ensinar.`);
    }
    if (hasAbsoluteClue(option.text) || hasAbsoluteClue(option.feedback)) {
      errors.push(`${optionLabel}: pista absoluta ou "todas/nenhuma" proibida em alternativa.`);
    }
    if (option.correct) {
      if (option.misconception) {
        errors.push(`${optionLabel}: alternativa correta não deve ter misconception.`);
      }
    } else {
      if (!option.misconception?.trim()) {
        errors.push(`${optionLabel}: distrator exige misconception.`);
      }
      if (promptLeaksAnswer(item.prompt, option.text)) {
        errors.push(`${optionLabel}: enunciado contém o texto da alternativa.`);
      }
    }
    for (const sourceId of option.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`${optionLabel}: fonte inexistente "${sourceId}".`);
      }
    }
    for (const ref of option.contentRefs) {
      if (!validContentRefs.has(ref)) {
        errors.push(`${optionLabel}: contentRef inexistente "${ref}".`);
      }
    }
  }

  if (correctOptions[0] && promptLeaksAnswer(item.prompt, correctOptions[0].text)) {
    errors.push(`${label}: enunciado vaza a alternativa correta.`);
  }

  const ratio = optionLengthRatio(item.options);
  if (ratio > MAX_OPTION_LENGTH_RATIO + 0.0001) {
    errors.push(
      `${label}: alternativas desbalanceadas (razão ${ratio.toFixed(2)} > ${MAX_OPTION_LENGTH_RATIO}).`,
    );
  }

  const normalizedExplanation = normalizeLearningText(item.explanation);
  if (item.explanation.trim().length < MIN_EXPLANATION_LENGTH) {
    errors.push(`${label}: explicação curta demais para ensinar.`);
  }
  if (
    normalizedExplanation === normalizeLearningText(item.prompt) ||
    (correctOptions[0] && normalizedExplanation === normalizeLearningText(correctOptions[0].text))
  ) {
    errors.push(`${label}: explicação repete o enunciado ou a alternativa correta.`);
  }

  if (
    item.tags.some((tag) => normalizeLearningText(tag) === "aquecimento") &&
    item.difficulty > 2
  ) {
    warnings.push(`${label}: item de aquecimento com dificuldade alta (${item.difficulty}).`);
  }
}

export function validateLearning(bundle: VehicleBundle, learning: LearningData): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (learning.skills.length === 0 && learning.items.length === 0) {
    return { errors, warnings };
  }

  const sourceIds = new Set(bundle.sources.map((source) => source.id));
  const skillById = validateSkills(bundle, learning.skills, errors);
  const validContentRefs = collectContentRefs(bundle);
  const itemIds = new Set<string>();

  for (const item of learning.items) {
    if (itemIds.has(item.id)) {
      errors.push(`item duplicado: ${item.id}`);
    }
    itemIds.add(item.id);
    validateItem(bundle, item, skillById, sourceIds, validContentRefs, errors, warnings);
  }

  if (learning.items.length > 0) {
    const warmups = learning.items.filter((item) =>
      item.tags.some((tag) => normalizeLearningText(tag) === "aquecimento"),
    );
    if (warmups.length / learning.items.length > 0.2 + 1e-9) {
      errors.push(
        `itens de aquecimento passam de 20% do banco (${warmups.length}/${learning.items.length}).`,
      );
    }

    const kindsBySystem = new Map<string, Set<string>>();
    for (const item of learning.items) {
      const kinds = kindsBySystem.get(item.systemId) ?? new Set<string>();
      kinds.add(item.kind);
      kindsBySystem.set(item.systemId, kinds);
    }
    for (const [systemId, kinds] of kindsBySystem) {
      if (kinds.size < 3) {
        errors.push(
          `sistema ${systemId}: banco de itens precisa de pelo menos 3 operações diferentes (tem ${kinds.size}).`,
        );
      }
    }

    const correctLongestCount = learning.items.filter((item) => {
      const correct = item.options.find((option) => option.correct);
      if (!correct) {
        return false;
      }
      const lengths = item.options.map((option) => option.text.trim().length);
      const largest = Math.max(...lengths);
      return (
        correct.text.trim().length === largest &&
        lengths.filter((length) => length === largest).length === 1
      );
    }).length;
    if (learning.items.length >= 8 && correctLongestCount / learning.items.length > 0.5) {
      errors.push(
        `alternativa correta é a mais longa em itens demais (${correctLongestCount}/${learning.items.length}).`,
      );
    }

    const positions = [0, 1, 2, 3].map(
      (index) =>
        learning.items.filter(
          (item) => item.options.findIndex((option) => option.correct) === index,
        ).length,
    );
    if (learning.items.length >= 8) {
      const total = learning.items.length;
      if (positions.some((count) => count === 0)) {
        errors.push("distribuição de posição da resposta deve cobrir as quatro posições (A–D).");
      }
      if (Math.max(...positions) / total > 0.5) {
        errors.push(
          `posição da resposta concentrada demais (${positions.join("/")}); equilibrar A–D.`,
        );
      }
    }
  }

  return { errors, warnings };
}
