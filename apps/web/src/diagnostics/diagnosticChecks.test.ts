import { describe, expect, it } from "vitest";
import {
  clearDiagnosticChecks,
  completedCheckCount,
  parseDiagnosticChecks,
  toggleDiagnosticCheck,
} from "./diagnosticChecks";

describe("diagnosticChecks", () => {
  it("marca, desmarca e limpa verificações por diagnóstico", () => {
    let state = toggleDiagnosticCheck({}, "diag.a", "check-1");
    expect(state).toEqual({ "diag.a": ["check-1"] });
    state = toggleDiagnosticCheck(state, "diag.a", "check-2");
    expect(completedCheckCount(state, "diag.a")).toBe(2);
    state = toggleDiagnosticCheck(state, "diag.a", "check-1");
    expect(state["diag.a"]).toEqual(["check-2"]);
    state = toggleDiagnosticCheck(state, "diag.a", "check-2");
    expect(state).toEqual({});
    expect(clearDiagnosticChecks({ b: ["1"], c: ["2"] }, "b")).toEqual({ c: ["2"] });
  });

  it("ignora lixo no parse e filtra ids válidos na contagem", () => {
    expect(parseDiagnosticChecks("não-json")).toEqual({});
    expect(parseDiagnosticChecks("[1,2]")).toEqual({});
    expect(
      parseDiagnosticChecks(JSON.stringify({ a: ["x", "x", "y", 3], b: "nope", c: [] })),
    ).toEqual({ a: ["x", "y"] });
    expect(completedCheckCount({ a: ["x", "y"] }, "a", new Set(["x"]))).toBe(1);
  });
});
