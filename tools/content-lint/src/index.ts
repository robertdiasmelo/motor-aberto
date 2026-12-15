import process from "node:process";
import { loadBundle, summarize, validateBundle } from "@motor-aberto/content";

const vehicleId = process.argv[2] ?? "gol-1995-cli-16";

async function main(): Promise<void> {
  const bundle = await loadBundle(vehicleId);
  const report = validateBundle(bundle);
  const stats = summarize(bundle);

  console.log("Motor Aberto — content lint");
  console.log(
    `Veículo: ${bundle.vehicle.make} ${bundle.vehicle.model} ${bundle.vehicle.trim} ${bundle.vehicle.year} (${bundle.vehicle.id})`,
  );
  console.log(
    `Sistemas: ${stats.systems} | Montagens: ${stats.assemblies} | Peças: ${stats.parts} | Ocorrências: ${stats.occurrences} | Relações: ${stats.relations} | Procedimentos: ${stats.procedures}`,
  );
  console.log(`Rascunhos: ${stats.drafts}`);
  console.log("");

  if (report.errors.length > 0) {
    console.log(`Erros (${report.errors.length}):`);
    for (const error of report.errors) {
      console.log(`  ✖ ${error}`);
    }
  } else {
    console.log("Erros: 0");
  }

  if (report.warnings.length > 0) {
    console.log(`Avisos (${report.warnings.length}):`);
    for (const warning of report.warnings) {
      console.log(`  ⚠ ${warning}`);
    }
  } else {
    console.log("Avisos: 0");
  }

  process.exitCode = report.errors.length > 0 ? 1 : 0;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
