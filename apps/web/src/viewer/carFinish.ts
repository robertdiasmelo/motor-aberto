import type { MeshPhysicalMaterial } from "three";

export type CarFinish = {
  color?: string;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
};

/**
 * Acabamento dos materiais do underbody (as peças chegam do Blender com
 * materiais PBR saturados/brilhantes demais para um carro usado). O objetivo é
 * separar proteção de chassi fosca, aço estampado, alumínio usinado, escape
 * oxidado, borrachas e plásticos sem trocar a geometria.
 */
export const UNDERBODY_FINISH: Record<string, CarFinish> = {
  "Fundo protetor (antivibração)": {
    color: "#2f3439",
    metalness: 0.14,
    roughness: 0.86,
    envMapIntensity: 0.46,
  },
  "Aço estampado do assoalho": {
    color: "#444c53",
    metalness: 0.5,
    roughness: 0.66,
    envMapIntensity: 0.6,
  },
  "Aço estampado claro": {
    color: "#566068",
    metalness: 0.54,
    roughness: 0.58,
    envMapIntensity: 0.68,
  },
  "Parafusos zincados": {
    color: "#bdc2c5",
    metalness: 0.86,
    roughness: 0.3,
    envMapIntensity: 1.02,
  },
  "Aço forjado escuro": {
    color: "#3d464e",
    metalness: 0.64,
    roughness: 0.46,
    envMapIntensity: 0.9,
  },
  "Aço usinado": {
    color: "#afb4b7",
    metalness: 0.88,
    roughness: 0.24,
    envMapIntensity: 1.12,
  },
  "Aço aluminizado": {
    color: "#6f777c",
    metalness: 0.74,
    roughness: 0.42,
    envMapIntensity: 0.86,
  },
  "Aço inox do escape": {
    color: "#77746d",
    metalness: 0.74,
    roughness: 0.44,
    envMapIntensity: 0.78,
  },
  "Silencioso aluminizado": {
    color: "#86857e",
    metalness: 0.68,
    roughness: 0.48,
    envMapIntensity: 0.76,
  },
  Borracha: {
    color: "#121314",
    metalness: 0,
    roughness: 0.88,
    envMapIntensity: 0.3,
  },
  "Tanque de combustível preto": {
    color: "#171a1c",
    metalness: 0.06,
    roughness: 0.66,
    envMapIntensity: 0.5,
  },
  "Ressalto do tanque": {
    color: "#252a2e",
    metalness: 0.12,
    roughness: 0.56,
    envMapIntensity: 0.62,
  },
  "Plástico preto": {
    color: "#141618",
    metalness: 0.03,
    roughness: 0.58,
    envMapIntensity: 0.48,
  },
  "Plástico cinza": {
    color: "#56616b",
    metalness: 0.06,
    roughness: 0.5,
    envMapIntensity: 0.82,
  },
  "Pastilha de freio": {
    color: "#45423d",
    metalness: 0.05,
    roughness: 0.82,
    envMapIntensity: 0.55,
  },
  "Lona de freio": {
    color: "#70573c",
    metalness: 0.04,
    roughness: 0.86,
    envMapIntensity: 0.52,
  },
  "Banda de rodagem": {
    color: "#191c20",
    metalness: 0.02,
    roughness: 0.9,
    envMapIntensity: 0.45,
  },
  "Flanco do pneu": {
    color: "#24282d",
    metalness: 0.02,
    roughness: 0.84,
    envMapIntensity: 0.5,
  },
  "Aro usinado": {
    color: "#9aa5af",
    metalness: 0.78,
    roughness: 0.32,
    envMapIntensity: 1.06,
  },
  "Porca de roda": {
    color: "#c3c8cc",
    metalness: 0.9,
    roughness: 0.22,
    envMapIntensity: 1.2,
  },
  "Cubo central": {
    color: "#5b6670",
    metalness: 0.78,
    roughness: 0.34,
    envMapIntensity: 1.04,
  },
  "Sede da porca": {
    color: "#14171a",
    metalness: 0.3,
    roughness: 0.58,
    envMapIntensity: 0.5,
  },
  "Válvula do pneu": {
    color: "#141517",
    metalness: 0.06,
    roughness: 0.8,
    envMapIntensity: 0.42,
  },
  "Peso de balanceamento": {
    color: "#7c848b",
    metalness: 0.84,
    roughness: 0.34,
    envMapIntensity: 1.0,
  },
  "Plástico semibrilho": {
    color: "#1a1d20",
    metalness: 0.04,
    roughness: 0.44,
    envMapIntensity: 0.66,
  },
  "Tubulação de freio/combustível": {
    color: "#c08a4e",
    metalness: 0.8,
    roughness: 0.3,
    envMapIntensity: 1.04,
  },
  "Tubulação de aço": {
    color: "#969da2",
    metalness: 0.86,
    roughness: 0.28,
    envMapIntensity: 1.04,
  },
  "Alumínio usinado": {
    color: "#b3b7b8",
    metalness: 0.88,
    roughness: 0.24,
    envMapIntensity: 1.12,
  },
  "Alumínio fundido": {
    color: "#858d91",
    metalness: 0.74,
    roughness: 0.42,
    envMapIntensity: 0.96,
  },
  "Bucha de borracha": {
    color: "#151617",
    metalness: 0,
    roughness: 0.9,
    envMapIntensity: 0.28,
  },
  "Núcleo do radiador": {
    color: "#2a3034",
    metalness: 0.56,
    roughness: 0.62,
    envMapIntensity: 0.62,
  },
  "Cobre/latão": {
    color: "#a97640",
    metalness: 0.8,
    roughness: 0.32,
    envMapIntensity: 0.94,
  },
  "Reservatório translúcido": {
    color: "#c7c4b6",
    metalness: 0.02,
    roughness: 0.36,
    envMapIntensity: 0.74,
  },
  "Filtro de óleo": {
    color: "#2c5c86",
    metalness: 0.32,
    roughness: 0.42,
    envMapIntensity: 0.78,
  },
  "Puxador amarelo": {
    color: "#d3a128",
    metalness: 0.06,
    roughness: 0.44,
    envMapIntensity: 0.68,
  },
  "Cabo preto": {
    color: "#131517",
    metalness: 0.02,
    roughness: 0.58,
    envMapIntensity: 0.38,
  },
  "Caixa de bateria": {
    color: "#191c1f",
    metalness: 0.04,
    roughness: 0.7,
    envMapIntensity: 0.42,
  },
  "Cabo vermelho": {
    color: "#a8271d",
    metalness: 0.02,
    roughness: 0.5,
    envMapIntensity: 0.58,
  },
  "Cerâmica de vela": {
    color: "#d7d2c3",
    metalness: 0.04,
    roughness: 0.32,
    envMapIntensity: 0.78,
  },
  "Amortecedor preto": {
    color: "#2b3137",
    metalness: 0.52,
    roughness: 0.4,
    envMapIntensity: 0.92,
  },
  "Mola de aço": {
    color: "#7a8186",
    metalness: 0.82,
    roughness: 0.3,
    envMapIntensity: 0.98,
  },
  "Disco de freio usinado": {
    color: "#b9bfc3",
    metalness: 0.86,
    roughness: 0.32,
    envMapIntensity: 1.1,
  },
  "Pinça pintada": {
    color: "#9d2a21",
    metalness: 0.42,
    roughness: 0.38,
    envMapIntensity: 0.88,
  },
  "Tambor de freio fundido": {
    color: "#5d666d",
    metalness: 0.66,
    roughness: 0.54,
    envMapIntensity: 0.88,
  },
};

/** Ajustes de acabamento dos detalhes próprios do Gol (interior/trim). */
export const GOL_DETAIL_FINISH: Record<string, CarFinish> = {
  "Faixa protetora preta": { roughness: 0.5, envMapIntensity: 0.62 },
  "Emblema cromado": { metalness: 0.95, roughness: 0.16, envMapIntensity: 1.32 },
  "Aros dos mostradores": { metalness: 0.85, roughness: 0.22, envMapIntensity: 1.05 },
  "Tecido dos bancos": { roughness: 0.94, envMapIntensity: 0.3 },
  "Tecido central dos bancos": { roughness: 0.95, envMapIntensity: 0.28 },
  "Painel emborrachado": { color: "#3b3f43", roughness: 0.76, envMapIntensity: 0.5 },
  "Plástico interno": { color: "#33373b", roughness: 0.58, envMapIntensity: 0.55 },
  Volante: { roughness: 0.52, envMapIntensity: 0.58 },
  Carpetes: { color: "#35383b", roughness: 0.94, envMapIntensity: 0.34 },
  "Para-barro de borracha": { roughness: 0.9, envMapIntensity: 0.28 },
  "Palheta do limpador": { roughness: 0.84, envMapIntensity: 0.3 },
  "Braço do limpador": { metalness: 0.58, roughness: 0.4, envMapIntensity: 0.78 },
  "Moldura de placa": { metalness: 0.45, roughness: 0.4, envMapIntensity: 0.72 },
  "Placa cinza": { roughness: 0.4, envMapIntensity: 0.68 },
  "Cinto de segurança": { roughness: 0.84, envMapIntensity: 0.34 },
};

export function underbodyFinishFor(materialName: string): CarFinish | undefined {
  return UNDERBODY_FINISH[materialName];
}

export function golDetailFinishFor(materialName: string): CarFinish | undefined {
  if (GOL_DETAIL_FINISH[materialName]) {
    return GOL_DETAIL_FINISH[materialName];
  }
  if (materialName.startsWith("Carpete")) {
    return GOL_DETAIL_FINISH.Carpetes;
  }
  return undefined;
}

const CAR_PAINT_GLSL = /* glsl */ `
varying vec3 vCarWorldPos;
uniform float uCarGroundY;
uniform float uCarPaintFlake;

float maCarHash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float maCarNoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = maCarHash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = maCarHash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = maCarHash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = maCarHash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = maCarHash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = maCarHash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = maCarHash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = maCarHash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z
  );
}

float maCarFbm(vec3 p) {
  return maCarNoise3(p) * 0.55
    + maCarNoise3(p * 2.07 + 5.3) * 0.28
    + maCarNoise3(p * 4.13 + 9.1) * 0.17;
}

float maCarHeight() {
  return vCarWorldPos.y - uCarGroundY;
}

float maCarFlakeValue() {
  return maCarHash13(floor(vCarWorldPos * 190.0));
}

float maCarDustMask() {
  float zone = smoothstep(0.5, 0.06, maCarHeight());
  float clumps = 0.5 + 0.5 * maCarFbm(vCarWorldPos * 7.5 + vec3(1.7, 2.3, 4.1));
  return clamp(zone * clumps, 0.0, 1.0);
}

float maCarMottleValue() {
  return maCarFbm(vCarWorldPos * 2.6 + vec3(4.7, 1.1, 8.3));
}

float maCarWheelGrime() {
  vec2 p = vCarWorldPos.xz;
  float d = min(
    min(distance(p, vec2(-1.14, 0.69)), distance(p, vec2(-1.14, -0.69))),
    min(distance(p, vec2(1.33, 0.69)), distance(p, vec2(1.33, -0.69)))
  );
  float arch = 1.0 - smoothstep(0.3, 0.52, d);
  float low = smoothstep(0.72, 0.16, maCarHeight());
  return clamp(
    arch * low * (0.55 + 0.45 * maCarFbm(vCarWorldPos * 9.0 + vec3(2.1, 3.3, 7.7))),
    0.0,
    1.0
  );
}
`;

/**
 * Pintura automotiva: verniz físico + micro-flocos metálicos procedurais
 * (variação de cor/rugosidade em alta frequência), leve variação de tonalidade
 * e poeira de estrada acumulada nas saias/para-choques baixos. Tudo em espaço
 * de mundo, sem UVs ou texturas.
 */
export function applyCarPaintDetail(material: MeshPhysicalMaterial, groundY = -0.95): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCarGroundY = { value: groundY };
    shader.uniforms.uCarPaintFlake = { value: 0.075 };

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCarWorldPos;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCarWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${CAR_PAINT_GLSL}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{
  float maCarFlake = maCarFlakeValue();
  float maCarMottle = maCarMottleValue();
  float maCarDust = maCarDustMask();
  float maCarGrime = maCarWheelGrime();
  diffuseColor.rgb *= 1.0
    + (maCarFlake - 0.5) * uCarPaintFlake
    + (maCarMottle - 0.5) * 0.055;
  diffuseColor.rgb = mix(
    diffuseColor.rgb,
    vec3(0.18, 0.155, 0.125),
    maCarDust * 0.5
  );
  diffuseColor.rgb = mix(
    diffuseColor.rgb,
    vec3(0.075, 0.064, 0.052),
    maCarGrime * 0.46
  );
}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
roughnessFactor = clamp(
  roughnessFactor
    + (maCarFlakeValue() - 0.5) * 0.1
    + (maCarMottleValue() - 0.5) * 0.05
    + maCarDustMask() * 0.32
    + maCarWheelGrime() * 0.4,
  0.08,
  0.95
);`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoatRoughness = clamp(
  material.clearcoatRoughness
    + (maCarFlakeValue() - 0.5) * 0.025
    + (maCarMottleValue() - 0.5) * 0.02
    + maCarDustMask() * 0.22
    + maCarWheelGrime() * 0.28,
  0.02,
  0.9
);
#endif`,
      );
  };
  material.customProgramCacheKey = () => "motor-aberto-car-paint-v2";
  material.needsUpdate = true;
}
