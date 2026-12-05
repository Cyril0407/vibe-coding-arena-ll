import fantasyToon from "./fantasy-toon.json";
import fantasyPixel from "./fantasy-pixel.json";
import hantee from "./hantee.json";
import espace from "./espace.json";

export type WorldStyle = "toon" | "pixel";

export interface WorldItem {
  name: string;
  sprite: string;
  description: string;
}

export interface WorldUiTheme {
  background: string;
  surface: string;
  elevated: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  border: string;
  success: string;
  danger: string;
  radius: string;
  borderWidth: string;
  fontFamily: string;
  frame: string | null;
}

export interface WorldConfig {
  id: string;
  name: string;
  style: WorldStyle;
  layout: { hub: number[][]; player: number[]; nodes: number[][]; mapOffset: number; sprite: number[]; scale: number; hubSize: number[] };
  description: string;
  palette: { bg: string; accent: string; panel: string; ink: string };
  ui: WorldUiTheme;
  vocab: { hub: string; hp: string; damage: string; currency: string; boss: string; adventureStart: string };
  hub: string;
  map: string;
  icon: string;
  tiles?: string;
  pixelPalette?: string[];
  assetPack?: { name: string; author: string; license: string; source: string; licenseFile: string };
  player: { front: string; back: string };
  npcs: { role: string; name: string; sprite: string; color: string }[];
  zones: { name: string; bg: string; enemy: string; enemyName: string }[];
  boss: { name: string; sprite: string; bg: string };
  items: { shield: WorldItem; hint: WorldItem; fiftyFifty: WorldItem; relics: WorldItem[] };
  music: { hub: string; battle: string; victory: string };
}

// Asset references in these authored JSON files are checked by scripts/check-worlds.ts.
export const worlds: readonly WorldConfig[] = [fantasyToon, fantasyPixel, hantee, espace] as WorldConfig[];

export function worldAsset(world: Pick<WorldConfig, "id">, file: string): string {
  return `/worlds/${world.id}/${file}`;
}
