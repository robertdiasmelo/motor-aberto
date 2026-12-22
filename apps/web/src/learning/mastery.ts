export type MasteryLevelId =
  "not-started" | "recognizes" | "understands" | "diagnoses" | "executes" | "repairs";

export type MasteryLevel = {
  id: MasteryLevelId;
  label: string;
};

export type SkillStateLike = {
  mastery: number;
  evidenceCount: number;
  correctCount: number;
  lastPracticedAt: string;
  nextReviewAt: string;
  misconceptions: Record<string, number>;
};

const MASTERY_LEVELS: Array<{ id: MasteryLevelId; min: number; label: string }> = [
  { id: "not-started", min: 0, label: "Não iniciado" },
  { id: "recognizes", min: 1, label: "Reconhece" },
  { id: "understands", min: 30, label: "Entende" },
  { id: "diagnoses", min: 55, label: "Diagnostica" },
  { id: "executes", min: 75, label: "Executa com segurança" },
  { id: "repairs", min: 90, label: "Repara e valida" },
];

export function masteryLevel(mastery: number, evidenceCount: number): MasteryLevel {
  if (evidenceCount <= 0) {
    return { id: "not-started", label: "Não iniciado" };
  }
  const clamped = Math.min(100, Math.max(0, mastery));
  let selected = MASTERY_LEVELS[1] ?? { id: "recognizes" as const, label: "Reconhece" };
  for (const level of MASTERY_LEVELS) {
    if (clamped >= level.min) {
      selected = level;
    }
  }
  return { id: selected.id, label: selected.label };
}

export function skillState(
  model: { skills: Record<string, SkillStateLike> },
  skillId: string,
): SkillStateLike {
  return (
    model.skills[skillId] ?? {
      mastery: 0,
      evidenceCount: 0,
      correctCount: 0,
      lastPracticedAt: "",
      nextReviewAt: "",
      misconceptions: {},
    }
  );
}
