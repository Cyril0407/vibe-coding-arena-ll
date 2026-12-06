import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { pngDimensions } from "./world-image.js";

type JsonRecord = Record<string, unknown>;
type Size = readonly [number, number];
type Style = "toon" | "pixel";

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
    item: [64, 64], icon: [96, 96], frame: [9, 9],
  },
  pixel: {
    hub: [98, 98], zone: [98, 80], map: [89, 118],
    character: [16, 24], enemy: [32, 32], boss: [64, 64],
    item: [16, 16], icon: [24, 24], frame: [9, 9],
  },
};
const pixelTags = new Set(["svg", "rect", "g", "defs", "symbol", "use"]);
const forbiddenTags = new Set(["script", "image", "text", "foreignobject", "filter"]);
const pixelGeometry = new Set(["x", "y", "width", "height", "rx", "ry", "stroke-width"]);

function record(value: unknown, context: string): JsonRecord {
  assert(value !== null && typeof value === "object" && !Array.isArray(value), `${context} : objet attendu.`);
  return value as JsonRecord;
}

function text(value: unknown, context: string): string {
  assert(typeof value === "string" && value.trim().length > 0, `${context} : chaîne non vide attendue.`);
  assert(!/À\s+RENOMMER|\bTODO\b/i.test(value), `${context} : texte provisoire à remplacer.`);
  return value;
}

export function localWorldAsset(directory: string, reference: string): string {
  const resolved = path.resolve(directory, reference);
  const relative = path.relative(directory, resolved);
  assert(!path.isAbsolute(reference) && !/^[a-z][a-z\d+.-]*:/i.test(reference), `Chemin non local : ${reference}`);
  assert(reference.length > 0 && !reference.includes("\\") && !reference.includes("\0"), `Chemin d'asset invalide : ${reference}`);
  assert(relative !== ".." && !relative.startsWith(`..${path.sep}`), `Chemin hors de l'univers : ${reference}`);
  return resolved;
}

async function assertFile(directory: string, reference: string): Promise<string> {
  const filename = localWorldAsset(directory, reference);
  assert(existsSync(filename) && (await stat(filename)).isFile(), `${reference} : fichier absent.`);
  const relative = path.relative(await realpath(directory), await realpath(filename));
  assert(relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative), `${reference} : lien hors de l'univers.`);
  return filename;
}


async function svgFiles(directory: string): Promise<string[]> {
  if (!existsSync(directory)) return [];
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const location = path.join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== "vendor") files.push(...await svgFiles(location));
    else if (entry.isFile() && entry.name.endsWith(".svg")) files.push(location);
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
  const context = path.basename(file);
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

export interface WorldAsset {
  field: string;
  file: string;
  kind: string;
  counted: boolean;
}

export interface WorldReport {
  id: string;
  status: "draft" | "ready";
  assetsPresent: number;
  assetsTotal: 22;
  missingAssets: string[];
  issues: string[];
}

const roles = ["guide", "teacher-2", "merchant"];

function object(value: unknown): JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
}

function entries(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Les 22 emplacements propres à l'univers ; icône, atlas et cadre sont contrôlés en supplément. */
export function collectWorldAssets(value: unknown): WorldAsset[] {
  const world = object(value);
  const assets: WorldAsset[] = [];
  const add = (field: string, reference: unknown, fallback: string, kind: string, counted = true) => {
    assets.push({ field, file: typeof reference === "string" && reference.length > 0 ? reference : fallback, kind, counted });
  };
  add("hub", world.hub, "bg-hub.svg", "hub");
  add("map", world.map, "map.svg", "map");
  const npcs = entries(world.npcs);
  for (let index = 0; index < roles.length; index++) add(`npcs[${index}].sprite`, object(npcs[index]).sprite, `npc-${roles[index]}.svg`, "character");
  const player = object(world.player);
  for (const direction of ["front", "back"]) add(`player.${direction}`, player[direction], `player-${direction}.svg`, "character");
  const zones = entries(world.zones);
  for (let index = 0; index < 4; index++) {
    add(`zones[${index}].bg`, object(zones[index]).bg, `bg-zone-${index + 1}.svg`, "zone");
    add(`zones[${index}].enemy`, object(zones[index]).enemy, `enemy-${index + 1}.svg`, "enemy");
  }
  add("boss.sprite", object(world.boss).sprite, "boss.svg", "boss");
  const items = object(world.items);
  for (const [key, file] of [["shield", "shield"], ["hint", "hint"], ["fiftyFifty", "fifty-fifty"]]) add(`items.${key}.sprite`, object(items[key]).sprite, `items/${file}.svg`, "item");
  const relics = entries(items.relics);
  for (let index = 0; index < 3; index++) add(`items.relics[${index}].sprite`, object(relics[index]).sprite, `items/relic-${index + 1}.svg`, "item");
  add("icon", world.icon, "icon.svg", "icon", false);
  if (world.style === "pixel") {
    add("tiles", world.tiles, "tiles.svg", "tiles", false);
    add("ui.frame", object(world.ui).frame, "ui/frame.svg", "frame", false);
  } else if (typeof object(world.ui).frame === "string") add("ui.frame", object(world.ui).frame, "ui/frame.svg", "frame", false);
  return assets;
}

function point(value: unknown, context: string, positive = false): void {
  assert(Array.isArray(value) && value.length === 2 && value.every((coordinate: unknown) => typeof coordinate === "number" && Number.isFinite(coordinate) && (!positive || coordinate > 0)), `${context} : paire de nombres${positive ? " positifs" : ""} attendue.`);
}

export async function inspectWorld(root: string, filename: string): Promise<WorldReport> {
  assert(filename === path.basename(filename) && filename.endsWith(".json"), `Nom de configuration invalide : ${filename}.`);
  const world = record(JSON.parse(await readFile(path.join(root, "src/worlds", filename), "utf8")) as unknown, filename);
  const id = world.id;
  assert(typeof id === "string" && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) && filename === `${id}.json`, `${filename} : identifiant kebab-case incohérent.`);
  const report: WorldReport = { id, status: world.status === "ready" ? "ready" : "draft", assetsPresent: 0, assetsTotal: 22, missingAssets: [], issues: [] };
  const check = (operation: () => void) => {
    try { operation(); } catch (error) { report.issues.push(error instanceof Error ? error.message : String(error)); }
  };
  const attempt = async (operation: () => Promise<void>) => {
    try { await operation(); } catch (error) { report.issues.push(error instanceof Error ? error.message : String(error)); }
  };
  const fields = (value: unknown, keys: string[], context: string) => {
    check(() => { record(value, context); });
    const target = object(value);
    for (const key of keys) check(() => { text(target[key], `${context}.${key}`); });
    return target;
  };
  check(() => { assert(world.status === "draft" || world.status === "ready", "status : draft ou ready attendu."); });
  fields(world, ["name", "description", "hub", "map", "icon"], id);
  check(() => { assert(world.style === "toon" || world.style === "pixel", "style : toon ou pixel attendu."); });
  const style: Style = world.style === "pixel" ? "pixel" : "toon";
  fields(world.palette, ["bg", "accent", "panel", "ink"], "palette");
  fields(world.vocab, ["hub", "hp", "damage", "currency", "boss", "adventureStart"], "vocab");
  fields(world.player, ["front", "back"], "player");
  const ui = fields(world.ui, ["background", "surface", "elevated", "ink", "muted", "accent", "accentInk", "border", "success", "danger", "radius", "borderWidth", "fontFamily", "--ui-bg", "--ui-ink", "--ui-accent", "--ui-font-display", "--ui-font-body", "--ui-motion"], "ui");
  check(() => { assert(ui.frame === null || typeof ui.frame === "string", "ui.frame : chemin ou null attendu."); });
  check(() => { text(style === "pixel" ? ui["--ui-frame"] : ui["--ui-border"], style === "pixel" ? "ui.--ui-frame" : "ui.--ui-border"); });
  if (style === "pixel") check(() => { assert(ui.frame === "ui/frame.svg", "ui.frame : cadre pixel ui/frame.svg requis (9×9)."); });
  const layout = object(world.layout);
  check(() => { record(world.layout, "layout"); });
  for (const [key, count] of [["hub", 4], ["nodes", 5]] as const) {
    const list = entries(layout[key]);
    check(() => { assert(list.length === count, `layout.${key} : ${count} positions attendues.`); });
    list.forEach((value, index) => check(() => { point(value, `layout.${key}[${index}]`); }));
  }
  for (const key of ["player", "sprite", "hubSize"]) check(() => { point(layout[key], `layout.${key}`, key !== "player"); });
  check(() => { assert(typeof layout.scale === "number" && Number.isFinite(layout.scale) && layout.scale > 0, "layout.scale : nombre positif attendu."); });
  check(() => { assert(typeof layout.mapOffset === "number" && Number.isFinite(layout.mapOffset), "layout.mapOffset : nombre attendu."); });
  const npcs = entries(world.npcs);
  check(() => { assert(!npcs.some((npc) => object(npc).role === "advisor"), "npcs : Sybille est un personnage transverse ; une conseillère propre à l'univers est interdite."); });
  check(() => { assert(npcs.length === 3, "npcs : trois PNJ propres à l'univers attendus."); });
  npcs.forEach((npc, index) => fields(npc, ["role", "name", "sprite", "color"], `npcs[${index}]`));
  check(() => { assert(roles.every((role) => npcs.filter((npc) => object(npc).role === role).length === 1), "npcs : un guide, teacher-2 et merchant attendus, chacun une seule fois."); });
  const zones = entries(world.zones);
  check(() => { assert(zones.length === 4, "zones : quatre zones attendues."); });
  zones.forEach((zone, index) => fields(zone, ["name", "bg", "enemy", "enemyName"], `zones[${index}]`));
  fields(world.boss, ["name", "sprite", "bg"], "boss");
  const items = object(world.items);
  check(() => { record(world.items, "items"); });
  for (const key of ["shield", "hint", "fiftyFifty"]) fields(items[key], ["name", "sprite", "description"], `items.${key}`);
  const relics = entries(items.relics);
  check(() => { assert(relics.length === 3, "items.relics : trois reliques attendues."); });
  relics.forEach((item, index) => fields(item, ["name", "sprite", "description"], `items.relics[${index}]`));
  const music = object(world.music);
  check(() => { record(world.music, "music"); });
  for (const key of ["hub", "battle", "victory"]) check(() => { assert(music[key] === null || typeof music[key] === "string", `music.${key} : chemin audio ou null attendu.`); if (music[key] !== null) text(music[key], `music.${key}`); });
  const palette = new Set<string>();
  if (style === "pixel") {
    check(() => { assert(Array.isArray(world.pixelPalette), "pixelPalette : liste de couleurs attendue."); });
    for (const color of entries(world.pixelPalette)) check(() => { palette.add(text(color, "pixelPalette").toUpperCase()); });
    check(() => { assert(palette.size >= 16 && palette.size <= 24, "pixelPalette : 16 à 24 couleurs distinctes requises."); });
    check(() => { text(world.tiles, "tiles"); });
  }
  const placeholders = (value: unknown, context: string) => {
    if (typeof value === "string" && /À\s+RENOMMER|\bTODO\b/i.test(value)) report.issues.push(`${context} : texte provisoire à remplacer.`);
    else if (Array.isArray(value)) value.forEach((entry, index) => placeholders(entry, `${context}[${index}]`));
    else if (value !== null && typeof value === "object") Object.entries(value).forEach(([key, entry]) => placeholders(entry, `${context}.${key}`));
  };
  placeholders(world, id);
  const directory = path.join(root, "public/worlds", id);
  const checked = new Set<string>();
  const assets = collectWorldAssets(world);
  for (const asset of assets) {
    let file: string;
    try {
      file = await assertFile(directory, asset.file);
      if (asset.counted) report.assetsPresent++;
    } catch (error) {
      report.missingAssets.push(asset.file);
      report.issues.push(error instanceof Error ? error.message : String(error));
      continue;
    }
    await attempt(async () => {
      assert(/\.(svg|png)$/i.test(asset.file), `${asset.field} : image SVG ou PNG attendue.`);
      const expected = dimensions[style][asset.kind];
      if (asset.file.endsWith(".svg")) await checkSvg(file, style, palette, expected);
      else {
        const [width, height] = pngDimensions(await readFile(file), asset.file);
        if (expected) assert(width === expected[0] && height === expected[1], `${asset.file} : taille attendue ${expected.join("×")}, reçue ${width}×${height}.`);
        if (asset.kind === "tiles") assert(width % 16 === 0 && height % 16 === 0, `${asset.file} : atlas de tuiles 16×16 attendu.`);
      }
    });
    checked.add(file);
  }
  await attempt(async () => {
    for (const file of await svgFiles(directory)) if (!checked.has(file)) await attempt(() => checkSvg(file, style, palette, undefined));
  });
  const bossBackground = object(world.boss).bg;
  if (typeof bossBackground === "string" && !assets.some((asset) => asset.file === bossBackground)) await attempt(async () => {
    const file = await assertFile(directory, bossBackground);
    if (bossBackground.endsWith(".svg")) await checkSvg(file, style, palette, dimensions[style].zone);
    else {
      const size = pngDimensions(await readFile(file), bossBackground);
      assert(size[0] === dimensions[style].zone[0] && size[1] === dimensions[style].zone[1], `${bossBackground} : dimensions de zone attendues.`);
    }
  });
  for (const value of Object.values(music)) if (typeof value === "string" && !/\bTODO\b/i.test(value)) await attempt(async () => { await assertFile(directory, value); });
  if (world.assetPack !== undefined) {
    const pack = fields(world.assetPack, ["name", "author", "license", "source", "licenseFile"], "assetPack");
    await attempt(async () => {
      assert(/^https?:\/\//.test(text(pack.source, "assetPack.source")), "assetPack.source : URL de provenance attendue.");
      const file = await assertFile(directory, text(pack.licenseFile, "assetPack.licenseFile"));
      text(await readFile(file, "utf8"), "assetPack.licenseFile");
    });
  }
  const packsFile = path.join(root, "public/worlds/packs.json");
  if (existsSync(packsFile)) await attempt(async () => {
    const packs: unknown = JSON.parse(await readFile(packsFile, "utf8"));
    assert(Array.isArray(packs), "packs.json : liste attendue.");
    for (const entry of packs.filter((pack: unknown) => object(pack).world === id)) {
      const pack = record(entry, "packs.json");
      for (const key of ["author", "license", "source"]) text(pack[key], `packs.json.${key}`);
      const reference = text(pack.licenseFile, "packs.json.licenseFile");
      text(await readFile(await assertFile(path.join(root, "public/worlds"), reference), "utf8"), reference);
    }
  });
  if (assets.some((asset) => asset.file.startsWith("vendor/"))) check(() => { assert(world.assetPack !== undefined, "Assets vendor : provenance assetPack et licence requises."); });
  const todoFile = path.join(directory, "TODO.md");
  if (existsSync(todoFile)) await attempt(async () => {
    const todo = await readFile(todoFile, "utf8");
    assert(!/(?:^-\s*\[\s*\])|(?:À REMPLACER)/gmi.test(todo), "TODO.md : assets bouchons ou tâches encore à remplacer.");
  });
  report.missingAssets = [...new Set(report.missingAssets)];
  report.issues = [...new Set(report.issues)];
  return report;
}

