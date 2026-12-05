import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import type { WorldConfig } from "../src/worlds/index";

const root = process.cwd();
const output = join(root, "public/worlds");
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const worlds = readdirSync(join(root, "src/worlds")).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(readFileSync(join(root, "src/worlds", file), "utf8")) as WorldConfig).sort((a, b) => b.style.localeCompare(a.style));

function svg(world: WorldConfig, file: string): string {
  return readFileSync(join(output, world.id, file), "utf8").replace(/<\?xml[^>]*\?>/g, "");
}

function image(world: WorldConfig, file: string, label: string): string {
  const source = svg(world, file);
  const width = source.match(/<svg[^>]*\bwidth="(\d+)"/);
  const height = source.match(/<svg[^>]*\bheight="(\d+)"/);
  assert(width && height, `Dimensions manquantes : ${world.id}/${file}`);
  return `<img src="${world.id}/${escape(file)}" alt="${escape(label)}" width="${width[1]}" height="${height[1]}" style="--native-width:${width[1]}px;--native-height:${height[1]}px" loading="lazy">`;
}

function card(world: WorldConfig, file: string, name: string, color?: string): string {
  const content = color ? svg(world, file) : image(world, file, name);
  return `<article class="asset-card" data-file="${escape(file)}">
    <button class="asset-art" type="button" data-inspect aria-label="Agrandir : ${escape(name)}"${color ? ` style="color:${color}" data-npc` : ""}>${content}</button>
    <div class="asset-caption"><strong>${escape(name)}</strong><a href="${world.id}/${file}" target="_blank" rel="noopener">${escape(file)} <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function group(title: string, kind: string, cards: string[]): string {
  return `<div class="asset-group"><div class="group-heading"><h3>${title}</h3><span>${cards.length} SVG</span></div><div class="asset-grid ${kind}">${cards.join("")}</div></div>`;
}

function worldSection(world: WorldConfig, index: number): string {
  const pixels = world.style === "pixel";
  const residents = world.npcs.map((npc) => `<span class="resident resident-${npc.role}" style="color:${npc.color}" data-npc>${svg(world, npc.sprite)}</span>`).join("");
  const pixelPalette = world.pixelPalette;
  if (pixels) assert(pixelPalette, `Palette pixel manquante : ${world.id}`);
  const swatches = pixels ? pixelPalette! : Object.values(world.palette);
  const scenes = [card(world, world.hub, world.vocab.hub), card(world, world.map, "La route de l'aventure"), ...world.zones.map((zone) => card(world, zone.bg, zone.name))];
  const characters = [...world.npcs.map((npc) => card(world, npc.sprite, npc.name, npc.color)), card(world, world.player.front, "L'aventurière · face"), card(world, world.player.back, "L'aventurière · dos")];
  const encounters = [...world.zones.map((zone) => card(world, zone.enemy, zone.enemyName)), card(world, world.boss.sprite, world.boss.name)];
  const items = [world.items.shield, world.items.hint, world.items.fiftyFifty, ...world.items.relics].map((item) => card(world, item.sprite, item.name));
  const extras = [card(world, world.icon, "Vignette de l'univers")];
  if (world.tiles) extras.push(card(world, world.tiles, "Tuiles 16 × 16 · atlas"));
  return `<section class="world ${world.style}" id="${world.id}" data-world="${world.style}">
    <div class="world-title"><div><p class="eyebrow">MONDE 0${index + 1} / ${pixels ? "RPG PIXEL" : "TOON CHUBBY"}</p><h2>${escape(world.name)}</h2><p class="world-description">${escape(world.description)}</p></div><span class="style-badge">${pixels ? "Grille native · zoom ×4" : "Traits ronds · aplats lumineux"}</span></div>
    <div class="world-intro"><div class="hub-viewport"><div class="hub-scene"><img class="hub-bg" src="${world.id}/${world.hub}" alt="${escape(world.vocab.hub)}">${residents}<span class="resident resident-player">${svg(world, world.player.front)}</span></div></div>
      <div class="world-notes"><p class="eyebrow">BIENVENUE AU QG</p><h3>${escape(world.vocab.hub)}</h3><p>Quatre compagnons, une place pour votre aventurière. Les personnages sont posés sur le décor avec leurs propres SVG.</p><div class="palette" aria-label="Palette de l'univers">${swatches.map((color) => `<span style="background:${color}" title="${color}"></span>`).join("")}</div><label class="color-control">Tenue des PNJ <input type="color" value="${world.palette.accent}" data-outfit><span aria-hidden="true">↗</span></label><p class="small-note">Choisissez une couleur pour essayer les tenues. Le décor et les accessoires gardent leurs couleurs.</p><a class="text-link" href="#${world.id}-assets">Explorer les ${scenes.length + characters.length + encounters.length + items.length + extras.length} assets <span aria-hidden="true">↓</span></a></div>
    </div>
    <div id="${world.id}-assets">${group("Les lieux de l'aventure", "scenery", scenes)}${group("Les habitants & le joueur", "characters", characters)}${group("Les rencontres", "encounters", encounters)}${group("Jokers & petits trésors", "items", items)}${group("La boîte à outils", "extras", extras)}</div>
  </section>`;
}

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>Flamel · Atelier des mondes</title><link rel="stylesheet" href="preview.css"></head>
<body data-surface="paper"><header class="topbar"><a class="wordmark" href="#top"><span class="brand-mark" aria-hidden="true">✦</span> flamel<span class="wordmark-sub">LES QUÊTES DU SAVOIR</span></a><span class="edition">CARNET D'EXPLORATION <b>01 / 02</b></span></header>
<main id="top"><div class="hero"><div><p class="eyebrow">L'ATELIER DES MONDES</p><h1>Deux portes vers<br>l'<em>aventure.</em></h1><p class="hero-copy">Un village tout doux ou un royaume de pixels ?<br>Découvrez les deux premiers univers de Flamel.</p></div><div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div><img class="hero-icon toon-icon" src="fantasy-toon/icon.svg" alt=""><span class="hero-star">✦</span><img class="hero-icon pixel-icon" src="fantasy-pixel/icon.svg" alt=""><span class="hero-caption">MÊME QUÊTE, DEUX STYLES.</span></div></div>
<nav class="toolbar" aria-label="Options de la planche"><div class="filters" aria-label="Style graphique"><button type="button" data-filter="all" aria-pressed="true">Les deux mondes</button><button type="button" data-filter="toon" aria-pressed="false">Toon chubby</button><button type="button" data-filter="pixel" aria-pressed="false">RPG pixel</button></div><label class="surface-control">Fond des sprites <select id="surface"><option value="paper">Parchemin</option><option value="checker">Damier</option><option value="night">Nuit</option></select></label></nav>
<div class="planche-note"><span aria-hidden="true">✦</span> Cliquez sur un asset pour le voir en grand. Son nom ouvre le SVG original.</div>
${worlds.map(worldSection).join("")}
<footer><a class="wordmark" href="#top">flamel</a><p>Des questions, des rencontres, des mondes à explorer.</p><a href="#top">Retour en haut ↑</a></footer></main>
<dialog id="inspector" aria-labelledby="inspect-title"><div class="dialog-header"><div><p class="eyebrow">À LA LOUPE</p><h2 id="inspect-title"></h2></div><button type="button" id="close-inspector" aria-label="Fermer">×</button></div><div id="inspect-art"></div><p id="inspect-meta"></p><a id="inspect-source" target="_blank" rel="noopener">Ouvrir le SVG original ↗</a></dialog>
<script src="preview.js"></script></body></html>`;
writeFileSync(join(output, "preview.html"), html);
process.stdout.write(`Planche générée : ${worlds.length} univers dans public/worlds/preview.html\n`);
