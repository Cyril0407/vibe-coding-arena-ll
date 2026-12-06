import assert from "node:assert/strict";
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { byCodeUnit } from "./world-configs.js";

type WorldStyle = "pixel" | "toon";
type JsonRecord = Record<string, unknown>;

export interface NewWorldOptions {
  root: string;
  id: string;
  style: WorldStyle;
  from: string;
}

export interface NewWorldResult {
  configFile: string;
  assetsDirectory: string;
  replacementFiles: string[];
}

const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const generatedExtensions = new Set([".html", ".js", ".mjs", ".cjs", ".ts", ".py"]);
const sourceExtensions = new Set([".zip", ".7z", ".rar", ".tar", ".gz", ".psd", ".psb", ".aseprite", ".ase", ".kra", ".blend"]);

function record(value: unknown, context: string): JsonRecord {
  assert(value !== null && typeof value === "object" && !Array.isArray(value), `${context} : objet attendu.`);
  return value as JsonRecord;
}

function childPath(directory: string, reference: string): string {
  assert(reference.length > 0 && !path.isAbsolute(reference) && !/^[a-z][a-z\d+.-]*:/i.test(reference), `Chemin non local : ${reference}`);
  const resolved = path.resolve(directory, reference);
  const relative = path.relative(directory, resolved);
  assert(relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`), `Chemin hors de l’univers : ${reference}`);
  return resolved;
}

function assetReferences(value: unknown): string[] {
  if (typeof value === "string") return /\.(?:svg|png|jpe?g|webp|gif|avif|ogg|mp3|wav)$/i.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(assetReferences);
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(assetReferences);
  return [];
}

function renamed(value: unknown): string {
  return `À RENOMMER${typeof value === "string" && value.trim() !== "" ? ` — ${value}` : ""}`;
}

function markNames(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(markNames);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, key === "name" || key === "description" || key === "enemyName" ? renamed(entry) : markNames(entry)]));
}

function makeDraft(template: JsonRecord, id: string, style: WorldStyle): JsonRecord {
  const config = record(markNames(template), "Modèle");
  config.id = id;
  config.style = style;
  config.status = "draft";
  if (Array.isArray(config.npcs)) config.npcs = config.npcs.filter((npc) => record(npc, "Modèle, PNJ").role !== "advisor");
  const vocabulary = record(config.vocab, "Modèle, vocab");
  config.vocab = Object.fromEntries(Object.entries(vocabulary).map(([key, value]) => [key, renamed(value)]));
  // Attribution metadata belongs to the copied assets and must remain exact.
  if (template.assetPack !== undefined) config.assetPack = template.assetPack;
  return config;
}

/** Clone a template without changing its files or generating derived outputs. */
export function createWorld({ root, id, style, from }: NewWorldOptions): NewWorldResult {
  assert(idPattern.test(id), "L’identifiant doit être en kebab-case : lettres minuscules, chiffres et tirets simples, en commençant par une lettre.");
  assert(idPattern.test(from), "L’identifiant du modèle doit être en kebab-case.");
  assert(style === "pixel" || style === "toon", "Le style doit être pixel ou toon.");
  const configsDirectory = path.resolve(root, "src/worlds");
  const worldsDirectory = path.resolve(root, "public/worlds");
  const configFile = childPath(configsDirectory, `${id}.json`);
  const assetsDirectory = childPath(worldsDirectory, id);
  assert(!existsSync(configFile) && !existsSync(assetsDirectory), `L’identifiant ${id} est déjà pris (configuration ou dossier d’assets).`);

  const templateFile = childPath(configsDirectory, `${from}.json`);
  const templateDirectory = childPath(worldsDirectory, from);
  assert(existsSync(templateFile) && existsSync(templateDirectory), `Modèle introuvable : ${from}.`);
  assert(lstatSync(templateFile).isFile() && lstatSync(templateDirectory).isDirectory(), `Modèle invalide : ${from}.`);
  const template = record(JSON.parse(readFileSync(templateFile, "utf8")) as unknown, templateFile);
  assert(template.id === from, `L’identifiant du modèle ne correspond pas à ${from}.`);
  assert(template.style === style, `Le modèle ${from} est de style ${String(template.style)} ; choisissez un modèle ${style} pour conserver les bonnes dimensions.`);
  const advisorFiles = new Set((Array.isArray(template.npcs) ? template.npcs : [])
    .filter((npc) => record(npc, "Modèle, PNJ").role === "advisor")
    .flatMap(assetReferences)
    .map((reference) => childPath(templateDirectory, reference)));
  const config = makeDraft(template, id, style);
  const replacementFiles = [...new Set(assetReferences(config))].sort(byCodeUnit);
  for (const reference of replacementFiles) childPath(templateDirectory, reference);
  const pack = template.assetPack;
  if (pack !== undefined) {
    const metadata = record(pack, "Modèle, assetPack");
    assert(typeof metadata.licenseFile === "string", "Modèle, assetPack.licenseFile : chemin attendu.");
    childPath(templateDirectory, metadata.licenseFile);
  }
  const todo = `# Univers ${id} — brouillon\n\nCréé depuis \`${from}\` (style ${style}). Les fichiers copiés servent de bouchons.\n\nLes archives et scripts de génération vont dans \`sources/worlds/${id}/\`, jamais dans \`public/\`. Flamel et Sybille sont des personnages transverses : ne pas les déclarer dans \`npcs\`.\n\n## Assets à remplacer\n\n${replacementFiles.map((file) => `- [ ] \`${file}\``).join("\n")}\n\n## Avant publication\n\n- [ ] Remplacer les bouchons en gardant leurs noms et les dimensions du style.\n- [ ] Remplacer tous les textes « À RENOMMER » dans \`src/worlds/${id}.json\`.\n- [ ] Renseigner le thème \`ui\` (et garder un cadre pixel de 9 × 9 pixels).\n- [ ] Conserver les licences et attributions des assets externes dans \`CREDITS.md\` et les fichiers de licence ; mettre à jour \`assetPack\` si les ressources changent.\n- [ ] Contrôler avec \`node scripts/check-worlds.ts ${id}\` ; les problèmes du brouillon sont signalés sans faire échouer la commande.\n- [ ] Passer \`status\` à \`ready\` puis relancer le contrôle strict.\n- [ ] Régénérer le registre, les données et les pages avec \`node scripts/build-world-preview.ts\`.\n\nL’Atelier montre les brouillons. Les autres pages les masquent, sauf avec \`?drafts=1\`.\n`;

  mkdirSync(worldsDirectory, { recursive: true });
  mkdirSync(assetsDirectory);
  try {
    for (const entry of readdirSync(templateDirectory)) cpSync(path.join(templateDirectory, entry), path.join(assetsDirectory, entry), {
      recursive: true,
      errorOnExist: true,
      force: false,
      filter(source) {
        const relative = path.relative(templateDirectory, source);
        assert(!lstatSync(source).isSymbolicLink(), `Lien symbolique interdit dans le modèle : ${relative || from}.`);
        const basename = path.basename(source);
        const extension = path.extname(source).toLowerCase();
        return !basename.startsWith(".") && basename !== "TODO.md"
          && !generatedExtensions.has(extension) && !sourceExtensions.has(extension)
          && !advisorFiles.has(path.resolve(source)) && !/^npc-advisor\./i.test(basename);
      },
    });
    writeFileSync(path.join(assetsDirectory, "TODO.md"), todo, { flag: "wx" });
    writeFileSync(configFile, `${JSON.stringify(config, null, 2)}\n`, { flag: "wx" });
  } catch (error) {
    // This directory was created above only after both collision checks passed.
    rmSync(assetsDirectory, { recursive: true, force: true });
    throw error;
  }
  return { configFile, assetsDirectory, replacementFiles };
}

export function parseNewWorldArgs(args: string[], root: string): NewWorldOptions {
  const [id, ...flags] = args;
  let style: WorldStyle | undefined;
  let from: string | undefined;
  for (let index = 0; index < flags.length; index += 2) {
    const flag = flags[index];
    const value = flags[index + 1];
    assert(value !== undefined && !value.startsWith("--"), `Valeur manquante pour ${flag}.`);
    if (flag === "--style") {
      assert(style === undefined, "Option --style dupliquée.");
      assert(value === "pixel" || value === "toon", "Le style doit être pixel ou toon.");
      style = value;
    } else if (flag === "--from") {
      assert(from === undefined, "Option --from dupliquée.");
      from = value;
    } else {
      assert.fail(`Option inconnue : ${flag}.`);
    }
  }
  assert(id && style && from, "Usage : node scripts/new-world.ts <id> --style pixel|toon --from <id-modèle>");
  return { root, id, style, from };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseNewWorldArgs(process.argv.slice(2), process.cwd());
    const result = createWorld(options);
    const builderUrl = new URL("./build-world-preview.ts", import.meta.url).href;
    const { buildWorlds } = await import(builderUrl) as { buildWorlds: (root: string) => Promise<void> };
    await buildWorlds(options.root);
    process.stdout.write(`Univers ${options.id} créé en brouillon. Remplacements : ${result.replacementFiles.length} fichiers.\nVoir public/worlds/preview.html et public/worlds/${options.id}/TODO.md.\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
