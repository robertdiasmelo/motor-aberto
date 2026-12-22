import { CylinderGeometry, Matrix4, Mesh, type Object3D, Vector3 } from "three";

function normalizedName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function materialNameOf(mesh: Mesh): string {
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  return material && "name" in material ? (material.name ?? "") : "";
}

function forEachWorldVertex(mesh: Mesh, transform: (world: Vector3) => boolean): boolean {
  const position = mesh.geometry.attributes.position;
  if (!position) {
    return false;
  }
  mesh.updateWorldMatrix(true, false);
  const worldMatrix = new Matrix4().copy(mesh.matrixWorld);
  const inverseMatrix = new Matrix4().copy(worldMatrix).invert();
  const vertex = new Vector3();
  let changed = false;
  for (let index = 0; index < position.count; index += 1) {
    vertex.fromBufferAttribute(position, index).applyMatrix4(worldMatrix);
    if (!transform(vertex)) {
      continue;
    }
    vertex.applyMatrix4(inverseMatrix);
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    changed = true;
  }
  if (changed) {
    position.needsUpdate = true;
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
  }
  return changed;
}

/**
 * Corrige a geometria do tanque no `underbody.glb`: em versões antigas o bocal
 * e a tampa de combustível avançavam ~9 cm para fora da lataria no Gol G2. O
 * build atual já exporta ambos rentes à superfície (z ≈ -0,753); a função fica
 * como defesa idempotente para GLBs antigos em cache, reposicionando o bocal e
 * recriando a tampa sem alterar o resto do tanque.
 */
export function repairUnderbodyFuelFiller(root: Object3D): void {
  root.updateMatrixWorld(true);
  const tanks: Object3D[] = [];
  root.traverse((object) => {
    if (normalizedName(object.name).includes("partfuelexhausttank")) {
      tanks.push(object);
    }
  });
  for (const tank of tanks) {
    tank.traverse((child) => {
      if (!(child instanceof Mesh)) {
        return;
      }
      const name = materialNameOf(child);
      if (name === "Plástico preto") {
        const inverse = new Matrix4().copy(child.matrixWorld).invert();
        const cap = new CylinderGeometry(0.044, 0.044, 0.014, 32, 1, false);
        cap.rotateX(Math.PI / 2);
        cap.translate(1.02, 0.72, -0.744);
        cap.applyMatrix4(inverse);
        child.geometry.dispose();
        child.geometry = cap;
        child.geometry.computeBoundingBox();
        child.geometry.computeBoundingSphere();
      } else if (name === "Aço usinado" || name === "Aco usinado") {
        forEachWorldVertex(child, (vertex) => {
          const inNeck =
            vertex.x >= 0.96 &&
            vertex.x <= 1.12 &&
            vertex.y >= 0.62 &&
            vertex.y <= 0.82 &&
            vertex.z <= -0.6 &&
            vertex.z >= -0.86;
          if (!inNeck) {
            return false;
          }
          vertex.z += 0.095;
          return true;
        });
      } else if (name === "Borracha") {
        forEachWorldVertex(child, (vertex) => {
          const inTail =
            vertex.x >= 1.0 &&
            vertex.x <= 1.26 &&
            vertex.y >= 0.5 &&
            vertex.y <= 0.8 &&
            vertex.z < -0.7;
          if (!inTail) {
            return false;
          }
          vertex.z = -0.7 + (vertex.z + 0.7) * 0.25;
          return true;
        });
      }
    });
  }
}

/**
 * Corrige a tampa de combustível do `catalog-parts.glb` (bloco da carroceria
 * usado na prévia da peça `part.body.shell`): ela estava 1,2 cm à frente da
 * lateral plana em z = 0,78. Trazemos os vértices da tampa/aro para rente à
 * lataria, sem afetar os demais painéis.
 */
export function repairCatalogBodyCap(root: Object3D): void {
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }
    forEachWorldVertex(object, (vertex) => {
      const inCap =
        vertex.x >= 1.4 &&
        vertex.x <= 1.6 &&
        vertex.y >= 0.64 &&
        vertex.y <= 0.8 &&
        vertex.z > 0.784;
      if (!inCap) {
        return false;
      }
      vertex.z -= 0.016;
      return true;
    });
  });
}
