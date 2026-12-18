import { describe, expect, it } from "vitest";
import { computeProgress } from "./progress";

const targets = {
  partIds: ["part.a", "part.b", "part.c"],
  procedureIds: ["proc.a", "proc.b"],
  diagnosticIds: ["diag.a", "diag.b"],
};

function unlocked(summary: ReturnType<typeof computeProgress>): string[] {
  return summary.achievements.filter((item) => item.unlocked).map((item) => item.id);
}

describe("computeProgress", () => {
  it("conta apenas itens válidos, únicos e dentro do total", () => {
    const summary = computeProgress(
      ["part.a", "part.a", "part.x"],
      ["proc.a", "proc.x"],
      ["diag.a", "diag.a"],
      12,
      targets,
    );
    expect(summary.partsViewed).toBe(1);
    expect(summary.partsTotal).toBe(3);
    expect(summary.proceduresCompleted).toBe(1);
    expect(summary.diagnosticsViewed).toBe(1);
    expect(summary.quizBest).toBe(10);
    expect(unlocked(summary)).toEqual([
      "part-first",
      "proc-first",
      "diag-first",
      "quiz-8",
      "quiz-10",
    ]);
  });

  it("libera conquistas de conclusão quando todos os itens são vistos", () => {
    const summary = computeProgress(
      [...targets.partIds],
      [...targets.procedureIds],
      [...targets.diagnosticIds],
      9,
      targets,
    );
    expect(unlocked(summary)).toContain("part-all");
    expect(unlocked(summary)).toContain("proc-all");
    expect(unlocked(summary)).toContain("diag-all");
    expect(unlocked(summary)).not.toContain("quiz-10");
    const withMaintenance = computeProgress([], [], [], 0, targets, 3);
    expect(withMaintenance.maintenanceEntries).toBe(3);
    expect(unlocked(withMaintenance)).toEqual(["maintenance-first", "maintenance-3"]);
    const withChecks = computeProgress([], [], [], 0, targets, 0, 2, 2);
    expect(withChecks.diagnosticChecksDone).toBe(2);
    expect(unlocked(withChecks)).toEqual(["checks-first", "checks-all"]);
  });

  it("não libera conquistas de total quando o catálogo está vazio", () => {
    const summary = computeProgress([], [], [], 0, {
      partIds: [],
      procedureIds: [],
      diagnosticIds: [],
    });
    expect(unlocked(summary)).toEqual([]);
  });
});
