import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { basename } from "node:path";

/** @param {string} directory @param {string[]} requested @returns {string[]} */
export function worldConfigFiles(directory, requested) {
  const files = readdirSync(directory).filter((file) => file.endsWith(".json")).sort();
  for (const id of requested) assert(files.includes(`${id}.json`), `Univers demandé introuvable : ${id}.`);
  assert(files.length > 0, "Aucune configuration d'univers trouvée.");
  return requested.length === 0 ? files : files.filter((file) => requested.includes(basename(file, ".json")));
}
