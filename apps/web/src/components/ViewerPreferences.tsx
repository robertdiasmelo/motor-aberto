import { useState } from "react";
import {
  notifyViewerQualityPreferenceChanged,
  readViewerQualityPreference,
  VIEWER_QUALITY_PREFERENCE_OPTIONS,
  type ViewerQualityPreference,
  writeViewerQualityPreference,
} from "../viewer/viewerPreferences";

export function ViewerPreferences() {
  const [preference, setPreference] = useState<ViewerQualityPreference>(() =>
    readViewerQualityPreference(),
  );

  const update = (next: ViewerQualityPreference) => {
    setPreference(next);
    writeViewerQualityPreference(next);
    notifyViewerQualityPreferenceChanged();
  };

  return (
    <fieldset className="feedback-prefs" data-testid="viewer-prefs">
      <legend>Qualidade do 3D</legend>
      {VIEWER_QUALITY_PREFERENCE_OPTIONS.map((option) => (
        <label key={option.value} className="feedback-prefs__option">
          <input
            type="radio"
            name="viewer-quality"
            value={option.value}
            checked={preference === option.value}
            onChange={() => update(option.value)}
          />
          <span>
            <strong>{option.label}</strong>
            <small>{option.description}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
