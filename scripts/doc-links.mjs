// Réécrit les liens d'une page de docs/ pour sa copie à plat dans un coffre Obsidian.
// Dans la copie, docs/schemas/README.md devient « Flamel - schemas, README.md », donc un lien relatif du dépôt ne mène plus nulle part.
// Un lien vers un fichier de docs/ pointe vers le nom de sa copie, un lien vers le reste du dépôt pointe vers GitHub.
// Usage, node scripts/doc-links.mjs docs/chemin/page.md < page.md > copie.md

import path from "node:path";
import { pathToFileURL } from "node:url";

export const PREFIX = "Flamel - ";
export const REPO_URL = "https://github.com/Cyril0407/vibe-coding-arena-ll";

// Le libellé exclut « [ » et la cible exclut « ( », chaque tentative s'arrête donc au crochet suivant, sans retour en arrière coûteux.
const LINK = /(!?\[[^[\]]*\])\(([^()\s]+)\)/g;
const EXTERNAL = /^[a-z][a-z0-9+.-]*:/i;

/** Nom de la copie à plat d'un fichier de docs/, par exemple « Flamel - schemas, README.md ». */
export function flatName(docPath) {
  return PREFIX + docPath.replace(/^docs\//, "").replaceAll("/", ", ");
}

/** Réécrit chaque lien relatif de la page située à docPath dans le dépôt. */
export function rewriteLinks(markdown, docPath) {
  const folder = path.posix.dirname(docPath);
  return markdown.replace(LINK, (whole, label, target) => {
    if (EXTERNAL.test(target) || target.startsWith("#")) return whole;
    const cut = target.indexOf("#");
    const file = cut === -1 ? target : target.slice(0, cut);
    const anchor = cut === -1 ? "" : target.slice(cut);
    const resolved = path.posix.normalize(path.posix.join(folder, file));
    if (resolved.startsWith("../") || resolved === "..") return whole;
    if (resolved.startsWith("docs/")) return `${label}(${encodeURI(flatName(resolved))}${anchor})`;
    return `${label}(${REPO_URL}/blob/main/${encodeURI(resolved)}${anchor})`;
  });
}

async function main() {
  const docPath = process.argv[2];
  if (!docPath) {
    process.stderr.write("Usage, node scripts/doc-links.mjs docs/chemin/page.md < page.md\n");
    process.exit(2);
  }
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  process.stdout.write(rewriteLinks(Buffer.concat(chunks).toString("utf8"), docPath));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
