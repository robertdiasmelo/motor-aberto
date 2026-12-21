import type { ViewerQualityTier } from "./viewerQuality";

export const VIEWER_QUALITY_STORAGE_KEY = "motor-aberto:viewer-v1";
export const VIEWER_QUALITY_EVENT = "motor-aberto:viewer-quality";

export type ViewerQualityPreference = "auto" | ViewerQualityTier;

export const VIEWER_QUALITY_PREFERENCE_OPTIONS: ReadonlyArray<{
  value: ViewerQualityPreference;
  label: string;
  description: string;
}> = [
  {
    value: "auto",
    label: "Automático (recomendado)",
    description: "Escolhe o melhor perfil para o aparelho e reduz sozinho se o FPS cair.",
  },
  {
    value: "high",
    label: "Alta qualidade",
    description: "Mais sombras, oclusão e nitidez; ideal em aparelhos potentes.",
  },
  {
    value: "medium",
    label: "Equilibrada",
    description: "Boa nitidez com efeitos reduzidos; perfil inicial em celulares.",
  },
  {
    value: "low",
    label: "Econômica",
    description: "Sem sombras direcionais nem oclusão; prioriza fluidez e bateria.",
  },
];

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const DEFAULT_PREFERENCE: ViewerQualityPreference = "auto";
const VALID_PREFERENCES: readonly ViewerQualityPreference[] = ["auto", "high", "medium", "low"];

function defaultStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function parseViewerQualityPreference(raw: string | null): ViewerQualityPreference {
  if (!raw) {
    return DEFAULT_PREFERENCE;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "string") {
      return DEFAULT_PREFERENCE;
    }
    return VALID_PREFERENCES.includes(parsed as ViewerQualityPreference)
      ? (parsed as ViewerQualityPreference)
      : DEFAULT_PREFERENCE;
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

export function readViewerQualityPreference(
  storage: StorageLike | null = defaultStorage(),
): ViewerQualityPreference {
  if (!storage) {
    return DEFAULT_PREFERENCE;
  }
  try {
    return parseViewerQualityPreference(storage.getItem(VIEWER_QUALITY_STORAGE_KEY));
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

export function writeViewerQualityPreference(
  preference: ViewerQualityPreference,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(VIEWER_QUALITY_STORAGE_KEY, JSON.stringify(preference));
  } catch {
    // Sem storage: a preferência vale só para a sessão.
  }
}

export function notifyViewerQualityPreferenceChanged(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.dispatchEvent(new Event(VIEWER_QUALITY_EVENT));
  } catch {
    // Evento indisponível: a próxima montagem lê o storage.
  }
}
