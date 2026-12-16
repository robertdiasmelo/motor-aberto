import { describe, expect, it } from "vitest";
import {
  FEEDBACK_STORAGE_KEY,
  parseFeedbackSettings,
  playFeedback,
  readFeedbackSettings,
  writeFeedbackSettings,
} from "./feedback";

describe("preferências de feedback", () => {
  it("usa padrões seguros para valores inválidos", () => {
    expect(parseFeedbackSettings(null)).toEqual({ sound: true, vibration: true });
    expect(parseFeedbackSettings("não é json")).toEqual({ sound: true, vibration: true });
    expect(parseFeedbackSettings('{"sound":false}')).toEqual({ sound: false, vibration: true });
    expect(parseFeedbackSettings('{"sound":"sim","vibration":false}')).toEqual({
      sound: true,
      vibration: false,
    });
  });

  it("lê e grava preferências no storage", () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
    };

    expect(readFeedbackSettings(storage)).toEqual({ sound: true, vibration: true });
    writeFeedbackSettings({ sound: false, vibration: false }, storage);
    expect(data.get(FEEDBACK_STORAGE_KEY)).toBe('{"sound":false,"vibration":false}');
    expect(readFeedbackSettings(storage)).toEqual({ sound: false, vibration: false });
  });

  it("não lança erro fora do navegador", () => {
    expect(() => playFeedback("correct")).not.toThrow();
    expect(() => playFeedback("wrong")).not.toThrow();
    expect(() => playFeedback("complete")).not.toThrow();
  });
});
