import { describe, expect, it } from "vitest";
import { catalog } from "../content";
import { explodePosition } from "./explode";
import { PART_VIEWS } from "./partViews";

describe("partViews", () => {
  it("mapeia exatamente as 25 peças do catálogo", () => {
    const catalogIds = new Set(catalog.parts.map((part) => part.id));
    const viewIds = new Set(PART_VIEWS.map((view) => view.partId));

    expect(PART_VIEWS).toHaveLength(25);
    expect(viewIds.size).toBe(PART_VIEWS.length);

    for (const id of catalogIds) {
      expect(viewIds.has(id)).toBe(true);
    }
  });

  it("não tem peça sem malha nem transformação inválida", () => {
    for (const view of PART_VIEWS) {
      expect(view.meshes.length).toBeGreaterThan(0);
      expect(view.position.every((value) => Number.isFinite(value))).toBe(true);
      expect(view.explode.every((value) => Number.isFinite(value))).toBe(true);
    }
  });
});

describe("explodePosition", () => {
  it("mantém a base em 0 e aplica o vetor em 1", () => {
    expect(explodePosition([1, 2, 3], [10, 20, 30], 0)).toEqual([1, 2, 3]);
    expect(explodePosition([1, 2, 3], [10, 20, 30], 1)).toEqual([11, 22, 33]);
  });

  it("faz clamp entre 0 e 1", () => {
    expect(explodePosition([0, 0, 0], [2, 4, 6], -1)).toEqual([0, 0, 0]);
    expect(explodePosition([0, 0, 0], [2, 4, 6], 2)).toEqual([2, 4, 6]);
  });
});
