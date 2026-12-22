import type { Part } from "@motor-aberto/schema";
import { Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import {
  type ComponentRef,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ACESFilmicToneMapping, Box3, type Camera, Spherical, Vector3 } from "three";
import { prepareEngineModel } from "./engineModel.js";
import { PART_PREVIEW_ALIAS_BY_ID } from "./partModels.js";
import { SCENE_PART_MODEL_BY_ID, type ScenePartModel } from "./scenePartModels.js";
import { prepareUnderbodyPartModel } from "./underbodyModel.js";
import type { VehicleViewerProfile } from "./vehicleProfiles.js";
import {
  readViewerQualityPreference,
  VIEWER_QUALITY_EVENT,
  type ViewerQualityPreference,
} from "./viewerPreferences.js";
import { initialViewerTier, VIEWER_QUALITY_PROFILES } from "./viewerQuality.js";

type OrbitControlsImpl = ComponentRef<typeof OrbitControls>;

const CAMERA_HOME = new Vector3(1.55, 1.55, 3.95);
const MIN_DISTANCE = 2.1;
const MAX_DISTANCE = 8;
const PREVIEW_FILL = 2.2;

type PreviewFit = {
  center: Vector3;
  scale: number;
};

function fitFromBounds(box: Box3): PreviewFit {
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  return { center, scale: PREVIEW_FILL / maxDim };
}

function fitObject(object: import("three").Object3D): PreviewFit {
  object.updateMatrixWorld(true);
  return fitFromBounds(new Box3().setFromObject(object));
}

function PreviewLights() {
  return (
    <>
      <ambientLight intensity={0.32} />
      <hemisphereLight args={["#eef2f7", "#15181c", 0.42]} />
      <directionalLight position={[4, 6, 4]} intensity={3.35} color="#fff6ea" />
      <directionalLight position={[-4, 2, -3]} intensity={1.8} color="#f3c58c" />
      <directionalLight position={[0, -3, 3]} intensity={1.1} color="#bfd7ff" />
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.3}
          color="#fffaf2"
          position={[4, 5, 4]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#f4f7ff"
          position={[-5, 3, -3]}
          scale={[5, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffe7cc"
          position={[5, 2, -2]}
          scale={[0.5, 4, 1]}
        />
        <Lightformer form="ring" intensity={1.1} color="#c9d9ff" position={[0, -2, 3]} scale={3} />
      </Environment>
    </>
  );
}

function EnginePartMesh({
  partId,
  viewerProfile,
}: {
  partId: string;
  viewerProfile: VehicleViewerProfile;
}) {
  const basePartId = PART_PREVIEW_ALIAS_BY_ID.get(partId);
  const model =
    viewerProfile.partModelsById.get(partId) ??
    (basePartId ? viewerProfile.partModelsById.get(basePartId) : undefined);
  const { scene } = useGLTF(viewerProfile.engineModelUrl);
  const prepared = useMemo(() => {
    if (!model) {
      return null;
    }
    const map = new Map([[partId, model]]);
    const parts = prepareEngineModel(scene, map);
    const entry = parts.get(partId);
    if (!entry) {
      return null;
    }
    return { object: entry.object, materials: entry.materials, fit: fitObject(entry.object) };
  }, [model, partId, scene]);

  useEffect(() => {
    return () => {
      for (const material of prepared?.materials ?? []) {
        material.dispose();
      }
    };
  }, [prepared]);

  if (!prepared) {
    return null;
  }
  const { object, fit } = prepared;
  return (
    <group
      position={[-fit.center.x * fit.scale, -fit.center.y * fit.scale, -fit.center.z * fit.scale]}
      scale={fit.scale}
    >
      <primitive object={object} />
    </group>
  );
}

type PreviewSource = { kind: "engine-part" } | { kind: "underbody-part"; model: ScenePartModel };

function previewSource(partId: string, viewerProfile: VehicleViewerProfile): PreviewSource {
  const aliasBase = PART_PREVIEW_ALIAS_BY_ID.get(partId);
  if (
    viewerProfile.partModelsById.has(partId) ||
    (aliasBase !== undefined && viewerProfile.partModelsById.has(aliasBase))
  ) {
    return { kind: "engine-part" };
  }
  const model = SCENE_PART_MODEL_BY_ID.get(partId);
  if (model) {
    return { kind: "underbody-part", model };
  }
  throw new Error(`Prévia 3D ausente para a peça ${partId}`);
}

function ScenePartMesh({ model }: { model: ScenePartModel }) {
  const { scene } = useGLTF(model.url);
  const prepared = useMemo(() => {
    const entry = prepareUnderbodyPartModel(scene, {
      nodeName: model.nodeName,
      nodePrefixes: model.nodePrefixes,
      nodeExcludes: model.nodeExcludes,
    });
    if (!entry) {
      return null;
    }
    if (model.rotation) {
      entry.object.rotation.set(model.rotation[0], model.rotation[1], model.rotation[2]);
    }
    return { object: entry.object, materials: entry.materials, fit: fitObject(entry.object) };
  }, [scene, model]);

  useEffect(() => {
    return () => {
      for (const material of prepared?.materials ?? []) {
        material.dispose();
      }
    };
  }, [prepared]);

  if (!prepared) {
    throw new Error(
      `Malha 3D da peça ausente no GLB de cena: ${model.nodeName ?? model.nodePrefixes?.join(", ")}`,
    );
  }
  const { object, fit } = prepared;
  return (
    <group
      position={[-fit.center.x * fit.scale, -fit.center.y * fit.scale, -fit.center.z * fit.scale]}
      scale={fit.scale}
    >
      <primitive object={object} />
    </group>
  );
}

type PreviewSceneProps = {
  part: Part;
  viewerProfile: VehicleViewerProfile;
  resetTick: number;
  controlsRef: { current: OrbitControlsImpl | null };
  invalidateRef: { current: () => void };
};

function PreviewScene({
  part,
  viewerProfile,
  resetTick,
  controlsRef,
  invalidateRef,
}: PreviewSceneProps) {
  const { camera, invalidate } = useThree();
  invalidateRef.current = invalidate;

  // biome-ignore lint/correctness/useExhaustiveDependencies: resetTick e part.id reposicionam a câmera
  useEffect(() => {
    camera.position.copy(CAMERA_HOME);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    } else {
      (camera as Camera).lookAt(0, 0, 0);
    }
    invalidate();
  }, [part.id, resetTick, camera, controlsRef, invalidate]);

  const source = previewSource(part.id, viewerProfile);
  return (
    <>
      <PreviewLights />
      {source.kind === "engine-part" ? (
        <EnginePartMesh partId={part.id} viewerProfile={viewerProfile} />
      ) : (
        <ScenePartMesh model={source.model} />
      )}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping={false}
        enableZoom
        rotateSpeed={0.9}
        zoomSpeed={0.8}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
        onChange={() => invalidate()}
      />
    </>
  );
}

export default function PartPreview3D({
  part,
  viewerProfile,
}: {
  part: Part;
  viewerProfile: VehicleViewerProfile;
}) {
  const [qualityPreference, setQualityPreference] = useState<ViewerQualityPreference>(() =>
    readViewerQualityPreference(),
  );
  const previewTier =
    qualityPreference === "auto"
      ? typeof window === "undefined"
        ? "high"
        : initialViewerTier({
            compact: window.innerWidth < 600,
            coarsePointer: window.matchMedia("(pointer: coarse)").matches,
          })
      : qualityPreference;

  useEffect(() => {
    const syncPreference = () => setQualityPreference(readViewerQualityPreference());
    window.addEventListener(VIEWER_QUALITY_EVENT, syncPreference);
    window.addEventListener("storage", syncPreference);
    return () => {
      window.removeEventListener(VIEWER_QUALITY_EVENT, syncPreference);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);
  const [resetTick, setResetTick] = useState(0);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const invalidateRef = useRef<() => void>(() => {});
  const sourceKind = previewSource(part.id, viewerProfile).kind;

  const rotateBy = (azimuthDelta: number, elevationDelta: number) => {
    const controls = controlsRef.current;
    if (!controls) {
      return;
    }
    const offset = controls.object.position.clone().sub(controls.target);
    const spherical = new Spherical().setFromVector3(offset);
    spherical.theta += azimuthDelta;
    spherical.phi = Math.min(Math.PI - 0.12, Math.max(0.12, spherical.phi + elevationDelta));
    controls.object.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    controls.update();
    invalidateRef.current();
  };

  const zoomBy = (factor: number) => {
    const controls = controlsRef.current;
    if (!controls) {
      return;
    }
    const offset = controls.object.position.clone().sub(controls.target);
    const distance = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, offset.length() * factor));
    offset.setLength(distance);
    controls.object.position.copy(controls.target).add(offset);
    controls.update();
    invalidateRef.current();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.12 : 0.28;
    switch (event.key) {
      case "ArrowLeft":
        rotateBy(-step, 0);
        break;
      case "ArrowRight":
        rotateBy(step, 0);
        break;
      case "ArrowUp":
        rotateBy(0, -step * 0.65);
        break;
      case "ArrowDown":
        rotateBy(0, step * 0.65);
        break;
      case "+":
      case "=":
        zoomBy(0.88);
        break;
      case "-":
      case "_":
        zoomBy(1.14);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <section
      className="part-preview"
      data-testid="part-preview-3d"
      data-preview-kind={sourceKind}
      data-preview-tier={previewTier}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: cena 3D interativa com controles de câmera por teclado
      tabIndex={0}
      aria-label={`Modelo 3D interativo de ${part.name}. Arraste para girar em todos os ângulos, use a roda ou pinça para aproximar; no teclado, setas giram e +/− aproximam.`}
      onKeyDown={handleKeyDown}
    >
      <Canvas
        dpr={VIEWER_QUALITY_PROFILES[previewTier].dpr}
        frameloop="demand"
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: CAMERA_HOME.toArray(), fov: 35, near: 0.05, far: 40 }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <PreviewScene
          part={part}
          viewerProfile={viewerProfile}
          resetTick={resetTick}
          controlsRef={controlsRef}
          invalidateRef={invalidateRef}
        />
      </Canvas>
      <div className="part-preview__hud">
        <span className="part-preview__hint">Arraste para girar · roda/pinça: zoom</span>
        <button
          type="button"
          className="part-preview__reset"
          onClick={() => setResetTick((current) => current + 1)}
          title="Voltar o modelo para o ângulo inicial"
        >
          Centralizar
        </button>
      </div>
    </section>
  );
}
