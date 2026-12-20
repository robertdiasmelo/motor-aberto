export type ViewerQualityTier = "high" | "medium" | "low";

export type ViewerQualityProfile = {
  dpr: [number, number];
  multisampling: number;
  ambientOcclusion: boolean;
  ambientOcclusionHalfRes: boolean;
  ambientOcclusionQuality: "high" | "low";
  ambientOcclusionDenoiseSamples: number;
  environmentResolution: number;
  directionalShadows: boolean;
  shadowMapSize: number;
  adaptiveDpr: boolean;
  smoothCamera: boolean;
};

/**
 * Degraus de qualidade do viewer. O caminho `low` também é usado como fallback
 * imediato em renderizador software ou tela estreita; `medium` é acionado
 * quando o caminho GPU mantém FPS baixo por alguns segundos de interação.
 * No tier `low` o N8AO sai do composer (fica só o ToneMapping) para aliviar
 * GPUs fracas sem perder a leitura da cena.
 */
export const VIEWER_QUALITY_PROFILES: Record<ViewerQualityTier, ViewerQualityProfile> = {
  high: {
    dpr: [1, 1.75],
    multisampling: 4,
    ambientOcclusion: true,
    ambientOcclusionHalfRes: false,
    ambientOcclusionQuality: "high",
    ambientOcclusionDenoiseSamples: 8,
    environmentResolution: 512,
    directionalShadows: true,
    shadowMapSize: 2048,
    adaptiveDpr: true,
    smoothCamera: true,
  },
  medium: {
    dpr: [1, 1.25],
    multisampling: 0,
    ambientOcclusion: true,
    ambientOcclusionHalfRes: true,
    ambientOcclusionQuality: "low",
    ambientOcclusionDenoiseSamples: 4,
    environmentResolution: 256,
    directionalShadows: true,
    shadowMapSize: 1024,
    adaptiveDpr: false,
    smoothCamera: true,
  },
  low: {
    dpr: [1, 1],
    multisampling: 0,
    ambientOcclusion: false,
    ambientOcclusionHalfRes: true,
    ambientOcclusionQuality: "low",
    ambientOcclusionDenoiseSamples: 4,
    environmentResolution: 256,
    directionalShadows: false,
    shadowMapSize: 512,
    adaptiveDpr: false,
    smoothCamera: false,
  },
};

export const SLOW_FPS_THRESHOLD = 24;
export const FPS_SAMPLE_MIN_FRAMES = 45;
export const FPS_SAMPLE_MIN_SECONDS = 1.2;

export type FpsSample = {
  frames: number;
  elapsed: number;
};

export function createFpsSample(): FpsSample {
  return { frames: 0, elapsed: 0 };
}

/**
 * Acumula frames válidos (ignorando pausas do `frameloop="demand"`) e devolve
 * a média de FPS ao fechar uma janela de amostragem; caso contrário, null.
 */
export function recordFpsFrame(sample: FpsSample, delta: number): number | null {
  if (!(delta > 0 && delta <= 0.25)) {
    return null;
  }
  sample.frames += 1;
  sample.elapsed += delta;
  if (sample.frames >= FPS_SAMPLE_MIN_FRAMES && sample.elapsed >= FPS_SAMPLE_MIN_SECONDS) {
    const fps = sample.frames / sample.elapsed;
    sample.frames = 0;
    sample.elapsed = 0;
    return fps;
  }
  return null;
}

export function shouldDegradeForFps(fps: number): boolean {
  return Number.isFinite(fps) && fps > 0 && fps < SLOW_FPS_THRESHOLD;
}

export function nextQualityTier(tier: ViewerQualityTier): ViewerQualityTier | null {
  if (tier === "high") {
    return "medium";
  }
  if (tier === "medium") {
    return "low";
  }
  return null;
}
