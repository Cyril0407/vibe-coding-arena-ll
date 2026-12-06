import { describe, expect, it } from "vitest";
import { sortWorldsForChoice, WORLD_LABELS } from "./world-labels";

describe("sortWorldsForChoice", () => {
  it("suit l'ordre de la maquette et garde les univers inconnus à la fin", () => {
    const sorted = sortWorldsForChoice([{ id: "dinosaures" }, { id: "nouveau" }, { id: "pirate" }, { id: "fantasy-toon" }]);
    expect(sorted.map((world) => world.id)).toEqual(["fantasy-toon", "pirate", "dinosaures", "nouveau"]);
  });

  it("donne un nom court à chaque univers connu", () => {
    expect(WORLD_LABELS.pirate).toBe("Pirates");
  });
});
