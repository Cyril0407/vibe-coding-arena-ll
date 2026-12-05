import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");

describe("maquette publiée", () => {
  // public/worlds/maquette.html est une copie générée de docs/maquettes/index.html (scripts/build-world-preview.ts).
  it("est à jour avec sa source, sinon lancer node scripts/build-world-preview.ts", () => {
    const source = readFileSync(join(root, "docs/maquettes/index.html"), "utf8").replaceAll("../../public/worlds/", "./");
    const published = readFileSync(join(root, "public/worlds/maquette.html"), "utf8");
    expect(published === source).toBe(true);
  });
});
