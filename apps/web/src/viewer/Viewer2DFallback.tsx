import type { Part } from "@motor-aberto/schema";
import type { CameraPreset, ViewerScene } from "./EngineViewer.js";
import type { Vec3 } from "./explode.js";
import { explodePosition } from "./explode.js";
import type { PartView } from "./partViews.js";
import type { VehicleViewerProfile } from "./vehicleProfiles.js";

type Viewer2DFallbackProps = {
  sceneMode: ViewerScene;
  parts: Part[];
  viewerProfile: VehicleViewerProfile;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  selectedSystemId: string | null;
  onSelectSystem?: (systemId: string | null) => void;
  explode: number;
  showLabels: boolean;
  focusPartIds?: ReadonlySet<string> | null;
  onRetry: () => void;
  cameraPreset?: CameraPreset;
};

const VIEW_WIDTH = 720;
const VIEW_HEIGHT = 440;
const GRID_COLUMNS = Array.from({ length: 12 }, (_, index) => index * 60);
const GRID_ROWS = Array.from({ length: 8 }, (_, index) => index * 60);

function viewExtent(view: PartView): number {
  let extent = 0.1;
  for (const mesh of view.meshes) {
    if (mesh.type === "box" || mesh.type === "roundedBox") {
      extent = Math.max(extent, ...mesh.size.map((value) => value * 0.5));
    } else if (mesh.type === "cylinder") {
      extent = Math.max(extent, mesh.radiusTop, mesh.radiusBottom, mesh.height * 0.45);
    } else if (mesh.type === "torus") {
      extent = Math.max(extent, mesh.radius + mesh.tube);
    } else if (mesh.type === "sphere") {
      extent = Math.max(extent, mesh.radius);
    } else if (mesh.type === "tube") {
      extent = Math.max(extent, mesh.radius * 2);
    } else if (mesh.type === "extrude") {
      extent = Math.max(extent, mesh.depth * 0.45);
    } else if (mesh.type === "lathe") {
      extent = Math.max(
        extent,
        ...mesh.profile.map(([px, py]) => Math.max(Math.abs(px), Math.abs(py)) * 0.5),
      );
    } else if (mesh.type === "gear") {
      extent = Math.max(extent, mesh.radius, mesh.height * 0.45);
    } else if (mesh.type === "belt") {
      extent = Math.max(extent, mesh.width * 2);
    }
  }
  return Math.min(0.42, Math.max(0.1, extent * 0.62));
}

function projectEnginePoint([x, y, z]: Vec3): [number, number] {
  const scale = 118;
  return [
    VIEW_WIDTH / 2 + (x * 0.9 - z * 0.58) * scale,
    VIEW_HEIGHT / 2 + (-y * 0.88 + z * 0.34 - x * 0.05) * scale + 12,
  ];
}

function projectCarPoint([x, _y, z]: Vec3): [number, number] {
  return [90 + ((x + 1.9) / 3.8) * 540, 170 + (z / 1.65) * 190];
}

function EngineSchematic({
  parts,
  viewerProfile,
  selectedPartId,
  onSelectPart,
  explode,
  showLabels,
  focusPartIds,
}: Pick<
  Viewer2DFallbackProps,
  | "parts"
  | "viewerProfile"
  | "selectedPartId"
  | "onSelectPart"
  | "explode"
  | "showLabels"
  | "focusPartIds"
>) {
  const partsById = new Map(parts.map((part) => [part.id, part]));
  const visibleViews = viewerProfile.partViews.filter((view) => {
    if (view.internal && !focusPartIds) {
      return false;
    }
    return partsById.has(view.partId);
  });
  const ordered = [...visibleViews].sort((a, b) => a.position[1] - b.position[1]);
  const focused = (view: PartView) => !focusPartIds || focusPartIds.has(view.partId);

  return (
    <div className="viewer-2d__engine">
      <svg
        className="viewer-2d__svg"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label="Esquema 2D das peças do motor"
      >
        <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="#0b0c0e" />
        <g stroke="#1f2226" strokeWidth="1">
          {GRID_COLUMNS.map((x) => (
            <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={VIEW_HEIGHT} />
          ))}
          {GRID_ROWS.map((y) => (
            <line key={`h-${y}`} x1={0} y1={y} x2={VIEW_WIDTH} y2={y} />
          ))}
        </g>
        {ordered.map((view) => {
          const position = explodePosition(view.position, view.explode, explode);
          const [cx, cy] = projectEnginePoint(position);
          const radius = 14 + viewExtent(view) * 42;
          const part = partsById.get(view.partId);
          const selected = selectedPartId === view.partId;
          const isFocused = focused(view);
          const labelVisible = showLabels || selected || (focusPartIds?.has(view.partId) ?? false);
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: elemento SVG interativo do esquema 2D
            <g
              key={view.partId}
              className="viewer-2d__part"
              opacity={isFocused ? 1 : 0.16}
              onClick={() => onSelectPart(view.partId)}
              style={{ cursor: "pointer" }}
            >
              <title>{part?.name ?? view.partId}</title>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill={view.color}
                fillOpacity={0.78}
                stroke={selected ? "#f0b35a" : isFocused && focusPartIds ? "#d93a2f" : "#0b0c0e"}
                strokeWidth={selected ? 4 : 2}
              />
              <circle
                cx={cx - radius * 0.25}
                cy={cy - radius * 0.25}
                r={radius * 0.32}
                fill="#ffffff"
                fillOpacity={0.14}
              />
              {labelVisible ? (
                <text
                  x={cx}
                  y={cy - radius - 7}
                  textAnchor="middle"
                  fill="#f7f1e7"
                  fontSize="11"
                  fontFamily="monospace"
                  paintOrder="stroke"
                  stroke="#0b0c0e"
                  strokeWidth="3"
                >
                  {part?.name ?? view.partId}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <fieldset className="viewer-2d__parts">
        <legend className="sr-only">Peças do motor no esquema 2D</legend>
        {visibleViews.map((view) => {
          const part = partsById.get(view.partId);
          if (!part) {
            return null;
          }
          const selected = selectedPartId === view.partId;
          return (
            <button
              key={view.partId}
              type="button"
              className={`viewer-chip${selected ? " is-selected" : ""}`}
              data-testid="viewer-2d-part"
              aria-pressed={selected}
              onClick={() => onSelectPart(view.partId)}
            >
              {part.name}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}

function VehicleSchematic({
  viewerProfile,
  selectedSystemId,
  onSelectSystem,
}: Pick<Viewer2DFallbackProps, "viewerProfile" | "selectedSystemId" | "onSelectSystem">) {
  const systems = viewerProfile.vehicleScene.systems;
  return (
    <div className="viewer-2d__vehicle">
      <svg
        className="viewer-2d__svg"
        viewBox="0 0 720 340"
        role="img"
        aria-label="Esquema 2D dos sistemas do carro"
      >
        <rect width={720} height={340} fill="#0b0c0e" />
        <rect
          x={78}
          y={118}
          width={564}
          height={104}
          rx={38}
          fill="#15191e"
          stroke="#2b3037"
          strokeWidth="3"
        />
        {systems.map((system) => {
          const [cx, cy] = projectCarPoint(system.labelPosition);
          const selected = selectedSystemId === system.id;
          return (
            // biome-ignore lint/a11y/noStaticElementInteractions: elemento SVG interativo do esquema 2D
            <g
              key={system.id}
              onClick={() => onSelectSystem?.(selected ? null : system.id)}
              style={{ cursor: "pointer" }}
            >
              <title>{system.name}</title>
              <circle
                cx={cx}
                cy={cy}
                r={selected ? 20 : 13}
                fill={system.color}
                fillOpacity={0.85}
                stroke={selected ? "#f0b35a" : "#0b0c0e"}
                strokeWidth={selected ? 4 : 2}
              />
              {selected ? (
                <text
                  x={cx}
                  y={cy - 28}
                  textAnchor="middle"
                  fill="#f7f1e7"
                  fontSize="12"
                  fontFamily="monospace"
                  paintOrder="stroke"
                  stroke="#0b0c0e"
                  strokeWidth="3"
                >
                  {system.name}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <fieldset className="viewer-2d__parts">
        <legend className="sr-only">Sistemas do carro no esquema 2D</legend>
        {systems.map((system) => {
          const selected = selectedSystemId === system.id;
          return (
            <button
              key={system.id}
              type="button"
              className={`viewer-chip${selected ? " is-selected" : ""}`}
              data-testid="viewer-2d-system"
              aria-pressed={selected}
              onClick={() => onSelectSystem?.(selected ? null : system.id)}
            >
              {system.name}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}

export default function Viewer2DFallback({
  sceneMode,
  parts,
  viewerProfile,
  selectedPartId,
  onSelectPart,
  selectedSystemId,
  onSelectSystem,
  explode,
  showLabels,
  focusPartIds,
  onRetry,
}: Viewer2DFallbackProps) {
  return (
    <div className="viewer-2d" data-testid="viewer-2d">
      <div className="viewer-2d__head">
        <div>
          <strong>Modo esquema 2D</strong>
          <p>
            O 3D não pôde ser carregado neste navegador. Este esquema ilustrativo permite continuar
            explorando as peças e sistemas; as medidas e posições são simplificadas.
          </p>
        </div>
        <button type="button" className="viewer-error__retry" onClick={onRetry}>
          Tentar 3D novamente
        </button>
      </div>
      {sceneMode === "vehicle" ? (
        <VehicleSchematic
          viewerProfile={viewerProfile}
          selectedSystemId={selectedSystemId}
          onSelectSystem={onSelectSystem}
        />
      ) : (
        <EngineSchematic
          parts={parts}
          viewerProfile={viewerProfile}
          selectedPartId={selectedPartId}
          onSelectPart={onSelectPart}
          explode={explode}
          showLabels={showLabels}
          focusPartIds={focusPartIds}
        />
      )}
    </div>
  );
}
