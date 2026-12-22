import process from "node:process";
import {
  listVehicleIds,
  loadBundle,
  loadVehicleCatalog,
  summarize,
  validateBundle,
} from "@motor-aberto/content";

function formatPowertrain(vehicle: Awaited<ReturnType<typeof loadBundle>>["vehicle"]): string {
  if (vehicle.engine) {
    return `${vehicle.engine.family} · ${vehicle.engine.fuelSystem}`;
  }
  if (vehicle.electricMotor) {
    return `elétrico · ${vehicle.electricMotor.powerKw} kW`;
  }
  return vehicle.powertrain;
}

async function main(): Promise<void> {
  const requested = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const manifest = await loadVehicleCatalog();
  const ids = requested.length > 0 ? requested : await listVehicleIds();

  console.log("Motor Aberto — content lint");
  console.log(
    `Coleção: padrão ${manifest.defaultVehicleId} · ${manifest.featured.length} ativo(s) · ${manifest.planned.length} planejado(s)`,
  );

  let errorCount = 0;
  let warningCount = 0;

  for (const vehicleId of ids) {
    const bundle = await loadBundle(vehicleId);
    const report = validateBundle(bundle);
    const stats = summarize(bundle);

    console.log("");
    console.log(
      `Veículo: ${bundle.vehicle.make} ${bundle.vehicle.model} ${bundle.vehicle.trim} ${bundle.vehicle.year} (${bundle.vehicle.id}) — ${formatPowertrain(bundle.vehicle)}`,
    );
    console.log(
      `Sistemas: ${stats.systems} | Montagens: ${stats.assemblies} | Peças: ${stats.parts} | Ocorrências: ${stats.occurrences} | Relações: ${stats.relations} | Procedimentos: ${stats.procedures} | Diagnósticos: ${stats.diagnostics} | Trilha: ${stats.guidedSteps} | Habilidades: ${stats.skills} | Itens de aprendizagem: ${stats.learningItems}`,
    );
    console.log(`Rascunhos: ${stats.drafts}`);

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
