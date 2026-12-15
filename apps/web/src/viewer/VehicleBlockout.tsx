import { Edges, Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { getPartGeometry } from "./meshGeometry.js";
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

/**
 * Blockout do carro completo. A carroceria é fantasma para que os sistemas
 * dentro dela continuem visíveis; selecionar um sistema destaca-o e apaga os
 * demais sem perder o contexto do veículo.
 */
export default function VehicleBlockout({
  selectedSystemId,
  onSelectSystem,
  showLabels,
}: VehicleBlockoutProps) {
  const [hoveredSystemId, setHoveredSystemId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  return (
    <group position={[0, BODY_GROUND_OFFSET, 0]}>
      {VEHICLE_SYSTEMS.map((system) => {
        const view = SYSTEM_VIEWS.get(system.id);
        if (!view) {
          return null;
        }

        const { buckets } = getPartGeometry(view);
        const selected = selectedSystemId === system.id;
        const hovered = hoveredSystemId === system.id;
        const dimmed = selectedSystemId !== null && !selected && !hovered;
        const isBody = system.id === "body";
        const baseOpacity = isBody ? 0.22 : 0.92;
        const opacity = dimmed
          ? isBody
            ? 0.06
            : 0.1
          : selected
            ? isBody
              ? 0.48
              : 1
            : hovered
              ? isBody
                ? 0.35
                : 1
              : baseOpacity;
        const emissive = selected || hovered ? "#f0b35a" : "#000000";
        const emissiveIntensity = selected ? 0.32 : hovered ? 0.16 : 0;
        const labelVisible = showLabels || selected || hovered;
        const showEdges = selected || hovered || isBody;
        const edgeColor = isBody && !selected && !hovered ? "#6e2522" : "#f0b35a";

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
            {buckets.map((bucket) => (
              <mesh key={bucket.key} geometry={bucket.geometry} renderOrder={isBody ? -1 : 0}>
                <meshStandardMaterial
                  color={bucket.color}
                  metalness={bucket.metalness}
                  roughness={bucket.roughness}
                  transparent={opacity < 1}
                  opacity={opacity}
                  depthWrite={opacity > 0.5}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                />
                {showEdges ? <Edges threshold={isBody ? 35 : 30} color={edgeColor} /> : null}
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
