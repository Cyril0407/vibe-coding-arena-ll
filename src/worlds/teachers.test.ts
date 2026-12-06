import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getCharacter } from "./characters";
import { allWorlds } from "./registry.generated";
import { teacherFor } from "./teachers";

describe("les enseignants des notions", () => {
  it.each(allWorlds)("répartit quatre notions sans marchand ni Sybille dans $id", (world) => {
    const guide = world.npcs.find((npc) => npc.role === "guide")!;
    const secondTeacher = world.npcs.find((npc) => npc.role === "teacher-2")!;
    const merchant = world.npcs.find((npc) => npc.role === "merchant")!;
    const teachers = [0, 1, 2, 3].map((index) => teacherFor(world, index));

    expect(teachers.map((teacher) => teacher.name)).toEqual([
      guide.name, secondTeacher.name, guide.name, getCharacter("flamel", world).name,
    ]);
    for (const teacher of teachers) {
      expect(teacher.name).not.toBe(merchant.name);
      expect(teacher.name).not.toBe("Sybille");
      expect(existsSync(new URL(`../../public${teacher.sprite}`, import.meta.url))).toBe(true);
    }
  });

  it("sélectionne les enseignants par rôle même si les PNJ changent d’ordre", () => {
    const world = allWorlds[0];
    const reordered = { ...world, npcs: [...world.npcs].reverse() };
    expect([0, 1, 2, 3].map((index) => teacherFor(reordered, index)))
      .toEqual([0, 1, 2, 3].map((index) => teacherFor(world, index)));
  });

  it("raccourcit les étiquettes avant la virgule sans renommer le personnage", () => {
    const world = allWorlds.find((entry) => entry.id === "hantee")!;
    expect(teacherFor(world, 0)).toMatchObject({ name: "Gaspard, gardien des clefs", shortName: "Gaspard" });
    expect(teacherFor(world, 1).shortName).toBe("Professeure Lune");
    expect(teacherFor(world, 3).shortName).toBe("Nicolas Flamel");
  });
});
