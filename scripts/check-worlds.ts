import path from "node:path";
import { fileURLToPath } from "node:url";
import { worldConfigFiles } from "./world-configs.js";
import { inspectWorld, type WorldReport } from "./world-validation.ts";

export { inspectWorld, collectWorldAssets, type WorldReport } from "./world-validation.ts";

export async function checkWorlds(root: string, requested: string[] = []): Promise<WorldReport[]> {
  const reports: WorldReport[] = [];
  for (const filename of worldConfigFiles(path.join(root, "src/worlds"), requested)) reports.push(await inspectWorld(root, filename));
  return reports;
}

async function main(): Promise<void> {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const reports = await checkWorlds(root, process.argv.slice(2));
  for (const report of reports) {
    const title = report.status === "ready" ? "prêt" : "brouillon";
    process.stdout.write(`${report.issues.length ? "⚠" : "✓"} ${report.id} (${title}) : ${report.assetsPresent}/${report.assetsTotal} assets de jeu présents.\n`);
    for (const issue of report.issues) process.stdout.write(`  - ${issue}\n`);
  }
  const failed = reports.filter((report) => report.status === "ready" && report.issues.length > 0);
  if (failed.length > 0) {
    process.stderr.write(`${failed.length} univers prêt(s) invalide(s). Corrigez les problèmes ou repassez leur statut à draft.\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
