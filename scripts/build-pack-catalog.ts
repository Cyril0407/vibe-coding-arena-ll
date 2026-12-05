import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { XMLValidator } from "fast-xml-parser";
import { pngDimensions } from "./world-image.js";

const root = join(process.cwd(), "public/worlds");
const themes: Record<string, string> = {
  "fantasy-toon": "Fantasy toon", "fantasy-pixel": "Fantasy rétro", pirate: "Pirates",
  hantee: "Manoir hanté", zombies: "Zombies", licorne: "Arc-en-ciel & licornes", espace: "Espace",
};
const preferred: Record<string, RegExp> = {
  "kenney-pirate-pack": /\/Ships\/ship \([123]\)\.png$/,
  "kenney-space-shooter-remastered": /\/(playerShip1_blue|enemyRed1|meteorBrown_big1)\.png$/,
  "kenney-simple-space": /\/Default\/(station_A|satellite_A|ship_A)\.png$/,
  "kenney-planets": /\/planet0[012]\.png$/,
  "kenney-platformer-enemies": /\/(ghost_normal|bat_fly|spider)\.png$/,
  "kenney-candy-caverns": /\/Tiles\/(cake|lollipopRed|lollipopGreen|candyBlue)\.png$/,
  "kenney-top-down-shooter": /\/(zoimbie1_stand|survivor1_stand|manBlue_stand)\.png$/,
  "kenney-toon-zombie": /character_zombie_(idle|walk0|cheer0)\.png$/,
  "kenney-toon-characters": /character_(femaleAdventurer|maleAdventurer|femalePerson)_idle\.png$/,
  "ninja-adventure": /\/Actor\/(Character\/(Knight|Master)|Monster\/Slime)\/Faceset\.png$/,
};

type Source = {
  pack: string; author: string; license: string;
  pageUrl?: string; page_url?: string;
  licenseFiles?: string[]; license_file?: string;
  usage_notes?: string; retainedContent?: string;
};

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

function escape(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

const packs = Object.entries(themes).flatMap(([world, theme]) => {
  const vendor = join(root, world, "vendor");
  assert(existsSync(vendor), `${theme} : dossier de packs absent.`);
  return readdirSync(vendor, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => {
    const directory = join(vendor, entry.name);
    const manifest = join(directory, "source.json");
    const source = JSON.parse(readFileSync(manifest, "utf8")) as Source;
    assert(source.pack && source.author && source.license, `${manifest} : provenance incomplète.`);
    const page = "pageUrl" in source ? source.pageUrl : source.page_url;
    assert(page && page.startsWith("https://"), `${manifest} : page auteur absente.`);
    const licenseFiles = "licenseFiles" in source ? source.licenseFiles : [source.license_file];
    assert(licenseFiles && licenseFiles.length > 0, `${manifest} : licence absente.`);
    for (const file of licenseFiles) assert(typeof file === "string" && existsSync(join(directory, file)), `${manifest} : fichier de licence absent.`);
    const retained = files(directory);
    const images = retained.filter((path) => /\.(svg|png)$/i.test(path));
    for (const path of images) {
      const buffer = readFileSync(path);
      if (path.endsWith(".png")) {
        pngDimensions(buffer, path);
      } else assert(XMLValidator.validate(buffer.toString("utf8")) === true, `${path} : XML invalide.`);
    }
    assert(preferred[entry.name], `${entry.name} : sélection de prévisualisation absente.`);
    const previews = images.filter((path) => preferred[entry.name].test(path.split(sep).join("/"))).map((path) => relative(root, path).split(sep).join("/"));
    assert(previews.length > 0, `${entry.name} : aucune prévisualisation trouvée.`);
    return {
      world, theme, pack: source.pack, author: source.author, license: source.license, source: page,
      manifest: relative(root, manifest).split(sep).join("/"),
      licenseFile: relative(root, join(directory, licenseFiles[0]!)).split(sep).join("/"),
      images: images.length, bytes: retained.reduce((sum, path) => sum + statSync(path).size, 0), previews,
      notes: source.usage_notes,
    };
  });
});

const images = packs.reduce((sum, pack) => sum + pack.images, 0);
const themeCount = new Set(packs.map((pack) => pack.world)).size;
const cards = packs.map((pack) => `<article class="pack-card"><div class="pack-previews">${pack.previews.map((src) => `<img src="${escape(encodeURI(src))}" alt="${escape(pack.pack)}" loading="lazy">`).join("")}</div><div class="pack-description"><p class="eyebrow">${escape(pack.theme)}</p><h2>${escape(pack.pack)}</h2><p>${escape(pack.author)} · <b>${escape(pack.license)}</b></p><p>${pack.images} images · ${(pack.bytes / 1024 / 1024).toFixed(2)} Mo</p>${pack.notes ? `<p class="pack-note">${escape(pack.notes)}</p>` : ""}<div class="pack-links"><a href="${escape(pack.source)}" target="_blank" rel="noopener">Page de l'auteur ↗</a><a href="${escape(encodeURI(pack.licenseFile))}">Licence</a><a href="${escape(encodeURI(pack.manifest))}">Fichiers & provenance</a></div></div></article>`).join("");
writeFileSync(join(root, "packs.json"), JSON.stringify(packs, null, 2));
writeFileSync(join(root, "packs.html"), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Flamel · Packs graphiques gratuits</title><link rel="stylesheet" href="preview.css"><style>.pack-hero{padding:48px 0 30px}.pack-hero h1{font:600 clamp(34px,5vw,58px)/1.1 'Fraunces',serif;letter-spacing:-1.6px;margin:12px 0}.pack-hero>p{color:var(--muted);max-width:760px;font-size:13px;line-height:1.8}.pack-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;padding:20px 0 50px}.pack-card{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--card)}.pack-previews{height:185px;display:flex;align-items:center;justify-content:center;gap:20px;padding:20px;background:#e8e7dc;overflow:hidden}.pack-previews img{max-width:28%;height:130px;object-fit:contain;image-rendering:pixelated}.pack-description{padding:24px}.pack-description h2{font:600 23px/1.2 'Fraunces',serif;margin:0 0 12px}.pack-description>p{font-size:12px;color:var(--muted);line-height:1.7}.pack-description .eyebrow{font-size:10px;color:var(--green)}.pack-note{padding:12px;background:#f3ecd9;border-radius:8px}.pack-links{display:flex;gap:18px;flex-wrap:wrap;font-size:11px;font-weight:600;margin-top:18px}.pack-links a{color:var(--green)}@media(max-width:700px){.pack-grid{grid-template-columns:1fr}.pack-previews{gap:10px}.pack-description{padding:18px}}</style></head><body><header class="topbar"><a class="wordmark" href="preview.html">✦ flamel</a><a class="mockup-link" href="maquette.html#ecran-hub">Jouer la maquette ↗</a></header><main><div class="pack-hero"><p class="eyebrow">LA RÉSERVE DES MONDES</p><h1>Des univers prêts à piocher.</h1><p>${packs.length} sélections téléchargées pour ${themeCount} ambiances : ${images} images natives. Chaque dossier conserve sa licence et sa provenance. Le pack rétro est branché dans la maquette ; les autres sélections constituent la réserve graphique des prochaines ambiances.</p></div><div class="pack-grid">${cards}</div></main></body></html>`);
process.stdout.write(`✓ ${packs.length} sélections, ${themeCount} ambiances, ${images} images validées : public/worlds/packs.html\n`);
