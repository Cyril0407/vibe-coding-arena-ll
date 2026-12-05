import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import type { WorldConfig } from "../src/worlds/index";
import { pngDimensions } from "./world-image.js";
import { worldConfigFiles } from "./world-configs.js";
import { inspectWorld } from "./world-validation.ts";
import type { WorldReport } from "./world-validation.ts";
import { parseAvailableWorlds } from "../src/worlds/config.ts";
import { getCharacter, sharedCharacters } from "../src/worlds/characters.ts";

/** Regenerate every file derived from src/worlds/*.json, including the app registry. */
export async function buildWorlds(root = resolve(fileURLToPath(new URL("..", import.meta.url)))): Promise<void> {
const output = join(root, "public/worlds");
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const files = worldConfigFiles(join(root, "src/worlds"), []);
const reports = await Promise.all(files.map((file) => inspectWorld(root, file)));
const invalidReady = reports.filter((report) => report.status === "ready" && report.issues.length > 0);
assert(invalidReady.length === 0, invalidReady.map((report) => `${report.id} :\n${report.issues.join("\n")}`).join("\n"));
const sources = files.map((file, index) => {
  const raw: unknown = JSON.parse(readFileSync(join(root, "src/worlds", file), "utf8"));
  assert(raw !== null && typeof raw === "object" && !Array.isArray(raw), `${file} : objet attendu.`);
  return { file, raw: raw as Record<string, unknown>, report: reports[index] };
});
const worlds = parseAvailableWorlds(sources.map(({ raw }) => raw));

function assetPath(world: Pick<WorldConfig, "id">, file: string): string | undefined {
  const directory = resolve(output, world.id);
  const candidate = resolve(directory, file);
  const local = relative(directory, candidate);
  if (isAbsolute(file) || /^[a-z][a-z\d+.-]*:/i.test(file) || local === ".." || local.startsWith(`..${sep}`)) return undefined;
  return existsSync(candidate) ? candidate : undefined;
}

function svg(world: WorldConfig, file: string): string {
  // Only ready SVGs have passed the strict checks needed for inline recoloring.
  if (world.status === "draft") return image(world, file, file);
  return readFileSync(join(output, world.id, file), "utf8").replace(/<\?xml[^>]*\?>/g, "");
}

function image(world: Pick<WorldConfig, "id">, file: string, label: string): string {
  try {
  const filename = assetPath(world, file);
  if (filename === undefined) return `<span class="asset-missing">Fichier absent : ${escape(file)}</span>`;
  const buffer = readFileSync(filename);
  let width: number;
  let height: number;
  if (file.endsWith(".png")) {
    [width, height] = pngDimensions(buffer, `${world.id}/${file}`);
  } else {
    const source = buffer.toString("utf8");
    const svgWidth = source.match(/<svg[^>]*\bwidth="(\d+)"/);
    const svgHeight = source.match(/<svg[^>]*\bheight="(\d+)"/);
    if (!svgWidth || !svgHeight) return `<span class="asset-missing">Dimensions à corriger : ${escape(file)}</span>`;
    width = Number(svgWidth[1]);
    height = Number(svgHeight[1]);
  }
  return `<img src="${encodeURIComponent(world.id)}/${file.split("/").map(encodeURIComponent).join("/")}" alt="${escape(label)}" width="${width}" height="${height}" style="--native-width:${width}px;--native-height:${height}px" loading="lazy">`;
  } catch {
    return `<span class="asset-missing">Fichier à corriger : ${escape(file)}</span>`;
  }
}

function card(world: WorldConfig, file: string, name: string, color?: string): string {
  const recolorable = color !== undefined && file.endsWith(".svg");
  const content = recolorable ? svg(world, file) : image(world, file, name);
  return `<article class="asset-card" data-file="${escape(file)}">
    <button class="asset-art" type="button"${content.startsWith("<span") ? " disabled" : " data-inspect"} aria-label="Agrandir : ${escape(name)}"${recolorable ? ` style="color:${escape(color)}" data-npc` : ""}>${content}</button>
    <div class="asset-caption"><strong>${escape(name)}</strong><a href="${encodeURIComponent(world.id)}/${file.split("/").map(encodeURIComponent).join("/")}" target="_blank" rel="noopener">${escape(file)} <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function group(title: string, kind: string, cards: string[]): string {
  return `<div class="asset-group"><div class="group-heading"><h3>${title}</h3><span>${cards.length} fichiers</span></div><div class="asset-grid ${kind}">${cards.join("")}</div></div>`;
}

function sharedCharacterImage(world: WorldConfig, id: "sybille" | "flamel"): string {
  const character = getCharacter(id, world);
  return `<img src="..${character.sprite}" alt="${escape(character.name)}" width="${character.width}" height="${character.height}" style="--native-width:${character.width}px;--native-height:${character.height}px" loading="lazy">`;
}

function sharedCharacterCard(world: WorldConfig, id: "sybille" | "flamel"): string {
  const character = getCharacter(id, world);
  assert(existsSync(join(root, "public", character.sprite)), `${character.sprite} : personnage transverse absent.`);
  return `<article class="asset-card" data-file="${character.sprite}"><button class="asset-art" type="button" data-inspect aria-label="Agrandir : ${escape(character.name)}">${sharedCharacterImage(world, id)}</button><div class="asset-caption"><strong>${escape(character.name)}</strong><a href="..${character.sprite}" target="_blank" rel="noopener">${character.sprite} <span aria-hidden="true">↗</span></a></div></article>`;
}

function worldLinks(report: WorldReport): string {
  const query = `world=${encodeURIComponent(report.id)}${report.status === "draft" ? "&amp;drafts=1" : ""}`;
  return `<div class="world-links"><a href="../../docs/maquettes/index.html?${query}">Voir dans les maquettes ↗</a><a href="../../docs/maquettes/styles-menus.html?${query}">Styles de menu ↗</a><a href="maquette.html?${query}#ecran-hub">Ouvrir la maquette publiée ↗</a></div>`;
}

function worldHealth(report: WorldReport): string {
  const missing = report.missingAssets.length > 0
    ? `<p>Assets manquants :</p><ul>${report.missingAssets.map((file) => `<li><code>${escape(file)}</code></li>`).join("")}</ul>`
    : "<p>Aucun asset de jeu manquant.</p>";
  const issues = report.issues.length > 0
    ? `<details><summary>${report.issues.length} point${report.issues.length > 1 ? "s" : ""} à corriger</summary><ul>${report.issues.map((issue) => `<li>${escape(issue)}</li>`).join("")}</ul></details>`
    : "<p>Contrôles de publication validés.</p>";
  return `<div class="world-health"><span class="status-badge ${report.status}">${report.status === "ready" ? "Prêt" : "Brouillon"}</span><strong>${report.assetsPresent} / ${report.assetsTotal} assets de jeu présents</strong>${missing}${issues}<p class="small-note">L’icône, le cadre pixel, les tuiles et les licences sont contrôlés en complément des ${report.assetsTotal} assets de jeu propres à l’univers.</p>${worldLinks(report)}</div>`;
}

function dashboardCard(raw: Record<string, unknown>, report: WorldReport): string {
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name : report.id;
  const hub = typeof raw.hub === "string" ? image({ id: report.id }, raw.hub, `QG · ${name}`) : "<span class=\"asset-missing\">Décor du QG manquant</span>";
  const icon = typeof raw.icon === "string" ? image({ id: report.id }, raw.icon, "Icône") : "<span class=\"asset-missing\">Icône manquante</span>";
  return `<article class="dashboard-card ${raw.style === "pixel" ? "pixel" : "toon"}"><a class="dashboard-art" href="#${report.id}">${hub}<span class="dashboard-icon">${icon}</span></a><div class="dashboard-copy"><h2><a href="#${report.id}">${escape(name)}</a></h2>${worldHealth(report)}</div></article>`;
}

function worldSection(world: WorldConfig, index: number): string {
  const pixels = world.style === "pixel";
  const layout = world.layout;
  const residentStyle = (point: number[]) => `left:${point[0] / layout.hubSize[0] * 100}%;top:${point[1] / layout.hubSize[1] * 100}%;width:${layout.sprite[0] / layout.hubSize[0] * 100}%;height:${layout.sprite[1] / layout.hubSize[1] * 100}%`;
  const residents = world.npcs.map((npc, index) => `<span class="resident resident-${npc.role}" style="color:${npc.color};${residentStyle(layout.hub[index])}" data-npc>${npc.sprite.endsWith(".svg") ? svg(world, npc.sprite) : image(world, npc.sprite, npc.name)}</span>`).join("") + `<span class="resident resident-advisor" style="${residentStyle(layout.hub[3])}">${sharedCharacterImage(world, "sybille")}</span>`;
  const pixelPalette = world.pixelPalette;
  const swatches = world.assetPack ? [] : pixels ? pixelPalette ?? [] : Object.values(world.palette);
  const scenes = [card(world, world.hub, world.vocab.hub), card(world, world.map, "La route de l'aventure"), ...world.zones.map((zone) => card(world, zone.bg, zone.name))];
  const characters = [...world.npcs.map((npc) => card(world, npc.sprite, npc.name, npc.color)), card(world, world.player.front, "L'aventurière · face"), card(world, world.player.back, "L'aventurière · dos")];
  const shared = [sharedCharacterCard(world, "sybille"), sharedCharacterCard(world, "flamel")];
  const encounters = [...world.zones.map((zone) => card(world, zone.enemy, zone.enemyName)), card(world, world.boss.sprite, world.boss.name)];
  const items = [world.items.shield, world.items.hint, world.items.fiftyFifty, ...world.items.relics].map((item) => card(world, item.sprite, item.name));
  const extras = [card(world, world.icon, "Vignette de l'univers")];
  if (world.tiles) extras.push(card(world, world.tiles, "Tuiles 16 × 16 · atlas"));
  if (world.ui.frame !== null) extras.push(card(world, world.ui.frame, "Cadre des fenêtres"));
  const outfit = world.assetPack ? `<p class="small-note">Graphismes : <a href="${escape(world.assetPack.source)}" target="_blank" rel="noopener">${escape(world.assetPack.name)}</a>, ${escape(world.assetPack.author)} · ${escape(world.assetPack.license)}. <a href="${world.id}/${escape(world.assetPack.licenseFile)}">Licence du pack</a>.</p>` : `<label class="color-control">Tenue des PNJ <input type="color" value="${world.palette.accent}" data-outfit><span aria-hidden="true">↗</span></label><p class="small-note">Choisissez une couleur pour essayer les tenues. Le décor et les accessoires gardent leurs couleurs.</p>`;
  return `<section class="world ${world.style}" id="${world.id}" data-world="${world.style}">
    <div class="world-title"><div><p class="eyebrow">MONDE 0${index + 1} / ${pixels ? "JRPG 16 BITS" : "TOON CHUBBY"}</p><h2>${escape(world.name)}</h2><p class="world-description">${escape(world.description)}</p></div><span class="style-badge">${world.assetPack ? "Pack CC0 · zoom ×4" : pixels ? "Palette 24 couleurs · zoom ×4" : "Traits ronds · aplats lumineux"}</span></div>
    ${worldHealth(reports.find((report) => report.id === world.id)!)}
    <div class="world-intro"><div class="hub-viewport"><div class="hub-scene">${image(world, world.hub, world.vocab.hub).replace("<img ", '<img class="hub-bg" ')}${residents}<span class="resident resident-player" style="${residentStyle(layout.player)}">${world.player.front.endsWith(".svg") ? svg(world, world.player.front) : image(world, world.player.front, "L'aventurière")}</span></div></div>
      <div class="world-notes"><p class="eyebrow">BIENVENUE AU QG</p><h3>${escape(world.vocab.hub)}</h3><p>Trois habitants de cet univers, Sybille et votre aventurière. Nicolas Flamel et Sybille gardent leurs visages familiers ; leurs tenues et accessoires sont propres à ce monde, dans son style graphique.</p><div class="palette" aria-label="Palette de l'univers">${swatches.map((color) => `<span style="background:${color}" title="${color}"></span>`).join("")}</div>${outfit}<a class="text-link" href="maquette.html?world=${encodeURIComponent(world.id)}${world.status === "draft" ? "&amp;drafts=1" : ""}#ecran-hub">Jouer dans cet univers ↗</a><a class="text-link" href="#${world.id}-assets">Explorer les ${scenes.length + characters.length + shared.length + encounters.length + items.length + extras.length} assets <span aria-hidden="true">↓</span></a></div>
    </div>
    <div id="${world.id}-assets">${group("Les lieux de l'aventure", "scenery", scenes)}${group("Les habitants & le joueur", "characters", characters)}${group("Flamel & Sybille · les tenues de ce monde", "characters", shared)}${group("Les rencontres", "encounters", encounters)}${group("Jokers & petits trésors", "items", items)}${group("La boîte à outils", "extras", extras)}</div>
  </section>`;
}

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>Flamel · Atelier des mondes</title><link rel="stylesheet" href="preview.css"></head>
<body data-surface="paper"><header class="topbar"><a class="wordmark" href="#top"><span class="brand-mark" aria-hidden="true">✦</span> flamel<span class="wordmark-sub">LES QUÊTES DU SAVOIR</span></a><span class="edition">CARNET D'EXPLORATION <b>${worlds.length} UNIVERS</b></span></header>
<main id="top"><div class="hero"><div><p class="eyebrow">L'ATELIER DES MONDES</p><h1>Des portes vers<br>l'<em>aventure.</em></h1><p class="hero-copy">${reports.filter((report) => report.status === "ready").length} univers prêts · ${reports.filter((report) => report.status === "draft").length} brouillons.<br>Ajoutez un univers, repérez les fichiers manquants et préparez sa publication.</p></div><div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div>${worlds.slice(0, 2).map((world) => `<span class="hero-icon ${world.style}-icon">${image(world, world.icon, "")}</span>`).join("")}<span class="hero-caption">UNE QUÊTE, DES MONDES À CRÉER.</span></div></div>
<section class="dashboard" aria-label="État de tous les univers">${sources.map(({ raw, report }) => dashboardCard(raw, report)).join("")}</section>
<nav class="toolbar" aria-label="Options de la planche"><div class="filters" aria-label="Style graphique"><button type="button" data-filter="all" aria-pressed="true">Tous les mondes</button><button type="button" data-filter="toon" aria-pressed="false">Toon chubby</button><button type="button" data-filter="pixel" aria-pressed="false">JRPG 16 bits</button></div><div class="toolbar-extras"><a class="mockup-link" href="maquette.html#ecran-hub">Jouer la maquette ↗</a><a class="mockup-link" href="packs.html">Packs gratuits ↗</a><label class="surface-control">Fond des sprites <select id="surface" aria-label="Fond des sprites"><option value="paper">Parchemin</option><option value="checker">Damier</option><option value="night">Nuit</option></select></label></div></nav>
<div class="planche-note"><span aria-hidden="true">✦</span> Cliquez sur un asset pour le voir en grand. Son nom ouvre le fichier original.</div>
${sources.map(({ raw, report }, index) => {
  const world = worlds.find((world) => world.id === report.id);
  if (world) return worldSection(world, index);
  return `<section class="world" id="${report.id}" data-world="${raw.style === "pixel" ? "pixel" : "toon"}"><div class="world-title"><h2>${escape(typeof raw.name === "string" ? raw.name : report.id)}</h2></div>${worldHealth(report)}<p>Complétez la configuration pour explorer les assets de cet univers.</p></section>`;
}).join("")}
<footer><a class="wordmark" href="#top">flamel</a><p>Des questions, des rencontres, des mondes à explorer.</p><a href="#top">Retour en haut ↑</a></footer></main>
<dialog id="inspector" aria-labelledby="inspect-title"><div class="dialog-header"><div><p class="eyebrow">À LA LOUPE</p><h2 id="inspect-title"></h2></div><button type="button" id="close-inspector" aria-label="Fermer">×</button></div><div id="inspect-art"></div><p id="inspect-meta"></p><a id="inspect-source" target="_blank" rel="noopener">Ouvrir le fichier original ↗</a></dialog>
<script src="preview-tools.js"></script><script src="preview.js"></script></body></html>`;
const mockup = join(root, "docs/maquettes/index.html");
assert(existsSync(mockup), "La maquette source docs/maquettes/index.html est absente.");
const mockupHtml = readFileSync(mockup, "utf8").replaceAll("../../public/worlds/", "./");
const registry = `// Fichier généré, ne pas modifier.\n// Source : src/worlds/*.json ; node scripts/build-world-preview.ts\nimport { parseAvailableWorlds } from "./config";\n${files.map((file, index) => `import world${index} from ${JSON.stringify(`./${file}`)};`).join("\n")}\n\nexport const allWorlds = parseAvailableWorlds([${files.map((_, index) => `world${index}`).join(", ")}]);\n`;
writeFileSync(join(root, "src/worlds/registry.generated.ts"), registry);
const worldData = JSON.stringify(worlds, null, 2).replaceAll("<", "\\u003c");
const characterData = JSON.stringify(sharedCharacters, null, 2).replaceAll("<", "\\u003c");
writeFileSync(join(output, "worlds.js"), `// Fichier généré, ne pas modifier.\n// Sources : src/worlds/*.json, src/worlds/characters.ts ; node scripts/build-world-preview.ts\n(() => {\n  globalThis.FLAMEL_ASSET_BASE = new URL("./", document.currentScript.src).href;\n  globalThis.FLAMEL_CHARACTERS = ${characterData};\n  const includeDrafts = new URLSearchParams(location.search).get("drafts") === "1";\n  globalThis.FLAMEL_WORLDS = ${worldData}.filter((world) => world.status === "ready" || includeDrafts);\n})();\n`);
writeFileSync(join(output, "preview.html"), html);
writeFileSync(join(output, "maquette.html"), mockupHtml);
process.stdout.write(`Registre et planche générés : ${reports.length} univers dans public/worlds/preview.html\n`);
process.stdout.write("Maquette publiée : public/worlds/maquette.html\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length > 2) throw new Error("Cette commande régénère tous les univers : node scripts/build-world-preview.ts");
  await buildWorlds();
}
