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
 * Cena do veículo completo.
 *
 * Sem sistema selecionado, o carro aparece sólido (pintura com clearcoat,
 * vidros reflexivos e rodas). Ao selecionar um sistema interno, a carroceria
 * vira um raio-X translúcido e o sistema escolhido é destacado dentro do carro.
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

  const bodySelected = selectedSystemId === "body";
  const inspecting = selectedSystemId !== null && !bodySelected;

  return (
    <group position={[0, BODY_GROUND_OFFSET, 0]}>
      {VEHICLE_SYSTEMS.map((system) => {
        const view = SYSTEM_VIEWS.get(system.id);
        if (!view) {
          return null;
        }

        const isBody = system.id === "body";
        const isWheels = system.id === "wheels";

        // No modo sólido só renderizamos a carroceria e as rodas: os sistemas
        // internos ficam ocultos pela lataria e economizam draw calls.
        if (!inspecting && !isBody && !isWheels) {
          return null;
        }

        const { buckets } = getPartGeometry(view);
        const selected = selectedSystemId === system.id;
        const hovered = hoveredSystemId === system.id;

        let opacity: number;
        if (!inspecting) {
          opacity = isBody ? 1 : selected || isWheels ? 1 : 0.95;
        } else if (isBody) {
          opacity = hovered ? 0.3 : 0.14;
        } else if (selected) {
          opacity = 1;
        } else if (hovered) {
          opacity = 1;
        } else if (isWheels) {
          opacity = 0.22;
        } else {
          opacity = 0.07;
        }

        const emissive = selected || hovered ? "#f0b35a" : "#000000";
        const emissiveIntensity = selected
          ? isBody
            ? 0.08
            : 0.28
          : hovered
            ? isBody
              ? 0.06
              : 0.14
            : 0;
        const labelVisible = showLabels || selected || hovered;
        const showEdges = selected || hovered || (isBody && inspecting);
        const edgeColor = isBody && inspecting && !selected && !hovered ? "#6e2522" : "#f0b35a";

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
              <mesh
                key={bucket.key}
                geometry={bucket.geometry}
                renderOrder={isBody && inspecting ? 4 : isBody ? 0 : 1}
              >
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
