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
    color: "#555c60",
    metalness: 0.45,
    roughness: 0.64,
    envMapIntensity: 0.84,
  },
  "Ferro fundido escuro": {
    color: "#3a4044",
    metalness: 0.42,
    roughness: 0.7,
    envMapIntensity: 0.76,
  },
  "Aço estampado": {
    color: "#5c6367",
    metalness: 0.58,
    roughness: 0.5,
    envMapIntensity: 0.95,
  },
  "Aço usinado": {
    color: "#c0c5c7",
    metalness: 0.82,
    roughness: 0.28,
    envMapIntensity: 1.1,
  },
  "Alumínio fundido": {
    color: "#9fa7aa",
    metalness: 0.68,
    roughness: 0.44,
    envMapIntensity: 1.0,
  },
  "Alumínio fundido escuro": {
    color: "#6c7478",
    metalness: 0.64,
    roughness: 0.5,
    envMapIntensity: 0.9,
  },
  "Alumínio usinado": {
    color: "#c9cdcd",
    metalness: 0.66,
    roughness: 0.34,
    envMapIntensity: 1.0,
  },
  "Parafusos zincados": {
    color: "#c9cdcf",
    metalness: 0.78,
    roughness: 0.32,
    envMapIntensity: 1.0,
  },
  "Cobre/latão": {
    color: "#b88549",
    metalness: 0.7,
    roughness: 0.38,
    envMapIntensity: 0.92,
  },
  "Plástico/baquelite preto": {
    color: "#141618",
    metalness: 0.02,
    roughness: 0.56,
    envMapIntensity: 0.56,
  },
  "Plástico preto semibrilho": {
    color: "#1b1e21",
    metalness: 0.03,
    roughness: 0.42,
    envMapIntensity: 0.76,
  },
  Borracha: {
    color: "#131415",
    metalness: 0,
    roughness: 0.86,
    envMapIntensity: 0.36,
  },
  "Correia de borracha": {
    color: "#0f1012",
    metalness: 0.02,
    roughness: 0.78,
    envMapIntensity: 0.42,
  },
  "Conector laranja": {
    color: "#bd6526",
    metalness: 0.08,
    roughness: 0.5,
    envMapIntensity: 0.66,
  },
  "Cabo/vedação vermelha": {
    color: "#b32b1f",
    metalness: 0.03,
    roughness: 0.46,
    envMapIntensity: 0.76,
  },
  "Junta de fibra": {
    color: "#46372c",
    metalness: 0.02,
    roughness: 0.92,
    envMapIntensity: 0.3,
  },
  "Cerâmica de vela": {
    color: "#d5d0c2",
    metalness: 0.04,
    roughness: 0.3,
    envMapIntensity: 0.8,
  },
  "Manopla amarela": {
    color: "#d6a327",
    metalness: 0.05,
    roughness: 0.44,
    envMapIntensity: 0.74,
  },
  "Molas de aço": {
    color: "#8b9296",
    metalness: 0.82,
    roughness: 0.27,
    envMapIntensity: 1.04,
  },
  "Filtro branco": {
    color: "#d2cfc2",
    metalness: 0.08,
    roughness: 0.5,
    envMapIntensity: 0.66,
  },
  "Faixa do filtro": {
    color: "#235c88",
    metalness: 0.14,
    roughness: 0.44,
    envMapIntensity: 0.72,
  },
  "Mangueira/vedação azul": {
    color: "#2d6288",
    metalness: 0.08,
    roughness: 0.52,
    envMapIntensity: 0.62,
  },
};

const EXHAUST_IRON: EngineFinish = {
  color: "#504d49",
  metalness: 0.42,
  roughness: 0.74,
  envMapIntensity: 0.66,
};

const PART_FINISH: Record<string, Record<string, EngineFinish>> = {
  "part.engine.block": {
    "Ferro fundido": { color: "#4a5054", metalness: 0.5, roughness: 0.62, envMapIntensity: 0.86 },
    "Ferro fundido escuro": { color: "#383e42", metalness: 0.44, roughness: 0.72 },
    "Aço estampado": { color: "#51585c", metalness: 0.56, roughness: 0.54 },
    "Alumínio fundido escuro": { color: "#606a6f", metalness: 0.64, roughness: 0.5 },
    "Alumínio fundido": { color: "#8c969a", metalness: 0.68, roughness: 0.46 },
    "Aço usinado": { color: "#b3b8ba", metalness: 0.8, roughness: 0.28 },
  },
  "part.engine.crankcase": {
    "Aço estampado": { color: "#41474b", metalness: 0.58, roughness: 0.56 },
    "Aço estampado claro": { color: "#50565a", metalness: 0.56, roughness: 0.5 },
    "Aço usinado": { color: "#a8adaf", metalness: 0.8, roughness: 0.3 },
  },
  "part.engine.cylinder-head": {
    "Alumínio fundido": { color: "#a2aaad", metalness: 0.68, roughness: 0.45 },
    "Alumínio fundido escuro": { color: "#70797d", metalness: 0.64, roughness: 0.5 },
    "Alumínio usinado": { color: "#c8cccc", metalness: 0.72, roughness: 0.32 },
    "Cabo/vedação vermelha": { color: "#b02a1e", metalness: 0.03, roughness: 0.46 },
    "Manopla amarela": { color: "#d5a126", metalness: 0.05, roughness: 0.44 },
    "Plástico preto semibrilho": { color: "#181b1d", metalness: 0.03, roughness: 0.4 },
    "Aço estampado": { color: "#4c5458", metalness: 0.52, roughness: 0.52 },
  },
  "part.engine.valve-cover": {
    "Alumínio fundido": { color: "#a4abae", metalness: 0.68, roughness: 0.44 },
    "Alumínio usinado": {
      color: "#ced2d2",
      metalness: 0.58,
      roughness: 0.38,
      envMapIntensity: 1.0,
    },
    "Manopla amarela": { color: "#d6a226", metalness: 0.05, roughness: 0.44 },
    "Aço estampado": { color: "#4b5155", metalness: 0.5, roughness: 0.54 },
  },
  "part.engine.intake-manifold": {
    "Alumínio fundido": { color: "#99a1a4", metalness: 0.68, roughness: 0.46 },
    "Alumínio usinado": { color: "#c6caca", metalness: 0.72, roughness: 0.33 },
  },
  "part.engine.throttle-body": {
    "Alumínio fundido": { color: "#98a0a3", metalness: 0.68, roughness: 0.44 },
    "Alumínio usinado": { color: "#c6caca", metalness: 0.72, roughness: 0.33 },
    "Alumínio fundido escuro": { color: "#687175", metalness: 0.64, roughness: 0.5 },
  },
  "part.engine.exhaust-manifold": {
    "Ferro fundido": EXHAUST_IRON,
    "Ferro fundido escuro": { ...EXHAUST_IRON, color: "#3d3a37" },
    "Aço estampado": { color: "#494541", metalness: 0.44, roughness: 0.72 },
    "Cobre/latão": { color: "#9b7b54", metalness: 0.42, roughness: 0.5 },
  },
  "part.engine.oil-filter": {
    "Filtro branco": { color: "#d6d3c5", metalness: 0.08, roughness: 0.48 },
    "Faixa do filtro": { color: "#215d8a", metalness: 0.14, roughness: 0.42 },
    "Aço estampado": { color: "#8a9094", metalness: 0.62, roughness: 0.44 },
  },
  "part.engine.timing-tensioner": {
    "Aço usinado": { color: "#b6babc", metalness: 0.86, roughness: 0.24 },
    "Aço estampado": { color: "#454d52", metalness: 0.52, roughness: 0.54 },
  },
  "part.engine.flywheel": {
    "Ferro fundido": { color: "#4f575c", metalness: 0.4, roughness: 0.62 },
    "Aço usinado": { color: "#b3b7b9", metalness: 0.86, roughness: 0.23 },
  },
  "part.engine.piston": {
    "Alumínio usinado": { color: "#c5c9ca", metalness: 0.88, roughness: 0.21 },
    "Alumínio fundido": { color: "#959da0", metalness: 0.74, roughness: 0.42 },
  },
  "part.engine.crankshaft": {
    "Aço usinado": { color: "#b1b5b7", metalness: 0.86, roughness: 0.23 },
    "Ferro fundido": { color: "#4f575c", metalness: 0.4, roughness: 0.62 },
  },
  "part.engine.connecting-rod": {
    "Aço usinado": { color: "#adb1b3", metalness: 0.86, roughness: 0.23 },
  },
  "part.engine.camshaft": {
    "Aço usinado": { color: "#b7bbbd", metalness: 0.86, roughness: 0.22 },
    "Aço estampado": { color: "#5a6267", metalness: 0.54, roughness: 0.48 },
  },
  "part.engine.valves": {
    "Aço usinado": { color: "#babec0", metalness: 0.88, roughness: 0.22 },
    "Aço estampado": { color: "#7b8387", metalness: 0.58, roughness: 0.4 },
  },
  "part.engine.water-pump": {
    "Alumínio fundido": { color: "#9aa2a5", metalness: 0.68, roughness: 0.45 },
    "Alumínio usinado": { color: "#c6caca", metalness: 0.72, roughness: 0.33 },
  },
  "part.engine.oil-pump": {
    "Alumínio fundido": { color: "#9ba3a6", metalness: 0.68, roughness: 0.46 },
    "Aço usinado": { color: "#b9bdbf", metalness: 0.8, roughness: 0.29 },
  },
  "part.engine.engine-mount": {
    Borracha: { color: "#131415", metalness: 0, roughness: 0.88, envMapIntensity: 0.34 },
    "Aço estampado": { color: "#525a5f", metalness: 0.54, roughness: 0.5 },
    "Aço usinado": { color: "#a8adaf", metalness: 0.82, roughness: 0.26 },
  },
  "part.engine.head-bolts": {
    "Parafusos zincados": { color: "#c8ccce", metalness: 0.84, roughness: 0.28 },
  },
  "part.engine.crankcase-plug": {
    "Parafusos zincados": { color: "#c5c9cb", metalness: 0.84, roughness: 0.29 },
    "Cobre/latão": { color: "#b57a3e", metalness: 0.76, roughness: 0.34 },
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
