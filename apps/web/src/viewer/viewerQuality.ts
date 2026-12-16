export type ViewerQualityTier = "high" | "medium" | "low";

export type ViewerQualityProfile = {
  dpr: [number, number];
  multisampling: number;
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
 */
export const VIEWER_QUALITY_PROFILES: Record<ViewerQualityTier, ViewerQualityProfile> = {
  high: {
    dpr: [1, 1.75],
    multisampling: 4,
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
