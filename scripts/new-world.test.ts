import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createWorld, parseNewWorldArgs } from "./new-world";

const temporaryRoots: string[] = [];

function fixture(style: "toon" | "pixel" = "toon") {
  const root = mkdtempSync(path.join(tmpdir(), "flamel-new-world-"));
  temporaryRoots.push(root);
  mkdirSync(path.join(root, "src/worlds"), { recursive: true });
  const directory = path.join(root, "public/worlds/model");
  mkdirSync(path.join(directory, "items"), { recursive: true });
  mkdirSync(path.join(directory, "vendor/pack"), { recursive: true });
  const template = {
    id: "model", status: "ready", style, name: "Modèle", description: "Un monde original.",
    vocab: { hub: "Le village", hp: "Cœurs", currency: "Écus" },
    hub: "bg-hub.svg", icon: "icon.svg", ui: { frame: null },
    npcs: [{ name: "Ada", role: "guide", sprite: "npc-guide.svg" }],
    zones: [{ name: "La forêt", bg: "bg-zone-1.svg", enemyName: "Slime", enemy: "enemy-1.svg" }],
    boss: { name: "Gardien", sprite: "boss.svg" },
    items: { shield: { name: "Écu", description: "Une protection.", sprite: "items/shield.svg" }, relics: [] },
    assetPack: { name: "Pack original", author: "Artiste", license: "CC0-1.0", source: "https://example.com/pack", licenseFile: "vendor/pack/LICENSE.txt" },
  };
  for (const file of ["bg-hub.svg", "icon.svg", "npc-guide.svg", "bg-zone-1.svg", "enemy-1.svg", "boss.svg", "items/shield.svg"]) writeFileSync(path.join(directory, file), `<svg id="${file}"/>`);
  writeFileSync(path.join(directory, "vendor/pack/LICENSE.txt"), "CC0 — attribution conservée");
  writeFileSync(path.join(directory, "CREDITS.md"), "Pack original par Artiste, CC0.");
  writeFileSync(path.join(directory, "preview.html"), "Page générée");
  writeFileSync(path.join(directory, ".generate.mjs"), "générateur");
  writeFileSync(path.join(directory, "helper.js"), "script");
  writeFileSync(path.join(root, "src/worlds/model.json"), JSON.stringify(template));
  return { root, directory, template };
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("createWorld", () => {
  it("creates a draft, marks names, preserves paths and attribution, and lists replacements", () => {
    const { root, template } = fixture();
    const result = createWorld({ root, id: "foret-2", style: "toon", from: "model" });
    const created = JSON.parse(readFileSync(result.configFile, "utf8")) as typeof template;
    expect(created).toMatchObject({ id: "foret-2", style: "toon", status: "draft", name: "À RENOMMER — Modèle" });
    expect(created.npcs[0].name).toContain("À RENOMMER");
    expect(created.zones[0].enemyName).toContain("À RENOMMER");
    expect(created.items.shield.description).toContain("À RENOMMER");
    expect(created.vocab.currency).toContain("À RENOMMER");
    expect(created.assetPack).toEqual(template.assetPack);
    expect(created.items.shield.sprite).toBe("items/shield.svg");
    expect(readFileSync(path.join(result.assetsDirectory, "items/shield.svg"), "utf8")).toBe('<svg id="items/shield.svg"/>');
    expect(readFileSync(path.join(result.assetsDirectory, "vendor/pack/LICENSE.txt"), "utf8")).toContain("CC0");
    expect(readFileSync(path.join(result.assetsDirectory, "CREDITS.md"), "utf8")).toContain("Artiste");
    const todo = readFileSync(path.join(result.assetsDirectory, "TODO.md"), "utf8");
    for (const reference of result.replacementFiles) expect(todo).toContain(`- [ ] \`${reference}\``);
    expect(todo).toContain("node scripts/build-world-preview.ts");
    expect(() => readFileSync(path.join(result.assetsDirectory, "preview.html"))).toThrow();
    expect(() => readFileSync(path.join(result.assetsDirectory, ".generate.mjs"))).toThrow();
    expect(() => readFileSync(path.join(result.assetsDirectory, "helper.js"))).toThrow();
    expect(JSON.parse(readFileSync(path.join(root, "src/worlds/model.json"), "utf8"))).toEqual(template);
  });

  it.each(["Foret", "forêt", "foret_2", "foret--2", "-foret", "foret-", "../foret", "2foret", "foret/arbres", ""])("rejects unsafe or non-kebab-case id %j", (id) => {
    const { root } = fixture();
    expect(() => createWorld({ root, id, style: "toon", from: "model" })).toThrow(/kebab-case/);
  });

  it("refuses an existing id without changing it", () => {
    const { root } = fixture();
    const original = readFileSync(path.join(root, "src/worlds/model.json"), "utf8");
    expect(() => createWorld({ root, id: "model", style: "toon", from: "model" })).toThrow(/déjà pris/);
    expect(readFileSync(path.join(root, "src/worlds/model.json"), "utf8")).toBe(original);
  });

  it("refuses an orphan asset directory and an orphan JSON configuration", () => {
    const { root } = fixture();
    mkdirSync(path.join(root, "public/worlds/foret"));
    writeFileSync(path.join(root, "src/worlds/desert.json"), "{}");
    expect(() => createWorld({ root, id: "foret", style: "toon", from: "model" })).toThrow(/déjà pris/);
    expect(() => createWorld({ root, id: "desert", style: "toon", from: "model" })).toThrow(/déjà pris/);
  });

  it("refuses an unknown template and a template with incompatible dimensions", () => {
    const { root } = fixture();
    expect(() => createWorld({ root, id: "foret", style: "toon", from: "missing" })).toThrow(/introuvable/);
    expect(() => createWorld({ root, id: "foret", style: "pixel", from: "model" })).toThrow(/modèle pixel/);
  });

  it("refuses paths leaving the template directory", () => {
    const { root, template } = fixture();
    template.hub = "../secret.svg";
    writeFileSync(path.join(root, "src/worlds/model.json"), JSON.stringify(template));
    expect(() => createWorld({ root, id: "foret", style: "toon", from: "model" })).toThrow(/hors de l’univers/);
    expect(() => readFileSync(path.join(root, "src/worlds/foret.json"))).toThrow();
  });

  it("keeps pixel references and the 9 by 9 frame path", () => {
    const { root, template, directory } = fixture("pixel");
    const frame = { ...template, ui: { frame: "ui/frame.svg" } };
    mkdirSync(path.join(directory, "ui"));
    writeFileSync(path.join(directory, "ui/frame.svg"), '<svg width="9" height="9"/>');
    writeFileSync(path.join(root, "src/worlds/model.json"), JSON.stringify(frame));
    const result = createWorld({ root, id: "foret", style: "pixel", from: "model" });
    expect(result.replacementFiles).toContain("ui/frame.svg");
    expect(readFileSync(path.join(result.assetsDirectory, "ui/frame.svg"), "utf8")).toContain('width="9"');
  });

  it("does not inherit a local advisor or its sprites from a legacy template", () => {
    const { root, template, directory } = fixture();
    template.npcs.push({ role: "advisor", name: "Ancienne conseillère", sprite: "portrait.svg" });
    writeFileSync(path.join(directory, "portrait.svg"), "ancien portrait");
    writeFileSync(path.join(directory, "npc-advisor.svg"), "ancienne conseillère");
    mkdirSync(path.join(directory, "pack"));
    writeFileSync(path.join(directory, "pack/npc-advisor.png"), "ancien sprite");
    writeFileSync(path.join(root, "src/worlds/model.json"), JSON.stringify(template));
    const result = createWorld({ root, id: "foret", style: "toon", from: "model" });
    const created = JSON.parse(readFileSync(result.configFile, "utf8")) as typeof template;
    expect(created.npcs.map((npc) => npc.role)).toEqual(["guide"]);
    expect(result.replacementFiles).not.toContain("portrait.svg");
    for (const reference of ["portrait.svg", "npc-advisor.svg", "pack/npc-advisor.png"]) {
      expect(() => readFileSync(path.join(result.assetsDirectory, reference))).toThrow();
    }
  });

  it("keeps archives and editable source files out of the public clone", () => {
    const { root, directory } = fixture();
    const sourceFiles = ["archive.zip", "art.psd", "sprite.aseprite", "sprite.ase", "archive.tar.gz", "art.kra"];
    for (const reference of sourceFiles) writeFileSync(path.join(directory, reference), "source");
    const result = createWorld({ root, id: "foret", style: "toon", from: "model" });
    for (const reference of sourceFiles) expect(() => readFileSync(path.join(result.assetsDirectory, reference))).toThrow();
    expect(readFileSync(path.join(result.assetsDirectory, "TODO.md"), "utf8")).toContain("sources/worlds/foret/");
  });
});

describe("parseNewWorldArgs", () => {
  it("reads the required options in either order", () => {
    expect(parseNewWorldArgs(["foret", "--from", "fantasy-toon", "--style", "toon"], "/repo")).toEqual({ root: "/repo", id: "foret", from: "fantasy-toon", style: "toon" });
  });

  it.each([
    [], ["foret"], ["foret", "--style", "toon"], ["foret", "--style", "flat", "--from", "model"],
    ["foret", "--style", "toon", "--from", "model", "--unknown", "value"],
    ["foret", "--style", "toon", "--style", "pixel", "--from", "model"],
    ["foret", "--from", "model", "--from", "other", "--style", "toon"],
    ["foret", "--style", "--from", "model"],
  ].map((args) => ({ args })))("rejects incomplete or unknown arguments $args", ({ args }) => {
    expect(() => parseNewWorldArgs(args, "/repo")).toThrow();
  });
});
