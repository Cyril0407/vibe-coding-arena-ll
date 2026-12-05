import type { WorldStyle } from "../worlds/types";

export type SharedCharacterId = "flamel" | "sybille";

export interface CharacterSprite {
  sprite: string;
  width: number;
  height: number;
}

export interface SharedCharacter {
  id: SharedCharacterId;
  name: string;
  role: string;
  sprites: Readonly<Record<WorldStyle, CharacterSprite>>;
}

/** L'identité reste commune ; le dessin suit le style graphique de l'univers. */
export const sharedCharacters = {
  flamel: {
    id: "flamel",
    name: "Nicolas Flamel",
    role: "Alchimiste · tutoriel",
    sprites: {
      toon: { sprite: "/characters/flamel.svg", width: 190, height: 190 },
      pixel: { sprite: "/characters/flamel-pixel.svg", width: 16, height: 24 },
    },
  },
  sybille: {
    id: "sybille",
    name: "Sybille",
    role: "Conseillère d’orientation",
    sprites: {
      toon: { sprite: "/characters/sybille.svg", width: 64, height: 64 },
      pixel: { sprite: "/characters/sybille-pixel.svg", width: 16, height: 24 },
    },
  },
} as const satisfies Readonly<Record<SharedCharacterId, SharedCharacter>>;

export function getCharacter(id: SharedCharacterId, world: { style: WorldStyle }): Omit<SharedCharacter, "sprites"> & CharacterSprite {
  const { sprites, ...character } = sharedCharacters[id];
  return { ...character, ...sprites[world.style] };
}
