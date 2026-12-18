import { BufferAttribute, BufferGeometry, Mesh } from "three";
import { describe, expect, it } from "vitest";
import { isLegacyExhaustMesh, splitWheelGeometryBySide } from "./golModel";

function pairedWheelMesh(): Mesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array([
        // Triângulo do lado Z negativo.
        -1, 0, -1, 0, 1, -1, 1, 0, -1,
        // Triângulo do lado Z positivo.
        -1, 0, 1, 0, 1, 1, 1, 0, 1,
      ]),
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 3, 4, 5]);
  return new Mesh(geometry);
}

describe("isLegacyExhaustMesh", () => {
  it("descarta o escapamento original do GLB licenciado", () => {
    expect(
      isLegacyExhaustMesh("metal", { x: 1.58, y: 0.22, z: 0.41 }, { x: 0.44, y: 0.11, z: 0.21 }),
    ).toBe(true);
    expect(
      isLegacyExhaustMesh("Black", { x: 1.78, y: 0.21, z: 0.4 }, { x: 0.02, y: 0.05, z: 0.05 }),
    ).toBe(true);
  });

  it("preserva cromados e trims fora da região do escapamento", () => {
    expect(
      isLegacyExhaustMesh("metal", { x: 1.76, y: 0.79, z: 0 }, { x: 0.16, y: 0.25, z: 1.49 }),
    ).toBe(false);
    expect(
      isLegacyExhaustMesh("Black", { x: -0.01, y: 0.95, z: 0 }, { x: 1.27, y: 0.5, z: 1.12 }),
    ).toBe(false);
  });
});

describe("splitWheelGeometryBySide", () => {
  it("separa um par de rodas em duas geometrias por lado de Z", () => {
    const mesh = pairedWheelMesh();
    const pieces = splitWheelGeometryBySide(mesh);
    expect(pieces).not.toBeNull();
    if (!pieces) {
      return;
    }
    const [negative, positive] = pieces;
    if (!negative || !positive) {
      throw new Error("A separação deveria produzir os dois lados");
    }
    expect(negative.index?.count).toBe(3);
    expect(positive.index?.count).toBe(3);
    expect(negative.index?.getX(0)).toBe(0);
    expect(positive.index?.getX(0)).toBe(3);
    expect(negative.attributes.position).toBe(mesh.geometry.attributes.position);
    expect(negative.boundingBox?.min.z).toBeCloseTo(-1);
    expect(positive.boundingBox?.max.z).toBeCloseTo(1);
  });

  it("retorna null quando a malha já pertence a um único lado", () => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([-1, 0, -1, 0, 1, -1, 1, 0, -1]), 3),
    );
    geometry.setIndex([0, 1, 2]);
    const mesh = new Mesh(geometry);
    expect(splitWheelGeometryBySide(mesh)).toBeNull();
  });
});
