import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { pngDimensions } from "./world-image.js";

type JsonRecord = Record<string, unknown>;
type Size = readonly [number, number];
type Style = "toon" | "pixel";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsRoot = path.join(root, "public", "worlds");
const configsRoot = path.join(root, "src", "worlds");
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  parseAttributeValue: false,
  parseTagValue: false,
  processEntities: false,
});

// Contrat de livraison des deux styles demandé dans le brief d'assets.
const dimensions: Record<Style, Record<string, Size>> = {
  toon: {
    hub: [390, 390], zone: [390, 320], map: [354, 470],
    character: [64, 64], enemy: [128, 128], boss: [192, 192],
    item: [64, 64], icon: [96, 96],
  },
  pixel: {
    hub: [98, 98], zone: [98, 80], map: [89, 118],
    character: [16, 24], enemy: [32, 32], boss: [64, 64],
    item: [16, 16], icon: [24, 24],
  },
};
const requiredFiles = new Map<string, string>([
  ["bg-hub.svg", "hub"], ["map.svg", "map"], ["boss.svg", "boss"],
  ["icon.svg", "icon"],
  ...["guide", "teacher-2", "merchant", "advisor"].map(
    (role): [string, string] => [`npc-${role}.svg`, "character"],
  ),
  ...["front", "back"].map(
    (direction): [string, string] => [`player-${direction}.svg`, "character"],
  ),
  ...[1, 2, 3, 4].flatMap((number): [string, string][] => [
    [`bg-zone-${number}.svg`, "zone"], [`enemy-${number}.svg`, "enemy"],
  ]),
  ...["shield", "hint", "fifty-fifty", "relic-1", "relic-2", "relic-3"].map(
    (item): [string, string] => [`items/${item}.svg`, "item"],
  ),
]);
const pixelTags = new Set(["svg", "rect", "g", "defs", "symbol", "use"]);
const forbiddenTags = new Set(["script", "image", "text", "foreignobject", "filter"]);
const pixelGeometry = new Set(["x", "y", "width", "height", "rx", "ry", "stroke-width"]);

function record(value: unknown, context: string): JsonRecord {
  assert(value !== null && typeof value === "object" && !Array.isArray(value), `${context} : objet attendu.`);
  return value as JsonRecord;
}

function text(value: unknown, context: string): string {
  assert(typeof value === "string" && value.length > 0, `${context} : chaîne non vide attendue.`);
  return value;
}

function localAsset(directory: string, reference: string): string {
  const resolved = path.resolve(directory, reference);
  const relative = path.relative(directory, resolved);
  assert(!path.isAbsolute(reference) && !/^[a-z][a-z\d+.-]*:/i.test(reference), `Chemin non local : ${reference}`);
  assert(relative !== ".." && !relative.startsWith(`..${path.sep}`), `Chemin hors de l'univers : ${reference}`);
  return resolved;
}

async function assertFile(filename: string, context: string): Promise<void> {
  assert(existsSync(filename), `${context} : fichier absent ${path.relative(root, filename)}.`);
  assert((await stat(filename)).isFile(), `${context} : fichier attendu ${path.relative(root, filename)}.`);
}

function imageReferences(value: unknown): string[] {
  if (typeof value === "string") return /\.(svg|png)$/i.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(imageReferences);
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(imageReferences);
  return [];
}

async function svgFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const location = path.join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== "vendor") files.push(...await svgFiles(location));
    else if (entry.name.endsWith(".svg")) files.push(location);
  }
  return files;
}

function integers(value: string, context: string): number[] {
  const numbers = value.trim().split(/[\s,]+/).map(Number);
  assert(numbers.every(Number.isInteger), `${context} : coordonnées entières attendues.`);
  return numbers;
}

function inspectTree(
  tag: string, node: unknown, style: Style, palette: Set<string>,
  ids: Set<string>, references: Set<string>, context: string,
): void {
  if (Array.isArray(node)) {
    for (const entry of node) inspectTree(tag, entry, style, palette, ids, references, context);
    return;
  }
  assert(!forbiddenTags.has(tag.toLowerCase()), `${context} : élément interdit <${tag}>.`);
  if (style === "pixel") assert(pixelTags.has(tag), `${context} : <${tag}> n'est pas une forme sur grille pixel.`);
  if (typeof node !== "object" || node === null) {
    assert(node === "", `${context} : contenu textuel inattendu dans <${tag}>.`);
    return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (!key.startsWith("@")) {
      if (key === "#text") assert(String(value).trim() === "", `${context} : texte interdit dans le SVG.`);
      else inspectTree(key, value, style, palette, ids, references, context);
      continue;
    }
    const attribute = key.slice(1);
    const content = String(value);
    assert(!/^on/i.test(attribute), `${context} : gestionnaire d'événement interdit (${attribute}).`);
    if (attribute === "id") {
      assert(!ids.has(content), `${context} : identifiant SVG dupliqué ${content}.`);
      ids.add(content);
    }
    if (attribute === "href" || attribute === "xlink:href") {
      assert(content.startsWith("#"), `${context} : référence SVG externe interdite ${content}.`);
      references.add(content.slice(1));
    }
    for (const match of content.matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/g)) {
      assert(match[1].startsWith("#"), `${context} : ressource externe interdite ${match[1]}.`);
      references.add(match[1].slice(1));
    }
    if (style !== "pixel") continue;
    if (pixelGeometry.has(attribute)) integers(content, `${context}, ${attribute}`);
    if (attribute === "transform") {
      const operations = [...content.matchAll(/(translate|scale)\(([^)]+)\)/g)];
      assert(operations.length > 0 && content.replace(/(translate|scale)\([^)]+\)/g, "").trim() === "", `${context} : transformation pixel non entière.`);
      for (const operation of operations) integers(operation[2], `${context}, transform`);
    }
    if (attribute === "fill" || attribute === "stroke" || attribute === "color") {
      assert(["none", "currentColor"].includes(content) || palette.has(content.toUpperCase()), `${context} : couleur hors palette ${content}.`);
    }
  }
}

async function checkSvg(file: string, style: Style, palette: Set<string>, expected: Size | undefined): Promise<void> {
  const source = await readFile(file, "utf8");
  const context = path.relative(root, file);
  const validation = XMLValidator.validate(source);
  assert(validation === true, `${context} : XML invalide ${JSON.stringify(validation)}.`);
  assert(!/<!DOCTYPE|<!ENTITY/i.test(source), `${context} : déclaration externe interdite.`);
  const document = record(parser.parse(source) as unknown, context);
  assert(Object.keys(document).every((key) => key === "svg" || key === "?xml"), `${context} : racine <svg> attendue.`);
  const svg = record(document.svg, `${context}, racine SVG`);
  assert(svg["@xmlns"] === "http://www.w3.org/2000/svg", `${context} : espace de noms SVG absent.`);
  const width = Number(text(svg["@width"], `${context}, width`));
  const height = Number(text(svg["@height"], `${context}, height`));
  assert(Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0, `${context} : dimensions invalides.`);
  const viewBox = text(svg["@viewBox"], `${context}, viewBox`).trim().split(/[\s,]+/).map(Number);
  assert(viewBox.length === 4 && viewBox.every(Number.isFinite), `${context} : viewBox invalide.`);
  assert(viewBox[2] === width && viewBox[3] === height, `${context} : dimensions et viewBox incohérents.`);
  if (expected !== undefined) assert(width === expected[0] && height === expected[1], `${context} : taille attendue ${expected.join("×")}, reçue ${width}×${height}.`);
  if (style === "pixel") {
    assert(svg["@shape-rendering"] === "crispEdges", `${context} : shape-rendering="crispEdges" requis.`);
    assert(viewBox.every(Number.isInteger), `${context} : viewBox pixel non entier.`);
    if (path.basename(file) === "tiles.svg") assert(width % 16 === 0 && height % 16 === 0, `${context} : atlas de tuiles 16×16 attendu.`);
  }
  if (style === "toon" && path.basename(file).startsWith("npc-")) assert(source.includes("currentColor"), `${context} : tenue de PNJ recolorable manquante.`);
  const ids = new Set<string>();
  const references = new Set<string>();
  inspectTree("svg", svg, style, palette, ids, references, context);
  for (const reference of references) assert(ids.has(reference), `${context} : référence locale #${reference} introuvable.`);
}

const configFiles = (await readdir(configsRoot)).filter((file) => file.endsWith(".json")).sort();
// Node reserves the first two arguments for the executable and script paths.
const requestedWorlds = process.argv.slice(2);
for (const id of requestedWorlds) assert(configFiles.includes(`${id}.json`), `Univers demandé introuvable : ${id}.`);
const configs = requestedWorlds.length === 0 ? configFiles : configFiles.filter((file) => requestedWorlds.includes(path.basename(file, ".json")));
assert(configs.length > 0, "Aucune configuration d'univers trouvée dans src/worlds.");
const allAssets = new Set<string>();
const worldIds = new Set<string>();
for (const filename of configs) {
  const config = record(JSON.parse(await readFile(path.join(configsRoot, filename), "utf8")) as unknown, filename);
  const id = text(config.id, `${filename}, id`);
  assert(filename === `${id}.json` && !worldIds.has(id), `${filename} : identifiant d'univers incohérent ou dupliqué.`);
  assert(/^[a-z\d-]+$/.test(id), `${filename} : identifiant invalide.`);
  worldIds.add(id);
  const style = config.style;
  assert(style === "toon" || style === "pixel", `${filename} : style toon ou pixel attendu.`);
  const directory = path.join(assetsRoot, id);
  const palette = new Set<string>();
  if (style === "pixel") {
    assert(Array.isArray(config.pixelPalette), `${filename} : pixelPalette doit lister les couleurs autorisées.`);
    for (const color of config.pixelPalette) palette.add(text(color, `${filename}, pixelPalette`).toUpperCase());
    assert(palette.size >= 16 && palette.size <= 24, `${filename} : palette de 16 à 24 couleurs requise.`);
  }
  let pngCount = 0;
  for (const reference of imageReferences(config)) {
    const asset = localAsset(directory, reference);
    await assertFile(asset, filename);
    allAssets.add(`${id}/${reference}`);
    if (reference.endsWith(".png")) {
      const buffer = await readFile(asset);
      pngDimensions(buffer, reference);
      pngCount += 1;
    }
  }
  const required = new Map(requiredFiles);
  if (style === "pixel") required.set("tiles.svg", "tiles");
  for (const reference of required.keys()) await assertFile(localAsset(directory, reference), filename);
  const files = await svgFiles(directory);
  for (const file of files) {
    const relative = path.relative(directory, file).split(path.sep).join("/");
    const category = required.get(relative);
    const expected = category === undefined || category === "tiles" ? undefined : dimensions[style][category];
    await checkSvg(file, style, palette, expected);
  }
  process.stdout.write(`✓ ${id} : ${files.length} SVG valides, ${pngCount} chemins PNG vérifiés.\n`);
}

const preview = await readFile(path.join(assetsRoot, "preview.html"), "utf8");
const previewAssets = new Set<string>();
for (const match of preview.matchAll(/\b(?:src|href|data)=["']([^"']+\.(?:svg|png))["']/g)) {
  const reference = match[1];
  const asset = localAsset(assetsRoot, reference);
  await assertFile(asset, "preview.html");
  previewAssets.add(path.relative(assetsRoot, asset).split(path.sep).join("/"));
}
for (const asset of allAssets) assert(previewAssets.has(asset), `preview.html : asset actif non présenté ${asset}.`);
process.stdout.write(`✓ preview.html : les ${allAssets.size} assets actifs des ${configs.length} univers sont présentés.\n`);
