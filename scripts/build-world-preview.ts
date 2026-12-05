import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import type { WorldConfig } from "../src/worlds/index";
import { pngDimensions } from "./world-image.js";
import { worldConfigFiles } from "./world-configs.js";

const root = process.cwd();
const output = join(root, "public/worlds");
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
// Node reserves the first two arguments for the executable and script paths.
const worlds = worldConfigFiles(join(root, "src/worlds"), process.argv.slice(2)).map((file) => JSON.parse(readFileSync(join(root, "src/worlds", file), "utf8")) as WorldConfig).sort((a, b) => b.style.localeCompare(a.style));

function svg(world: WorldConfig, file: string): string {
  return readFileSync(join(output, world.id, file), "utf8").replace(/<\?xml[^>]*\?>/g, "");
}

function image(world: WorldConfig, file: string, label: string): string {
  const buffer = readFileSync(join(output, world.id, file));
  let width: number;
  let height: number;
  if (file.endsWith(".png")) {
    [width, height] = pngDimensions(buffer, `${world.id}/${file}`);
  } else {
    const source = buffer.toString("utf8");
    const svgWidth = source.match(/<svg[^>]*\bwidth="(\d+)"/);
    const svgHeight = source.match(/<svg[^>]*\bheight="(\d+)"/);
    assert(svgWidth && svgHeight, `Dimensions manquantes : ${world.id}/${file}`);
    width = Number(svgWidth[1]);
    height = Number(svgHeight[1]);
  }
  return `<img src="${world.id}/${escape(file)}" alt="${escape(label)}" width="${width}" height="${height}" style="--native-width:${width}px;--native-height:${height}px" loading="lazy">`;
}

function card(world: WorldConfig, file: string, name: string, color?: string): string {
  const recolorable = color !== undefined && file.endsWith(".svg");
  const content = recolorable ? svg(world, file) : image(world, file, name);
  return `<article class="asset-card" data-file="${escape(file)}">
    <button class="asset-art" type="button" data-inspect aria-label="Agrandir : ${escape(name)}"${recolorable ? ` style="color:${color}" data-npc` : ""}>${content}</button>
    <div class="asset-caption"><strong>${escape(name)}</strong><a href="${world.id}/${file}" target="_blank" rel="noopener">${escape(file)} <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function group(title: string, kind: string, cards: string[]): string {
  return `<div class="asset-group"><div class="group-heading"><h3>${title}</h3><span>${cards.length} fichiers</span></div><div class="asset-grid ${kind}">${cards.join("")}</div></div>`;
}

function worldSection(world: WorldConfig, index: number): string {
  const pixels = world.style === "pixel";
  const layout = world.layout;
  const residentStyle = (point: number[]) => `left:${point[0] / layout.hubSize[0] * 100}%;top:${point[1] / layout.hubSize[1] * 100}%;width:${layout.sprite[0] / layout.hubSize[0] * 100}%;height:${layout.sprite[1] / layout.hubSize[1] * 100}%`;
  const residents = world.npcs.map((npc, index) => `<span class="resident resident-${npc.role}" style="color:${npc.color};${residentStyle(layout.hub[index])}" data-npc>${npc.sprite.endsWith(".svg") ? svg(world, npc.sprite) : image(world, npc.sprite, npc.name)}</span>`).join("");
  const pixelPalette = world.pixelPalette;
  if (pixels) assert(pixelPalette, `Palette pixel manquante : ${world.id}`);
  const swatches = world.assetPack ? [] : pixels ? pixelPalette! : Object.values(world.palette);
  const scenes = [card(world, world.hub, world.vocab.hub), card(world, world.map, "La route de l'aventure"), ...world.zones.map((zone) => card(world, zone.bg, zone.name))];
  const characters = [...world.npcs.map((npc) => card(world, npc.sprite, npc.name, npc.color)), card(world, world.player.front, "L'aventurière · face"), card(world, world.player.back, "L'aventurière · dos")];
  const encounters = [...world.zones.map((zone) => card(world, zone.enemy, zone.enemyName)), card(world, world.boss.sprite, world.boss.name)];
  const items = [world.items.shield, world.items.hint, world.items.fiftyFifty, ...world.items.relics].map((item) => card(world, item.sprite, item.name));
  const extras = [card(world, world.icon, "Vignette de l'univers")];
  if (world.tiles) extras.push(card(world, world.tiles, "Tuiles 16 × 16 · atlas"));
  if (world.ui.frame !== null) extras.push(card(world, world.ui.frame, "Cadre des fenêtres"));
  const outfit = world.assetPack ? `<p class="small-note">Graphismes : <a href="${escape(world.assetPack.source)}" target="_blank" rel="noopener">${escape(world.assetPack.name)}</a>, ${escape(world.assetPack.author)} · ${escape(world.assetPack.license)}. <a href="${world.id}/${escape(world.assetPack.licenseFile)}">Licence du pack</a>.</p>` : `<label class="color-control">Tenue des PNJ <input type="color" value="${world.palette.accent}" data-outfit><span aria-hidden="true">↗</span></label><p class="small-note">Choisissez une couleur pour essayer les tenues. Le décor et les accessoires gardent leurs couleurs.</p>`;
  return `<section class="world ${world.style}" id="${world.id}" data-world="${world.style}">
    <div class="world-title"><div><p class="eyebrow">MONDE 0${index + 1} / ${pixels ? "JRPG 16 BITS" : "TOON CHUBBY"}</p><h2>${escape(world.name)}</h2><p class="world-description">${escape(world.description)}</p></div><span class="style-badge">${world.assetPack ? "Pack CC0 · zoom ×4" : pixels ? "Palette 24 couleurs · zoom ×4" : "Traits ronds · aplats lumineux"}</span></div>
    <div class="world-intro"><div class="hub-viewport"><div class="hub-scene"><img class="hub-bg" src="${world.id}/${world.hub}" alt="${escape(world.vocab.hub)}">${residents}<span class="resident resident-player" style="${residentStyle(layout.player)}">${world.player.front.endsWith(".svg") ? svg(world, world.player.front) : image(world, world.player.front, "L'aventurière")}</span></div></div>
      <div class="world-notes"><p class="eyebrow">BIENVENUE AU QG</p><h3>${escape(world.vocab.hub)}</h3><p>Quatre compagnons, une place pour votre aventurière. Les personnages sont posés sur le décor avec leurs propres fichiers.</p><div class="palette" aria-label="Palette de l'univers">${swatches.map((color) => `<span style="background:${color}" title="${color}"></span>`).join("")}</div>${outfit}<a class="text-link" href="maquette.html?world=${encodeURIComponent(world.id)}#ecran-hub">Jouer dans cet univers ↗</a><a class="text-link" href="#${world.id}-assets">Explorer les ${scenes.length + characters.length + encounters.length + items.length + extras.length} assets <span aria-hidden="true">↓</span></a></div>
    </div>
    <div id="${world.id}-assets">${group("Les lieux de l'aventure", "scenery", scenes)}${group("Les habitants & le joueur", "characters", characters)}${group("Les rencontres", "encounters", encounters)}${group("Jokers & petits trésors", "items", items)}${group("La boîte à outils", "extras", extras)}</div>
  </section>`;
}

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>Flamel · Atelier des mondes</title><link rel="stylesheet" href="preview.css"></head>
<body data-surface="paper"><header class="topbar"><a class="wordmark" href="#top"><span class="brand-mark" aria-hidden="true">✦</span> flamel<span class="wordmark-sub">LES QUÊTES DU SAVOIR</span></a><span class="edition">CARNET D'EXPLORATION <b>${worlds.length} UNIVERS</b></span></header>
<main id="top"><div class="hero"><div><p class="eyebrow">L'ATELIER DES MONDES</p><h1>Des portes vers<br>l'<em>aventure.</em></h1><p class="hero-copy">Des personnages, des rencontres et des décors à explorer.<br>Découvrez les ${worlds.length} univers de Flamel.</p></div><div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div><img class="hero-icon toon-icon" src="fantasy-toon/icon.svg" alt=""><span class="hero-star">✦</span><img class="hero-icon pixel-icon" src="fantasy-pixel/pack/icon.png" alt=""><span class="hero-caption">MÊME QUÊTE, DEUX STYLES.</span></div></div>
<nav class="toolbar" aria-label="Options de la planche"><div class="filters" aria-label="Style graphique"><button type="button" data-filter="all" aria-pressed="true">Tous les mondes</button><button type="button" data-filter="toon" aria-pressed="false">Toon chubby</button><button type="button" data-filter="pixel" aria-pressed="false">JRPG 16 bits</button></div><div class="toolbar-extras"><a class="mockup-link" href="maquette.html#ecran-hub">Jouer la maquette ↗</a><a class="mockup-link" href="packs.html">Packs gratuits ↗</a><label class="surface-control">Fond des sprites <select id="surface" aria-label="Fond des sprites"><option value="paper">Parchemin</option><option value="checker">Damier</option><option value="night">Nuit</option></select></label></div></nav>
<div class="planche-note"><span aria-hidden="true">✦</span> Cliquez sur un asset pour le voir en grand. Son nom ouvre le fichier original.</div>
${worlds.map(worldSection).join("")}
<footer><a class="wordmark" href="#top">flamel</a><p>Des questions, des rencontres, des mondes à explorer.</p><a href="#top">Retour en haut ↑</a></footer></main>
<dialog id="inspector" aria-labelledby="inspect-title"><div class="dialog-header"><div><p class="eyebrow">À LA LOUPE</p><h2 id="inspect-title"></h2></div><button type="button" id="close-inspector" aria-label="Fermer">×</button></div><div id="inspect-art"></div><p id="inspect-meta"></p><a id="inspect-source" target="_blank" rel="noopener">Ouvrir le fichier original ↗</a></dialog>
<script src="preview.js"></script></body></html>`;
const mockup = join(root, "docs/maquettes/index.html");
assert(existsSync(mockup), "La maquette source docs/maquettes/index.html est absente.");
const mockupHtml = readFileSync(mockup, "utf8").replaceAll("../../public/worlds/", "./");
writeFileSync(join(output, "worlds.js"), `globalThis.FLAMEL_ASSET_BASE = new URL("./", document.currentScript.src).href;\nglobalThis.FLAMEL_WORLDS = ${JSON.stringify(worlds, null, 2)};\n`);
writeFileSync(join(output, "preview.html"), html);
writeFileSync(join(output, "maquette.html"), mockupHtml);
process.stdout.write(`Planche générée : ${worlds.length} univers dans public/worlds/preview.html\n`);
process.stdout.write("Maquette publiée : public/worlds/maquette.html\n");
