import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import type { WorldConfig } from "../src/worlds/index";
import { collectWorldAssets, inspectWorld } from "./world-validation.ts";

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temporaryRoots: string[] = [];
const sizes: Record<string, readonly [number, number]> = {
  hub: [390, 390], map: [354, 470], zone: [390, 320], character: [64, 64],
  enemy: [128, 128], boss: [192, 192], item: [64, 64], icon: [96, 96],
};

function svg(width: number, height: number, content = '<rect width="1" height="1" fill="currentColor"/>'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
}

async function fixture(status: "draft" | "ready" = "ready"): Promise<{ root: string; world: WorldConfig; directory: string; save: () => Promise<void> }> {
  const root = await mkdtemp(path.join(os.tmpdir(), "flamel-world-validation-"));
  temporaryRoots.push(root);
  const world = JSON.parse(await readFile(path.join(repository, "src/worlds/fantasy-toon.json"), "utf8")) as WorldConfig;
  world.id = "test-world";
  world.status = status;
  Reflect.deleteProperty(world, "assetPack");
  const directory = path.join(root, "public/worlds", world.id);
  await mkdir(path.join(root, "src/worlds"), { recursive: true });
  await mkdir(directory, { recursive: true });
  for (const asset of collectWorldAssets(world)) {
    await mkdir(path.dirname(path.join(directory, asset.file)), { recursive: true });
    const [width, height] = sizes[asset.kind];
    await writeFile(path.join(directory, asset.file), svg(width, height));
  }
  const save = () => writeFile(path.join(root, "src/worlds/test-world.json"), JSON.stringify(world));
  await save();
  return { root, world, directory, save };
}

afterEach(async () => {
  for (const root of temporaryRoots.splice(0)) {
    const resolved = path.resolve(root);
    if (path.dirname(resolved) !== path.resolve(os.tmpdir()) || !path.basename(resolved).startsWith("flamel-world-validation-")) throw new Error("Dossier temporaire inattendu.");
    await rm(resolved, { recursive: true, force: true });
  }
});

describe("contrôle des univers", () => {
  it("accepte un univers prêt complet et compte les 22 assets propres à l'univers", async () => {
    const { root } = await fixture();
    expect(await inspectWorld(root, "test-world.json")).toMatchObject({ status: "ready", assetsPresent: 22, assetsTotal: 22, missingAssets: [], issues: [] });
  });

  it("refuse une conseillère déclarée dans un univers même avec trois PNJ", async () => {
    const { root, world, save } = await fixture();
    Reflect.set(world.npcs[2], "role", "advisor");
    world.npcs[2].name = "Conseillère locale";
    await save();
    const report = await inspectWorld(root, "test-world.json");
    expect(report.issues.join("\n")).toContain("une conseillère propre à l'univers est interdite");
    expect(collectWorldAssets(world).some((asset) => asset.file === "npc-advisor.svg")).toBe(false);
  });

  it("refuse les rôles locaux dupliqués", async () => {
    const { root, world, save } = await fixture();
    world.npcs[2].role = "guide";
    await save();
    expect((await inspectWorld(root, "test-world.json")).issues.join("\n")).toContain("chacun une seule fois");
  });

  it("liste tous les problèmes d'un brouillon sans lancer d'exception", async () => {
    const { root, world, directory, save } = await fixture("draft");
    world.name = "À RENOMMER : forêt";
    world.npcs[0].name = "";
    world.zones[1].enemyName = "";
    Reflect.deleteProperty(world, "ui");
    await rm(path.join(directory, "enemy-1.svg"));
    await rm(path.join(directory, "items/hint.svg"));
    await save();
    const report = await inspectWorld(root, "test-world.json");
    expect(report.status).toBe("draft");
    expect(report.assetsPresent).toBe(20);
    expect(report.missingAssets).toEqual(expect.arrayContaining(["enemy-1.svg", "items/hint.svg"]));
    expect(report.issues.join("\n")).toMatch(/texte provisoire/);
    expect(report.issues.join("\n")).toContain("npcs[0].name");
    expect(report.issues.join("\n")).toContain("zones[1].enemyName");
    expect(report.issues.join("\n")).toContain("ui.--ui-bg");
  });

  it("refuse les erreurs de taille et les SVG actifs dangereux même si les fichiers sont présents", async () => {
    const { root, directory } = await fixture();
    await writeFile(path.join(directory, "enemy-1.svg"), svg(127, 128));
    await writeFile(path.join(directory, "enemy-2.svg"), svg(128, 128, '<script>alert(1)</script>'));
    await writeFile(path.join(directory, "enemy-3.svg"), svg(128, 128, '<rect width="1" height="1" onload="alert(1)"/>'));
    const report = await inspectWorld(root, "test-world.json");
    expect(report.assetsPresent).toBe(22);
    expect(report.issues.join("\n")).toContain("taille attendue 128×128");
    expect(report.issues.join("\n")).toContain("élément interdit <script>");
    expect(report.issues.join("\n")).toContain("gestionnaire d'événement interdit");
  });

  it("vérifie les dimensions des PNG actifs", async () => {
    const { root, world, directory, save } = await fixture();
    world.zones[0].enemy = "enemy-1.png";
    const png = Buffer.alloc(24);
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png);
    png.writeUInt32BE(64, 16);
    png.writeUInt32BE(64, 20);
    await writeFile(path.join(directory, "enemy-1.png"), png);
    await save();
    expect((await inspectWorld(root, "test-world.json")).issues.join("\n")).toContain("enemy-1.png : taille attendue 128×128, reçue 64×64");
  });

  it("exige une licence locale non vide pour un pack externe", async () => {
    const { root, world, directory, save } = await fixture();
    world.assetPack = { name: "Pack libre", author: "Équipe", source: "https://example.test/pack", license: "CC0-1.0", licenseFile: "LICENSE.txt" };
    await save();
    expect((await inspectWorld(root, "test-world.json")).issues.join("\n")).toContain("LICENSE.txt : fichier absent");
    await writeFile(path.join(directory, "LICENSE.txt"), "CC0-1.0 — provenance du pack de test.");
    expect((await inspectWorld(root, "test-world.json")).issues).toEqual([]);
  });

  it("bloque les assets bouchons signalés dans TODO.md", async () => {
    const { root, directory } = await fixture();
    await writeFile(path.join(directory, "TODO.md"), "- [ ] Remplacer enemy-1.svg\n");
    expect((await inspectWorld(root, "test-world.json")).issues.join("\n")).toContain("TODO.md");
    await writeFile(path.join(directory, "TODO.md"), "- [x] Remplacer enemy-1.svg\n");
    expect((await inspectWorld(root, "test-world.json")).issues).toEqual([]);
  });

  it("rejette les chemins sortant du dossier de l'univers", async () => {
    const { root, world, save } = await fixture();
    world.hub = "../../../outside.svg";
    await save();
    expect((await inspectWorld(root, "test-world.json")).issues.join("\n")).toContain("Chemin hors de l'univers");
  });

  it("ne lance pas le CLI lors d'un import", () => {
    const output = execFileSync(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(new URL("./check-worlds.ts", import.meta.url).href)})`], { encoding: "utf8" });
    expect(output).toBe("");
  });

  it("accepte les brouillons mais échoue pour les mêmes erreurs en ready au niveau CLI", async () => {
    const { root, world, save } = await fixture("draft");
    world.name = "À RENOMMER";
    await save();
    // The exported runner accepts a custom root; its caller applies the publication gate.
    const moduleUrl = new URL("./check-worlds.ts", import.meta.url).href;
    const script = `const {checkWorlds}=await import(${JSON.stringify(moduleUrl)});const reports=await checkWorlds(${JSON.stringify(root)});process.exitCode=reports.some(r=>r.status==='ready'&&r.issues.length)?1:0;`;
    expect(spawnSync(process.execPath, ["--input-type=module", "-e", script]).status).toBe(0);
    world.status = "ready";
    await save();
    expect(spawnSync(process.execPath, ["--input-type=module", "-e", script]).status).toBe(1);
    // Deux processus Node lancés à la suite : plus de 5 s sur une machine chargée ou un disque lent.
  }, 30_000);
});
