import { describe, expect, it } from "vitest";
import fantasyToon from "./fantasy-toon.json";
import { parseAvailableWorlds, parseWorldConfig } from "./config";

describe("le contrat d'univers chargé par l'app", () => {
  it("accepte une configuration complète, avec une absence audio explicite", () => {
    expect(parseWorldConfig(fantasyToon).music.hub).toBeNull();
  });

  it("refuse une configuration prête mal formée au lieu de la convertir par cast", () => {
    expect(() => parseWorldConfig({ ...fantasyToon, ui: undefined })).toThrow("ui : objet attendu");
    expect(() => parseWorldConfig({ ...fantasyToon, zones: fantasyToon.zones.slice(1) })).toThrow("4 entrées attendues");
  });

  it("refuse les chemins qui sortent de l'univers", () => {
    expect(() => parseWorldConfig({ ...fantasyToon, hub: "../other/bg-hub.svg" })).toThrow("chemin local");
  });

  it("isole un brouillon incomplet sans masquer les erreurs d'un univers prêt", () => {
    const draft = { id: "brouillon", status: "draft" };
    expect(parseAvailableWorlds([draft, fantasyToon])).toEqual([fantasyToon]);
    expect(() => parseAvailableWorlds([{ ...draft, status: "ready" }, fantasyToon])).toThrow();
  });

  it("conserve un brouillon complet pour la consultation explicite", () => {
    const draft = { ...fantasyToon, id: "foret", status: "draft", name: "À RENOMMER" };
    expect(parseAvailableWorlds([draft, fantasyToon]).map((world) => world.id)).toEqual(["foret", "fantasy-toon"]);
  });
});
