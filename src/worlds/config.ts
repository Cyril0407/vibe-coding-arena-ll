import type { WorldConfig } from "./types";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function object(value: unknown, context: string): JsonRecord {
  if (!isRecord(value)) throw new Error(`${context} : objet attendu.`);
  return value;
}

function text(value: unknown, context: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(`${context} : texte non vide attendu.`);
  return value;
}

function strings(value: JsonRecord, fields: readonly string[], context: string): void {
  for (const field of fields) text(value[field], `${context}.${field}`);
}

function list(value: unknown, length: number, context: string): unknown[] {
  if (!Array.isArray(value) || value.length !== length) throw new Error(`${context} : ${length} entrées attendues.`);
  return value;
}

function pair(value: unknown, context: string): void {
  if (!list(value, 2, context).every((number) => typeof number === "number" && Number.isFinite(number))) {
    throw new Error(`${context} : deux coordonnées finies attendues.`);
  }
}

function asset(value: unknown, context: string): void {
  const reference = text(value, context);
  if (reference.startsWith("/") || reference.includes("\\") || /^[a-z][a-z\d+.-]*:/i.test(reference) || reference.split("/").some((part) => part === "..")) {
    throw new Error(`${context} : chemin local à l'univers attendu.`);
  }
}

function item(value: unknown, context: string): void {
  const entry = object(value, context);
  strings(entry, ["name", "description"], context);
  asset(entry.sprite, `${context}.sprite`);
}

/** Vérifie le contrat utilisé par l'app, sans dépendance au système de fichiers. */
function assertWorldConfig(value: unknown): asserts value is WorldConfig {
  const config = object(value, "Univers");
  const id = text(config.id, "Univers.id");
  if (!/^[a-z][a-z\d]*(?:-[a-z\d]+)*$/.test(id)) throw new Error(`Univers.id : identifiant kebab-case attendu (${id}).`);
  if (config.status !== "draft" && config.status !== "ready") throw new Error(`${id}.status : draft ou ready attendu.`);
  if (config.style !== "toon" && config.style !== "pixel") throw new Error(`${id}.style : toon ou pixel attendu.`);
  strings(config, ["name", "description"], id);
  for (const field of ["hub", "map", "icon"]) asset(config[field], `${id}.${field}`);
  if (config.tiles !== undefined) asset(config.tiles, `${id}.tiles`);

  const layout = object(config.layout, `${id}.layout`);
  for (const key of ["player", "sprite", "hubSize"]) pair(layout[key], `${id}.layout.${key}`);
  list(layout.hub, 4, `${id}.layout.hub`).forEach((point) => pair(point, `${id}.layout.hub`));
  list(layout.nodes, 5, `${id}.layout.nodes`).forEach((point) => pair(point, `${id}.layout.nodes`));
  if (typeof layout.mapOffset !== "number" || !Number.isFinite(layout.mapOffset)) throw new Error(`${id}.layout.mapOffset : nombre fini attendu.`);
  if (typeof layout.scale !== "number" || !Number.isFinite(layout.scale) || layout.scale <= 0) throw new Error(`${id}.layout.scale : nombre positif attendu.`);

  strings(object(config.palette, `${id}.palette`), ["bg", "accent", "panel", "ink"], `${id}.palette`);
  const ui = object(config.ui, `${id}.ui`);
  strings(ui, ["--ui-bg", "--ui-ink", "--ui-accent", "--ui-font-display", "--ui-font-body", "--ui-motion", "background", "surface", "elevated", "ink", "muted", "accent", "accentInk", "border", "success", "danger", "radius", "borderWidth", "fontFamily"], `${id}.ui`);
  for (const optional of ["--ui-border", "--ui-frame"]) {
    if (ui[optional] !== undefined) text(ui[optional], `${id}.ui.${optional}`);
  }
  if (config.style === "pixel") {
    if (ui.frame !== "ui/frame.svg") throw new Error(`${id}.ui.frame : ui/frame.svg attendu pour le pixel.`);
    text(ui["--ui-frame"], `${id}.ui.--ui-frame`);
    const palette = config.pixelPalette;
    if (!Array.isArray(palette) || palette.length < 16 || palette.length > 24) throw new Error(`${id}.pixelPalette : 16 à 24 couleurs attendues.`);
    palette.forEach((color) => text(color, `${id}.pixelPalette`));
  } else {
    text(ui["--ui-border"], `${id}.ui.--ui-border`);
    if (ui.frame !== null) asset(ui.frame, `${id}.ui.frame`);
  }
  if (config.pixelPalette !== undefined) {
    if (!Array.isArray(config.pixelPalette)) throw new Error(`${id}.pixelPalette : tableau attendu.`);
    config.pixelPalette.forEach((color) => text(color, `${id}.pixelPalette`));
  }
  strings(object(config.vocab, `${id}.vocab`), ["hub", "hp", "damage", "currency", "boss", "adventureStart"], `${id}.vocab`);
  const player = object(config.player, `${id}.player`);
  for (const direction of ["front", "back"]) asset(player[direction], `${id}.player.${direction}`);
  if (Array.isArray(config.npcs) && config.npcs.some((npc) => isRecord(npc) && npc.role === "advisor")) {
    throw new Error(`${id}.npcs : Sybille est un personnage transverse ; une conseillère propre à l'univers est interdite.`);
  }
  const npcs = list(config.npcs, 3, `${id}.npcs`);
  for (const [index, raw] of npcs.entries()) {
    const npc = object(raw, `${id}.npcs.${index}`);
    strings(npc, ["role", "name", "color"], `${id}.npcs.${index}`);
    asset(npc.sprite, `${id}.npcs.${index}.sprite`);
  }
  for (const role of ["guide", "teacher-2", "merchant"]) {
    if (npcs.filter((npc) => isRecord(npc) && npc.role === role).length !== 1) {
      throw new Error(`${id}.npcs : un guide, teacher-2 et merchant attendus, chacun une seule fois.`);
    }
  }
  for (const [index, raw] of list(config.zones, 4, `${id}.zones`).entries()) {
    const zone = object(raw, `${id}.zones.${index}`);
    strings(zone, ["name", "enemyName"], `${id}.zones.${index}`);
    for (const field of ["bg", "enemy"]) asset(zone[field], `${id}.zones.${index}.${field}`);
  }
  const boss = object(config.boss, `${id}.boss`);
  text(boss.name, `${id}.boss.name`);
  for (const field of ["sprite", "bg"]) asset(boss[field], `${id}.boss.${field}`);
  const items = object(config.items, `${id}.items`);
  for (const key of ["shield", "hint", "fiftyFifty"]) item(items[key], `${id}.items.${key}`);
  list(items.relics, 3, `${id}.items.relics`).forEach((relic, index) => item(relic, `${id}.items.relics.${index}`));
  const music = object(config.music, `${id}.music`);
  for (const scene of ["hub", "battle", "victory"]) {
    if (music[scene] !== null) asset(music[scene], `${id}.music.${scene}`);
  }
  if (config.assetPack !== undefined) {
    const pack = object(config.assetPack, `${id}.assetPack`);
    strings(pack, ["name", "author", "license", "source"], `${id}.assetPack`);
    asset(pack.licenseFile, `${id}.assetPack.licenseFile`);
  }
}

export function parseWorldConfig(value: unknown): WorldConfig {
  assertWorldConfig(value);
  return value;
}

/** Un brouillon incomplet reste visible dans l'Atelier, sans casser les écrans de jeu. */
export function parseAvailableWorlds(configs: readonly unknown[]): readonly WorldConfig[] {
  return configs.flatMap((config) => {
    try {
      return [parseWorldConfig(config)];
    } catch (error) {
      if (isRecord(config) && config.status === "draft") return [];
      throw error;
    }
  });
}
