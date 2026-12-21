import { useEffect, useState } from "react";
import {
  notifyViewerQualityPreferenceChanged,
  readViewerQualityPreference,
  VIEWER_QUALITY_PREFERENCE_OPTIONS,
  type ViewerQualityPreference,
  writeViewerQualityPreference,
} from "../viewer/viewerPreferences";

type PerformanceSnapshot = {
  qualityTier: string;
  qualityPreference: string;
  fps: number | null;
  canvasWidth: number | null;
  canvasHeight: number | null;
  canvasCssWidth: number | null;
  canvasCssHeight: number | null;
  pixelRatio: number | null;
};

const TIER_LABELS: Record<string, string> = {
  high: "Alta qualidade",
  medium: "Equilibrada",
  low: "Econômica",
};

const PREFERENCE_LABELS: Record<string, string> = {
  auto: "Automático",
  high: "Alta qualidade",
  medium: "Equilibrada",
  low: "Econômica",
};

function formatSize(width: number | null, height: number | null): string {
  if (width === null || height === null) {
    return "—";
  }
  return `${width} × ${height}`;
}

export function ViewerPreferences() {
  const [preference, setPreference] = useState<ViewerQualityPreference>(() =>
    readViewerQualityPreference(),
  );
  const [snapshot, setSnapshot] = useState<PerformanceSnapshot | null>(null);

  useEffect(() => {
    const readSnapshot = () => {
      const state = window.__motorAberto?.getState();
      if (!state) {
        setSnapshot(null);
        return;
      }
      setSnapshot({
        qualityTier: state.qualityTier,
        qualityPreference: state.qualityPreference,
        fps: state.fps,
        canvasWidth: state.canvasWidth,
        canvasHeight: state.canvasHeight,
        canvasCssWidth: state.canvasCssWidth,
        canvasCssHeight: state.canvasCssHeight,
        pixelRatio: state.pixelRatio,
      });
    };

    readSnapshot();
    const interval = window.setInterval(readSnapshot, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const update = (next: ViewerQualityPreference) => {
    setPreference(next);
    writeViewerQualityPreference(next);
    notifyViewerQualityPreferenceChanged();
  };

  return (
    <>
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

      <fieldset className="feedback-prefs" data-testid="viewer-perf">
        <legend>Desempenho do 3D</legend>
        {snapshot ? (
          <>
            <div className="viewer-perf">
              <div className="viewer-perf__item">
                <small>Perfil efetivo</small>
                <strong>{TIER_LABELS[snapshot.qualityTier] ?? snapshot.qualityTier}</strong>
              </div>
              <div className="viewer-perf__item">
                <small>Preferência</small>
                <strong>
                  {PREFERENCE_LABELS[snapshot.qualityPreference] ?? snapshot.qualityPreference}
                </strong>
              </div>
              <div className="viewer-perf__item">
                <small>Resolução interna</small>
                <strong>{formatSize(snapshot.canvasWidth, snapshot.canvasHeight)}</strong>
              </div>
              <div className="viewer-perf__item">
                <small>Na tela (CSS)</small>
                <strong>{formatSize(snapshot.canvasCssWidth, snapshot.canvasCssHeight)}</strong>
              </div>
              <div className="viewer-perf__item">
                <small>Densidade de pixels</small>
                <strong>
                  {snapshot.pixelRatio === null
                    ? "—"
                    : `${snapshot.pixelRatio.toFixed(2).replace(".", ",")}×`}
                </strong>
              </div>
              <div className="viewer-perf__item">
                <small>FPS na interação</small>
                <strong>{snapshot.fps === null ? "—" : `${Math.round(snapshot.fps)} fps`}</strong>
              </div>
            </div>
            <p className="viewer-perf__hint">
              Medido só neste aparelho. Gire a cena 3D por alguns segundos para atualizar o FPS;
              nada é enviado.
            </p>
          </>
        ) : (
          <p className="viewer-perf__hint">
            Abra a <strong>Vista 3D</strong> e interaja com a cena para medir resolução e FPS neste
            aparelho.
          </p>
        )}
      </fieldset>
    </>
  );
}
