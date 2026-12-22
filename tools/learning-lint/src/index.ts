import process from "node:process";
import {
  listVehicleIds,
  loadBundle,
  loadVehicleCatalog,
  validateLearning,
} from "@motor-aberto/content";

async function main(): Promise<void> {
  const requested = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const manifest = await loadVehicleCatalog();
  const ids = requested.length > 0 ? requested : await listVehicleIds();

  console.log("Motor Aberto — learning lint");
  console.log(
    `Coleção: padrão ${manifest.defaultVehicleId} · ${manifest.featured.length} ativo(s) · ${manifest.planned.length} planejado(s)`,
  );

  let errorCount = 0;
  let warningCount = 0;

  for (const vehicleId of ids) {
    const bundle = await loadBundle(vehicleId);
    const report = validateLearning(bundle, bundle.learning);
    const warmups = bundle.learning.items.filter((item) =>
      item.tags.some(
        (tag) =>
          tag
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase() === "aquecimento",
      ),
    ).length;
    const kinds = new Set(bundle.learning.items.map((item) => item.kind));

    console.log("");
    console.log(
      `Veículo: ${bundle.vehicle.make} ${bundle.vehicle.model} ${bundle.vehicle.trim} ${bundle.vehicle.year} (${bundle.vehicle.id})`,
    );
    console.log(
      `Habilidades: ${bundle.learning.skills.length} | Itens: ${bundle.learning.items.length} | Tipos: ${kinds.size} | Aquecimento: ${warmups}`,
    );

    if (report.errors.length > 0) {
      errorCount += report.errors.length;
      console.log(`Erros (${report.errors.length}):`);
      for (const error of report.errors) {
        console.log(`  ✖ ${error}`);
      }
    } else {
      console.log("Erros: 0");
    }

    if (report.warnings.length > 0) {
      warningCount += report.warnings.length;
      console.log(`Avisos (${report.warnings.length}):`);
      for (const warning of report.warnings) {
        console.log(`  ⚠ ${warning}`);
      }
    } else {
      console.log("Avisos: 0");
    }
  }

  console.log("");
  console.log(`Resumo: ${ids.length} veículo(s), ${errorCount} erro(s), ${warningCount} aviso(s).`);
  process.exitCode = errorCount > 0 ? 1 : 0;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
