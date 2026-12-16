import { type MeshStandardMaterial, Vector3 } from "three";

/**
 * Micro-acabamento procedural aplicado aos GLBs de motor e underbody.
 *
 * Os modelos não têm UVs nem texturas: as peças são geradas por script no
 * Blender e exportadas leves (só posição/normal). Para dar leitura de
 * material sem inflar o GLB, o shader PBR padrão é estendido com ruído 3D em
 * espaço de objeto — grão de fundição, marcas de usinagem, porosidade de
 * borracha/junta e variação sutil de cor/rugosidade. O relevo usa derivadas
 * de tela (bump sem UV, método de Mikkelsen), então funciona em qualquer
 * malha e acompanha a explosão sem precisar de tangentes.
 */

export type SurfaceProfile = {
  /** Frequência do grão em espaço de objeto (XYZ permite anisotropia). */
  grainFreq: [number, number, number];
  /** Intensidade do relevo normalizado. */
  bump: number;
  /** Variação de rugosidade (0–1). */
  roughnessJitter: number;
  /** Variação de cor (0–1). */
  colorJitter: number;
  /** Frequência da mancha/patina de grande escala. */
  mottleFreq: number;
};

const CAST_IRON: SurfaceProfile = {
  grainFreq: [92, 92, 92],
  bump: 0.0816,
  roughnessJitter: 0.054,
  colorJitter: 0.0359,
  mottleFreq: 5.5,
};

const CAST_ALUMINUM: SurfaceProfile = {
  grainFreq: [112, 112, 112],
  bump: 0.06,
  roughnessJitter: 0.0418,
  colorJitter: 0.0234,
  mottleFreq: 6.5,
};

const MACHINED: SurfaceProfile = {
  grainFreq: [18, 235, 185],
  bump: 0.0528,
  roughnessJitter: 0.0302,
  colorJitter: 0.0156,
  mottleFreq: 5.0,
};

const BRUSHED: SurfaceProfile = {
  grainFreq: [20, 220, 175],
  bump: 0.048,
  roughnessJitter: 0.0274,
  colorJitter: 0.014,
  mottleFreq: 5.0,
};

const STAMPED: SurfaceProfile = {
  grainFreq: [78, 78, 78],
  bump: 0.0432,
  roughnessJitter: 0.0346,
  colorJitter: 0.0234,
  mottleFreq: 5.0,
};

const FORGED_DARK: SurfaceProfile = {
  grainFreq: [86, 86, 86],
  bump: 0.0648,
  roughnessJitter: 0.0418,
  colorJitter: 0.0281,
  mottleFreq: 6.0,
};

const ZINC: SurfaceProfile = {
  grainFreq: [145, 145, 145],
  bump: 0.0336,
  roughnessJitter: 0.023,
  colorJitter: 0.0125,
  mottleFreq: 8.0,
};

const COPPER: SurfaceProfile = {
  grainFreq: [125, 125, 125],
  bump: 0.036,
  roughnessJitter: 0.023,
  colorJitter: 0.0172,
  mottleFreq: 7.0,
};

const FIBER: SurfaceProfile = {
  grainFreq: [155, 155, 155],
  bump: 0.072,
  roughnessJitter: 0.0432,
  colorJitter: 0.0351,
  mottleFreq: 10.0,
};

const RUBBER: SurfaceProfile = {
  grainFreq: [115, 115, 115],
  bump: 0.0576,
  roughnessJitter: 0.036,
  colorJitter: 0.0265,
  mottleFreq: 7.5,
};

const BELT: SurfaceProfile = {
  grainFreq: [72, 175, 112],
  bump: 0.0624,
  roughnessJitter: 0.0374,
  colorJitter: 0.025,
  mottleFreq: 6.0,
};

const CERAMIC: SurfaceProfile = {
  grainFreq: [180, 180, 180],
  bump: 0.0216,
  roughnessJitter: 0.015,
  colorJitter: 0.012,
  mottleFreq: 6.0,
};

const PAPER: SurfaceProfile = {
  grainFreq: [150, 150, 150],
  bump: 0.0528,
  roughnessJitter: 0.0346,
  colorJitter: 0.0218,
  mottleFreq: 9.0,
};

const PLASTIC: SurfaceProfile = {
  grainFreq: [105, 105, 105],
  bump: 0.0384,
  roughnessJitter: 0.0274,
  colorJitter: 0.0187,
  mottleFreq: 6.0,
};

const DEFAULT_PROFILE: SurfaceProfile = {
  grainFreq: [95, 95, 95],
  bump: 0.055,
  roughnessJitter: 0.034,
  colorJitter: 0.022,
  mottleFreq: 6.0,
};

/** Perfil por nome do material exportado pelo Blender (motor + underbody). */
export function surfaceProfileFor(materialName: string): SurfaceProfile {
  const name = materialName.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => name.includes(term));

  if (has("ferro fundido")) return CAST_IRON;
  if (has("alumínio fundido", "aluminio fundido")) return CAST_ALUMINUM;
  if (has("alumínio usinado", "aluminio usinado")) return MACHINED;
  if (has("aço usinado", "aco usinado", "disco de freio")) return MACHINED;
  if (has("aço forjado", "aco forjado")) return FORGED_DARK;
  if (has("aço estampado", "aco estampado")) return STAMPED;
  if (has("cobre", "latão", "tubulação", "tubulacao")) return COPPER;
  if (has("aço inox", "aço aluminizado", "silencioso aluminizado", "molas de aço", "mola de aço")) {
    return BRUSHED;
  }
  if (has("zincado", "parafuso")) return ZINC;
  if (has("junta")) return FIBER;
  if (has("correia")) return BELT;
  if (has("borracha")) return RUBBER;
  if (has("cerâmica", "ceramica")) return CERAMIC;
  if (has("filtro")) return PAPER;
  if (
    has(
      "plástico",
      "plastico",
      "tanque",
      "amortecedor",
      "pinça",
      "pinca",
      "fundo protetor",
      "reservatório",
      "reservatorio",
    )
  ) {
    return PLASTIC;
  }

  return DEFAULT_PROFILE;
}

const SURFACE_COMMON_GLSL = /* glsl */ `
varying vec3 vSurfacePosition;

uniform vec3 uSurfaceGrainFreq;
uniform float uSurfaceBump;
uniform float uSurfaceRoughnessJitter;
uniform float uSurfaceColorJitter;
uniform float uSurfaceMottleFreq;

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
`;

const SURFACE_COLOR_GLSL = /* glsl */ `
float maGrain = maNoise3(vSurfacePosition * uSurfaceGrainFreq) * 0.72
  + maNoise3(vSurfacePosition * uSurfaceGrainFreq * 2.17 + 11.3) * 0.28;
float maMottle = maNoise3(vSurfacePosition * uSurfaceMottleFreq + 3.7);
diffuseColor.rgb *= 1.0
  + (maMottle - 0.5) * uSurfaceColorJitter * 1.25
  + (maGrain - 0.5) * uSurfaceColorJitter * 0.4;
`;

const SURFACE_ROUGHNESS_GLSL = /* glsl */ `
roughnessFactor = clamp(
  roughnessFactor
    + (maGrain - 0.5) * uSurfaceRoughnessJitter
    + (maMottle - 0.5) * uSurfaceRoughnessJitter * 0.9,
  0.06,
  0.98
);
`;

const SURFACE_NORMAL_GLSL = /* glsl */ `
{
  float maHeight = ((maGrain - 0.5) + (maMottle - 0.5) * 0.25) * uSurfaceBump;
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
  return {
    ...profile,
    bump: profile.bump * factor,
    roughnessJitter: profile.roughnessJitter * factor,
    colorJitter: profile.colorJitter * factor,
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
  const grainFreq = new Vector3(...profile.grainFreq);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSurfaceGrainFreq = { value: grainFreq };
    shader.uniforms.uSurfaceBump = { value: profile.bump };
    shader.uniforms.uSurfaceRoughnessJitter = { value: profile.roughnessJitter };
    shader.uniforms.uSurfaceColorJitter = { value: profile.colorJitter };
    shader.uniforms.uSurfaceMottleFreq = { value: profile.mottleFreq };

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSurfacePosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSurfacePosition = position;");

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
  material.customProgramCacheKey = () => "motor-aberto-surface-detail-v1";
  material.needsUpdate = true;
}
