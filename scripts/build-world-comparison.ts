import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";

type Palette = { bg: string; accent: string; panel: string; ink: string };
type Vocab = { hub: string; hp: string; currency: string };
type WorldSource = {
  id: string;
  name?: string;
  description?: string;
  style?: string;
  palette?: Palette;
  vocab?: Vocab;
  hub?: string;
  map?: string;
  player?: { front?: string };
  npcs?: { role: string; sprite: string }[];
  zones?: { enemy: string; bg?: string }[];
  boss?: { sprite?: string };
  items?: { shield?: { sprite?: string }; hint?: { sprite?: string }; fiftyFifty?: { sprite?: string } };
  assetPack?: { name: string; author: string; license: string; licenseFile: string; source: string };
  ui?: Record<string, unknown>;
};
type PackSource = {
  world: string;
  pack: string;
  author: string;
  license: string;
  licenseFile: string;
  source: string;
  previews: string[];
};
type EditorialWorld = {
  id: string;
  aliases?: string[];
  label: string;
  description: string;
  style: string;
  audience: string;
  palette: Palette;
};

const root = process.cwd();
const assetRoot = join(root, "public/worlds");
const sources = readdirSync(join(root, "src/worlds"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(root, "src/worlds", file), "utf8")) as WorldSource);
const packSources = JSON.parse(readFileSync(join(assetRoot, "packs.json"), "utf8")) as PackSource[];

const editorial: EditorialWorld[] = [
  {
    id: "fantasy-toon", label: "Fantasy toon", style: "toon", audience: "Ambiance familiale et cosy",
    description: "Un village accueillant, des formes arrondies et une aventure dans les sous-bois.",
    palette: { bg: "#9CCB78", accent: "#8170BD", panel: "#FFF3D6", ink: "#2E2A3A" },
  },
  {
    id: "fantasy-pixel", label: "Fantasy rétro", style: "pixel", audience: "Amateurs de RPG rétro",
    description: "Villages, donjons et monstres en pixel art, dans l'esprit des aventures rétro.",
    palette: { bg: "#3A7050", accent: "#7757A6", panel: "#252744", ink: "#FFFADE" },
  },
  {
    id: "pirate", label: "Pirates", style: "toon", audience: "Exploration et aventure en équipage",
    description: "Un navire comme QG, des îles à explorer et des rencontres en mer.",
    palette: { bg: "#83CBC7", accent: "#ED826E", panel: "#FFF1CF", ink: "#233C50" },
  },
  {
    id: "hantee", label: "Maison hantée", style: "toon", audience: "Mystère et frissons légers",
    description: "Un manoir, des couloirs mystérieux et un bestiaire de fantômes et de chauves-souris.",
    palette: { bg: "#554969", accent: "#93D9CE", panel: "#DCC7CE", ink: "#2E2A3A" },
  },
  {
    id: "zombies", label: "Zombies", style: "survie", audience: "Direction artistique adulte",
    description: "Un refuge, une ville, un supermarché et un hôpital. Direction adulte prévue ; les packs de référence disponibles restent à adapter.",
    palette: { bg: "#303A34", accent: "#B2BD76", panel: "#E3DFCF", ink: "#252C29" },
  },
  {
    id: "licorne", label: "Arc-en-ciel & licornes", style: "toon", audience: "Féerie douce et colorée",
    description: "Des maisons dans les nuages, des jardins de bonbons et une aventure pleine de couleurs.",
    palette: { bg: "#CDEBDD", accent: "#AA8BE1", panel: "#FFF8E8", ink: "#3D304F" },
  },
  {
    id: "espace", label: "Espace", style: "spatial", audience: "Exploration et science-fiction",
    description: "Planètes, stations et vaisseaux : des packs de référence pour une future aventure spatiale.",
    palette: { bg: "#17263E", accent: "#75C9DF", panel: "#DDEAF1", ink: "#152538" },
  },
  {
    id: "post-apo", aliases: ["postapo", "post-apocalyptique", "post-apocalyptic"], label: "Post-apo", style: "survie", audience: "Direction artistique adulte",
    description: "Un abri, des territoires dévastés, de la récupération et une nature qui reprend ses droits. Palette proposée, en attente des assets.",
    palette: { bg: "#50594A", accent: "#B69B68", panel: "#DCD6C5", ink: "#292E29" },
  },
];

function existing(file: string | undefined): string | null {
  if (!file) return null;
  const absolute = resolve(assetRoot, file);
  if (!absolute.startsWith(resolve(assetRoot) + sep) || !existsSync(absolute)) return null;
  return file.replaceAll("\\", "/");
}

const comparison = editorial.map((entry) => {
  const aliases = [entry.id, ...(entry.aliases ?? [])];
  const world = sources.find((source) => aliases.includes(source.id));
  const directory = world?.id ?? aliases.find((id) => existsSync(join(assetRoot, id))) ?? entry.id;
  const asset = (file: string | undefined, conventional: string) => existing(`${directory}/${file ?? conventional}`);
  const matchingPacks = packSources.filter((pack) => aliases.includes(pack.world));
  const packs = matchingPacks.map((pack) => ({
    name: pack.pack,
    author: pack.author,
    license: pack.license,
    licenseUrl: existing(pack.licenseFile),
    source: pack.source,
  }));
  if (world?.assetPack && !packs.some((pack) => pack.source === world.assetPack?.source)) {
    packs.push({
      name: world.assetPack.name,
      author: world.assetPack.author,
      license: world.assetPack.license,
      licenseUrl: existing(`${directory}/${world.assetPack.licenseFile}`),
      source: world.assetPack.source,
    });
  }
  const previews = [
    ...matchingPacks.map((pack) => pack.previews[0]),
    ...matchingPacks.flatMap((pack) => pack.previews.slice(1)),
  ].map(existing).filter((file): file is string => file !== null);
  const hub = asset(world?.hub, "bg-hub.svg");
  const map = asset(world?.map, "map.svg");
  const battle = (world?.zones?.[0]?.bg ? existing(`${directory}/${world.zones[0].bg}`) : null)
    ?? existing(`${directory}/bg-zone-1.svg`) ?? existing(`${directory}/bg-zone-1.png`);
  const player = asset(world?.player?.front, "player-front.svg");
  const guide = asset(world?.npcs?.find((npc) => npc.role === "guide")?.sprite, "npc-guide.svg");
  const enemy = asset(world?.zones?.[0]?.enemy, "enemy-1.svg");
  const boss = asset(world?.boss?.sprite, "boss.svg");
  const shield = asset(world?.items?.shield?.sprite, "items/shield.svg");
  const hint = asset(world?.items?.hint?.sprite, "items/hint.svg");
  const fiftyFifty = asset(world?.items?.fiftyFifty?.sprite, "items/fifty-fifty.svg");
  const hasAssets = [hub, map, battle, player, guide, enemy, boss, shield, hint, fiftyFifty].some(Boolean);
  return {
    id: entry.id,
    label: entry.label,
    name: world?.name ?? entry.label,
    description: world?.description ?? entry.description,
    style: world?.style ?? entry.style,
    audience: entry.audience,
    palette: world?.palette ?? entry.palette,
    vocab: world?.vocab ?? { hub: hub ? "Quartier général" : "À définir", hp: "À définir", currency: "À définir" },
    hub, map, battle, player, guide, enemy, boss, shield, hint, fiftyFifty,
    detailUrl: existing(`${directory}/preview.html`),
    configured: world !== undefined,
    status: world ? "configured" : hasAssets ? "assets" : packs.length ? "references" : "planned",
    packPreviews: [...new Set(previews)].slice(0, 3),
    packs,
    ...(world?.ui ? { ui: world.ui } : {}),
  };
});

writeFileSync(join(assetRoot, "comparison-data.js"),
  `// Généré par node scripts/build-world-comparison.ts.\nglobalThis.FLAMEL_COMPARISON = ${JSON.stringify(comparison, null, 2)};\n`);
process.stdout.write(`Planche de comparaison : ${comparison.length} univers recensés.\n`);
