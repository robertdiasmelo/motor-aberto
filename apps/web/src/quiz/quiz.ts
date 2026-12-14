import type { Assembly, Part } from "@motor-aberto/schema";

export type QuizKind = "function" | "assembly" | "alias" | "odd-one-out";

export type QuizQuestion = {
  id: string;
  kind: QuizKind;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  partId: string;
};

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = copy[index];
    const swap = copy[swapIndex];

    if (current === undefined || swap === undefined) {
      continue;
    }

    copy[index] = swap;
    copy[swapIndex] = current;
  }

  return copy;
}

function uniqueStrings(items: readonly string[]): string[] {
  return [...new Set(items.filter((item) => item.trim().length > 0))];
}

function truncate(text: string, max = 160): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

function pickOptions(
  correct: string,
  pool: readonly string[],
  random: () => number,
): { options: string[]; answerIndex: number } | null {
  const distractors = shuffle(
    uniqueStrings(pool).filter((item) => item !== correct),
    random,
  ).slice(0, 3);

  if (distractors.length < 3) {
    return null;
  }

  const options = shuffle([correct, ...distractors], random);
  const answerIndex = options.indexOf(correct);

  return answerIndex >= 0 ? { options, answerIndex } : null;
}

export function buildQuiz(
  parts: readonly Part[],
  assemblies: readonly Assembly[],
  count = 10,
  seed = 1,
): QuizQuestion[] {
  const random = mulberry32(seed);
  const assemblyById = new Map(assemblies.map((assembly) => [assembly.id, assembly]));
  const partNames = uniqueStrings(parts.map((part) => part.name));
  const assemblyNames = uniqueStrings(assemblies.map((assembly) => assembly.name));
  const partsByAssembly = new Map<string, Part[]>();

  for (const part of parts) {
    const list = partsByAssembly.get(part.assemblyId) ?? [];
    list.push(part);
    partsByAssembly.set(part.assemblyId, list);
  }

  const questions: QuizQuestion[] = [];
  const usedPartIds = new Set<string>();
  const usedPrompts = new Set<string>();
  const orderedParts = shuffle(parts, random);
  const kinds: QuizKind[] = ["function", "assembly", "alias", "odd-one-out"];

  for (const part of orderedParts) {
    if (questions.length >= count) {
      break;
    }
    if (usedPartIds.has(part.id)) {
      continue;
    }

    const assembly = assemblyById.get(part.assemblyId);
    const kind = kinds[questions.length % kinds.length] ?? "function";
    let question: QuizQuestion | null = null;

    if (kind === "function") {
      const options = pickOptions(part.name, partNames, random);
      if (options) {
        question = {
          id: `function:${part.id}`,
          kind,
          prompt: `Qual peça tem a função: “${truncate(part.function)}”?`,
          options: options.options,
          answerIndex: options.answerIndex,
          explanation: `${part.name}: ${part.function}`,
          partId: part.id,
        };
      }
    } else if (kind === "assembly" && assembly) {
      const options = pickOptions(assembly.name, assemblyNames, random);
      if (options) {
        question = {
          id: `assembly:${part.id}`,
          kind,
          prompt: `A qual montagem pertence a peça “${part.name}”?`,
          options: options.options,
          answerIndex: options.answerIndex,
          explanation: `${part.name} fica na montagem “${assembly.name}”.`,
          partId: part.id,
        };
      }
    } else if (kind === "alias" && part.aliases[0]) {
      const options = pickOptions(part.name, partNames, random);
      if (options) {
        question = {
          id: `alias:${part.id}`,
          kind,
          prompt: `Qual peça também é chamada de “${part.aliases[0]}”?`,
          options: options.options,
          answerIndex: options.answerIndex,
          explanation: `${part.name} também é conhecida como “${part.aliases[0]}”.`,
          partId: part.id,
        };
      }
    } else if (kind === "odd-one-out" && assembly) {
      const members = partsByAssembly.get(assembly.id) ?? [];
      const outsiders = parts.filter((candidate) => candidate.assemblyId !== assembly.id);

      if (members.length >= 3 && outsiders.length > 0) {
        const outsider = outsiders[Math.floor(random() * outsiders.length)];
        const insideOptions = shuffle(members, random)
          .slice(0, 3)
          .map((member) => member.name);

        if (outsider) {
          const options = shuffle([...insideOptions, outsider.name], random);
          const answerIndex = options.indexOf(outsider.name);
          const outsiderAssembly = assemblyById.get(outsider.assemblyId);

          question = {
            id: `odd:${assembly.id}:${outsider.id}`,
            kind,
            prompt: `Qual destas peças NÃO pertence à montagem “${assembly.name}”?`,
            options,
            answerIndex,
            explanation: `${outsider.name} fica na montagem “${outsiderAssembly?.name ?? "outra"}”.`,
            partId: outsider.id,
          };
        }
      }
    }

    if (!question) {
      const options = pickOptions(part.name, partNames, random);
      if (!options) {
        continue;
      }
      question = {
        id: `function:${part.id}`,
        kind: "function",
        prompt: `Qual peça tem a função: “${truncate(part.function)}”?`,
        options: options.options,
        answerIndex: options.answerIndex,
        explanation: `${part.name}: ${part.function}`,
        partId: part.id,
      };
    }

    if (usedPrompts.has(question.prompt) || usedPartIds.has(question.partId)) {
      continue;
    }

    usedPartIds.add(question.partId);
    usedPrompts.add(question.prompt);
    questions.push(question);
  }

  return questions;
}
