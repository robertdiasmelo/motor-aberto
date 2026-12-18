import { describe, expect, it } from "vitest";
import { UNDERBODY_SUBPART_INFO } from "./underbodyModel";
import {
  VEHICLE_EXPLODE_OFFSETS,
  VEHICLE_FOCUS_VIEWS,
  VEHICLE_SUB_EXPLODE_OFFSETS,
  vehicleExplodeOffset,
  vehicleSubExplodeOffset,
} from "./vehicleExplode";

describe("vista explodida do carro", () => {
  it("fica no lugar com explode 0 e escala suavemente até 1", () => {
    expect(vehicleExplodeOffset("suspension", 0)).toEqual([0, 0, 0]);
    const half = vehicleExplodeOffset("suspension", 0.5);
    const full = vehicleExplodeOffset("suspension", 1);
    expect(half[1]).toBeCloseTo((full[1] ?? 0) / 2);
    expect(vehicleExplodeOffset("suspension", 2)).toEqual(full);
    expect(vehicleExplodeOffset("desconhecido", 1)).toEqual([0, 0, 0]);
  });

  it("separa os sistemas e as quatro rodas em direções distintas", () => {
    const keys = [
      "body",
      "engine",
      "cooling",
      "lubrication",
      "ignition",
      "exhaust",
      "fuel",
      "transmission",
      "suspension",
      "brakes",
      "front-left",
      "front-right",
      "rear-left",
      "rear-right",
    ];
    const vectors = keys.map((key) => VEHICLE_EXPLODE_OFFSETS[key]);
    for (const vector of vectors) {
      expect(vector).toBeDefined();
    }
    expect(VEHICLE_EXPLODE_OFFSETS["front-left"]?.[2]).toBeLessThan(0);
    expect(VEHICLE_EXPLODE_OFFSETS["front-right"]?.[2]).toBeGreaterThan(0);
    expect(VEHICLE_EXPLODE_OFFSETS["rear-left"]?.[0]).toBeGreaterThan(0);
    expect(VEHICLE_EXPLODE_OFFSETS.engine?.[0]).toBeLessThan(0);
    expect(VEHICLE_EXPLODE_OFFSETS.exhaust?.[2]).not.toBe(VEHICLE_EXPLODE_OFFSETS.fuel?.[2]);
  });

  it("separa e enquadra também os sete sistemas auxiliares", () => {
    const keys = [
      "electrical",
      "lighting",
      "instrumentation",
      "hvac",
      "wipers",
      "cabin",
      "comfort",
    ];
    for (const key of keys) {
      const offset = VEHICLE_EXPLODE_OFFSETS[key];
      expect(offset, `offset ${key}`).toBeDefined();
      expect(
        offset?.some((value) => Math.abs(value) > 0.05),
        `offset ${key}`,
      ).toBe(true);
      const focus = VEHICLE_FOCUS_VIEWS[key];
      expect(focus, `foco ${key}`).toBeDefined();
      expect(focus?.distance ?? 0).toBeGreaterThan(0);
      expect(focus?.target.every((value) => Number.isFinite(value))).toBe(true);
    }
    expect(VEHICLE_FOCUS_VIEWS.instrumentation?.direction).toBeDefined();
    expect(VEHICLE_FOCUS_VIEWS.hvac?.direction).toBeDefined();
    expect(VEHICLE_FOCUS_VIEWS.cabin?.direction).toBeDefined();
    expect(VEHICLE_FOCUS_VIEWS.comfort?.direction).toBeDefined();
  });

  it("sub-explode os subconjuntos de freios e suspensão com rótulos correspondentes", () => {
    const subPartIds = Object.keys(UNDERBODY_SUBPART_INFO);
    expect(subPartIds).toEqual(expect.arrayContaining(Object.keys(VEHICLE_SUB_EXPLODE_OFFSETS)));
    for (const subPartId of subPartIds) {
      expect(VEHICLE_SUB_EXPLODE_OFFSETS[subPartId]).toBeDefined();
      expect(vehicleSubExplodeOffset(subPartId, 0)).toEqual([0, 0, 0]);
      const full = vehicleSubExplodeOffset(subPartId, 1);
      expect(full.some((value) => Math.abs(value) > 0.01)).toBe(true);
      expect(vehicleSubExplodeOffset(subPartId, 2)).toEqual(full);
    }
    expect(VEHICLE_SUB_EXPLODE_OFFSETS["suspension.front"]?.[0]).toBeLessThan(0);
    expect(VEHICLE_SUB_EXPLODE_OFFSETS["suspension.rear"]?.[0]).toBeGreaterThan(0);
    expect(VEHICLE_SUB_EXPLODE_OFFSETS["brakes.front"]?.[0]).toBeLessThan(0);
    expect(VEHICLE_SUB_EXPLODE_OFFSETS["brakes.rear"]?.[0]).toBeGreaterThan(0);
    expect(vehicleSubExplodeOffset("desconhecido", 1)).toEqual([0, 0, 0]);
  });
});
