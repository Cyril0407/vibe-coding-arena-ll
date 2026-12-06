import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { getCharacter, sharedCharacters } from "../src/worlds/characters";
import { allWorlds } from "../src/worlds/registry.generated";

const mockup = readFileSync(new URL("../public/worlds/mockup.js", import.meta.url), "utf8");
const generatedWorlds = readFileSync(new URL("../public/worlds/worlds.js", import.meta.url), "utf8");
const assetBase = new URL("../public/worlds/", import.meta.url).href;

function render(worldId: string, screenId: string): Record<string, unknown> {
  const context = {
    URL, URLSearchParams,
    location: { search: `?world=${worldId}&drafts=1` },
    document: { currentScript: { src: `${assetBase}worlds.js` } },
    mountFlamelMockup: undefined as ((screen: { id: string }, instance: { renderVals: () => Record<string, unknown> }) => void) | undefined,
  };
  runInNewContext(`${generatedWorlds}\n${mockup}`, context);
  const instance = { renderVals: (): Record<string, unknown> => ({ pnj: [{}, {}, {}, {}], pistes: [{ desc: "Sybille te les détaillera." }] }) };
  if (!context.mountFlamelMockup) throw new Error("Montage de la maquette absent.");
  context.mountFlamelMockup({ id: screenId }, instance);
  return instance.renderVals();
}

describe("personnages transverses dans les maquettes générées", () => {
  it.each(allWorlds)("garde Sybille au QG et à l’orientation dans $id", (world) => {
    const hub = render(world.id, "hub");
    const orientation = render(world.id, "orientation");
    const advisor = getCharacter("sybille", world);
    const advisorUrl = new URL(`..${advisor.sprite}`, assetBase).href;
    expect(world.npcs).toHaveLength(3);
    expect(hub.residents).toHaveLength(4);
    expect(hub.pnj).toHaveLength(4);
    expect(hub.residents).toEqual(expect.arrayContaining([expect.objectContaining({ name: "Sybille", sprite: advisorUrl, href: "Orientation.dc.html" })]));
    expect(orientation).toMatchObject({ advisorName: "Sybille", advisorUrl, pistes: [{ desc: "Sybille te les détaillera." }] });
  });

  it.each(allWorlds)("adapte le portrait d’accueil de Nicolas Flamel à l’univers $id", (world) => {
    const flamel = getCharacter("flamel", world);
    const accueil = render(world.id, "accueil");
    expect(accueil).toMatchObject({ flamelName: "Nicolas Flamel", flamelUrl: new URL(`..${flamel.sprite}`, assetBase).href });
    expect(fileURLToPath(String(accueil.flamelUrl))).toMatch(/characters/);
  });

  it("publie la configuration centrale sans conseillère dans les univers", () => {
    const context: Record<string, unknown> = {
      URL, URLSearchParams,
      location: { search: "?drafts=1" },
      document: { currentScript: { src: `${assetBase}worlds.js` } },
    };
    runInNewContext(generatedWorlds, context);
    expect(context.FLAMEL_CHARACTERS).toEqual(sharedCharacters);
    expect(context.FLAMEL_WORLDS).toEqual(allWorlds);
  });
});
