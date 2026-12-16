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
