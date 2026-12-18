import { Edges, Html, useGLTF } from "@react-three/drei";
import { type ThreeEvent, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Group, Vector3 } from "three";
import { applyEnginePartMaterials, prepareEngineModel } from "./engineModel.js";
import { GOL_AUXILIARY_SYSTEM_MESHES } from "./golAuxiliarySystems.js";
import { prepareGolDetails, prepareGolWheels } from "./golModel.js";
import { getPartGeometry } from "./meshGeometry.js";
import type { PartView } from "./partViews.js";
import {
  applyUnderbodyMaterials,
  prepareUnderbodyModel,
  type UnderbodySystemId,
} from "./underbodyModel.js";
import { vehicleExplodeOffset, vehicleSubExplodeOffset } from "./vehicleExplode.js";
import type { VehicleViewerProfile } from "./vehicleProfiles.js";
import { getVehicleSceneAdapter } from "./vehicleSceneAdapters.js";
import type { VehicleSystem } from "./vehicleSystems.js";

const HIGHLIGHT = "#f0b35a";
const ENGINE_BAY_SYSTEMS = new Set(["cooling", "lubrication", "ignition"]);

type SystemAppearance = {
  opacity: number;
  emissive: string;
  emissiveIntensity: number;
};

function buildSystemViews(systems: readonly VehicleSystem[]): Map<string, PartView> {
  return new Map(
    systems.map((system) => [
      system.id,
      {
        partId: `system.${system.id}`,
        position: [0, 0, 0],
        explode: [0, 0, 0],
        color: "#5f666e",
        metalness: 0.55,
        roughness: 0.48,
        meshes: system.meshes,
      },
    ]),
  );
}

export type VehicleBlockoutProps = {
  viewerProfile: VehicleViewerProfile;
  selectedSystemId: string | null;
  onSelectSystem: (systemId: string | null) => void;
  showLabels: boolean;
  /** Permite esconder todos os rótulos/sublabels na vista explodida do carro. */
  showExplodedLabels?: boolean;
  explode: number;
};

function VehicleEngineModel({
  viewerProfile,
  opacity,
  emissive,
  emissiveIntensity,
}: {
  viewerProfile: VehicleViewerProfile;
  opacity: number;
  emissive: string;
  emissiveIntensity: number;
}) {
  const { scene } = useGLTF(viewerProfile.engineModelUrl);
  const invalidate = useThree((state) => state.invalidate);
  const assembly = useMemo(() => {
    const parts = prepareEngineModel(scene, viewerProfile.partModelsById);
    const group = new Group();
    group.name = `${viewerProfile.vehicleId}-engine`;
    for (const [partId, part] of parts) {
      const model = viewerProfile.partModelsById.get(partId);
      if (!model) {
        continue;
      }
      part.object.position.set(...model.position);
      group.add(part.object);
    }
    return { group, parts };
  }, [scene, viewerProfile]);

  useEffect(() => {
    for (const part of assembly.parts.values()) {
      applyEnginePartMaterials(part, opacity, emissive, emissiveIntensity);
    }
    invalidate();
  }, [assembly, opacity, emissive, emissiveIntensity, invalidate]);

  const { position, scale } = viewerProfile.vehicleScene.enginePlacement;

  return (
    <group position={position} scale={scale}>
      <primitive object={assembly.group} />
    </group>
  );
}

function systemFromEvent(event: ThreeEvent<MouseEvent | PointerEvent>): "body" | "wheels" {
  return event.object.userData.systemId === "wheels" ? "wheels" : "body";
}

function worldOffsetToRootLocal(root: Group, offset: readonly [number, number, number]): Vector3 {
  const local = new Vector3(offset[0], offset[1], offset[2]);
  local.applyQuaternion(root.quaternion.clone().invert());
  const scale = root.scale.x || 1;
  local.divideScalar(scale);
  return local;
}

/**
 * Cena do veículo completo com o GLB real do Gol G2 (licença CC BY 4.0).
 *
 * Três estados de leitura:
 * - sólido: carro fechado; underbody aparece por baixo;
 * - foco: um sistema por vez, isolado, com carroceria fantasma mínima;
 * - explodido: todos os sistemas separados em camadas, com rótulos.
 */
export default function VehicleBlockout({
  viewerProfile,
  selectedSystemId,
  onSelectSystem,
  showLabels,
  showExplodedLabels = true,
  explode,
}: VehicleBlockoutProps) {
  const [hoveredSystemId, setHoveredSystemId] = useState<string | null>(null);
  const sceneProfile = viewerProfile.vehicleScene;
  const adapter = getVehicleSceneAdapter(sceneProfile.adapterId);
  if (!adapter) {
    throw new Error(`Adaptador de cena 3D não encontrado: ${sceneProfile.adapterId}`);
  }
  const systemViews = useMemo(
    () =>
      buildSystemViews(
        sceneProfile.systems.map((system) =>
          system.meshes.length > 0
            ? system
            : { ...system, meshes: GOL_AUXILIARY_SYSTEM_MESHES[system.id] ?? [] },
        ),
      ),
    [sceneProfile],
  );
  const { scene } = useGLTF(sceneProfile.vehicleModelUrl);
  const { scene: detailScene } = useGLTF(
    sceneProfile.detailsModelUrl ?? sceneProfile.vehicleModelUrl,
  );
  const { scene: wheelsScene } = useGLTF(
    sceneProfile.wheelsModelUrl ?? sceneProfile.vehicleModelUrl,
  );
  const model = useMemo(() => {
    const prepared = adapter.prepareVehicleModel(scene);
    if (sceneProfile.detailsModelUrl && detailScene !== scene) {
      prepareGolDetails(detailScene, prepared);
    }
    if (sceneProfile.wheelsModelUrl && wheelsScene !== scene) {
      prepareGolWheels(wheelsScene, prepared);
    }
    return prepared;
  }, [
    adapter,
    detailScene,
    scene,
    sceneProfile.detailsModelUrl,
    sceneProfile.wheelsModelUrl,
    wheelsScene,
  ]);
  const { scene: underbodyScene } = useGLTF(sceneProfile.underbodyModelUrl);
  const underbody = useMemo(() => prepareUnderbodyModel(underbodyScene), [underbodyScene]);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    useGLTF.preload(sceneProfile.vehicleModelUrl);
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [sceneProfile.vehicleModelUrl]);

  const exploded = explode > 0.02;
  const bodySelected = selectedSystemId === "body";
  const wheelsSelected = selectedSystemId === "wheels";
  const hasSelection = selectedSystemId !== null;
  const internalSelected = hasSelection && !bodySelected && !wheelsSelected;
  const isolateMode = hasSelection && !exploded;
  const applyMaterialState = adapter.applyMaterialState;
  const bodyFloorPart = underbody.get("body");

  // Aparência da carroceria e das rodas.
  let bodyOpacity = 1;
  let bodyEmissive = "#000000";
  let bodyEmissiveIntensity = 0;
  if (isolateMode && (internalSelected || wheelsSelected)) {
    bodyOpacity = internalSelected ? 0.055 : 0.09;
  } else if (exploded) {
    if (bodySelected) {
      bodyEmissive = HIGHLIGHT;
      bodyEmissiveIntensity = 0.06;
    } else if (hasSelection) {
      bodyOpacity = 0.32;
    }
    if (!bodySelected && hoveredSystemId === "body") {
      bodyEmissive = HIGHLIGHT;
      bodyEmissiveIntensity = 0.025;
    }
  } else if (!hasSelection && hoveredSystemId === "body") {
    bodyEmissive = HIGHLIGHT;
    bodyEmissiveIntensity = 0.04;
  }

  let wheelsVisible = true;
  let wheelsOpacity = 1;
  let wheelsEmissive = "#000000";
  let wheelsEmissiveIntensity = 0;
  if (isolateMode && internalSelected) {
    wheelsVisible = false;
    wheelsOpacity = 0;
  } else if (wheelsSelected) {
    wheelsEmissive = HIGHLIGHT;
    wheelsEmissiveIntensity = 0.12;
  } else if (exploded) {
    wheelsOpacity = hasSelection ? 0.35 : 1;
    if (hoveredSystemId === "wheels") {
      wheelsEmissive = HIGHLIGHT;
      wheelsEmissiveIntensity = 0.06;
    }
  } else if (!hasSelection && hoveredSystemId === "wheels") {
    wheelsEmissive = HIGHLIGHT;
    wheelsEmissiveIntensity = 0.05;
  }

  useEffect(() => {
    const showSystemDetails = !exploded && !(hasSelection && !bodySelected);
    model.body.traverse((object) => {
      if (object.userData.systemDetail === true) {
        object.visible = showSystemDetails;
      }
    });
    invalidate();
  }, [model, exploded, hasSelection, bodySelected, invalidate]);

  useEffect(() => {
    applyMaterialState(model.body, {
      opacity: bodyOpacity,
      emissive: bodyEmissive,
      emissiveIntensity: bodyEmissiveIntensity,
    });
    applyMaterialState(model.wheels, {
      opacity: wheelsOpacity,
      emissive: wheelsEmissive,
      emissiveIntensity: wheelsEmissiveIntensity,
    });
    invalidate();
  }, [
    model,
    applyMaterialState,
    bodyOpacity,
    bodyEmissive,
    bodyEmissiveIntensity,
    wheelsOpacity,
    wheelsEmissive,
    wheelsEmissiveIntensity,
    invalidate,
  ]);

  useEffect(() => {
    model.root.updateMatrixWorld(true);
    model.body.position.copy(
      worldOffsetToRootLocal(model.root, vehicleExplodeOffset("body", explode)),
    );
    model.wheels.position.copy(
      worldOffsetToRootLocal(model.root, vehicleExplodeOffset("wheels", explode)),
    );
    for (const corner of model.wheelCorners) {
      corner.group.position.copy(
        worldOffsetToRootLocal(model.root, vehicleExplodeOffset(corner.name, explode)),
      );
    }
    model.wheels.visible = wheelsVisible;
    invalidate();
  }, [model, explode, wheelsVisible, invalidate]);

  const underbodyAppearance = useCallback(
    (systemId: string, isUnderbodySystem = true): SystemAppearance | null => {
      if (isolateMode) {
        if (!internalSelected || systemId !== selectedSystemId) {
          return null;
        }
        return { opacity: 1, emissive: HIGHLIGHT, emissiveIntensity: 0.02 };
      }
      if (exploded) {
        const selected = selectedSystemId === systemId;
        const hovered = hoveredSystemId === systemId;
        return {
          opacity: hasSelection && !selected ? 0.36 : 1,
          emissive: selected || hovered ? HIGHLIGHT : "#000000",
          emissiveIntensity: selected ? 0.24 : hovered ? 0.12 : 0,
        };
      }
      if (!isUnderbodySystem || ENGINE_BAY_SYSTEMS.has(systemId)) {
        return null;
      }
      const hovered = hoveredSystemId === systemId;
      return {
        opacity: 1,
        emissive: hovered ? HIGHLIGHT : "#000000",
        emissiveIntensity: hovered ? 0.1 : 0,
      };
    },
    [isolateMode, internalSelected, exploded, hasSelection, selectedSystemId, hoveredSystemId],
  );

  useEffect(() => {
    for (const part of underbody.values()) {
      if (part.systemId === "body") {
        continue;
      }
      const appearance = underbodyAppearance(part.systemId);
      if (!appearance) {
        applyUnderbodyMaterials(part, 0, "#000000", 0);
        continue;
      }
      applyUnderbodyMaterials(
        part,
        appearance.opacity,
        appearance.emissive,
        appearance.emissiveIntensity,
      );
    }
    if (bodyFloorPart) {
      applyUnderbodyMaterials(bodyFloorPart, bodyOpacity, bodyEmissive, bodyEmissiveIntensity);
    }
    invalidate();
  }, [
    underbody,
    bodyFloorPart,
    underbodyAppearance,
    bodyOpacity,
    bodyEmissive,
    bodyEmissiveIntensity,
    invalidate,
  ]);

  useEffect(() => {
    for (const part of underbody.values()) {
      for (const subPart of part.subParts) {
        const offset = vehicleSubExplodeOffset(subPart.id, explode);
        subPart.object.position.set(
          subPart.basePosition[0] + offset[0],
          subPart.basePosition[1] + offset[1],
          subPart.basePosition[2] + offset[2],
        );
      }
    }
    invalidate();
  }, [underbody, explode, invalidate]);

  const labelsAllowed = !exploded || showExplodedLabels;
  const bodyLabelVisible =
    labelsAllowed &&
    (showLabels || bodySelected || hoveredSystemId === "body" || (exploded && !hasSelection));
  const wheelsLabelVisible =
    labelsAllowed &&
    (showLabels || wheelsSelected || hoveredSystemId === "wheels" || (exploded && !hasSelection));
  const bodyLabelOffset = vehicleExplodeOffset("body", explode);
  const wheelsLabelOffset = vehicleExplodeOffset("wheelsLabel", explode);

  return (
    <group position={[0, sceneProfile.groundOffset, 0]}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: objeto 3D interativo do React Three Fiber, não um elemento DOM */}
      <primitive
        object={model.root}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onSelectSystem(systemFromEvent(event));
        }}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          setHoveredSystemId(systemFromEvent(event));
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredSystemId(null);
          document.body.style.cursor = "auto";
        }}
      />

      {bodyFloorPart ? (
        <group position={vehicleExplodeOffset("bodyFloor", explode)}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: grupo 3D do React Three Fiber, não um elemento DOM */}
          <group
            onClick={(event: ThreeEvent<MouseEvent>) => {
              event.stopPropagation();
              onSelectSystem("body");
            }}
            onPointerOver={(event: ThreeEvent<PointerEvent>) => {
              event.stopPropagation();
              setHoveredSystemId("body");
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredSystemId(null);
              document.body.style.cursor = "auto";
            }}
          >
            <primitive object={bodyFloorPart.object} renderOrder={0} />
          </group>
        </group>
      ) : null}

      {bodyLabelVisible ? (
        <Html
          position={[
            sceneProfile.systemsById.get("body")?.labelPosition[0] ?? 0,
            (sceneProfile.systemsById.get("body")?.labelPosition[1] ?? 1.5) + bodyLabelOffset[1],
            sceneProfile.systemsById.get("body")?.labelPosition[2] ?? 0,
          ]}
          center
          style={{ pointerEvents: "none" }}
          zIndexRange={[20, 0]}
        >
          <span
            className={`viewer-label${bodySelected ? " is-selected" : ""}${hoveredSystemId === "body" ? " is-hovered" : ""}${exploded && hasSelection && !bodySelected && hoveredSystemId !== "body" ? " is-muted" : ""}`}
          >
            {sceneProfile.systemsById.get("body")?.name ?? "Carroceria e chassi"}
          </span>
        </Html>
      ) : null}

      {wheelsLabelVisible ? (
        <Html
          position={[
            (sceneProfile.systemsById.get("wheels")?.labelPosition[0] ?? 0) + wheelsLabelOffset[0],
            (sceneProfile.systemsById.get("wheels")?.labelPosition[1] ?? 0.6) +
              wheelsLabelOffset[1],
            (sceneProfile.systemsById.get("wheels")?.labelPosition[2] ?? 0.8) +
              wheelsLabelOffset[2],
          ]}
          center
          style={{ pointerEvents: "none" }}
          zIndexRange={[20, 0]}
        >
          <span
            className={`viewer-label${wheelsSelected ? " is-selected" : ""}${hoveredSystemId === "wheels" ? " is-hovered" : ""}${exploded && hasSelection && !wheelsSelected && hoveredSystemId !== "wheels" ? " is-muted" : ""}`}
          >
            {sceneProfile.systemsById.get("wheels")?.name ?? "Rodas e pneus"}
          </span>
        </Html>
      ) : null}

      {sceneProfile.systems.map((system) => {
        if (system.id === "body" || system.id === "wheels") {
          return null;
        }

        const view = systemViews.get(system.id);
        if (!view) {
          return null;
        }

        const underbodyPart = underbody.get(system.id as UnderbodySystemId);
        const appearance = underbodyAppearance(system.id, Boolean(underbodyPart));
        if (!appearance) {
          return null;
        }

        const { buckets } = underbodyPart ? { buckets: null } : getPartGeometry(view);
        const selected = selectedSystemId === system.id;
        const hovered = hoveredSystemId === system.id;
        const hasSubLabels = Boolean(underbodyPart?.subParts.length);
        const labelVisible =
          labelsAllowed &&
          (showLabels || selected || hovered || (exploded && !hasSelection)) &&
          !(hasSubLabels && (selected || hovered));
        const subLabelsVisible =
          labelsAllowed && hasSubLabels && (selected || hovered || (exploded && showLabels));
        const showEdges = selected || hovered;
        const offset = vehicleExplodeOffset(system.id, explode);

        return (
          // biome-ignore lint/a11y/noStaticElementInteractions: grupo 3D do React Three Fiber, não um elemento DOM
          <group
            key={system.id}
            position={offset}
            onClick={(event: ThreeEvent<MouseEvent>) => {
              event.stopPropagation();
              onSelectSystem(system.id);
            }}
            onPointerOver={(event: ThreeEvent<PointerEvent>) => {
              event.stopPropagation();
              setHoveredSystemId(system.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredSystemId(null);
              document.body.style.cursor = "auto";
            }}
          >
            {system.id === "engine" ? (
              <VehicleEngineModel
                viewerProfile={viewerProfile}
                opacity={appearance.opacity}
                emissive={appearance.emissive}
                emissiveIntensity={appearance.emissiveIntensity}
              />
            ) : underbodyPart ? (
              <primitive object={underbodyPart.object} />
            ) : null}
            {underbodyPart && subLabelsVisible
              ? underbodyPart.subParts.map((subPart) => {
                  const subOffset = vehicleSubExplodeOffset(subPart.id, explode);
                  return (
                    <Html
                      key={subPart.id}
                      position={[
                        subPart.labelPosition[0] + subOffset[0],
                        subPart.labelPosition[1] + subOffset[1],
                        subPart.labelPosition[2] + subOffset[2],
                      ]}
                      center
                      style={{ pointerEvents: "none" }}
                      zIndexRange={[18, 0]}
                    >
                      <span
                        className={`viewer-label viewer-label--sub${selected || hovered ? " is-selected" : ""}${exploded && hasSelection && !selected && !hovered ? " is-muted" : ""}`}
                      >
                        {subPart.label}
                      </span>
                    </Html>
                  );
                })
              : null}
            {system.id !== "engine" &&
              !underbodyPart &&
              buckets?.map((bucket) => (
                <mesh key={bucket.key} geometry={bucket.geometry} renderOrder={1}>
                  {bucket.clearcoat > 0 ? (
                    <meshPhysicalMaterial
                      color={bucket.color}
                      metalness={bucket.metalness}
                      roughness={bucket.roughness}
                      clearcoat={bucket.clearcoat}
                      clearcoatRoughness={0.08}
                      envMapIntensity={1.15 * bucket.envMapIntensity}
                      transparent={appearance.opacity < 1}
                      opacity={appearance.opacity}
                      depthWrite={appearance.opacity > 0.5}
                      emissive={appearance.emissive}
                      emissiveIntensity={appearance.emissiveIntensity}
                    />
                  ) : (
                    <meshStandardMaterial
                      color={bucket.color}
                      metalness={bucket.metalness}
                      roughness={bucket.roughness}
                      envMapIntensity={0.95 * bucket.envMapIntensity}
                      transparent={appearance.opacity < 1}
                      opacity={appearance.opacity}
                      depthWrite={appearance.opacity > 0.5}
                      emissive={appearance.emissive}
                      emissiveIntensity={appearance.emissiveIntensity}
                    />
                  )}
                  {showEdges ? <Edges threshold={30} color={HIGHLIGHT} /> : null}
                </mesh>
              ))}

            {labelVisible ? (
              <Html
                position={
                  exploded && system.labelExplodeOffset
                    ? [
                        system.labelPosition[0] + system.labelExplodeOffset[0],
                        system.labelPosition[1] + system.labelExplodeOffset[1],
                        system.labelPosition[2] + system.labelExplodeOffset[2],
                      ]
                    : system.labelPosition
                }
                center
                style={{ pointerEvents: "none" }}
                zIndexRange={[20, 0]}
              >
                <span
                  className={`viewer-label${selected ? " is-selected" : ""}${hovered ? " is-hovered" : ""}${exploded ? " viewer-label--pin" : ""}${exploded && hasSelection && !selected && !hovered ? " is-muted" : ""}`}
                >
                  {system.name}
                </span>
              </Html>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
