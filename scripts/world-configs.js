import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { basename } from "node:path";

/**
 * Ordre fixe, indépendant de la langue de la machine (comparaison des codes de caractères).
 * @param {string} a @param {string} b @returns {number}
 */
export function byCodeUnit(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** @param {string} directory @param {string[]} requested @returns {string[]} */
export function worldConfigFiles(directory, requested) {
  const files = readdirSync(directory).filter((file) => file.endsWith(".json")).sort(byCodeUnit);
  for (const id of requested) assert(files.includes(`${id}.json`), `Univers demandé introuvable : ${id}.`);
  assert(files.length > 0, "Aucune configuration d'univers trouvée.");
  return requested.length === 0 ? files : files.filter((file) => requested.includes(basename(file, ".json")));
}
