// Refuse tout caractère invisible ou d'inversion de sens dans les fichiers texte du dépôt.
// Un tel caractère peut faire lire au relecteur un autre code que celui qui s'exécute (« Trojan Source »).
// Pour en parler dans le code, on l'écrit en code d'échappement, par exemple "\u202E".
// Usage, node scripts/check-hidden-unicode.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const HIDDEN = /[\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/u;
const TEXT = /\.(?:[cm]?[jt]sx?|json|md|mdx|css|html|ya?ml|sql|sh|txt|svg|xml)$/u;

/** Rend la liste « fichier:ligne » des caractères cachés trouvés dans un texte. */
export function findHidden(file, text) {
  return text.split("\n").flatMap((line, index) => (HIDDEN.test(line) ? [`${file}:${index + 1}`] : []));
}

function main() {
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0").filter((file) => TEXT.test(file) && existsSync(file));
  const found = files.flatMap((file) => findHidden(file, readFileSync(file, "utf8")));
  if (found.length > 0) {
    process.stderr.write(`Caractère invisible ou d'inversion de sens trouvé, écris-le en code d'échappement :\n${found.join("\n")}\n`);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
