import { Icon } from "../components/Icon";
import type { CameraPreset } from "./EngineViewer";

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: "threeQuarter", label: "3/4" },
  { id: "front", label: "Frente" },
  { id: "rear", label: "Traseira" },
  { id: "side", label: "Lado" },
  { id: "top", label: "Topo" },
];

const VEHICLE_CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  ...CAMERA_OPTIONS,
  { id: "under", label: "Embaixo" },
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
  variant?: "system" | "vehicle";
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
  variant = "system",
}: ViewerControlsProps) {
  const vehicleExploded = variant === "vehicle" && explode > 0;

  return (
    <div className="viewer-toolbar">
      <div className="viewer-toolbar__row viewer-toolbar__row--primary">
        <div className="viewer-control viewer-control--range">
          <label htmlFor="explode">
            <Icon name="expand" />
            {variant === "vehicle" ? "Explodir carro" : "Separar peças"}
          </label>
          <input
            id="explode"
            type="range"
            min={0}
            max={100}
            step={5}
            value={explode}
            aria-label={variant === "vehicle" ? "Explodir carro" : "Explodir o motor"}
            onChange={(event) => onExplodeChange(Number(event.target.value))}
          />
          <output htmlFor="explode" className="viewer-control__value">
            {explode}%
          </output>
        </div>

        <div
          className={`viewer-toolbar__toggles${variant === "vehicle" ? " viewer-toolbar__toggles--single" : ""}`}
        >
          {vehicleExploded ? (
            <button
              type="button"
              className="viewer-toggle"
              aria-pressed={!showLabels}
              title={
                showLabels
                  ? "Ocultar os nomes dos sistemas na vista explodida"
                  : "Mostrar os nomes dos sistemas na vista explodida"
              }
              onClick={onToggleLabels}
            >
              <Icon name="tag" />
              Ocultar nomes
            </button>
          ) : (
            <button
              type="button"
              className="viewer-toggle"
              aria-pressed={showLabels}
              title={
                variant === "system"
                  ? "Mostrar o nome das peças no motor"
                  : "Mostrar o nome dos sistemas no carro"
              }
              onClick={onToggleLabels}
            >
              <Icon name="tag" />
              Rótulos
            </button>
          )}
          {variant === "system" ? (
            <button
              type="button"
              className="viewer-toggle"
              aria-pressed={transparent}
              title="Deixar o motor transparente para ver as peças internas"
              onClick={onToggleTransparent}
            >
              <Icon name="eye" />
              Ver internos
            </button>
          ) : null}
        </div>
      </div>

      <div className="viewer-toolbar__row viewer-toolbar__row--secondary">
        <fieldset className="viewer-cameras">
          <legend>Ângulo da câmera</legend>
          {(variant === "vehicle" ? VEHICLE_CAMERA_OPTIONS : CAMERA_OPTIONS).map((option) => (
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

        <button
          type="button"
          className="viewer-reset"
          title="Voltar o 3D para a posição inicial"
          onClick={onReset}
        >
          <Icon name="reset" />
          Redefinir
        </button>

        <span className="viewer-placeholder-badge">
          {variant === "system" ? "3D ilustrativo" : "Carro em 3D"}
        </span>
      </div>
    </div>
  );
}
