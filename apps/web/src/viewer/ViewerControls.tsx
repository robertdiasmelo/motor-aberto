import type { CameraPreset } from "./EngineViewer";

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: "threeQuarter", label: "3/4" },
  { id: "front", label: "Frente" },
  { id: "side", label: "Lado" },
  { id: "top", label: "Topo" },
];

export type ViewerControlsProps = {
  explode: number;
  onExplodeChange: (value: number) => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  transparent: boolean;
  onToggleTransparent: () => void;
  camera: CameraPreset;
  onCameraChange: (camera: CameraPreset) => void;
  onReset: () => void;
};

export function ViewerControls({
  explode,
  onExplodeChange,
  showLabels,
  onToggleLabels,
  transparent,
  onToggleTransparent,
  camera,
  onCameraChange,
  onReset,
}: ViewerControlsProps) {
  return (
    <div className="viewer-toolbar">
      <div className="viewer-control viewer-control--range">
        <label htmlFor="explode">Explodir</label>
        <input
          id="explode"
          type="range"
          min={0}
          max={100}
          step={5}
          value={explode}
          aria-label="Explodir o motor"
          onChange={(event) => onExplodeChange(Number(event.target.value))}
        />
        <span className="viewer-control__value">{explode}%</span>
      </div>

      <button
        type="button"
        className="viewer-toggle"
        aria-pressed={showLabels}
        onClick={onToggleLabels}
      >
        Rótulos
      </button>

      <button
        type="button"
        className="viewer-toggle"
        aria-pressed={transparent}
        onClick={onToggleTransparent}
      >
        Ver internos
      </button>

      <fieldset className="viewer-cameras">
        <legend>Câmera</legend>
        {CAMERA_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="viewer-toggle"
            aria-pressed={camera === option.id}
            onClick={() => onCameraChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </fieldset>

      <button type="button" className="viewer-reset" onClick={onReset}>
        Resetar
      </button>

      <span className="viewer-placeholder-badge">Geometria placeholder</span>
    </div>
  );
}
