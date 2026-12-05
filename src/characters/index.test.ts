import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { getCharacter, sharedCharacters } from "./index";

describe("personnages transverses", () => {
  it("conserve leur identité lorsque le style de l'univers change", () => {
    for (const id of ["flamel", "sybille"] as const) {
      const toon = getCharacter(id, { style: "toon" });
      const pixel = getCharacter(id, { style: "pixel" });
      expect({ id: pixel.id, name: pixel.name, role: pixel.role }).toEqual({ id: toon.id, name: toon.name, role: toon.role });
      expect(pixel.sprite).not.toBe(toon.sprite);
    }
    expect(getCharacter("sybille", { style: "toon" }).name).toBe("Sybille");
    expect(getCharacter("flamel", { style: "pixel" }).name).toBe("Nicolas Flamel");
  });

  it("fournit des sprites publics valides dont les dimensions correspondent à la configuration", () => {
    const parser = new XMLParser({ ignoreAttributes: false });
    for (const character of Object.values(sharedCharacters)) {
      for (const sprite of Object.values(character.sprites)) {
        expect(sprite.sprite).toMatch(/^\/characters\/[a-z-]+\.svg$/);
        const path = fileURLToPath(new URL(`../../public${sprite.sprite}`, import.meta.url));
        const source = readFileSync(path, "utf8");
        expect(XMLValidator.validate(source)).toBe(true);
        const root = parser.parse(source).svg;
        expect(Number(root["@_width"])).toBe(sprite.width);
        expect(Number(root["@_height"])).toBe(sprite.height);
        expect(source).not.toMatch(/<script\b|\bon[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|\/\/)/i);
      }
    }
  });
});
