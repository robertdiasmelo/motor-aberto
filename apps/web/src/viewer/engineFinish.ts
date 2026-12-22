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
    color: "#57524a",
    metalness: 0.48,
    roughness: 0.64,
    envMapIntensity: 0.9,
  },
  "Ferro fundido escuro": {
    color: "#36322e",
    metalness: 0.44,
    roughness: 0.72,
    envMapIntensity: 0.78,
  },
  "Aço estampado": {
    color: "#5c5f5d",
    metalness: 0.6,
    roughness: 0.5,
    envMapIntensity: 0.98,
  },
  "Aço usinado": {
    color: "#c6c7c3",
    metalness: 0.86,
    roughness: 0.24,
    envMapIntensity: 1.18,
  },
  "Alumínio fundido": {
    color: "#a6a6a0",
    metalness: 0.74,
    roughness: 0.4,
    envMapIntensity: 1.04,
  },
  "Alumínio fundido escuro": {
    color: "#70716c",
    metalness: 0.68,
    roughness: 0.48,
    envMapIntensity: 0.94,
  },
  "Alumínio usinado": {
    color: "#d0cfc8",
    metalness: 0.7,
    roughness: 0.3,
    envMapIntensity: 1.08,
  },
  "Parafusos zincados": {
    color: "#c9c7bd",
    metalness: 0.82,
    roughness: 0.28,
    envMapIntensity: 1.04,
  },
  "Cobre/latão": {
    color: "#b57f3d",
    metalness: 0.78,
    roughness: 0.32,
    envMapIntensity: 0.98,
  },
  "Plástico/baquelite preto": {
    color: "#121314",
    metalness: 0.02,
    roughness: 0.58,
    envMapIntensity: 0.54,
  },
  "Plástico preto semibrilho": {
    color: "#191b1d",
    metalness: 0.03,
    roughness: 0.4,
    envMapIntensity: 0.8,
  },
  Borracha: {
    color: "#111212",
    metalness: 0,
    roughness: 0.88,
    envMapIntensity: 0.34,
  },
  "Correia de borracha": {
    color: "#0d0e10",
    metalness: 0.02,
    roughness: 0.8,
    envMapIntensity: 0.4,
  },
  "Conector laranja": {
    color: "#bd6526",
    metalness: 0.08,
    roughness: 0.48,
    envMapIntensity: 0.68,
  },
  "Cabo/vedação vermelha": {
    color: "#a82419",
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
    color: "#969b9e",
    metalness: 0.86,
    roughness: 0.24,
    envMapIntensity: 1.08,
  },
  "Filtro branco": {
    color: "#d6d3c5",
    metalness: 0.08,
    roughness: 0.47,
    envMapIntensity: 0.68,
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
  color: "#4a4540",
  metalness: 0.44,
  roughness: 0.76,
  envMapIntensity: 0.68,
};

const PART_FINISH: Record<string, Record<string, EngineFinish>> = {
  "part.engine.block": {
    "Ferro fundido": { color: "#47443f", metalness: 0.5, roughness: 0.66, envMapIntensity: 0.86 },
    "Ferro fundido escuro": {
      color: "#322f2b",
      metalness: 0.44,
      roughness: 0.74,
      envMapIntensity: 0.78,
    },
    "Aço estampado": { color: "#4d504f", metalness: 0.58, roughness: 0.54, envMapIntensity: 0.96 },
    "Alumínio fundido escuro": {
      color: "#60625e",
      metalness: 0.68,
      roughness: 0.48,
      envMapIntensity: 0.94,
    },
    "Alumínio fundido": {
      color: "#8a8b86",
      metalness: 0.72,
      roughness: 0.44,
      envMapIntensity: 1.0,
    },
    "Aço usinado": { color: "#b8b9b4", metalness: 0.84, roughness: 0.26, envMapIntensity: 1.12 },
  },
  "part.engine.crankcase": {
    "Aço estampado": { color: "#3e403f", metalness: 0.6, roughness: 0.56, envMapIntensity: 0.92 },
    "Aço estampado claro": {
      color: "#4d504e",
      metalness: 0.58,
      roughness: 0.5,
      envMapIntensity: 0.96,
    },
    "Aço usinado": { color: "#b0b1ad", metalness: 0.84, roughness: 0.27, envMapIntensity: 1.12 },
  },
  "part.engine.cylinder-head": {
    "Alumínio fundido": {
      color: "#a3a39d",
      metalness: 0.74,
      roughness: 0.42,
      envMapIntensity: 1.02,
    },
    "Alumínio fundido escuro": {
      color: "#6e706b",
      metalness: 0.68,
      roughness: 0.48,
      envMapIntensity: 0.92,
    },
    "Alumínio usinado": {
      color: "#d0cfc8",
      metalness: 0.72,
      roughness: 0.3,
      envMapIntensity: 1.06,
    },
    "Cabo/vedação vermelha": {
      color: "#a82319",
      metalness: 0.03,
      roughness: 0.46,
      envMapIntensity: 0.78,
    },
    "Manopla amarela": {
      color: "#d5a126",
      metalness: 0.05,
      roughness: 0.44,
      envMapIntensity: 0.76,
    },
    "Plástico preto semibrilho": {
      color: "#15171a",
      metalness: 0.03,
      roughness: 0.4,
      envMapIntensity: 0.8,
    },
    "Aço estampado": { color: "#4c4f4d", metalness: 0.52, roughness: 0.52, envMapIntensity: 0.92 },
  },
  "part.engine.valve-cover": {
    "Alumínio fundido": {
      color: "#a9a9a3",
      metalness: 0.74,
      roughness: 0.4,
      envMapIntensity: 1.06,
    },
    "Alumínio usinado": {
      color: "#d8d6ce",
      metalness: 0.62,
      roughness: 0.34,
      envMapIntensity: 1.08,
    },
    "Manopla amarela": {
      color: "#d6a226",
      metalness: 0.05,
      roughness: 0.44,
      envMapIntensity: 0.76,
    },
    "Aço estampado": { color: "#4a4c4a", metalness: 0.5, roughness: 0.54, envMapIntensity: 0.92 },
  },
  "part.engine.intake-manifold": {
    "Alumínio fundido": {
      color: "#92928c",
      metalness: 0.74,
      roughness: 0.42,
      envMapIntensity: 1.0,
    },
    "Alumínio usinado": {
      color: "#cbc9c2",
      metalness: 0.74,
      roughness: 0.31,
      envMapIntensity: 1.06,
    },
  },
  "part.engine.throttle-body": {
    "Alumínio fundido": {
      color: "#96968f",
      metalness: 0.74,
      roughness: 0.42,
      envMapIntensity: 1.0,
    },
    "Alumínio usinado": {
      color: "#cccac3",
      metalness: 0.74,
      roughness: 0.31,
      envMapIntensity: 1.06,
    },
    "Alumínio fundido escuro": {
      color: "#6b6c67",
      metalness: 0.68,
      roughness: 0.48,
      envMapIntensity: 0.92,
    },
  },
  "part.engine.exhaust-manifold": {
    "Ferro fundido": EXHAUST_IRON,
    "Ferro fundido escuro": { ...EXHAUST_IRON, color: "#3b3835" },
    "Aço estampado": { color: "#4a4642", metalness: 0.44, roughness: 0.72, envMapIntensity: 0.74 },
    "Cobre/latão": { color: "#9b7b54", metalness: 0.42, roughness: 0.5, envMapIntensity: 0.86 },
  },
  "part.engine.oil-filter": {
    "Filtro branco": { color: "#d6d3c5", metalness: 0.08, roughness: 0.47, envMapIntensity: 0.68 },
    "Faixa do filtro": {
      color: "#215d8a",
      metalness: 0.14,
      roughness: 0.42,
      envMapIntensity: 0.74,
    },
    "Aço estampado": { color: "#8b8d8b", metalness: 0.64, roughness: 0.42, envMapIntensity: 0.98 },
  },
  "part.engine.timing-tensioner": {
    "Aço usinado": { color: "#bcbdb8", metalness: 0.88, roughness: 0.22, envMapIntensity: 1.16 },
    "Aço estampado": { color: "#444746", metalness: 0.54, roughness: 0.52, envMapIntensity: 0.94 },
  },
  "part.engine.flywheel": {
    "Ferro fundido": { color: "#4b4844", metalness: 0.42, roughness: 0.64, envMapIntensity: 0.86 },
    "Aço usinado": { color: "#b9bab5", metalness: 0.88, roughness: 0.21, envMapIntensity: 1.18 },
  },
  "part.engine.piston": {
    "Alumínio usinado": {
      color: "#d0cfc8",
      metalness: 0.86,
      roughness: 0.22,
      envMapIntensity: 1.1,
    },
    "Alumínio fundido": { color: "#95958f", metalness: 0.76, roughness: 0.4, envMapIntensity: 1.0 },
  },
  "part.engine.crankshaft": {
    "Aço usinado": { color: "#bbbcb7", metalness: 0.88, roughness: 0.22, envMapIntensity: 1.14 },
    "Ferro fundido": { color: "#4b4844", metalness: 0.42, roughness: 0.64, envMapIntensity: 0.86 },
  },
  "part.engine.connecting-rod": {
    "Aço usinado": { color: "#b8b9b4", metalness: 0.88, roughness: 0.22, envMapIntensity: 1.14 },
  },
  "part.engine.camshaft": {
    "Aço usinado": { color: "#c0c1bc", metalness: 0.88, roughness: 0.21, envMapIntensity: 1.14 },
    "Aço estampado": { color: "#565a58", metalness: 0.56, roughness: 0.48, envMapIntensity: 0.96 },
  },
  "part.engine.valves": {
    "Aço usinado": { color: "#c3c4bf", metalness: 0.88, roughness: 0.21, envMapIntensity: 1.14 },
    "Aço estampado": { color: "#7b7f7c", metalness: 0.6, roughness: 0.4, envMapIntensity: 0.98 },
  },
  "part.engine.water-pump": {
    "Alumínio fundido": {
      color: "#9e9e98",
      metalness: 0.74,
      roughness: 0.42,
      envMapIntensity: 1.02,
    },
    "Alumínio usinado": {
      color: "#cbc9c2",
      metalness: 0.74,
      roughness: 0.31,
      envMapIntensity: 1.06,
    },
  },
  "part.engine.oil-pump": {
    "Alumínio fundido": {
      color: "#9b9b95",
      metalness: 0.74,
      roughness: 0.43,
      envMapIntensity: 1.02,
    },
    "Aço usinado": { color: "#bfc0bb", metalness: 0.84, roughness: 0.27, envMapIntensity: 1.1 },
  },
  "part.engine.engine-mount": {
    Borracha: { color: "#111212", metalness: 0, roughness: 0.9, envMapIntensity: 0.32 },
    "Aço estampado": { color: "#505352", metalness: 0.56, roughness: 0.5, envMapIntensity: 0.96 },
    "Aço usinado": { color: "#b0b1ad", metalness: 0.84, roughness: 0.25, envMapIntensity: 1.1 },
  },
  "part.engine.head-bolts": {
    "Parafusos zincados": {
      color: "#c9c8c0",
      metalness: 0.86,
      roughness: 0.26,
      envMapIntensity: 1.08,
    },
  },
  "part.engine.crankcase-plug": {
    "Parafusos zincados": {
      color: "#c6c5bd",
      metalness: 0.86,
      roughness: 0.27,
      envMapIntensity: 1.08,
    },
    "Cobre/latão": { color: "#b57a3e", metalness: 0.8, roughness: 0.32, envMapIntensity: 1.0 },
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
