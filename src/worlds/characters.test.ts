import { readFileSync } from "node:fs";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { getCharacter as getFallbackCharacter } from "../characters/index";
import { getCharacter } from "./characters";
import { allWorlds } from "./registry.generated";

describe("les tenues de Flamel et Sybille par univers", () => {
  it.each(["flamel", "sybille"] as const)("possède un dessin local distinct de %s dans chaque monde", (id) => {
    const parser = new XMLParser({ ignoreAttributes: false });
    const paths = new Set<string>();
    const drawings = new Set<string>();
    for (const world of allWorlds) {
      const character = getCharacter(id, world);
      expect(character.sprite).toBe(`/worlds/${world.id}/characters/${id}.svg`);
      expect(character.name).toBe(getFallbackCharacter(id, world).name);
      const source = readFileSync(new URL(`../../public${character.sprite}`, import.meta.url), "utf8");
      expect(XMLValidator.validate(source), character.sprite).toBe(true);
      const root = parser.parse(source).svg;
      expect(Number(root["@_width"])).toBe(character.width);
      expect(Number(root["@_height"])).toBe(character.height);
      expect(source).not.toMatch(/<script\b|<image\b|<foreignObject\b|\bon[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|\/\/)/i);
      if (world.style === "pixel") {
        expect([character.width, character.height]).toEqual([16, 24]);
        expect(root["@_shape-rendering"]).toBe("crispEdges");
      }
      paths.add(character.sprite);
      drawings.add(source);
    }
    expect(paths.size).toBe(allWorlds.length);
    expect(drawings.size).toBe(allWorlds.length);
  });

  it("conserve une apparence par défaut pour les futurs univers", () => {
    for (const id of ["flamel", "sybille"] as const) {
      for (const style of ["toon", "pixel"] as const) {
        for (const worldId of ["nouveau-monde", "constructor"]) {
          expect(getCharacter(id, { id: worldId, style })).toEqual(getFallbackCharacter(id, { style }));
        }
      }
    }
  });
});
