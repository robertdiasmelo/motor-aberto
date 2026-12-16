import process from "node:process";
import { loadBundle } from "@motor-aberto/content";
import type { Assembly } from "@motor-aberto/schema";

const vehicleId = process.argv[2] ?? process.env.MOTOR_ABERTO_VEHICLE ?? "gol-1995-cli-16";

function groupByParent(assemblies: readonly Assembly[]): Map<string | undefined, Assembly[]> {
  const byParent = new Map<string | undefined, Assembly[]>();

  for (const assembly of assemblies) {
    const siblings = byParent.get(assembly.parentId) ?? [];
    siblings.push(assembly);
    byParent.set(assembly.parentId, siblings);
  }

  for (const siblings of byParent.values()) {
    siblings.sort((a, b) => a.order - b.order);
  }

  return byParent;
}

async function main(): Promise<void> {
  const bundle = await loadBundle(vehicleId);
  const system = bundle.systems[0];

  if (!system) {
    throw new Error(`Nenhum sistema encontrado para ${vehicleId}.`);
  }

  const partsByAssembly = new Map<string, number>();
  const assemblyById = new Map(system.assemblies.map((assembly) => [assembly.id, assembly]));

  for (const part of bundle.parts) {
    let cursor: Assembly | undefined = assemblyById.get(part.assemblyId);
    while (cursor) {
      partsByAssembly.set(cursor.id, (partsByAssembly.get(cursor.id) ?? 0) + 1);
      cursor = cursor.parentId ? assemblyById.get(cursor.parentId) : undefined;
    }
  }

  const byParent = groupByParent(system.assemblies);

  console.log(
    `${bundle.vehicle.make} ${bundle.vehicle.model} ${bundle.vehicle.trim} ${bundle.vehicle.year} — ${system.name}`,
  );
  console.log(
    bundle.vehicle.engine
      ? `${bundle.vehicle.engine.family} ${bundle.vehicle.engine.displacementCc} cm³ · ${bundle.vehicle.powertrain}`
      : bundle.vehicle.electricMotor
        ? `Motor elétrico ${bundle.vehicle.electricMotor.powerKw} kW · ${bundle.vehicle.powertrain}`
        : bundle.vehicle.powertrain,
  );
  console.log("");

  const walk = (assembly: Assembly, prefix: string, isLast: boolean): void => {
    const count = partsByAssembly.get(assembly.id) ?? 0;
    const label = `${count} peça${count === 1 ? "" : "s"}`;
    console.log(`${prefix}${isLast ? "└─" : "├─"} ${assembly.name} (${label})`);

    const children = byParent.get(assembly.id) ?? [];
    children.forEach((child, index) => {
      walk(child, `${prefix}${isLast ? "   " : "│  "}`, index === children.length - 1);
    });
  };

  const roots = byParent.get(undefined) ?? [];
  roots.forEach((root, index) => {
    walk(root, "", index === roots.length - 1);
  });

  console.log("");
  console.log(
    `Total: ${bundle.parts.length} peças, ${bundle.procedures.length} procedimentos, ${system.assemblies.length} montagens.`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
