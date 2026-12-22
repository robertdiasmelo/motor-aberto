import type { LearningItem, LearningSkill } from "@motor-aberto/schema";
import { LearningItemListSchema, LearningSkillListSchema } from "@motor-aberto/schema";

export type LearningBank = {
  skills: LearningSkill[];
  items: LearningItem[];
};

type JsonModuleLoader = () => Promise<unknown>;

const skillModules = import.meta.glob("../../../../content/vehicles/*/learning/skills.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;
const itemModules = import.meta.glob("../../../../content/vehicles/*/learning/items/*.json", {
  import: "default",
}) as Record<string, JsonModuleLoader>;

function vehicleIdFromPath(path: string): string {
  const segments = path.split("/");
  const index = segments.indexOf("vehicles");
  const id = index >= 0 ? segments[index + 1] : undefined;
  if (!id) {
    throw new Error(`Caminho de banco de aprendizagem sem id de veículo: ${path}`);
  }
  return id;
}

const skillPaths = new Map<string, string[]>();
const itemPaths = new Map<string, string[]>();
for (const path of Object.keys(skillModules).sort((a, b) => a.localeCompare(b))) {
  const id = vehicleIdFromPath(path);
  skillPaths.set(id, [...(skillPaths.get(id) ?? []), path]);
}
for (const path of Object.keys(itemModules).sort((a, b) => a.localeCompare(b))) {
  const id = vehicleIdFromPath(path);
  itemPaths.set(id, [...(itemPaths.get(id) ?? []), path]);
}

const bankCache = new Map<string, LearningBank>();
const pendingBanks = new Map<string, Promise<LearningBank>>();
const skillsCache = new Map<string, LearningSkill[]>();
const pendingSkills = new Map<string, Promise<LearningSkill[]>>();

/** Carrega sob demanda apenas as competências do veículo (sem o banco de itens). */
export function loadLearningSkills(vehicleId: string): Promise<LearningSkill[]> {
  const cached = skillsCache.get(vehicleId);
  if (cached) {
    return Promise.resolve(cached);
  }
  const pending = pendingSkills.get(vehicleId);
  if (pending) {
    return pending;
  }

  const promise = (async () => {
    const skills: LearningSkill[] = [];
    for (const path of skillPaths.get(vehicleId) ?? []) {
      const loader = skillModules[path];
      if (!loader) {
        continue;
      }
      const raw = await loader();
      skills.push(...LearningSkillListSchema.parse(raw));
    }
    skillsCache.set(vehicleId, skills);
    return skills;
  })()
    .catch((error: unknown) => {
      throw new Error(`Falha ao carregar as competências de "${vehicleId}".`, { cause: error });
    })
    .finally(() => {
      pendingSkills.delete(vehicleId);
    });

  pendingSkills.set(vehicleId, promise);
  return promise;
}

/** Carrega sob demanda o banco curado de habilidades e itens do veículo. */
export function loadLearningBank(vehicleId: string): Promise<LearningBank> {
  const cached = bankCache.get(vehicleId);
  if (cached) {
    return Promise.resolve(cached);
  }
  const pending = pendingBanks.get(vehicleId);
  if (pending) {
    return pending;
  }

  const promise = (async () => {
    const skills = await loadLearningSkills(vehicleId);

    const items: LearningItem[] = [];
    for (const path of itemPaths.get(vehicleId) ?? []) {
      const loader = itemModules[path];
      if (!loader) {
        continue;
      }
      const raw = await loader();
      items.push(...LearningItemListSchema.parse(raw));
    }
    items.sort((a, b) => a.systemId.localeCompare(b.systemId) || a.id.localeCompare(b.id));

    const bank: LearningBank = { skills, items };
    bankCache.set(vehicleId, bank);
    return bank;
  })()
    .catch((error: unknown) => {
      throw new Error(`Falha ao carregar o banco de aprendizagem de "${vehicleId}".`, {
        cause: error,
      });
    })
    .finally(() => {
      pendingBanks.delete(vehicleId);
    });

  pendingBanks.set(vehicleId, promise);
  return promise;
}
