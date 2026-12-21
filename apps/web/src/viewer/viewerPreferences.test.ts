import { describe, expect, it } from "vitest";
import {
  parseViewerQualityPreference,
  readViewerQualityPreference,
  VIEWER_QUALITY_STORAGE_KEY,
  writeViewerQualityPreference,
} from "./viewerPreferences";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

describe("preferência de qualidade do viewer", () => {
  it("aceita auto/high/medium/low e cai em auto para valores inválidos", () => {
    expect(parseViewerQualityPreference(null)).toBe("auto");
    expect(parseViewerQualityPreference('"high"')).toBe("high");
    expect(parseViewerQualityPreference('"medium"')).toBe("medium");
    expect(parseViewerQualityPreference('"low"')).toBe("low");
    expect(parseViewerQualityPreference('"auto"')).toBe("auto");
    expect(parseViewerQualityPreference('"ultra"')).toBe("auto");
    expect(parseViewerQualityPreference('"high" ')).toBe("high");
    expect(parseViewerQualityPreference("invalid-json")).toBe("auto");
    expect(parseViewerQualityPreference("123")).toBe("auto");
  });

  it("lê e grava no storage isolado sem tocar outras chaves", () => {
    const storage = memoryStorage();
    storage.setItem("outra-chave", "preservar");
    storage.setItem("motor-aberto:feedback-v1", '{"sound":false,"vibration":false}');

    expect(readViewerQualityPreference(storage)).toBe("auto");
    writeViewerQualityPreference("high", storage);
    expect(storage.data.get(VIEWER_QUALITY_STORAGE_KEY)).toBe('"high"');
    expect(readViewerQualityPreference(storage)).toBe("high");
    writeViewerQualityPreference("low", storage);
    expect(readViewerQualityPreference(storage)).toBe("low");
    expect(storage.data.get("outra-chave")).toBe("preservar");
    expect(storage.data.get("motor-aberto:feedback-v1")).toBe('{"sound":false,"vibration":false}');

    storage.setItem(VIEWER_QUALITY_STORAGE_KEY, "corrompido");
    expect(readViewerQualityPreference(storage)).toBe("auto");
  });

  it("funciona sem storage disponível", () => {
    expect(readViewerQualityPreference(null)).toBe("auto");
    expect(() => writeViewerQualityPreference("medium", null)).not.toThrow();
  });
});
