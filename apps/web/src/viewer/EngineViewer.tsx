import type { Part } from "@motor-aberto/schema";
import {
  AdaptiveDpr,
  CameraControls,
  ContactShadows,
  Edges,
  Environment,
  Grid,
  Html,
  Lightformer,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode, RefObject } from "react";
import {
  Component,
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ACESFilmicToneMapping, Color, Vector2, Vector3 } from "three";
import { recordDiagnostic } from "../diagnostics.js";
import {
  applyEnginePartMaterials,
  type EnginePartModel,
  prepareEngineModel,
} from "./engineModel.js";
import { explodePosition, type Vec3 } from "./explode.js";
import { getPartGeometry } from "./meshGeometry.js";
import type { PartView } from "./partViews.js";
import VehicleBlockout from "./VehicleBlockout.js";
import Viewer2DFallback from "./Viewer2DFallback.js";
import { VEHICLE_FOCUS_VIEWS, type VehicleFocusView } from "./vehicleExplode.js";
import type { VehicleViewerProfile } from "./vehicleProfiles.js";
import {
  readViewerQualityPreference,
  VIEWER_QUALITY_EVENT,
  type ViewerQualityPreference,
} from "./viewerPreferences.js";
import {
  createFpsSample,
  initialViewerTier,
  nextQualityTier,
  recordFpsFrame,
  shouldDegradeForFps,
  VIEWER_QUALITY_PROFILES,
  type ViewerQualityProfile,
  type ViewerQualityTier,
} from "./viewerQuality.js";

export type CameraPreset = "threeQuarter" | "front" | "rear" | "side" | "top" | "under";
export type ViewerScene = "system" | "vehicle";

export type EngineViewerProps = {
  parts: Part[];
  viewerProfile: VehicleViewerProfile;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  explode: number;
  showLabels: boolean;
  showExplodedLabels?: boolean;
  transparent: boolean;
  cameraPreset: CameraPreset;
  focusPartIds?: ReadonlySet<string> | null;
  sceneMode?: ViewerScene;
  selectedSystemId?: string | null;
  onSelectSystem?: (systemId: string | null) => void;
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
        scene: ViewerScene;
        selectedSystemId: string | null;
        cameraPosition: number[] | null;
        qualityTier: ViewerQualityTier;
        qualityPreference: ViewerQualityPreference;
        fps: number | null;
        canvasWidth: number | null;
        canvasHeight: number | null;
        canvasCssWidth: number | null;
        canvasCssHeight: number | null;
        pixelRatio: number | null;
      };
    };
  }
}

type SceneCameraConfig = {
  positions: Record<CameraPreset, Vec3>;
  target: Vec3;
  minDistance: number;
  maxDistance: number;
  floorY: number;
  gridSize: number;
  fadeDistance: number;
  fogNear: number;
  fogFar: number;
};

const SCENE_CAMERAS: Record<ViewerScene, SceneCameraConfig> = {
  system: {
    positions: {
      threeQuarter: [-2.72, 2.0, 3.16],
      front: [-4.0, 1.35, 0.01],
      rear: [3.7, 1.55, 2.9],
      side: [0.01, 1.35, 4.35],
      top: [0.01, 4.9, 0.45],
      under: [0.01, -1.6, 3.8],
    },
    target: [0, 0.36, 0],
    minDistance: 1.3,
    maxDistance: 10,
    floorY: -1.045,
    gridSize: 10,
    fadeDistance: 9,
    fogNear: 8,
    fogFar: 20,
  },
  vehicle: {
    positions: {
      threeQuarter: [-4.6, 2.6, 5.0],
      front: [-6.8, 1.8, 0.01],
      rear: [4.7, 2.35, 4.8],
      side: [0.01, 1.8, 6.9],
      top: [0.01, 7.6, 0.01],
      under: [3.4, -2.9, 4.1],
    },
    target: [0, -0.08, 0],
    minDistance: 2.5,
    maxDistance: 18,
    floorY: -0.95,
    gridSize: 18,
    fadeDistance: 17,
    fogNear: 10,
    fogFar: 26,
  },
};

type ViewerErrorBoundaryProps = {
  children: ReactNode;
  onRetry: () => void;
  fallback2d?: ReactNode;
};
type ViewerErrorBoundaryState = { hasError: boolean; show2d: boolean };

class ViewerErrorBoundary extends Component<ViewerErrorBoundaryProps, ViewerErrorBoundaryState> {
  override state: ViewerErrorBoundaryState = { hasError: false, show2d: false };

  static getDerivedStateFromError(): ViewerErrorBoundaryState {
    return { hasError: true, show2d: false };
  }

  override componentDidCatch(error: Error): void {
    recordDiagnostic("render", "ViewerErrorBoundary", error);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.state.show2d && this.props.fallback2d) {
        return this.props.fallback2d;
      }
      return (
        <div className="viewer-error" role="alert" data-testid="viewer-error">
          <strong>Não foi possível carregar o 3D.</strong>
          <p>
            Verifique sua conexão ou se o navegador tem WebGL. Você pode continuar usando o
            catálogo, os procedimentos e o quiz — ou abrir um esquema 2D simplificado.
          </p>
          <div className="viewer-error__actions">
            <button type="button" className="viewer-error__retry" onClick={this.props.onRetry}>
              Tentar novamente
            </button>
            {this.props.fallback2d ? (
              <button
                type="button"
                className="viewer-error__retry"
                onClick={() => this.setState({ show2d: true })}
              >
                Abrir esquema 2D
              </button>
            ) : null}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function SceneLoadingFallback({
  onLoadingChange,
}: {
  onLoadingChange: (loading: boolean) => void;
}) {
  useEffect(() => {
    onLoadingChange(true);
    return () => onLoadingChange(false);
  }, [onLoadingChange]);

  return null;
}

function clearViewerModelCache(viewerProfile: VehicleViewerProfile): void {
  const urls = new Set<string>([
    viewerProfile.engineModelUrl,
    viewerProfile.vehicleScene.vehicleModelUrl,
    viewerProfile.vehicleScene.underbodyModelUrl,
  ]);
  if (viewerProfile.vehicleScene.detailsModelUrl) {
    urls.add(viewerProfile.vehicleScene.detailsModelUrl);
  }
  if (viewerProfile.vehicleScene.wheelsModelUrl) {
    urls.add(viewerProfile.vehicleScene.wheelsModelUrl);
  }
  for (const url of urls) {
    useGLTF.clear(url);
  }
}

function CameraRig({
  preset,
  sceneMode,
  controlsRef,
  focusView,
}: {
  preset: CameraPreset;
  sceneMode: ViewerScene;
  controlsRef: RefObject<CameraControls | null>;
  focusView: VehicleFocusView | null;
}) {
  const controls = controlsRef;
  const currentScene = useRef<ViewerScene | null>(null);
  const { camera } = useThree();
  const { profile } = useViewerQuality();
  const config = SCENE_CAMERAS[sceneMode];

  useEffect(() => {
    const [baseX, baseY, baseZ] = config.positions[preset];
    const [baseTargetX, baseTargetY, baseTargetZ] = config.target;
    const sceneChanged = currentScene.current !== sceneMode;
    const currentControls = controlsRef.current;

    let x = baseX;
    let y = baseY;
    let z = baseZ;
    let tx = baseTargetX;
    let ty = baseTargetY;
    let tz = baseTargetZ;

    if (focusView && sceneMode === "vehicle") {
      tx = focusView.target[0];
      ty = focusView.target[1];
      tz = focusView.target[2];
      const direction = focusView.direction
        ? new Vector3(...focusView.direction)
        : new Vector3(baseX - baseTargetX, baseY - baseTargetY, baseZ - baseTargetZ);
      if (direction.lengthSq() < 1e-6) {
        direction.set(-0.6, 0.4, 0.7);
      }
      direction.normalize().multiplyScalar(focusView.distance);
      x = tx + direction.x;
      y = ty + direction.y;
      z = tz + direction.z;
    }

    if (sceneChanged) {
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
      camera.updateProjectionMatrix();
      currentScene.current = sceneMode;
    }

    const immediate = sceneChanged || !profile.smoothCamera;
    void currentControls?.setLookAt(x, y, z, tx, ty, tz, !immediate);
  }, [preset, sceneMode, camera, config, profile.smoothCamera, controlsRef, focusView]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={profile.smoothCamera ? 0.25 : 0}
      minDistance={focusView ? Math.min(config.minDistance, 1.2) : config.minDistance}
      maxDistance={config.maxDistance}
    />
  );
}

type ViewerQualityState = {
  lowPower: boolean;
  tier: ViewerQualityTier;
  profile: ViewerQualityProfile;
};

const ViewerQualityContext = createContext<ViewerQualityState | null>(null);

function ViewerQualityProvider({
  requestedTier,
  onForceTier,
  children,
}: {
  requestedTier: ViewerQualityTier;
  onForceTier: (tier: ViewerQualityTier) => void;
  children: ReactNode;
}) {
  const gl = useThree((state) => state.gl);
  const softwareRenderer = useMemo(() => {
    const context = gl.getContext();
    const extension = context.getExtension("WEBGL_debug_renderer_info");
    const renderer = extension
      ? String(context.getParameter(extension.UNMASKED_RENDERER_WEBGL) ?? "")
      : "";
    return /swiftshader|llvmpipe|software/i.test(renderer);
  }, [gl]);
  const lowPower = softwareRenderer;
  const tier: ViewerQualityTier = lowPower ? "low" : requestedTier;

  useEffect(() => {
    if (lowPower && requestedTier !== "low") {
      onForceTier("low");
    }
  }, [lowPower, requestedTier, onForceTier]);

  const value = useMemo<ViewerQualityState>(
    () => ({
      lowPower,
      tier,
      profile: VIEWER_QUALITY_PROFILES[tier],
    }),
    [lowPower, tier],
  );

  return <ViewerQualityContext.Provider value={value}>{children}</ViewerQualityContext.Provider>;
}

function useViewerQuality(): ViewerQualityState {
  const value = useContext(ViewerQualityContext);
  if (!value) {
    throw new Error("useViewerQuality precisa estar dentro de ViewerQualityProvider.");
  }
  return value;
}

function QualityProbe({
  allowAutoDegrade,
  onDegrade,
  onFps,
}: {
  allowAutoDegrade: boolean;
  onDegrade: () => void;
  onFps: (fps: number) => void;
}) {
  const { tier } = useViewerQuality();
  const probe = useRef(createFpsSample());

  useFrame((_state, delta) => {
    const fps = recordFpsFrame(probe.current, delta);
    if (fps === null) {
      return;
    }
    onFps(fps);
    if (allowAutoDegrade && tier !== "low" && shouldDegradeForFps(fps)) {
      onDegrade();
    }
  });

  return null;
}

function initialTierForPreference(preference: ViewerQualityPreference): ViewerQualityTier {
  if (preference !== "auto") {
    return preference;
  }
  if (typeof window === "undefined") {
    return "high";
  }
  return initialViewerTier({
    compact: window.innerWidth < 600,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  });
}

function ViewerAdaptiveDpr() {
  const { profile } = useViewerQuality();
  if (!profile.adaptiveDpr) {
    return null;
  }
  return <AdaptiveDpr pixelated={false} />;
}

function ViewerEffects({ sceneMode }: { sceneMode: ViewerScene }) {
  const { profile } = useViewerQuality();
  const system = sceneMode === "system";

  return (
    <EffectComposer multisampling={profile.multisampling} enableNormalPass={false}>
      {profile.ambientOcclusion ? (
        <N8AO
          halfRes={profile.ambientOcclusionHalfRes}
          quality={profile.ambientOcclusionQuality}
          aoRadius={system ? 0.28 : 0.18}
          distanceFalloff={system ? 0.85 : 1.05}
          intensity={system ? 3.6 : 2.0}
          denoiseSamples={profile.ambientOcclusionDenoiseSamples}
          denoiseRadius={10}
          color="#07080a"
        />
      ) : null}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

function SceneExposure({ sceneMode }: { sceneMode: ViewerScene }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.toneMappingExposure = sceneMode === "system" ? 1.0 : 1.06;
  }, [gl, sceneMode]);
  return null;
}

function ViewerLighting({
  sceneMode,
  fogNear,
  fogFar,
}: {
  sceneMode: ViewerScene;
  fogNear: number;
  fogFar: number;
}) {
  const { profile } = useViewerQuality();
  const system = sceneMode === "system";
  const background = system ? "#090a0b" : "#0b0c0e";

  return (
    <>
      <color attach="background" args={[background]} />
      <fog attach="fog" args={[background, fogNear, fogFar]} />

      {system ? (
        <>
          <ambientLight intensity={0.035} />
          <hemisphereLight args={["#e2e9f1", "#161310", 0.12]} />
          <directionalLight
            position={[-3.6, 4.9, 1.8]}
            intensity={4.55}
            color="#fff6ea"
            castShadow={profile.directionalShadows}
            shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
            shadow-camera-left={-2.1}
            shadow-camera-right={2.1}
            shadow-camera-top={2.4}
            shadow-camera-bottom={-1.9}
            shadow-camera-near={0.6}
            shadow-camera-far={18}
            shadow-bias={-0.0002}
            shadow-normalBias={0.022}
          />
          <directionalLight position={[3.8, 2.2, 3.0]} intensity={0.72} color="#c7d6ea" />
          <directionalLight position={[1.2, 2.8, -4.6]} intensity={2.55} color="#bfcde4" />
          <directionalLight position={[-4.2, 1.6, -2.8]} intensity={1.35} color="#ffd0a0" />
          <directionalLight position={[0.2, -2.2, 2.8]} intensity={0.16} color="#bfc9d8" />
          <pointLight position={[0.3, -1.9, 0.4]} intensity={0.1} color="#d93a2f" />
          <Environment resolution={profile.environmentResolution} frames={1}>
            <Lightformer
              form="rect"
              intensity={9.4}
              color="#fff4e6"
              position={[-3.4, 4.5, 2.2]}
              scale={[3.0, 2.0, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#d2ddee"
              position={[3.6, 2.8, 2.6]}
              scale={[1.6, 3.2, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#cfe0ff"
              position={[-2.8, 2.4, -4.0]}
              scale={[1.4, 3.0, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.7}
              color="#ffd6aa"
              position={[2.8, 1.2, 3.6]}
              scale={[1.6, 2.2, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              color="#f5f7fb"
              position={[0, 5.5, 0.5]}
              scale={[2.2, 0.9, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={5.8}
              color="#e8f0ff"
              position={[-3.9, 2.6, -1.4]}
              scale={[0.42, 3.4, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={4.2}
              color="#fff0dc"
              position={[3.8, 3.0, -1.6]}
              scale={[0.38, 3.0, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#ffd9b8"
              position={[0.6, 0.7, 4.6]}
              scale={[2.6, 0.34, 1]}
              target={[0, 0.3, 0]}
            />
            <Lightformer
              form="ring"
              intensity={0.55}
              color="#b8c4d6"
              position={[0, -2.5, 2.4]}
              scale={2.2}
              target={[0, 0, 0]}
            />
          </Environment>
        </>
      ) : (
        <>
          <ambientLight intensity={0.2} />
          <hemisphereLight args={["#eef2f7", "#151516", 0.46]} />
          <directionalLight
            position={[4.5, 6, 3.5]}
            intensity={2.9}
            color="#fff8ef"
            castShadow={false}
            shadow-mapSize={[profile.shadowMapSize, profile.shadowMapSize]}
            shadow-camera-left={-2.1}
            shadow-camera-right={2.1}
            shadow-camera-top={2.4}
            shadow-camera-bottom={-1.9}
            shadow-camera-near={0.6}
            shadow-camera-far={18}
            shadow-bias={-0.0005}
            shadow-normalBias={0.018}
          />
          <directionalLight position={[-4, 2.5, -4]} intensity={1.25} color="#f3c58c" />
          <directionalLight position={[0, 4, -5]} intensity={0.95} color="#86b0ff" />
          <directionalLight position={[1.2, -3.2, 2.2]} intensity={1.6} color="#eef3fa" />
          <directionalLight position={[-1.8, -2.4, -2.4]} intensity={0.9} color="#dce5ef" />
          <pointLight position={[0, -2, 0]} intensity={0.12} color="#d93a2f" />

          <Environment resolution={profile.environmentResolution} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.9}
              color="#fffaf2"
              position={[4, 5, 4]}
              scale={[6, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#f7f8ff"
              position={[0, 7, 0]}
              scale={[8, 3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#ffe0ba"
              position={[-5, 2.5, -3]}
              scale={[4, 3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#c9d9ff"
              position={[0, 3, -6]}
              scale={[7, 2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3.4}
              color="#e7efff"
              position={[-6.5, 3.2, -1.5]}
              scale={[0.5, 4.4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#ffe7cc"
              position={[6.2, 3.8, 1.6]}
              scale={[0.45, 4.0, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.1}
              color="#c9d9ff"
              position={[0, -2, 3]}
              scale={3}
            />
          </Environment>
        </>
      )}
    </>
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
  showEdges: boolean;
};

const BACKDROP_VERTEX = /* glsl */ `
varying vec2 vBackdropUv;
void main() {
  vBackdropUv = uv;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

const BACKDROP_FRAGMENT = /* glsl */ `
varying vec2 vBackdropUv;
uniform vec2 uBackdropResolution;
uniform vec3 uBackdropGlow;
void main() {
  vec2 aspect = vec2(uBackdropResolution.x / max(uBackdropResolution.y, 1.0), 1.0);
  vec2 p = (vBackdropUv - vec2(0.5, 0.56)) * aspect;
  float glow = exp(-dot(p, p) * 3.2);
  float top = smoothstep(0.0, 1.0, vBackdropUv.y);
  vec3 base = mix(vec3(0.008, 0.010, 0.013), uBackdropGlow, glow * 0.9 + top * 0.08);
  float vignette = smoothstep(1.05, 0.3, length((vBackdropUv - 0.5) * aspect));
  base *= mix(0.5, 1.0, vignette);
  gl_FragColor = vec4(base, 1.0);
  #include <colorspace_fragment>
}
`;

/**
 * Fundo de estúdio em shader de tela cheia (2 triângulos): gradiente vertical
 * com halo central e vinheta, desenhado atrás de tudo. Traz profundidade de
 * fotografia de produto sem custo de textura nem pós-processamento extra.
 */
function StudioBackdrop({ sceneMode }: { sceneMode: ViewerScene }) {
  const size = useThree((state) => state.size);
  const uniforms = useMemo(
    () => ({
      uBackdropResolution: { value: new Vector2(1, 1) },
      uBackdropGlow: { value: new Color(sceneMode === "system" ? "#1a222c" : "#1c2632") },
    }),
    [sceneMode],
  );
  useEffect(() => {
    uniforms.uBackdropResolution.value.set(size.width, size.height);
  }, [size, uniforms]);
  return (
    <mesh frustumCulled={false} renderOrder={-100} raycast={() => null}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={BACKDROP_VERTEX}
        fragmentShader={BACKDROP_FRAGMENT}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

const FLOOR_VERTEX = /* glsl */ `
varying vec2 vFloorUv;
void main() {
  vFloorUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FLOOR_FRAGMENT = /* glsl */ `
varying vec2 vFloorUv;
uniform vec3 uFloorCenter;
uniform vec3 uFloorEdge;
void main() {
  float d = clamp(length(vFloorUv - 0.5) * 2.0, 0.0, 1.0);
  float pool = pow(1.0 - d, 2.4);
  vec3 color = mix(uFloorEdge, uFloorCenter, pool);
  float alpha = 1.0 - smoothstep(0.72, 1.0, d);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
`;

/**
 * Piscina de luz de estúdio no piso: um único quad com shader radial, sem
 * texturas, que dá volume ao chão e faz a sombra de contato aparecer nos dois
 * modos de cena.
 */
function StudioFloor({ y, sceneMode }: { y: number; sceneMode: ViewerScene }) {
  const uniforms = useMemo(
    () => ({
      uFloorCenter: { value: new Color(sceneMode === "system" ? "#1b2128" : "#1d242c") },
      uFloorEdge: { value: new Color(sceneMode === "system" ? "#090a0b" : "#0b0c0e") },
    }),
    [sceneMode],
  );
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, y, 0]}
      renderOrder={-2}
      raycast={() => null}
    >
      <circleGeometry args={[sceneMode === "vehicle" ? 19 : 12, 64]} />
      <shaderMaterial
        vertexShader={FLOOR_VERTEX}
        fragmentShader={FLOOR_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function SurfaceMaterial({ material }: { material: MaterialProps }) {
  return (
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
  );
}

type PartGroupProps = {
  view: PartView;
  modelPart?: EnginePartModel;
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
  modelPart,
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
  const invalidate = useThree((state) => state.invalidate);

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
  const emissiveIntensity = selected ? 0.16 : hovered ? 0.1 : isFocused ? 0.12 : 0;
  const edgeColor = selected ? "#f0b35a" : hovered ? "#d93a2f" : isFocused ? "#d93a2f" : "#101010";
  const labelVisible = !dimmed && (showLabels || selected || hovered);
  const highlight = selected || hovered || isFocused;

  useEffect(() => {
    if (!modelPart) {
      return;
    }
    applyEnginePartMaterials(modelPart, opacity, emissive, emissiveIntensity);
    invalidate();
  }, [modelPart, opacity, emissive, emissiveIntensity, invalidate]);

  const { buckets } = modelPart ? { buckets: null } : getPartGeometry(view);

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
      {modelPart ? (
        <primitive object={modelPart.object} />
      ) : (
        buckets?.map((bucket) => (
          <mesh key={bucket.key} geometry={bucket.geometry}>
            <SurfaceMaterial
              material={{
                color: bucket.color,
                metalness: bucket.metalness,
                roughness: bucket.roughness,
                opacity,
                emissive,
                emissiveIntensity,
                edgeColor,
                showEdges: highlight,
              }}
            />
            {highlight ? <Edges threshold={26} color={edgeColor} /> : null}
          </mesh>
        ))
      )}

      {labelVisible ? (
        <Html
          position={view.labelOffset ?? [0, 0.4, 0]}
          center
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
  viewerProfile,
  selectedPartId,
  onSelectPart,
  explode,
  showLabels,
  transparent,
  focusPartIds,
}: Omit<EngineViewerProps, "cameraPreset">) {
  const partsById = useMemo(() => new Map(parts.map((part) => [part.id, part])), [parts]);
  const { scene: engineScene } = useGLTF(viewerProfile.engineModelUrl);
  const engineParts = useMemo(
    () => prepareEngineModel(engineScene, viewerProfile.partModelsById),
    [engineScene, viewerProfile],
  );

  return (
    <group>
      {viewerProfile.partViews.map((view) => {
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
            modelPart={engineParts.get(view.partId)}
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
  viewerProfile,
  selectedPartId,
  onSelectPart,
  explode,
  showLabels,
  showExplodedLabels = true,
  transparent,
  cameraPreset,
  focusPartIds = null,
  sceneMode = "system",
  selectedSystemId = null,
  onSelectSystem,
}: EngineViewerProps) {
  const cameraConfig = SCENE_CAMERAS[sceneMode];
  const [scenePending, setScenePending] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [qualityPreference, setQualityPreference] = useState<ViewerQualityPreference>(() =>
    readViewerQualityPreference(),
  );
  const [qualityTier, setQualityTier] = useState<ViewerQualityTier>(() =>
    initialTierForPreference(readViewerQualityPreference()),
  );
  const lastFpsRef = useRef<number | null>(null);
  const cameraControlsRef = useRef<CameraControls>(null);
  const { active: loadingActive, progress } = useProgress();
  const loading = scenePending || loadingActive;
  const progressPercent = Math.max(0, Math.min(100, Math.round(progress)));
  const handleRetry = useCallback(() => {
    clearViewerModelCache(viewerProfile);
    setScenePending(false);
    setRetryKey((current) => current + 1);
  }, [viewerProfile]);

  const focusView = useMemo<VehicleFocusView | null>(() => {
    if (sceneMode !== "vehicle" || !selectedSystemId || explode > 0.02) {
      return null;
    }
    const rawFocus = VEHICLE_FOCUS_VIEWS[selectedSystemId];
    if (!rawFocus) {
      return null;
    }
    return {
      target: [
        rawFocus.target[0],
        rawFocus.target[1] + viewerProfile.vehicleScene.groundOffset,
        rawFocus.target[2],
      ],
      distance: rawFocus.distance,
      direction: rawFocus.direction,
    };
  }, [sceneMode, selectedSystemId, explode, viewerProfile]);

  const handleForceQualityTier = useCallback((tier: ViewerQualityTier) => {
    setQualityTier((current) => (current === tier ? current : tier));
  }, []);

  const handleDegradeQuality = useCallback(() => {
    setQualityTier((current) => nextQualityTier(current) ?? current);
  }, []);

  const handleFpsSample = useCallback((fps: number) => {
    lastFpsRef.current = fps;
  }, []);

  useEffect(() => {
    const syncPreference = () => {
      const nextPreference = readViewerQualityPreference();
      setQualityPreference(nextPreference);
      setQualityTier(initialTierForPreference(nextPreference));
    };
    window.addEventListener(VIEWER_QUALITY_EVENT, syncPreference);
    window.addEventListener("storage", syncPreference);
    return () => {
      window.removeEventListener(VIEWER_QUALITY_EVENT, syncPreference);
      window.removeEventListener("storage", syncPreference);
    };
  }, []);

  const handleViewerKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const controls = cameraControlsRef.current;
    if (!controls) {
      return;
    }
    const rotateStep = event.shiftKey ? 0.12 : 0.28;
    const dollyStep = event.shiftKey ? 0.35 : 0.75;
    switch (event.key) {
      case "ArrowLeft":
        void controls.rotate(-rotateStep, 0, true);
        break;
      case "ArrowRight":
        void controls.rotate(rotateStep, 0, true);
        break;
      case "ArrowUp":
        void controls.rotate(0, -rotateStep * 0.55, true);
        break;
      case "ArrowDown":
        void controls.rotate(0, rotateStep * 0.55, true);
        break;
      case "+":
      case "=":
        void controls.dolly(-dollyStep, true);
        break;
      case "-":
      case "_":
        void controls.dolly(dollyStep, true);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  useEffect(() => {
    window.__motorAberto = {
      selectPart: onSelectPart,
      getState: () => {
        const canvas = document.querySelector<HTMLCanvasElement>(
          '[data-testid="viewer-canvas"] canvas',
        );
        const rect = canvas?.getBoundingClientRect() ?? null;
        return {
          selectedPartId,
          explode,
          showLabels,
          transparent,
          camera: cameraPreset,
          scene: sceneMode,
          selectedSystemId,
          cameraPosition: cameraControlsRef.current?.camera.position.toArray() ?? null,
          qualityTier,
          qualityPreference,
          fps: lastFpsRef.current,
          canvasWidth: canvas?.width ?? null,
          canvasHeight: canvas?.height ?? null,
          canvasCssWidth: rect ? Math.round(rect.width) : null,
          canvasCssHeight: rect ? Math.round(rect.height) : null,
          pixelRatio:
            canvas && rect && rect.width > 0
              ? Number((canvas.width / rect.width).toFixed(2))
              : null,
        };
      },
    };

    return () => {
      delete window.__motorAberto;
    };
  }, [
    onSelectPart,
    selectedPartId,
    explode,
    showLabels,
    transparent,
    cameraPreset,
    sceneMode,
    selectedSystemId,
    qualityTier,
    qualityPreference,
  ]);

  return (
    <section
      className="viewer-canvas"
      data-testid="viewer-canvas"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: cena 3D interativa com controles de câmera por teclado
      tabIndex={0}
      aria-label={`Modelo 3D interativo: ${viewerProfile.detailedSceneLabel}. Use as setas do teclado para girar, + e − para aproximar ou afastar, e os botões da lista para selecionar peças.`}
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown + -"
      aria-busy={loading}
      data-quality-tier={qualityTier}
      data-quality-preference={qualityPreference}
      onKeyDown={handleViewerKeyDown}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse") {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
    >
      {loading ? (
        <div
          className="viewer-loading-overlay"
          role="status"
          aria-live="polite"
          data-testid="viewer-loading-overlay"
        >
          <strong>Carregando modelo 3D…</strong>
          <div className="viewer-loading-overlay__track" aria-hidden="true">
            <span style={{ width: `${loadingActive && progress > 0 ? progressPercent : 8}%` }} />
          </div>
          <span>{loadingActive && progress > 0 ? `${progressPercent}%` : "preparando a cena"}</span>
        </div>
      ) : null}
      <ViewerErrorBoundary
        key={retryKey}
        onRetry={handleRetry}
        fallback2d={
          <Viewer2DFallback
            sceneMode={sceneMode}
            parts={parts}
            viewerProfile={viewerProfile}
            selectedPartId={selectedPartId}
            onSelectPart={onSelectPart}
            selectedSystemId={selectedSystemId}
            onSelectSystem={onSelectSystem}
            explode={explode}
            showLabels={showLabels}
            focusPartIds={focusPartIds}
            cameraPreset={cameraPreset}
            onRetry={handleRetry}
          />
        }
      >
        <Canvas
          shadows="percentage"
          frameloop="demand"
          dpr={VIEWER_QUALITY_PROFILES[qualityTier].dpr}
          camera={{
            position: SCENE_CAMERAS.system.positions.threeQuarter,
            fov: 38,
            near: 0.1,
            far: 60,
          }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          performance={{ min: 0.5 }}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.06;
          }}
          onPointerMissed={() => {
            if (sceneMode === "vehicle") {
              onSelectSystem?.(null);
            } else {
              onSelectPart(null);
            }
          }}
        >
          <ViewerQualityProvider requestedTier={qualityTier} onForceTier={handleForceQualityTier}>
            <QualityProbe
              allowAutoDegrade={qualityPreference === "auto"}
              onDegrade={handleDegradeQuality}
              onFps={handleFpsSample}
            />
            <ViewerLighting
              sceneMode={sceneMode}
              fogNear={cameraConfig.fogNear}
              fogFar={cameraConfig.fogFar}
            />
            <StudioBackdrop sceneMode={sceneMode} />

            <Suspense fallback={<SceneLoadingFallback onLoadingChange={setScenePending} />}>
              {sceneMode === "vehicle" ? (
                <VehicleBlockout
                  viewerProfile={viewerProfile}
                  selectedSystemId={selectedSystemId}
                  onSelectSystem={(systemId) => onSelectSystem?.(systemId)}
                  showLabels={showLabels}
                  showExplodedLabels={showExplodedLabels}
                  explode={explode}
                />
              ) : (
                <EngineModel
                  parts={parts}
                  viewerProfile={viewerProfile}
                  selectedPartId={selectedPartId}
                  onSelectPart={onSelectPart}
                  explode={explode}
                  showLabels={showLabels}
                  transparent={transparent}
                  focusPartIds={focusPartIds}
                />
              )}
            </Suspense>

            {sceneMode === "system" ? (
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, cameraConfig.floorY + 0.001, 0]}
                receiveShadow
              >
                <planeGeometry args={[12, 12]} />
                <shadowMaterial transparent opacity={0.55} color="#000000" />
              </mesh>
            ) : null}

            {!(sceneMode === "vehicle" && cameraPreset === "under") ? (
              <StudioFloor y={cameraConfig.floorY - 0.008} sceneMode={sceneMode} />
            ) : null}

            {!(sceneMode === "vehicle" && cameraPreset === "under") ? (
              <ContactShadows
                key={sceneMode}
                position={[0, cameraConfig.floorY, 0]}
                opacity={sceneMode === "vehicle" ? 0.62 : 0.5}
                scale={sceneMode === "vehicle" ? 11 : 8}
                blur={2.2}
                far={3.2}
                resolution={sceneMode === "vehicle" ? 512 : 256}
                frames={1}
                color="#000000"
              />
            ) : null}

            {!(sceneMode === "vehicle" && cameraPreset === "under") ? (
              <Grid
                position={[0, cameraConfig.floorY - 0.005, 0]}
                args={[cameraConfig.gridSize, cameraConfig.gridSize]}
                cellSize={0.2}
                cellThickness={0.6}
                cellColor="#232426"
                sectionSize={1}
                sectionThickness={1}
                sectionColor="#383a3d"
                fadeDistance={cameraConfig.fadeDistance}
                fadeStrength={1}
                infiniteGrid
              />
            ) : null}

            <SceneExposure sceneMode={sceneMode} />
            <ViewerEffects sceneMode={sceneMode} />
            <ViewerAdaptiveDpr />

            <CameraRig
              preset={cameraPreset}
              sceneMode={sceneMode}
              controlsRef={cameraControlsRef}
              focusView={focusView}
            />
          </ViewerQualityProvider>
        </Canvas>
      </ViewerErrorBoundary>
    </section>
  );
}

export { default as PartPreview3D } from "./PartPreview3D.js";
