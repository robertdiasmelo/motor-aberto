import manifest from "./ap1600-manifest.json";
import type { Vec3 } from "./explode.js";
import { GOL_ENGINE_MODEL_URL } from "./modelAssets.js";

export const AP1600_MODEL_URL = GOL_ENGINE_MODEL_URL;

export type PartModel = {
  url: string;
  nodeName: string;
  position: Vec3;
  explode: Vec3;
  labelOffset: Vec3;
};

type ManifestEntry = {
  partId: string;
  position: Vec3;
  explode: Vec3;
  labelOffset: Vec3;
};

export const PART_MODEL_BY_ID = new Map<string, PartModel>(
  (manifest as unknown as ManifestEntry[]).map((entry) => [
    entry.partId,
    {
      url: AP1600_MODEL_URL,
      nodeName: entry.partId,
      position: entry.position,
      explode: entry.explode,
      labelOffset: entry.labelOffset,
    },
  ]),
);

/**
 * Peças sem malha própria no `ap1600.glb` que reaproveitam um nó existente na
 * prévia da ficha. Não entram em `viewerProfile.partModelsById` para não
 * duplicar geometria na cena do motor; apenas a prévia resolve o alias.
 */
export const PART_PREVIEW_ALIAS_BY_ID: ReadonlyMap<string, string> = new Map([
  ["part.engine.air-filter", "part.engine.throttle-body"],
  ["part.engine.crankshaft-seals", "part.engine.crankshaft"],
  ["part.engine.valve-stem-seals", "part.engine.valves"],
  ["part.engine.piston-rings", "part.engine.piston"],
  ["part.engine.crankshaft-pulley", "part.engine.crankshaft"],
  ["part.lubrication.dipstick-tube", "part.engine.dipstick"],
  ["part.ignition.cfi-injector", "part.engine.throttle-body"],
  ["part.ignition.tps-sensor", "part.engine.throttle-body"],
  ["part.ignition.iac-actuator", "part.engine.throttle-body"],
  ["part.engine.bearings", "part.engine.crankshaft"],
]);
