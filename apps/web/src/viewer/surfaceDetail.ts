import { Color, type MeshStandardMaterial, Vector3 } from "three";

/**
 * Micro-acabamento procedural aplicado aos GLBs de motor e underbody.
 *
 * Os modelos não têm UVs nem texturas: as peças são geradas por script no
 * Blender e exportadas leves (só posição/normal). Para dar leitura de
 * material sem inflar o GLB, o shader PBR padrão é estendido com ruídos 3D em
 * espaço de objeto — grão de fundição, marcas de usinagem, porosidade,
 * manchas de óleo/ferrugem, poeira em faces superiores e variação de
 * rugosidade. O relevo usa derivadas de tela (bump sem UV, método de
 * Mikkelsen), então funciona em qualquer malha e acompanha a explosão sem
 * precisar de tangentes.
 */

export type SurfaceProfile = {
  /** Frequência do grão em espaço de objeto (XYZ permite anisotropia). */
  grainFreq: [number, number, number];
  /** Intensidade do relevo fino normalizado. */
  bump: number;
  /** Variação de rugosidade (0–1). */
  roughnessJitter: number;
  /** Variação de cor (0–1). */
  colorJitter: number;
  /** Frequência da mancha/patina de grande escala. */
  mottleFreq: number;
  /** Relevo de grande escala (ondulação de fundição/amassado). */
  macroBump?: number;
  /** Intensidade de poros/pite de corrosão. */
  pitAmount?: number;
  /** Intensidade de sujeira/óleo acumulado em manchas. */
  grimeAmount?: number;
  /** Intensidade de poeira/óxido em faces voltadas para cima. */
  dustAmount?: number;
  /** Intensidade de pátina/ferrugem. */
  patinaAmount?: number;
  /** Realce sutil de arestas/desgaste (0–1). */
  edgeWear?: number;
  /** Cor linear da pátina/ferrugem. */
  patinaColor?: [number, number, number];
  /** Manchas de óleo/graxa acumuladas (escurecem e dão brilho úmido). */
  oilAmount?: number;
  /** Oxidação térmica (palha/azulado) em coletor/escape. */
  heatTintAmount?: number;
};

type ResolvedSurfaceProfile = Required<SurfaceProfile>;

const DEFAULT_PATINA: [number, number, number] = [0.23, 0.1, 0.04];

const CAST_IRON: SurfaceProfile = {
  grainFreq: [52, 52, 52],
  bump: 0.036,
  macroBump: 0.14,
  roughnessJitter: 0.095,
  colorJitter: 0.05,
  mottleFreq: 3.8,
  pitAmount: 0.18,
  grimeAmount: 0.34,
  dustAmount: 0.08,
  patinaAmount: 0.28,
  edgeWear: 0.3,
  patinaColor: [0.25, 0.11, 0.045],
  oilAmount: 0.32,
  heatTintAmount: 0,
};

const EXHAUST_RUST: SurfaceProfile = {
  grainFreq: [48, 48, 48],
  bump: 0.042,
  macroBump: 0.2,
  roughnessJitter: 0.12,
  colorJitter: 0.075,
  mottleFreq: 3.9,
  pitAmount: 0.34,
  grimeAmount: 0.26,
  dustAmount: 0.18,
  patinaAmount: 0.7,
  patinaColor: [0.38, 0.16, 0.05],
  edgeWear: 0.22,
  oilAmount: 0.06,
  heatTintAmount: 0.34,
};

const CAST_ALUMINUM: SurfaceProfile = {
  grainFreq: [56, 56, 56],
  bump: 0.016,
  macroBump: 0.065,
  roughnessJitter: 0.07,
  colorJitter: 0.03,
  mottleFreq: 4.6,
  pitAmount: 0.09,
  grimeAmount: 0.2,
  dustAmount: 0.035,
  patinaAmount: 0.06,
  patinaColor: [0.22, 0.24, 0.245],
  edgeWear: 0.36,
  oilAmount: 0.18,
  heatTintAmount: 0,
};

const MACHINED: SurfaceProfile = {
  grainFreq: [14, 150, 120],
  bump: 0.026,
  macroBump: 0.012,
  roughnessJitter: 0.055,
  colorJitter: 0.02,
  mottleFreq: 4.4,
  pitAmount: 0.025,
  grimeAmount: 0.13,
  dustAmount: 0.028,
  patinaAmount: 0.025,
  patinaColor: [0.27, 0.15, 0.07],
  edgeWear: 0.32,
  oilAmount: 0.08,
  heatTintAmount: 0,
};

const BRUSHED: SurfaceProfile = {
  grainFreq: [16, 140, 110],
  bump: 0.024,
  macroBump: 0.01,
  roughnessJitter: 0.055,
  colorJitter: 0.02,
  mottleFreq: 4.6,
  pitAmount: 0.025,
  grimeAmount: 0.12,
  dustAmount: 0.03,
  patinaAmount: 0.02,
  patinaColor: [0.25, 0.16, 0.09],
};

const STAMPED: SurfaceProfile = {
  grainFreq: [46, 46, 46],
  bump: 0.036,
  macroBump: 0.08,
  roughnessJitter: 0.075,
  colorJitter: 0.036,
  mottleFreq: 4.0,
  pitAmount: 0.09,
  grimeAmount: 0.26,
  dustAmount: 0.1,
  patinaAmount: 0.18,
  patinaColor: [0.24, 0.11, 0.05],
  oilAmount: 0.22,
  heatTintAmount: 0,
};

const FORGED_DARK: SurfaceProfile = {
  grainFreq: [50, 50, 50],
  bump: 0.04,
  macroBump: 0.13,
  roughnessJitter: 0.09,
  colorJitter: 0.04,
  mottleFreq: 4.4,
  pitAmount: 0.18,
  grimeAmount: 0.3,
  dustAmount: 0.09,
  patinaAmount: 0.17,
  patinaColor: [0.22, 0.12, 0.06],
  oilAmount: 0.2,
  heatTintAmount: 0,
};

const ZINC: SurfaceProfile = {
  grainFreq: [70, 70, 70],
  bump: 0.013,
  macroBump: 0.014,
  roughnessJitter: 0.048,
  colorJitter: 0.022,
  mottleFreq: 5.5,
  pitAmount: 0.055,
  grimeAmount: 0.16,
  dustAmount: 0.06,
  patinaAmount: 0.08,
  patinaColor: [0.22, 0.17, 0.11],
};

const COPPER: SurfaceProfile = {
  grainFreq: [64, 64, 64],
  bump: 0.022,
  macroBump: 0.03,
  roughnessJitter: 0.055,
  colorJitter: 0.03,
  mottleFreq: 5.0,
  pitAmount: 0.03,
  grimeAmount: 0.15,
  dustAmount: 0.055,
  patinaAmount: 0.16,
  patinaColor: [0.12, 0.2, 0.16],
};

const FIBER: SurfaceProfile = {
  grainFreq: [78, 78, 78],
  bump: 0.045,
  macroBump: 0.05,
  roughnessJitter: 0.085,
  colorJitter: 0.05,
  mottleFreq: 7.0,
  pitAmount: 0.08,
  grimeAmount: 0.22,
  dustAmount: 0.1,
  patinaAmount: 0.05,
  patinaColor: [0.2, 0.12, 0.06],
};

const RUBBER: SurfaceProfile = {
  grainFreq: [60, 60, 60],
  bump: 0.03,
  macroBump: 0.045,
  roughnessJitter: 0.085,
  colorJitter: 0.035,
  mottleFreq: 6.0,
  pitAmount: 0.03,
  grimeAmount: 0.18,
  dustAmount: 0.14,
  patinaAmount: 0.03,
  patinaColor: [0.18, 0.15, 0.11],
};

const BELT: SurfaceProfile = {
  grainFreq: [44, 120, 86],
  bump: 0.034,
  macroBump: 0.04,
  roughnessJitter: 0.075,
  colorJitter: 0.035,
  mottleFreq: 5.0,
  pitAmount: 0.02,
  grimeAmount: 0.14,
  dustAmount: 0.1,
  patinaAmount: 0.02,
  patinaColor: [0.2, 0.14, 0.09],
};

const CERAMIC: SurfaceProfile = {
  grainFreq: [88, 88, 88],
  bump: 0.009,
  macroBump: 0.008,
  roughnessJitter: 0.028,
  colorJitter: 0.022,
  mottleFreq: 5.0,
  pitAmount: 0.02,
  grimeAmount: 0.12,
  dustAmount: 0.05,
  patinaAmount: 0.04,
  patinaColor: [0.22, 0.17, 0.1],
};

const PAPER: SurfaceProfile = {
  grainFreq: [74, 74, 74],
  bump: 0.03,
  macroBump: 0.04,
  roughnessJitter: 0.075,
  colorJitter: 0.045,
  mottleFreq: 6.5,
  pitAmount: 0.02,
  grimeAmount: 0.16,
  dustAmount: 0.1,
  patinaAmount: 0.04,
  patinaColor: [0.22, 0.17, 0.1],
};

const PLASTIC: SurfaceProfile = {
  grainFreq: [58, 58, 58],
  bump: 0.022,
  macroBump: 0.03,
  roughnessJitter: 0.065,
  colorJitter: 0.028,
  mottleFreq: 5.0,
  pitAmount: 0.025,
  grimeAmount: 0.16,
  dustAmount: 0.1,
  patinaAmount: 0.025,
  patinaColor: [0.18, 0.15, 0.11],
};

const PAINTED: SurfaceProfile = {
  grainFreq: [38, 38, 38],
  bump: 0.014,
  macroBump: 0.03,
  roughnessJitter: 0.05,
  colorJitter: 0.022,
  mottleFreq: 3.4,
  pitAmount: 0.02,
  grimeAmount: 0.14,
  dustAmount: 0.08,
  patinaAmount: 0.04,
  patinaColor: [0.24, 0.12, 0.06],
  edgeWear: 0.5,
  oilAmount: 0.03,
  heatTintAmount: 0,
};

const POLISHED: SurfaceProfile = {
  grainFreq: [36, 36, 36],
  bump: 0.006,
  macroBump: 0.012,
  roughnessJitter: 0.03,
  colorJitter: 0.014,
  mottleFreq: 3.0,
  pitAmount: 0.01,
  grimeAmount: 0.04,
  dustAmount: 0.03,
  patinaAmount: 0.01,
  edgeWear: 0.08,
  oilAmount: 0.01,
  heatTintAmount: 0,
};

const GLASS: SurfaceProfile = {
  grainFreq: [42, 42, 42],
  bump: 0.003,
  macroBump: 0.006,
  roughnessJitter: 0.018,
  colorJitter: 0.008,
  mottleFreq: 2.6,
  pitAmount: 0,
  grimeAmount: 0.025,
  dustAmount: 0.02,
  patinaAmount: 0,
  edgeWear: 0.04,
  oilAmount: 0,
  heatTintAmount: 0,
};

const DEFAULT_PROFILE: SurfaceProfile = {
  grainFreq: [60, 60, 60],
  bump: 0.032,
  macroBump: 0.05,
  roughnessJitter: 0.07,
  colorJitter: 0.04,
  mottleFreq: 5.6,
  pitAmount: 0.09,
  grimeAmount: 0.2,
  dustAmount: 0.075,
  patinaAmount: 0.12,
  patinaColor: DEFAULT_PATINA,
};

/** Perfil por nome do material exportado pelo Blender (motor + underbody). */
export function surfaceProfileFor(materialName: string): SurfaceProfile {
  const name = materialName.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => name.includes(term));

  if (has("lente", "vidro", "display", "espelho", "mostrador", "bulbo")) return GLASS;
  if (has("cromado", "refletor", "emblema")) return POLISHED;
  if (has("pinça", "pinca", "pintura", "ponteiro")) return PAINTED;
  if (has("ferro fundido — escape", "coletor de escape")) return EXHAUST_RUST;
  if (has("aço inox do escape")) return EXHAUST_RUST;
  if (has("ferro fundido")) return CAST_IRON;
  if (has("alumínio fundido", "aluminio fundido")) return CAST_ALUMINUM;
  if (has("alumínio usinado", "aluminio usinado")) return MACHINED;
  if (has("aço usinado", "aco usinado", "disco de freio")) return MACHINED;
  if (has("aço forjado", "aco forjado")) return FORGED_DARK;
  if (has("aço estampado", "aco estampado")) return STAMPED;
  if (has("tubulação de aço", "tubulacao de aco", "tubo de aço", "tubo de aco")) return BRUSHED;
  if (has("cobre", "latão", "tubulação", "tubulacao")) return COPPER;
  if (has("aço inox", "aço aluminizado", "silencioso aluminizado", "molas de aço", "mola de aço")) {
    return BRUSHED;
  }
  if (has("zincado", "parafuso")) return ZINC;
  if (has("junta", "gaxeta", "espuma")) return FIBER;
  if (has("correia")) return BELT;
  if (has("tecido", "carpete", "estofado", "cinto", "lona", "pastilha", "fricção", "friccao")) {
    return FIBER;
  }
  if (has("filtro de óleo", "filtro de oleo")) return PAINTED;
  if (
    has("pneu", "banda de rodagem", "flanco", "para-barro", "palheta", "emborrachado", "volante")
  ) {
    return RUBBER;
  }
  if (has("borracha", "cabo")) return RUBBER;
  if (has("cerâmica", "ceramica")) return CERAMIC;
  if (has("filtro", "etiqueta")) return PAPER;
  if (
    has(
      "plástico",
      "plastico",
      "tanque",
      "amortecedor",
      "fundo protetor",
      "reservatório",
      "reservatorio",
    )
  ) {
    return PLASTIC;
  }

  return DEFAULT_PROFILE;
}

function resolveProfile(profile: SurfaceProfile): ResolvedSurfaceProfile {
  return {
    grainFreq: profile.grainFreq,
    bump: profile.bump,
    macroBump: profile.macroBump ?? 0.055,
    roughnessJitter: profile.roughnessJitter,
    colorJitter: profile.colorJitter,
    mottleFreq: profile.mottleFreq,
    pitAmount: profile.pitAmount ?? 0.14,
    grimeAmount: profile.grimeAmount ?? 0.22,
    dustAmount: profile.dustAmount ?? 0.09,
    patinaAmount: profile.patinaAmount ?? 0.14,
    patinaColor: profile.patinaColor ?? DEFAULT_PATINA,
    edgeWear: profile.edgeWear ?? 0.2,
    oilAmount: profile.oilAmount ?? 0.08,
    heatTintAmount: profile.heatTintAmount ?? 0,
  };
}

const SURFACE_COMMON_GLSL = /* glsl */ `
varying vec3 vSurfacePosition;
varying vec3 vSurfaceNormalObj;

uniform vec3 uSurfaceGrainFreq;
uniform float uSurfaceBump;
uniform float uSurfaceMacroBump;
uniform float uSurfaceRoughnessJitter;
uniform float uSurfaceColorJitter;
uniform float uSurfaceMottleFreq;
uniform float uSurfacePitAmount;
uniform float uSurfaceGrimeAmount;
uniform float uSurfaceDustAmount;
uniform float uSurfacePatinaAmount;
uniform float uSurfaceEdgeWear;
uniform float uSurfaceOilAmount;
uniform float uSurfaceHeatTint;
uniform vec3 uSurfacePatinaColor;

float maHash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float maNoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = maHash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = maHash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = maHash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = maHash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = maHash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = maHash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = maHash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = maHash13(i + vec3(1.0, 1.0, 1.0));

  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z
  );
}

float maFbm3(vec3 p) {
  return maNoise3(p) * 0.55
    + maNoise3(p * 2.03 + 7.1) * 0.28
    + maNoise3(p * 4.11 + 3.3) * 0.17;
}
`;

const SURFACE_COLOR_GLSL = /* glsl */ `
float maGrain = maNoise3(vSurfacePosition * uSurfaceGrainFreq) * 0.72
  + maNoise3(vSurfacePosition * uSurfaceGrainFreq * 2.17 + 11.3) * 0.28;
float maMottle = maFbm3(vSurfacePosition * uSurfaceMottleFreq + 3.7);
float maMacro = maFbm3(vSurfacePosition * uSurfaceMottleFreq * 0.58 + 5.1);
float maPit = smoothstep(0.64, 0.9, maNoise3(vSurfacePosition * (uSurfaceGrainFreq * 0.58) + 17.0));
float maGrimeNoise = smoothstep(0.44, 0.8, maFbm3(vSurfacePosition * uSurfaceMottleFreq * 0.52 + vec3(1.7, 4.2, 9.1)));
float maRustNoise = smoothstep(0.48, 0.82, maFbm3(vSurfacePosition * (uSurfaceMottleFreq * 0.9) + vec3(4.3, 8.1, 2.5)));
vec3 maObjNormal = normalize(vSurfaceNormalObj);
float maUp = clamp(maObjNormal.y, 0.0, 1.0);
float maDown = clamp(-maObjNormal.y, 0.0, 1.0);
float maEdge = smoothstep(0.1, 0.5, length(dFdx(maObjNormal)) + length(dFdy(maObjNormal)));
float maDustMask = smoothstep(0.45, 0.92, maUp + (maMottle - 0.5) * 0.45);
float maGrimeMask = clamp(maGrimeNoise * (0.55 + 0.45 * maDown) + (maPit - 0.22) * 0.35, 0.0, 1.0);
float maStreak = smoothstep(0.55, 0.86, maNoise3(vec3(vSurfacePosition.x * 8.0, vSurfacePosition.y * 2.1, vSurfacePosition.z * 8.0) + vec3(6.0, 1.0, 3.0)));
float maEdgeMask = maEdge * uSurfaceEdgeWear;
float maOilNoise = smoothstep(0.58, 0.84, maFbm3(vSurfacePosition * (uSurfaceMottleFreq * 0.72) + vec3(9.4, 2.2, 5.6)));
float maOilStreak = smoothstep(0.62, 0.9, maNoise3(vec3(vSurfacePosition.x * 26.0 + 3.7, vSurfacePosition.y * 2.4, vSurfacePosition.z * 26.0)));
float maOilMask = clamp(
  (maOilNoise * 0.72 + maOilStreak * maOilNoise * 0.75) * uSurfaceOilAmount * (0.45 + 0.55 * maGrimeMask),
  0.0,
  1.0
);
float maHeatNoise = maFbm3(vSurfacePosition * (uSurfaceMottleFreq * 0.46) + vec3(12.0, 3.0, 7.0));
float maHeatBand = smoothstep(0.42, 0.74, maHeatNoise);
vec3 maRustColor = mix(
  uSurfacePatinaColor,
  uSurfacePatinaColor * vec3(1.55, 0.78, 0.45),
  smoothstep(0.35, 0.8, maMottle)
);

vec3 maBase = diffuseColor.rgb;
maBase *= 1.0
  + (maMottle - 0.5) * uSurfaceColorJitter * 2.0
  + (maMacro - 0.5) * uSurfaceColorJitter * 1.25
  + (maGrain - 0.5) * uSurfaceColorJitter * 0.52;
maBase = mix(maBase, maBase * 0.58 + vec3(0.012, 0.01, 0.008), maPit * uSurfacePitAmount * 0.7);
maBase = mix(
  maBase,
  maRustColor,
  clamp(maRustNoise * uSurfacePatinaAmount * (0.55 + 0.45 * maGrimeMask), 0.0, 0.88)
);
maBase = mix(
  maBase,
  maBase * 0.4 + vec3(0.016, 0.012, 0.009),
  clamp(
    (maGrimeMask * uSurfaceGrimeAmount + maStreak * uSurfaceGrimeAmount * 0.35) * (1.0 - maEdgeMask * 0.6),
    0.0,
    0.86
  )
);
maBase = mix(
  maBase,
  vec3(0.27, 0.255, 0.225),
  clamp(maDustMask * uSurfaceDustAmount * (0.55 + 0.45 * maMottle) * (1.0 - maEdgeMask * 0.7), 0.0, 0.55)
);
maBase = mix(maBase, maBase * 0.42 + vec3(0.016, 0.013, 0.01), maOilMask);
vec3 maHeatColor = mix(vec3(0.34, 0.2, 0.08), vec3(0.13, 0.16, 0.28), smoothstep(0.55, 0.86, maHeatNoise));
maBase = mix(maBase, maHeatColor, clamp(maHeatBand * uSurfaceHeatTint * (0.6 + 0.4 * maMottle), 0.0, 0.5));
maBase = mix(maBase, maBase * 1.34 + vec3(0.045, 0.043, 0.038), clamp(maEdgeMask, 0.0, 0.55));
diffuseColor.rgb = maBase;
`;

const SURFACE_ROUGHNESS_GLSL = /* glsl */ `
roughnessFactor = clamp(
  roughnessFactor
    + (maGrain - 0.5) * uSurfaceRoughnessJitter * 1.35
    + (maMottle - 0.5) * uSurfaceRoughnessJitter * 1.5
    + (maMacro - 0.5) * uSurfaceRoughnessJitter * 0.9
    + maPit * uSurfacePitAmount * 0.16
    + maGrimeMask * uSurfaceGrimeAmount * 0.16
    + maDustMask * uSurfaceDustAmount * 0.3
    - maOilMask * 0.58
    - maEdgeMask * 0.28,
  0.045,
  0.99
);
`;

const SURFACE_NORMAL_GLSL = /* glsl */ `
{
  float maHeight = (maGrain - 0.5) * uSurfaceBump * 0.74
    + (maMottle - 0.5) * uSurfaceBump * 0.42
    + (maMacro - 0.5) * uSurfaceMacroBump
    - maPit * uSurfacePitAmount * uSurfaceBump * 0.62;
  vec3 maDPdx = normalize(dFdx(-vViewPosition));
  vec3 maDPdy = normalize(dFdy(-vViewPosition));
  vec3 maR1 = cross(maDPdy, normal);
  vec3 maR2 = cross(normal, maDPdx);
  float maDet = dot(maDPdx, maR1) * faceDirection;
  vec2 maDHeight = vec2(dFdx(maHeight), dFdy(maHeight));
  vec3 maGradient = sign(maDet) * (maDHeight.x * maR1 + maDHeight.y * maR2);
  normal = normalize(abs(maDet) * normal - maGradient);
}
`;

/** Reduz (ou amplia) a intensidade do acabamento mantendo as frequências. */
export function scaleSurfaceProfile(profile: SurfaceProfile, factor: number): SurfaceProfile {
  const resolved = resolveProfile(profile);
  const detailScale = Math.min(1.9, factor);
  return {
    ...resolved,
    bump: resolved.bump * factor,
    macroBump: resolved.macroBump * factor,
    roughnessJitter: resolved.roughnessJitter * factor,
    colorJitter: resolved.colorJitter * factor,
    pitAmount: resolved.pitAmount * detailScale,
    grimeAmount: resolved.grimeAmount * detailScale,
    dustAmount: resolved.dustAmount * detailScale,
    patinaAmount: resolved.patinaAmount * detailScale,
    edgeWear: resolved.edgeWear * detailScale,
    oilAmount: resolved.oilAmount * detailScale,
    heatTintAmount: resolved.heatTintAmount * detailScale,
  };
}

/**
 * Aplica o micro-acabamento via `onBeforeCompile` em um MeshStandardMaterial.
 * O perfil é lido do nome do material; todos os materiais resultantes
 * compartilham o mesmo programa de shader (só mudam os uniforms).
 */
export function applySurfaceDetail(
  material: MeshStandardMaterial,
  profile: SurfaceProfile = surfaceProfileFor(material.name),
): void {
  const resolved = resolveProfile(profile);
  const grainFreq = new Vector3(...resolved.grainFreq);
  const patinaColor = new Color().setRGB(...resolved.patinaColor);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSurfaceGrainFreq = { value: grainFreq };
    shader.uniforms.uSurfaceBump = { value: resolved.bump };
    shader.uniforms.uSurfaceMacroBump = { value: resolved.macroBump };
    shader.uniforms.uSurfaceRoughnessJitter = { value: resolved.roughnessJitter };
    shader.uniforms.uSurfaceColorJitter = { value: resolved.colorJitter };
    shader.uniforms.uSurfaceMottleFreq = { value: resolved.mottleFreq };
    shader.uniforms.uSurfacePitAmount = { value: resolved.pitAmount };
    shader.uniforms.uSurfaceGrimeAmount = { value: resolved.grimeAmount };
    shader.uniforms.uSurfaceDustAmount = { value: resolved.dustAmount };
    shader.uniforms.uSurfacePatinaAmount = { value: resolved.patinaAmount };
    shader.uniforms.uSurfaceEdgeWear = { value: resolved.edgeWear };
    shader.uniforms.uSurfaceOilAmount = { value: resolved.oilAmount };
    shader.uniforms.uSurfaceHeatTint = { value: resolved.heatTintAmount };
    shader.uniforms.uSurfacePatinaColor = { value: patinaColor };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vSurfacePosition;\nvarying vec3 vSurfaceNormalObj;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvSurfacePosition = position;\nvSurfaceNormalObj = normal;",
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${SURFACE_COMMON_GLSL}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${SURFACE_COLOR_GLSL}`)
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>\n${SURFACE_ROUGHNESS_GLSL}`,
      )
      .replace(
        "#include <normal_fragment_begin>",
        `#include <normal_fragment_begin>\n${SURFACE_NORMAL_GLSL}`,
      );
  };
  material.customProgramCacheKey = () => "motor-aberto-surface-detail-v5";
  material.needsUpdate = true;
}
