import {
  sharedCharacters as characterIdentities,
  type CharacterSprite,
  type SharedCharacter,
  type SharedCharacterId,
} from "../characters/index.ts";
import type { WorldStyle } from "./types.ts";

const worldSpriteSizes = {
  dinosaures: [16, 24],
  espace: [64, 64],
  "fantasy-pixel": [16, 24],
  "fantasy-toon": [64, 64],
  hantee: [64, 64],
  licorne: [64, 64],
  pirate: [64, 64],
  "post-apo": [64, 64],
  zombies: [64, 64],
} as const;

function worldSprites(id: SharedCharacterId): Readonly<Record<string, CharacterSprite>> {
  return Object.fromEntries(Object.entries(worldSpriteSizes).map(([worldId, [width, height]]) => [worldId, {
    sprite: `/worlds/${worldId}/characters/${id}.svg`, width, height,
  }]));
}

/** Les identités sont communes ; chaque monde possède ses propres costumes. */
export const sharedCharacters = {
  flamel: { ...characterIdentities.flamel, worldSprites: worldSprites("flamel") },
  sybille: { ...characterIdentities.sybille, worldSprites: worldSprites("sybille") },
};

export function getCharacter(
  id: SharedCharacterId,
  world: { id?: string; style: WorldStyle },
): Omit<SharedCharacter, "sprites"> & CharacterSprite {
  const { sprites, worldSprites: costumes, ...character } = sharedCharacters[id];
  const costume = world.id && Object.hasOwn(costumes, world.id) ? costumes[world.id] : sprites[world.style];
  return { ...character, ...costume };
}
