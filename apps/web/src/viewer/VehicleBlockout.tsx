import { Edges, Html, useGLTF } from "@react-three/drei";
import { type ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { Group } from "three";
import { applyEnginePartMaterials, prepareEngineModel } from "./engineModel.js";
import { prepareGolDetails } from "./golModel.js";
import { getPartGeometry } from "./meshGeometry.js";
import type { PartView } from "./partViews.js";
import {
  applyUnderbodyMaterials,
  prepareUnderbodyModel,
  type UnderbodySystemId,
} from "./underbodyModel.js";
import type { VehicleViewerProfile } from "./vehicleProfiles.js";
import { getVehicleSceneAdapter } from "./vehicleSceneAdapters.js";
import type { VehicleSystem } from "./vehicleSystems.js";

function buildSystemViews(systems: readonly VehicleSystem[]): Map<string, PartView> {
  return new Map<string, PartView>(
    systems.map((system) => [
      system.id,
      {
        partId: `system.${system.id}`,
        position: [0, 0, 0],
        explode: [0, 0, 0],
        color: system.color,
        metalness: 0.35,
        roughness: 0.5,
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

/**
 * Cena do veículo completo com o GLB real do Gol G2 (licença CC BY 4.0).
 *
 * Sem sistema selecionado, o carro aparece sólido, com pintura clearcoat,
 * vidros escuros e rodas texturizadas. Ao selecionar um sistema interno, a
 * carroceria vira um raio-X translúcido e o sistema escolhido é destacado.
 */
export default function VehicleBlockout({
  viewerProfile,
  selectedSystemId,
  onSelectSystem,
  showLabels,
}: VehicleBlockoutProps) {
  const [hoveredSystemId, setHoveredSystemId] = useState<string | null>(null);
  const sceneProfile = viewerProfile.vehicleScene;
  const adapter = getVehicleSceneAdapter(sceneProfile.adapterId);
  if (!adapter) {
    throw new Error(`Adaptador de cena 3D não encontrado: ${sceneProfile.adapterId}`);
  }
  const systemViews = useMemo(() => buildSystemViews(sceneProfile.systems), [sceneProfile]);
  const { scene } = useGLTF(sceneProfile.vehicleModelUrl);
  const { scene: detailScene } = useGLTF(
    sceneProfile.detailsModelUrl ?? sceneProfile.vehicleModelUrl,
  );
  const model = useMemo(() => {
    const prepared = adapter.prepareVehicleModel(scene);
    if (sceneProfile.detailsModelUrl && detailScene !== scene) {
      prepareGolDetails(detailScene, prepared);
    }
    return prepared;
  }, [adapter, detailScene, scene, sceneProfile.detailsModelUrl]);
  const { scene: underbodyScene } = useGLTF(sceneProfile.underbodyModelUrl);
  const underbody = useMemo(() => prepareUnderbodyModel(underbodyScene), [underbodyScene]);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    useGLTF.preload(sceneProfile.vehicleModelUrl);
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [sceneProfile.vehicleModelUrl]);

  const bodySelected = selectedSystemId === "body";
  const inspecting = selectedSystemId !== null && !bodySelected;
  const applyMaterialState = adapter.applyMaterialState;
  const bodyFloorPart = underbody.get("body");
  const bodyOpacity = inspecting ? (hoveredSystemId === "body" ? 0.3 : 0.14) : 1;
  const wheelsOpacity = inspecting
    ? selectedSystemId === "wheels"
      ? 1
      : hoveredSystemId === "wheels"
        ? 1
        : 0.22
    : 1;

  useEffect(() => {
    applyMaterialState(model.body, {
      opacity: bodyOpacity,
      emissive: selectedSystemId === "body" || hoveredSystemId === "body" ? "#f0b35a" : "#000000",
      emissiveIntensity: selectedSystemId === "body" ? 0.08 : hoveredSystemId === "body" ? 0.05 : 0,
    });
    applyMaterialState(model.wheels, {
      opacity: wheelsOpacity,
      emissive:
        selectedSystemId === "wheels" || hoveredSystemId === "wheels" ? "#f0b35a" : "#000000",
      emissiveIntensity:
        selectedSystemId === "wheels" ? 0.24 : hoveredSystemId === "wheels" ? 0.12 : 0,
    });
    invalidate();
  }, [
    model,
    applyMaterialState,
    bodyOpacity,
    wheelsOpacity,
    selectedSystemId,
    hoveredSystemId,
    invalidate,
  ]);

  useEffect(() => {
    for (const part of underbody.values()) {
      const id = part.systemId;
      let opacity = 1;
      let emissive = "#000000";
      let emissiveIntensity = 0;

      if (id === "body") {
        if (inspecting) {
          opacity = hoveredSystemId === "body" ? 0.3 : 0.14;
        }
        if (selectedSystemId === "body" || hoveredSystemId === "body") {
          emissive = "#f0b35a";
          emissiveIntensity = selectedSystemId === "body" ? 0.16 : 0.06;
        }
      } else if (inspecting) {
        const selected = selectedSystemId === id;
        const hovered = hoveredSystemId === id;
        opacity = selected || hovered ? 1 : 0.08;
        if (selected || hovered) {
          emissive = "#f0b35a";
          emissiveIntensity = selected ? 0.24 : 0.12;
        }
      } else if (hoveredSystemId === id) {
        emissive = "#f0b35a";
        emissiveIntensity = 0.12;
      }

      applyUnderbodyMaterials(part, opacity, emissive, emissiveIntensity);
    }
    invalidate();
  }, [underbody, inspecting, selectedSystemId, hoveredSystemId, invalidate]);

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
        // biome-ignore lint/a11y/noStaticElementInteractions: grupo 3D do React Three Fiber, não um elemento DOM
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
      ) : null}

      {sceneProfile.systems
        .filter((system) => system.id === "body" || system.id === "wheels")
        .map((system) => {
          const selected = selectedSystemId === system.id;
          const hovered = hoveredSystemId === system.id;
          if (!(showLabels || selected || hovered)) {
            return null;
          }

          return (
            <Html
              key={system.id}
              position={system.labelPosition}
              center
              style={{ pointerEvents: "none" }}
              zIndexRange={[20, 0]}
            >
              <span
                className={`viewer-label${selected ? " is-selected" : ""}${hovered ? " is-hovered" : ""}`}
              >
                {system.name}
              </span>
            </Html>
          );
        })}

      {sceneProfile.systems.map((system) => {
        const view = systemViews.get(system.id);
        if (!view || system.id === "body" || system.id === "wheels") {
          return null;
        }

        const underbodyPart = underbody.get(system.id as UnderbodySystemId);

        // No modo sólido só o GLB aparece: os sistemas internos ficam ocultos
        // pela lataria, exceto os componentes do underbody (visíveis por baixo).
        if (!inspecting && !underbodyPart) {
          return null;
        }

        const { buckets } = getPartGeometry(view);
        const selected = selectedSystemId === system.id;
        const hovered = hoveredSystemId === system.id;
        const opacity = !inspecting ? 1 : selected || hovered ? 1 : 0.08;
        const emissive = !inspecting
          ? hovered
            ? "#f0b35a"
            : "#000000"
          : selected || hovered
            ? "#f0b35a"
            : "#000000";
        const emissiveIntensity = !inspecting
          ? hovered
            ? 0.12
            : 0
          : selected
            ? 0.24
            : hovered
              ? 0.12
              : 0;
        const labelVisible = showLabels || selected || hovered;
        const showEdges = selected || hovered;

        return (
          // biome-ignore lint/a11y/noStaticElementInteractions: grupo 3D do React Three Fiber, não um elemento DOM
          <group
            key={system.id}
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
                opacity={opacity}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            ) : underbodyPart ? (
              <primitive object={underbodyPart.object} />
            ) : null}
            {system.id !== "engine" &&
              !underbodyPart &&
              buckets.map((bucket) => (
                <mesh key={bucket.key} geometry={bucket.geometry} renderOrder={1}>
                  {bucket.clearcoat > 0 ? (
                    <meshPhysicalMaterial
                      color={bucket.color}
                      metalness={bucket.metalness}
                      roughness={bucket.roughness}
                      clearcoat={bucket.clearcoat}
                      clearcoatRoughness={0.08}
                      envMapIntensity={1.15 * bucket.envMapIntensity}
                      transparent={opacity < 1}
                      opacity={opacity}
                      depthWrite={opacity > 0.5}
                      emissive={emissive}
                      emissiveIntensity={emissiveIntensity}
                    />
                  ) : (
                    <meshStandardMaterial
                      color={bucket.color}
                      metalness={bucket.metalness}
                      roughness={bucket.roughness}
                      envMapIntensity={0.95 * bucket.envMapIntensity}
                      transparent={opacity < 1}
                      opacity={opacity}
                      depthWrite={opacity > 0.5}
                      emissive={emissive}
                      emissiveIntensity={emissiveIntensity}
                    />
                  )}
                  {showEdges ? <Edges threshold={30} color="#f0b35a" /> : null}
                </mesh>
              ))}

            {labelVisible ? (
              <Html
                position={system.labelPosition}
                center
                style={{ pointerEvents: "none" }}
                zIndexRange={[20, 0]}
              >
                <span
                  className={`viewer-label${selected ? " is-selected" : ""}${hovered ? " is-hovered" : ""}`}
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
