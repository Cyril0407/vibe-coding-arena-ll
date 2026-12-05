import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const worldsDir = join(root, "public", "worlds");

// Vercel publie les fichiers suivis par git, on lit donc la liste de git (rapide même sur un gros dossier).
function trackedPublicFiles(): string[] {
  return execFileSync("git", ["ls-files", "-z", "public"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
}

// Tout ce qui est dans public/ est servi tel quel en production.
const SOURCE_EXTENSIONS = [".7z", ".zip", ".rar", ".rtf", ".psd", ".aseprite", ".ase", ".kra", ".xcf"];

// Un pack dont la licence interdit de le republier seul ne garde que les images prêtes pour le jeu.
const ALLOWED_IN_RESTRICTED_PACK = new Set(["License.txt", "LICENSE.txt", "license.txt", "source.json", "ready"]);

function restrictedPacks(): string[] {
  return readdirSync(worldsDir)
    .map((world) => join(worldsDir, world, "vendor"))
    .filter((vendor) => existsSync(vendor) && statSync(vendor).isDirectory())
    .flatMap((vendor) => readdirSync(vendor).map((pack) => join(vendor, pack)))
    .filter((pack) => existsSync(join(pack, "source.json")))
    .filter((pack) => {
      const source = JSON.parse(readFileSync(join(pack, "source.json"), "utf8")) as { license?: unknown };
      return typeof source.license === "string" && /redistribut|resell|standalone/i.test(source.license);
    });
}

describe("fichiers publiés dans public/", () => {
  it("ne contient ni archive ni fichier source de travail", () => {
    const offenders = trackedPublicFiles().filter((path) => SOURCE_EXTENSIONS.some((ext) => path.toLowerCase().endsWith(ext)));
    expect(offenders).toEqual([]);
  });

  it("ne republie pas le contenu brut d'un pack à licence restrictive", () => {
    const packs = restrictedPacks();
    expect(packs.length).toBeGreaterThan(0);
    const offenders = packs.flatMap((pack) =>
      readdirSync(pack)
        .filter((name) => !ALLOWED_IN_RESTRICTED_PACK.has(name))
        .map((name) => relative(root, join(pack, name))),
    );
    expect(offenders).toEqual([]);
  });
});
