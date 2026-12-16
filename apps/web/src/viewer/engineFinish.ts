/**
 * Acabamento por peça/material do AP-1600.
 *
 * O GLB traz materiais PBR base, mas várias peças compartilham o mesmo
 * material (ferro do bloco e do coletor de escape, alumínio do cabeçote e da
 * tampa etc.). Este módulo diferencia cor, metalness e rugosidade por peça
 * para leitura de "desenho técnico": ferro fundido escuro e fosco, alumínio
 * claro e acetinado, aço usinado com brilho controlado, escape enferrujado,
 * borrachas/plásticos bem apagados e cobre/latão como ponto quente.
 */

export type EngineFinish = {
  color?: string;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
};

const EXHAUST_IRON: EngineFinish = {
  color: "#64584d",
  metalness: 0.24,
  roughness: 0.78,
  envMapIntensity: 0.55,
};

const PART_FINISH: Record<string, Record<string, EngineFinish>> = {
  "part.engine.block": {
    "Ferro fundido": { color: "#4b545c", metalness: 0.28, roughness: 0.7, envMapIntensity: 0.62 },
    "Ferro fundido escuro": {
      color: "#363d44",
      metalness: 0.24,
      roughness: 0.78,
      envMapIntensity: 0.55,
    },
    "Aço estampado": { color: "#59636d", metalness: 0.4, roughness: 0.54 },
    "Alumínio fundido escuro": {
      color: "#59646e",
      metalness: 0.32,
      roughness: 0.56,
      envMapIntensity: 0.68,
    },
    "Cabo/vedação vermelha": { color: "#c22b20", metalness: 0.03, roughness: 0.42 },
    "Plástico/baquelite preto": { color: "#181a1d", metalness: 0.04, roughness: 0.48 },
  },
  "part.engine.crankcase": {
    "Aço estampado": { color: "#343c44", metalness: 0.42, roughness: 0.52, envMapIntensity: 0.62 },
    "Aço usinado": { color: "#8c959d", metalness: 0.52, roughness: 0.4 },
    "Aço estampado claro": { color: "#56606a", metalness: 0.42, roughness: 0.5 },
  },
  "part.engine.cylinder-head": {
    "Alumínio fundido": {
      color: "#909ba5",
      metalness: 0.4,
      roughness: 0.58,
      envMapIntensity: 0.82,
    },
    "Alumínio fundido escuro": { color: "#67717a", metalness: 0.38, roughness: 0.58 },
    "Alumínio usinado": { color: "#b9c3cb", metalness: 0.5, roughness: 0.4 },
    "Cabo/vedação vermelha": {
      color: "#c52b1f",
      metalness: 0.04,
      roughness: 0.42,
      envMapIntensity: 0.8,
    },
    "Manopla amarela": { color: "#d6a334", metalness: 0.05, roughness: 0.48 },
    "Plástico preto semibrilho": { color: "#17191c", metalness: 0.03, roughness: 0.46 },
    "Aço estampado": { color: "#545e67", metalness: 0.38, roughness: 0.55 },
  },
  "part.engine.valve-cover": {
    "Alumínio fundido": { color: "#939da7", metalness: 0.4, roughness: 0.6 },
    "Alumínio usinado": {
      color: "#b7c1c9",
      metalness: 0.52,
      roughness: 0.4,
      envMapIntensity: 0.95,
    },
    "Manopla amarela": {
      color: "#dba52f",
      metalness: 0.06,
      roughness: 0.46,
      envMapIntensity: 0.72,
    },
    Borracha: { color: "#121417", metalness: 0, roughness: 0.88, envMapIntensity: 0.4 },
    "Aço estampado": { color: "#4c535b", metalness: 0.35, roughness: 0.62 },
  },
  "part.engine.intake-manifold": {
    "Alumínio fundido": {
      color: "#97a2ac",
      metalness: 0.26,
      roughness: 0.62,
      envMapIntensity: 0.66,
    },
    "Alumínio usinado": { color: "#b8c2ca", metalness: 0.46, roughness: 0.42 },
    "Aço estampado": { color: "#4d5760", metalness: 0.36, roughness: 0.58 },
    "Cabo/vedação vermelha": { color: "#c52b1f", metalness: 0.04, roughness: 0.42 },
  },
  "part.engine.throttle-body": {
    "Alumínio fundido": { color: "#8b969f", metalness: 0.42, roughness: 0.56 },
    "Alumínio usinado": { color: "#b8c2ca", metalness: 0.52, roughness: 0.4 },
    "Alumínio fundido escuro": { color: "#68727b", metalness: 0.38, roughness: 0.58 },
    "Plástico preto semibrilho": {
      color: "#20242a",
      metalness: 0.03,
      roughness: 0.5,
      envMapIntensity: 0.62,
    },
    "Cobre/latão": { color: "#b8864c", metalness: 0.55, roughness: 0.36 },
    "Mangueira/vedação azul": { color: "#2f6a9d", metalness: 0.08, roughness: 0.55 },
    "Manopla amarela": { color: "#d9a13a", metalness: 0.06, roughness: 0.5 },
    "Cabo/vedação vermelha": { color: "#c52b1f", metalness: 0.04, roughness: 0.42 },
    Borracha: { color: "#131518", metalness: 0, roughness: 0.86, envMapIntensity: 0.45 },
  },
  "part.engine.exhaust-manifold": {
    "Ferro fundido": EXHAUST_IRON,
    "Ferro fundido escuro": { ...EXHAUST_IRON, color: "#544a41" },
    "Aço estampado": { color: "#5d534a", metalness: 0.28, roughness: 0.74 },
    "Cobre/latão": { color: "#8b735c", metalness: 0.38, roughness: 0.55 },
  },
  "part.engine.oil-filter": {
    "Filtro branco": { color: "#e6e3d9", metalness: 0.08, roughness: 0.52, envMapIntensity: 0.75 },
    "Faixa do filtro": { color: "#2c6094", metalness: 0.16, roughness: 0.48 },
    "Aço estampado": { color: "#87919a", metalness: 0.45, roughness: 0.48 },
  },
  "part.engine.timing-belt": {
    "Correia de borracha": {
      color: "#101214",
      metalness: 0.02,
      roughness: 0.88,
      envMapIntensity: 0.32,
    },
  },
  "part.engine.timing-tensioner": {
    "Aço usinado": { color: "#aab3bb", metalness: 0.52, roughness: 0.36 },
    "Aço estampado": { color: "#4b535b", metalness: 0.36, roughness: 0.6 },
  },
  "part.engine.flywheel": {
    "Ferro fundido": { color: "#5a626a", metalness: 0.34, roughness: 0.62 },
    "Aço usinado": { color: "#a9b2ba", metalness: 0.52, roughness: 0.38 },
  },
  "part.engine.piston": {
    "Alumínio usinado": { color: "#c5cdd4", metalness: 0.5, roughness: 0.4 },
    "Alumínio fundido": { color: "#9ba5ae", metalness: 0.42, roughness: 0.56 },
  },
  "part.engine.crankshaft": {
    "Aço usinado": { color: "#a4adb5", metalness: 0.52, roughness: 0.38 },
    "Ferro fundido": { color: "#5b636b", metalness: 0.34, roughness: 0.62 },
  },
  "part.engine.connecting-rod": {
    "Aço usinado": { color: "#a0a9b1", metalness: 0.52, roughness: 0.38 },
  },
  "part.engine.camshaft": {
    "Aço usinado": { color: "#aab3bb", metalness: 0.52, roughness: 0.36 },
    "Aço estampado": { color: "#646e77", metalness: 0.4, roughness: 0.54 },
  },
  "part.engine.valves": {
    "Aço usinado": { color: "#b1bac2", metalness: 0.54, roughness: 0.34 },
    "Aço estampado": { color: "#7c858e", metalness: 0.42, roughness: 0.48 },
  },
  "part.engine.water-pump": {
    "Alumínio fundido": { color: "#89949d", metalness: 0.42, roughness: 0.56 },
    "Alumínio usinado": { color: "#b8c1c9", metalness: 0.5, roughness: 0.42 },
  },
  "part.engine.oil-pump": {
    "Alumínio fundido": { color: "#919ba4", metalness: 0.42, roughness: 0.58 },
    "Aço usinado": { color: "#aab3bb", metalness: 0.52, roughness: 0.38 },
  },
  "part.engine.engine-mount": {
    Borracha: { color: "#15171a", metalness: 0, roughness: 0.92, envMapIntensity: 0.35 },
    "Aço estampado": { color: "#5b636b", metalness: 0.4, roughness: 0.56 },
    "Aço usinado": { color: "#9ea7af", metalness: 0.5, roughness: 0.4 },
  },
  "part.engine.head-bolts": {
    "Parafusos zincados": {
      color: "#cbd2d8",
      metalness: 0.62,
      roughness: 0.32,
      envMapIntensity: 0.95,
    },
  },
  "part.engine.crankcase-plug": {
    "Parafusos zincados": { color: "#cbd2d8", metalness: 0.62, roughness: 0.32 },
    "Cobre/latão": { color: "#b07b45", metalness: 0.55, roughness: 0.36 },
  },
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Retorna o acabamento específico da peça/material, procurando por prefixo do
 * nome (ex.: "Ferro fundido" casa com "Ferro fundido — bloco/coletor").
 */
export function engineFinishFor(
  partId: string | undefined,
  materialName: string,
): EngineFinish | undefined {
  if (!partId) {
    return undefined;
  }
  const table = PART_FINISH[partId];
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
