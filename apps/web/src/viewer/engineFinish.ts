/**
 * Acabamento por peça/material do AP-1600.
 *
 * O GLB traz materiais PBR base genéricos; aqui cada material recebe uma
 * resposta fisicamente plausível (metal/rugosidade) e pequenas variações por
 * peça para leitura de motor real usado: alumínio fundido oxidado, ferro
 * fundido encardido, aço usinado com brilho controlado, zincado fosco,
 * borrachas/plásticos apagados e coletor de escape com ferrugem.
 */

export type EngineFinish = {
  color?: string;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
};

/** Acabamento global por nome de material exportado pelo Blender. */
const MATERIAL_FINISH: Record<string, EngineFinish> = {
  "Ferro fundido — bloco/coletor": {
    color: "#4c5154",
    metalness: 0.42,
    roughness: 0.74,
    envMapIntensity: 0.72,
  },
  "Ferro fundido escuro": {
    color: "#373b3e",
    metalness: 0.36,
    roughness: 0.8,
    envMapIntensity: 0.62,
  },
  "Aço estampado": {
    color: "#565c60",
    metalness: 0.55,
    roughness: 0.58,
    envMapIntensity: 0.82,
  },
  "Aço usinado": {
    color: "#9a9fa2",
    metalness: 0.8,
    roughness: 0.33,
    envMapIntensity: 1.02,
  },
  "Alumínio fundido": {
    color: "#7d858a",
    metalness: 0.72,
    roughness: 0.49,
    envMapIntensity: 0.98,
  },
  "Alumínio fundido escuro": {
    color: "#575e63",
    metalness: 0.68,
    roughness: 0.56,
    envMapIntensity: 0.88,
  },
  "Alumínio usinado": {
    color: "#a9adaf",
    metalness: 0.86,
    roughness: 0.27,
    envMapIntensity: 1.1,
  },
  "Parafusos zincados": {
    color: "#b1b4b5",
    metalness: 0.78,
    roughness: 0.37,
    envMapIntensity: 0.92,
  },
  "Cobre/latão": {
    color: "#a6743c",
    metalness: 0.74,
    roughness: 0.4,
    envMapIntensity: 0.86,
  },
  "Plástico/baquelite preto": {
    color: "#18191a",
    metalness: 0.02,
    roughness: 0.63,
    envMapIntensity: 0.52,
  },
  "Plástico preto semibrilho": {
    color: "#1c1e20",
    metalness: 0.03,
    roughness: 0.5,
    envMapIntensity: 0.68,
  },
  Borracha: {
    color: "#141516",
    metalness: 0,
    roughness: 0.9,
    envMapIntensity: 0.34,
  },
  "Correia de borracha": {
    color: "#101112",
    metalness: 0.02,
    roughness: 0.88,
    envMapIntensity: 0.32,
  },
  "Conector laranja": {
    color: "#a35b26",
    metalness: 0.08,
    roughness: 0.56,
    envMapIntensity: 0.58,
  },
  "Cabo/vedação vermelha": {
    color: "#a1281c",
    metalness: 0.03,
    roughness: 0.55,
    envMapIntensity: 0.66,
  },
  "Junta de fibra": {
    color: "#4a3b30",
    metalness: 0.02,
    roughness: 0.92,
    envMapIntensity: 0.32,
  },
  "Cerâmica de vela": {
    color: "#cbc6b8",
    metalness: 0.04,
    roughness: 0.34,
    envMapIntensity: 0.72,
  },
  "Manopla amarela": {
    color: "#c49726",
    metalness: 0.05,
    roughness: 0.52,
    envMapIntensity: 0.62,
  },
  "Molas de aço": {
    color: "#7f8589",
    metalness: 0.76,
    roughness: 0.34,
    envMapIntensity: 0.9,
  },
  "Filtro branco": {
    color: "#c4c1b4",
    metalness: 0.08,
    roughness: 0.58,
    envMapIntensity: 0.58,
  },
  "Faixa do filtro": {
    color: "#275273",
    metalness: 0.12,
    roughness: 0.5,
    envMapIntensity: 0.62,
  },
  "Mangueira/vedação azul": {
    color: "#295777",
    metalness: 0.08,
    roughness: 0.62,
    envMapIntensity: 0.52,
  },
};

const EXHAUST_IRON: EngineFinish = {
  color: "#5d493b",
  metalness: 0.26,
  roughness: 0.86,
  envMapIntensity: 0.5,
};

const PART_FINISH: Record<string, Record<string, EngineFinish>> = {
  "part.engine.block": {
    "Ferro fundido": { color: "#484e51", metalness: 0.4, roughness: 0.74 },
    "Ferro fundido escuro": { color: "#34393c", roughness: 0.82 },
    "Aço estampado": { color: "#51575b", metalness: 0.5, roughness: 0.62 },
    "Alumínio fundido escuro": { color: "#545b60", metalness: 0.64, roughness: 0.58 },
    "Alumínio fundido": { color: "#747b7f", metalness: 0.68, roughness: 0.54 },
    "Aço usinado": { color: "#8c9194", metalness: 0.78, roughness: 0.36 },
  },
  "part.engine.crankcase": {
    "Aço estampado": { color: "#3d4246", metalness: 0.55, roughness: 0.64 },
    "Aço estampado claro": { color: "#52585c", metalness: 0.52, roughness: 0.58 },
    "Aço usinado": { color: "#8d9295", metalness: 0.76, roughness: 0.36 },
  },
  "part.engine.cylinder-head": {
    "Alumínio fundido": { color: "#858c90", metalness: 0.72, roughness: 0.48 },
    "Alumínio fundido escuro": { color: "#5c6367", metalness: 0.68, roughness: 0.56 },
    "Alumínio usinado": { color: "#aeb1b2", metalness: 0.86, roughness: 0.28 },
    "Cabo/vedação vermelha": { color: "#a2291e", metalness: 0.03, roughness: 0.55 },
    "Manopla amarela": { color: "#c79827", metalness: 0.05, roughness: 0.5 },
    "Plástico preto semibrilho": { color: "#1a1c1e", metalness: 0.03, roughness: 0.48 },
    "Aço estampado": { color: "#4f5559", metalness: 0.5, roughness: 0.6 },
  },
  "part.engine.valve-cover": {
    "Alumínio fundido": { color: "#8b9192", metalness: 0.72, roughness: 0.47 },
    "Alumínio usinado": { color: "#b2b4b4", metalness: 0.86, roughness: 0.27 },
    "Manopla amarela": { color: "#c99927", metalness: 0.05, roughness: 0.5 },
    "Aço estampado": { color: "#4c5256", metalness: 0.48, roughness: 0.62 },
  },
  "part.engine.intake-manifold": {
    "Alumínio fundido": { color: "#7e8588", metalness: 0.68, roughness: 0.52 },
    "Alumínio usinado": { color: "#acb0b2", metalness: 0.86, roughness: 0.28 },
  },
  "part.engine.throttle-body": {
    "Alumínio fundido": { color: "#7b8285", metalness: 0.72, roughness: 0.5 },
    "Alumínio usinado": { color: "#adb0b2", metalness: 0.86, roughness: 0.28 },
    "Alumínio fundido escuro": { color: "#585f63", metalness: 0.68, roughness: 0.56 },
  },
  "part.engine.exhaust-manifold": {
    "Ferro fundido": EXHAUST_IRON,
    "Ferro fundido escuro": { ...EXHAUST_IRON, color: "#514034" },
    "Aço estampado": { color: "#5d4f43", metalness: 0.3, roughness: 0.78 },
    "Cobre/latão": { color: "#8b6c50", metalness: 0.42, roughness: 0.58 },
  },
  "part.engine.oil-filter": {
    "Filtro branco": { color: "#c9c6b9", metalness: 0.08, roughness: 0.56 },
    "Faixa do filtro": { color: "#255273", metalness: 0.14, roughness: 0.48 },
    "Aço estampado": { color: "#858a8d", metalness: 0.6, roughness: 0.5 },
  },
  "part.engine.timing-tensioner": {
    "Aço usinado": { color: "#a7aaab", metalness: 0.8, roughness: 0.32 },
    "Aço estampado": { color: "#4a5054", metalness: 0.5, roughness: 0.62 },
  },
  "part.engine.flywheel": {
    "Ferro fundido": { color: "#555b5f", metalness: 0.38, roughness: 0.68 },
    "Aço usinado": { color: "#a6a9aa", metalness: 0.8, roughness: 0.3 },
  },
  "part.engine.piston": {
    "Alumínio usinado": { color: "#bcc0c1", metalness: 0.84, roughness: 0.28 },
    "Alumínio fundido": { color: "#8d9295", metalness: 0.72, roughness: 0.5 },
  },
  "part.engine.crankshaft": {
    "Aço usinado": { color: "#a1a5a7", metalness: 0.82, roughness: 0.3 },
    "Ferro fundido": { color: "#565c60", metalness: 0.38, roughness: 0.68 },
  },
  "part.engine.connecting-rod": {
    "Aço usinado": { color: "#9da1a3", metalness: 0.82, roughness: 0.3 },
  },
  "part.engine.camshaft": {
    "Aço usinado": { color: "#a8acad", metalness: 0.82, roughness: 0.28 },
    "Aço estampado": { color: "#5f6569", metalness: 0.52, roughness: 0.54 },
  },
  "part.engine.valves": {
    "Aço usinado": { color: "#aaadae", metalness: 0.84, roughness: 0.28 },
    "Aço estampado": { color: "#787e82", metalness: 0.56, roughness: 0.46 },
  },
  "part.engine.water-pump": {
    "Alumínio fundido": { color: "#80878b", metalness: 0.72, roughness: 0.5 },
    "Alumínio usinado": { color: "#aaadaf", metalness: 0.86, roughness: 0.28 },
  },
  "part.engine.oil-pump": {
    "Alumínio fundido": { color: "#848a8d", metalness: 0.72, roughness: 0.51 },
    "Aço usinado": { color: "#a7aaab", metalness: 0.8, roughness: 0.32 },
  },
  "part.engine.engine-mount": {
    Borracha: { color: "#141516", metalness: 0, roughness: 0.92, envMapIntensity: 0.32 },
    "Aço estampado": { color: "#565c60", metalness: 0.52, roughness: 0.58 },
    "Aço usinado": { color: "#9c9fa0", metalness: 0.78, roughness: 0.34 },
  },
  "part.engine.head-bolts": {
    "Parafusos zincados": { color: "#b3b6b7", metalness: 0.78, roughness: 0.36 },
  },
  "part.engine.crankcase-plug": {
    "Parafusos zincados": { color: "#b1b4b5", metalness: 0.78, roughness: 0.37 },
    "Cobre/latão": { color: "#a5733c", metalness: 0.72, roughness: 0.4 },
  },
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function findFinish(
  table: Record<string, EngineFinish> | undefined,
  materialName: string,
): EngineFinish | undefined {
  if (!table) {
    return undefined;
  }
  if (table[materialName]) {
    return table[materialName];
  }
  const target = normalize(materialName);
  for (const [key, finish] of Object.entries(table)) {
    if (target.startsWith(normalize(key))) {
      return finish;
    }
  }
  return undefined;
}

/**
 * Retorna o acabamento do material, combinando o acabamento global do
 * material com o ajuste específico da peça (procurando por prefixo do nome,
 * ex.: "Ferro fundido" casa com "Ferro fundido — bloco/coletor").
 */
export function engineFinishFor(
  partId: string | undefined,
  materialName: string,
): EngineFinish | undefined {
  const global = findFinish(MATERIAL_FINISH, materialName);
  const part = partId ? findFinish(PART_FINISH[partId], materialName) : undefined;
  if (!global && !part) {
    return undefined;
  }
  return { ...global, ...part };
}
