import { useState } from "react";
import { type FeedbackSettings, readFeedbackSettings, writeFeedbackSettings } from "../feedback";

export function FeedbackPreferences() {
  const [settings, setSettings] = useState<FeedbackSettings>(() => readFeedbackSettings());

  const update = (patch: Partial<FeedbackSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      writeFeedbackSettings(next);
      return next;
    });
  };

  return (
    <fieldset className="feedback-prefs" data-testid="feedback-prefs">
      <legend>Retorno ao acertar e concluir</legend>
      <label className="feedback-prefs__option">
        <input
          type="checkbox"
          checked={settings.sound}
          onChange={(event) => update({ sound: event.target.checked })}
        />
        <span>
          <strong>Sons de acerto, erro e conclusão</strong>
          <small>Toques curtos e suaves; desligue se preferir silêncio.</small>
        </span>
      </label>
      <label className="feedback-prefs__option">
        <input
          type="checkbox"
          checked={settings.vibration}
          onChange={(event) => update({ vibration: event.target.checked })}
        />
        <span>
          <strong>Vibração nos acertos</strong>
          <small>Quando o aparelho e o navegador permitirem.</small>
        </span>
      </label>
    </fieldset>
  );
}
