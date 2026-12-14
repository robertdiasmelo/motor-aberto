import type { Part } from "@motor-aberto/schema";
import { CameraControls, Edges, Grid, Html } from "@react-three/drei";
import { Canvas, type ThreeEvent, useThree } from "@react-three/fiber";
import type { ReactNode } from "react";
import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { CatmullRomCurve3, Vector3 } from "three";
import { explodePosition, type Vec3 } from "./explode.js";
import { type MeshSpec, PART_VIEWS, type PartView } from "./partViews.js";

export type CameraPreset = "threeQuarter" | "front" | "side" | "top";

export type EngineViewerProps = {
  parts: Part[];
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  explode: number;
  showLabels: boolean;
  transparent: boolean;
  cameraPreset: CameraPreset;
  focusPartIds?: ReadonlySet<string> | null;
};

declare global {
  interface Window {
    __motorAberto?: {
      selectPart: (partId: string | null) => void;
      getState: () => {
        selectedPartId: string | null;
        explode: number;
        showLabels: boolean;
        transparent: boolean;
        camera: CameraPreset;
      };
    };
  }
}

const CAMERA_POSITIONS: Record<CameraPreset, Vec3> = {
  threeQuarter: [2.6, 1.8, 2.7],
  front: [-3.4, 1.1, 0.01],
  side: [0.01, 1.1, 3.8],
  top: [0.01, 4.2, 0.01],
};

const CAMERA_TARGET: Vec3 = [0, 0.3, 0];

type ViewerErrorBoundaryProps = { children: ReactNode };
type ViewerErrorBoundaryState = { hasError: boolean };

class ViewerErrorBoundary extends Component<ViewerErrorBoundaryProps, ViewerErrorBoundaryState> {
  override state: ViewerErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true };
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="viewer-error" role="alert">
          <strong>Não foi possível iniciar o 3D.</strong>
          <p>Seu navegador pode não ter WebGL disponível. Use o catálogo por enquanto.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const controls = useRef<CameraControls>(null);
  const initialized = useRef(false);
  const { camera } = useThree();

  useEffect(() => {
    const [x, y, z] = CAMERA_POSITIONS[preset];

    if (!initialized.current) {
      camera.position.set(x, y, z);
      camera.lookAt(CAMERA_TARGET[0], CAMERA_TARGET[1], CAMERA_TARGET[2]);
      camera.updateProjectionMatrix();
      initialized.current = true;
    }

    void controls.current?.setLookAt(
      x,
      y,
      z,
      CAMERA_TARGET[0],
      CAMERA_TARGET[1],
      CAMERA_TARGET[2],
      true,
    );
  }, [preset, camera]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.25}
      minDistance={1.3}
      maxDistance={10}
    />
  );
}

type MaterialProps = {
  color: string;
  metalness: number;
  roughness: number;
  opacity: number;
  emissive: string;
  emissiveIntensity: number;
  edgeColor: string;
};

type PartMeshProps = MaterialProps & { mesh: MeshSpec };
type TubeMeshProps = MaterialProps & { mesh: Extract<MeshSpec, { type: "tube" }> };

function TubeMesh({
  mesh,
  color,
  metalness,
  roughness,
  opacity,
  emissive,
  emissiveIntensity,
  edgeColor,
}: TubeMeshProps) {
  const curve = useMemo(
    () =>
      new CatmullRomCurve3(
        mesh.points.map((point) => new Vector3(...point)),
        mesh.closed ?? false,
        "catmullrom",
        0.5,
      ),
    [mesh],
  );

  return (
    <mesh castShadow receiveShadow>
      <tubeGeometry args={[curve, 64, mesh.radius, 6, mesh.closed ?? false]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity > 0.5}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
      <Edges threshold={20} color={edgeColor} />
    </mesh>
  );
}

function PartMesh({ mesh, ...material }: PartMeshProps) {
  if (mesh.type === "tube") {
    return <TubeMesh mesh={mesh} {...material} />;
  }

  const position: Vec3 = mesh.position ?? [0, 0, 0];
  const rotation: Vec3 = "rotation" in mesh ? (mesh.rotation ?? [0, 0, 0]) : [0, 0, 0];

  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      {mesh.type === "box" ? <boxGeometry args={mesh.size} /> : null}
      {mesh.type === "cylinder" ? (
        <cylinderGeometry
          args={[mesh.radiusTop, mesh.radiusBottom, mesh.height, mesh.segments ?? 24]}
        />
      ) : null}
      {mesh.type === "torus" ? <torusGeometry args={[mesh.radius, mesh.tube, 16, 48]} /> : null}
      {mesh.type === "sphere" ? <sphereGeometry args={[mesh.radius, 24, 16]} /> : null}
      <meshStandardMaterial
        color={material.color}
        metalness={material.metalness}
        roughness={material.roughness}
        transparent={material.opacity < 1}
        opacity={material.opacity}
        depthWrite={material.opacity > 0.5}
        emissive={material.emissive}
        emissiveIntensity={material.emissiveIntensity}
      />
      <Edges threshold={20} color={material.edgeColor} />
    </mesh>
  );
}

function meshKey(partId: string, mesh: MeshSpec): string {
  const position = "position" in mesh && mesh.position ? mesh.position.join(",") : "0,0,0";
  const shape =
    mesh.type === "box"
      ? mesh.size.join(",")
      : mesh.type === "cylinder"
        ? `${mesh.radiusTop},${mesh.radiusBottom},${mesh.height}`
        : mesh.type === "torus"
          ? `${mesh.radius},${mesh.tube}`
          : mesh.type === "tube"
            ? `${mesh.radius},${mesh.points.length}`
            : String(mesh.radius);

  return `${partId}-${mesh.type}-${position}-${shape}`;
}

type PartGroupProps = {
  view: PartView;
  name: string;
  explode: number;
  selected: boolean;
  focused: boolean;
  dimmed: boolean;
  transparentMode: boolean;
  showLabels: boolean;
  onSelect: (partId: string) => void;
};

function PartGroup({
  view,
  name,
  explode,
  selected,
  focused,
  dimmed,
  transparentMode,
  showLabels,
  onSelect,
}: PartGroupProps) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const position = explodePosition(view.position, view.explode, explode);
  const external = !view.internal;
  const baseOpacity = transparentMode && external ? (selected ? 0.45 : 0.18) : 1;
  const opacity = dimmed && !selected && !hovered ? 0.08 : baseOpacity;
  const isFocused = focused && !selected && !hovered && !dimmed;
  const emissive = selected ? "#d93a2f" : hovered ? "#f0b35a" : isFocused ? "#5a1f18" : "#000000";
  const emissiveIntensity = selected ? 0.4 : hovered ? 0.15 : isFocused ? 0.18 : 0;
  const edgeColor = selected ? "#f0b35a" : hovered ? "#d93a2f" : isFocused ? "#d93a2f" : "#161616";
  const labelVisible = !dimmed && (showLabels || selected || hovered);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: grupo 3D do React Three Fiber, não um elemento DOM
    <group
      position={position}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect(view.partId);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {view.meshes.map((mesh) => (
        <PartMesh
          key={meshKey(view.partId, mesh)}
          mesh={mesh}
          color={view.color}
          metalness={view.metalness ?? 0.5}
          roughness={view.roughness ?? 0.5}
          opacity={opacity}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          edgeColor={edgeColor}
        />
      ))}

      {labelVisible ? (
        <Html
          position={view.labelOffset ?? [0, 0.4, 0]}
          center
          distanceFactor={7}
          style={{ pointerEvents: "none" }}
          zIndexRange={[20, 0]}
        >
          <span
            className={`viewer-label ${selected ? "is-selected" : ""} ${isFocused ? "is-focused" : ""}`}
          >
            {name}
          </span>
        </Html>
      ) : null}
    </group>
  );
}

function EngineModel({
  parts,
  selectedPartId,
  onSelectPart,
  explode,
  showLabels,
  transparent,
  focusPartIds,
}: Omit<EngineViewerProps, "cameraPreset">) {
  const partsById = useMemo(() => new Map(parts.map((part) => [part.id, part])), [parts]);

  return (
    <group>
      {PART_VIEWS.map((view) => {
        if (view.internal && !transparent) {
          return null;
        }

        const part = partsById.get(view.partId);
        if (!part) {
          return null;
        }

        return (
          <PartGroup
            key={view.partId}
            view={view}
            name={part.name}
            explode={explode}
            selected={selectedPartId === view.partId}
            focused={focusPartIds ? focusPartIds.has(view.partId) : false}
            dimmed={focusPartIds ? !focusPartIds.has(view.partId) : false}
            transparentMode={transparent}
            showLabels={showLabels}
            onSelect={onSelectPart}
          />
        );
      })}
    </group>
  );
}

export default function EngineViewer({
  parts,
  selectedPartId,
  onSelectPart,
  explode,
  showLabels,
  transparent,
  cameraPreset,
  focusPartIds = null,
}: EngineViewerProps) {
  useEffect(() => {
    window.__motorAberto = {
      selectPart: onSelectPart,
      getState: () => ({
        selectedPartId,
        explode,
        showLabels,
        transparent,
        camera: cameraPreset,
      }),
    };

    return () => {
      delete window.__motorAberto;
    };
  }, [onSelectPart, selectedPartId, explode, showLabels, transparent, cameraPreset]);

  return (
    <div className="viewer-canvas" data-testid="viewer-canvas">
      <ViewerErrorBoundary>
        <Canvas
          shadows="percentage"
          dpr={[1, 1.75]}
          camera={{ position: CAMERA_POSITIONS.threeQuarter, fov: 38, near: 0.1, far: 60 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          performance={{ min: 0.5 }}
          onPointerMissed={() => onSelectPart(null)}
        >
          <color attach="background" args={["#0c0c0c"]} />
          <fog attach="fog" args={["#0c0c0c", 7, 18]} />

          <ambientLight intensity={0.35} />
          <hemisphereLight args={["#f4efe6", "#1c1c1c", 0.7]} />
          <directionalLight
            position={[4, 6, 3]}
            intensity={2.2}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-4, 2, -4]} intensity={1} color="#f0b35a" />
          <pointLight position={[0, -2, 0]} intensity={0.4} color="#d93a2f" />

          <Suspense fallback={null}>
            <EngineModel
              parts={parts}
              selectedPartId={selectedPartId}
              onSelectPart={onSelectPart}
              explode={explode}
              showLabels={showLabels}
              transparent={transparent}
              focusPartIds={focusPartIds}
            />
          </Suspense>

          <Grid
            position={[0, -1.05, 0]}
            args={[10, 10]}
            cellSize={0.2}
            cellThickness={0.6}
            cellColor="#242424"
            sectionSize={1}
            sectionThickness={1}
            sectionColor="#3a3a3a"
            fadeDistance={9}
            fadeStrength={1}
            infiniteGrid
          />

          <CameraRig preset={cameraPreset} />
        </Canvas>
      </ViewerErrorBoundary>
    </div>
  );
}
