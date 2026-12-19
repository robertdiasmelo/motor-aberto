import { describe, expect, it } from "vitest";
import { loadVehicleCatalog } from "../content";

import { explodePosition } from "./explode";
import { GOL_AUXILIARY_SYSTEM_MESHES } from "./golAuxiliarySystems";
import { PART_PREVIEW_ALIAS_BY_ID } from "./partModels";
import { PART_VIEWS } from "./partViews";
import { GOL_VIEWER_PROFILE } from "./vehicleProfiles";

const catalog = await loadVehicleCatalog("gol-1995-cli-16");

describe("partViews", () => {
  it("mapeia exatamente as 25 peças com malha própria do motor", () => {
    const catalogIds = new Set(catalog.parts.map((part) => part.id));
    const engineIds = new Set(
      catalog.parts.filter((part) => part.systemId === "engine").map((part) => part.id),
    );
    const viewIds = new Set(PART_VIEWS.map((view) => view.partId));

    expect(PART_VIEWS).toHaveLength(25);
    expect(engineIds.size).toBe(23);
    expect(viewIds.size).toBe(PART_VIEWS.length);

    for (const id of engineIds) {
      const alias = PART_PREVIEW_ALIAS_BY_ID.get(id);
      expect(viewIds.has(id) || (alias !== undefined && viewIds.has(alias)), id).toBe(true);
    }
    for (const [partId, baseId] of PART_PREVIEW_ALIAS_BY_ID) {
      expect(catalogIds.has(partId), partId).toBe(true);
      expect(viewIds.has(baseId), baseId).toBe(true);
    }
    for (const id of viewIds) {
      expect(catalogIds.has(id)).toBe(true);
    }
  });

  it("abre um sistema 3D do carro para toda peça do catálogo sem malha própria", () => {
    const viewIds = new Set(PART_VIEWS.map((view) => view.partId));
    const systemsById = GOL_VIEWER_PROFILE.vehicleScene.systemsById;

    for (const part of catalog.parts) {
      if (viewIds.has(part.id)) {
        continue;
      }
      const systemId = GOL_VIEWER_PROFILE.partSystemFocusById.get(part.id);
      expect(systemId, `peça ${part.id} sem sistema 3D`).toBeDefined();
      expect(systemsById.has(systemId ?? "")).toBe(true);
    }
    for (const [partId, systemId] of GOL_VIEWER_PROFILE.partSystemFocusById) {
      expect(catalog.partById.has(partId)).toBe(true);
      expect(systemsById.has(systemId)).toBe(true);
    }
  });

  it("dá sistema 3D próprio com malha para todos os sistemas do catálogo", () => {
    const systemsById = GOL_VIEWER_PROFILE.vehicleScene.systemsById;
    expect(systemsById.size).toBe(18);
    expect(systemsById.has("fuel")).toBe(true);
    expect(systemsById.has("exhaust")).toBe(true);

    for (const system of catalog.systems) {
      const targetIds = system.id === "fuel-exhaust" ? ["fuel", "exhaust"] : [system.id];
      for (const id of targetIds) {
        const sceneSystem = systemsById.get(id);
        expect(sceneSystem, `sistema 3D ausente para ${system.id}: ${id}`).toBeDefined();
        expect(sceneSystem?.status).toBe("detailed");
        const meshes =
          sceneSystem && sceneSystem.meshes.length > 0
            ? sceneSystem.meshes
            : GOL_AUXILIARY_SYSTEM_MESHES[id];
        expect(meshes?.length ?? 0, `malha 3D ausente para ${id}`).toBeGreaterThan(0);
      }
    }
  });

  it("não tem peça sem malha nem transformação inválida", () => {
    for (const view of PART_VIEWS) {
      expect(view.meshes.length).toBeGreaterThan(0);
      expect(view.position.every((value) => Number.isFinite(value))).toBe(true);
      expect(view.explode.every((value) => Number.isFinite(value))).toBe(true);
    }
  });

  it("usa malhas detalhadas com dimensões finitas", () => {
    const meshTypes = new Set<string>();

    for (const view of PART_VIEWS) {
      for (const mesh of view.meshes) {
        meshTypes.add(mesh.type);

        const numbers: number[] = [];
        if ("size" in mesh) numbers.push(...mesh.size);
        if ("radius" in mesh && mesh.radius !== undefined) numbers.push(mesh.radius);
        if ("height" in mesh) numbers.push(mesh.height);
        if ("depth" in mesh) numbers.push(mesh.depth);
        if ("width" in mesh) numbers.push(mesh.width);
        if ("thickness" in mesh) numbers.push(mesh.thickness);
        if ("shape" in mesh) numbers.push(...mesh.shape.flat());
        if ("profile" in mesh) numbers.push(...mesh.profile.flat());
        if ("points" in mesh) numbers.push(...mesh.points.flat());
        if (mesh.position) numbers.push(...mesh.position);
        if (mesh.rotation) numbers.push(...mesh.rotation);
        if (mesh.scale) numbers.push(...mesh.scale);

        expect(numbers.every((value) => Number.isFinite(value))).toBe(true);
        expect(numbers.filter((value) => value > 0).length).toBeGreaterThan(0);
      }
    }

    expect(meshTypes.has("roundedBox")).toBe(true);
    expect(meshTypes.has("extrude")).toBe(true);
    expect(meshTypes.has("lathe")).toBe(true);
    expect(meshTypes.has("gear")).toBe(true);
    expect(meshTypes.has("belt")).toBe(true);
    expect(meshTypes.has("tube")).toBe(true);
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
