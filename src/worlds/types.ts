export type WorldStyle = "toon" | "pixel";
export type WorldStatus = "draft" | "ready";
export type WorldNpcRole = "guide" | "teacher-2" | "merchant";

export interface WorldItem {
  name: string;
  sprite: string;
  description: string;
}

export interface WorldUiTheme {
  "--ui-bg": string;
  "--ui-ink": string;
  "--ui-accent": string;
  "--ui-font-display": string;
  "--ui-font-body": string;
  "--ui-motion": string;
  "--ui-border"?: string;
  "--ui-frame"?: string;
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
  status: WorldStatus;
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
  npcs: { role: WorldNpcRole; name: string; sprite: string; color: string }[];
  zones: { name: string; bg: string; enemy: string; enemyName: string }[];
  boss: { name: string; sprite: string; bg: string };
  items: { shield: WorldItem; hint: WorldItem; fiftyFifty: WorldItem; relics: WorldItem[] };
  /** null signifie qu'aucune piste sonore n'est utilisée pour cette scène. */
  music: { hub: string | null; battle: string | null; victory: string | null };
}
