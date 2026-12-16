export const FEEDBACK_STORAGE_KEY = "motor-aberto:feedback-v1";

export type FeedbackSettings = {
  sound: boolean;
  vibration: boolean;
};

export type FeedbackKind = "correct" | "wrong" | "complete";

const DEFAULT_SETTINGS: FeedbackSettings = { sound: true, vibration: true };
type SettingsStorage = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): SettingsStorage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function parseFeedbackSettings(raw: string | null): FeedbackSettings {
  if (!raw) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...DEFAULT_SETTINGS };
    }
    const candidate = parsed as Partial<FeedbackSettings>;
    return {
      sound: typeof candidate.sound === "boolean" ? candidate.sound : DEFAULT_SETTINGS.sound,
      vibration:
        typeof candidate.vibration === "boolean" ? candidate.vibration : DEFAULT_SETTINGS.vibration,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function readFeedbackSettings(storage: SettingsStorage | null = defaultStorage()) {
  if (!storage) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    return parseFeedbackSettings(storage.getItem(FEEDBACK_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeFeedbackSettings(
  settings: FeedbackSettings,
  storage: SettingsStorage | null = defaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Sem storage: a preferência vale só para a sessão.
  }
}

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const AudioContextConstructor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) {
      return null;
    }
    audioContext ??= new AudioContextConstructor();
    return audioContext;
  } catch {
    return null;
  }
}

function playTone(
  context: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType,
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startAt = context.currentTime + startOffset;
  const endAt = startAt + duration;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.02);
}

/**
 * Feedback curto para acertos/erros/conclusão. Sempre respeita as preferências
 * locais; nunca lança erro (áudio/vibração são complementares à interface).
 */
export function playFeedback(kind: FeedbackKind): void {
  const settings = readFeedbackSettings();

  if (settings.sound) {
    const context = getAudioContext();
    if (context) {
      try {
        if (context.state === "suspended") {
          void context.resume().catch(() => {});
        }
        if (kind === "correct") {
          playTone(context, 660, 0, 0.12, 0.04, "sine");
          playTone(context, 880, 0.09, 0.16, 0.035, "sine");
        } else if (kind === "wrong") {
          playTone(context, 190, 0, 0.16, 0.035, "sawtooth");
          playTone(context, 150, 0.08, 0.18, 0.028, "sawtooth");
        } else {
          playTone(context, 523.25, 0, 0.12, 0.038, "triangle");
          playTone(context, 659.25, 0.1, 0.14, 0.034, "triangle");
          playTone(context, 783.99, 0.2, 0.22, 0.038, "triangle");
        }
      } catch {
        // Contexto de áudio bloqueado ou encerrado: segue sem som.
      }
    }
  }

  if (
    settings.vibration &&
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(kind === "wrong" ? 35 : kind === "complete" ? [35, 50, 35] : 25);
    } catch {
      // Vibração indisponível neste aparelho.
    }
  }
}
