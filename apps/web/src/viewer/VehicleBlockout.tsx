import { Edges, Html, useGLTF } from "@react-three/drei";
import { type ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { Group } from "three";
import { AP1600_MODEL_URL, applyEnginePartMaterials, prepareEngineModel } from "./engineModel.js";
import { applyGolMaterialState, GOL_MODEL_URL, prepareGolModel } from "./golModel.js";
import { getPartGeometry } from "./meshGeometry.js";
import { PART_MODEL_BY_ID } from "./partModels.js";
import type { PartView } from "./partViews.js";
import { BODY_GROUND_OFFSET, VEHICLE_SYSTEMS } from "./vehicleSystems.js";

const SYSTEM_VIEWS = new Map<string, PartView>(
  VEHICLE_SYSTEMS.map((system) => [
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

export type VehicleBlockoutProps = {
  selectedSystemId: string | null;
  onSelectSystem: (systemId: string | null) => void;
  showLabels: boolean;
};

function VehicleEngineModel({
  opacity,
  emissive,
  emissiveIntensity,
}: {
  opacity: number;
  emissive: string;
  emissiveIntensity: number;
}) {
  const { scene } = useGLTF(AP1600_MODEL_URL);
  const invalidate = useThree((state) => state.invalidate);
  const assembly = useMemo(() => {
    const parts = prepareEngineModel(scene);
    const group = new Group();
    group.name = "ap1600-vehicle";
    for (const [partId, part] of parts) {
      const model = PART_MODEL_BY_ID.get(partId);
      if (!model) {
        continue;
      }
      part.object.position.set(...model.position);
      group.add(part.object);
    }
    return { group, parts };
  }, [scene]);

  useEffect(() => {
    for (const part of assembly.parts.values()) {
      applyEnginePartMaterials(part, opacity, emissive, emissiveIntensity);
    }
    invalidate();
  }, [assembly, opacity, emissive, emissiveIntensity, invalidate]);

  return (
    <group position={[-0.98, 0.55, 0]} scale={0.46}>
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
  selectedSystemId,
  onSelectSystem,
  showLabels,
}: VehicleBlockoutProps) {
  const [hoveredSystemId, setHoveredSystemId] = useState<string | null>(null);
  const { scene } = useGLTF(GOL_MODEL_URL);
  const model = useMemo(() => prepareGolModel(scene), [scene]);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    useGLTF.preload(GOL_MODEL_URL);
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const bodySelected = selectedSystemId === "body";
  const inspecting = selectedSystemId !== null && !bodySelected;
  const bodyOpacity = inspecting ? (hoveredSystemId === "body" ? 0.3 : 0.14) : 1;
  const wheelsOpacity = inspecting
    ? selectedSystemId === "wheels"
      ? 1
      : hoveredSystemId === "wheels"
        ? 1
        : 0.22
    : 1;

  useEffect(() => {
    applyGolMaterialState(model.body, {
      opacity: bodyOpacity,
      emissive: selectedSystemId === "body" || hoveredSystemId === "body" ? "#f0b35a" : "#000000",
      emissiveIntensity: selectedSystemId === "body" ? 0.08 : hoveredSystemId === "body" ? 0.05 : 0,
    });
    applyGolMaterialState(model.wheels, {
      opacity: wheelsOpacity,
      emissive:
        selectedSystemId === "wheels" || hoveredSystemId === "wheels" ? "#f0b35a" : "#000000",
      emissiveIntensity:
        selectedSystemId === "wheels" ? 0.24 : hoveredSystemId === "wheels" ? 0.12 : 0,
    });
    invalidate();
  }, [model, bodyOpacity, wheelsOpacity, selectedSystemId, hoveredSystemId, invalidate]);

  return (
    <group position={[0, BODY_GROUND_OFFSET, 0]}>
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

      {VEHICLE_SYSTEMS.filter((system) => system.id === "body" || system.id === "wheels").map(
        (system) => {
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
        },
      )}

      {VEHICLE_SYSTEMS.map((system) => {
        const view = SYSTEM_VIEWS.get(system.id);
        if (!view || system.id === "body" || system.id === "wheels") {
          return null;
        }

        // No modo sólido só o GLB aparece: os sistemas internos ficam ocultos
        // pela lataria e economizam draw calls.
        if (!inspecting) {
          return null;
        }

        const { buckets } = getPartGeometry(view);
        const selected = selectedSystemId === system.id;
        const hovered = hoveredSystemId === system.id;
        const opacity = selected || hovered ? 1 : 0.07;
        const emissive = selected || hovered ? "#f0b35a" : "#000000";
        const emissiveIntensity = selected ? 0.28 : hovered ? 0.14 : 0;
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
                opacity={opacity}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
              />
            ) : null}
            {system.id !== "engine" &&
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
