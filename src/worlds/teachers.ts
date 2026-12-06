import { getCharacter } from "./characters";
import { worldAsset } from "./index";
import type { WorldConfig } from "./types";

interface Teacher {
  name: string;
  shortName: string;
  sprite: string;
}

/** Les enseignants locaux se partagent les notions ; Flamel prend la quatrième. */
export function teacherFor(world: WorldConfig, index: number): Teacher {
  const role = index % 2 === 0 ? "guide" : "teacher-2";
  const local = index === 3 ? undefined : world.npcs.find((npc) => npc.role === role);
  const teacher = local
    ? { name: local.name, sprite: worldAsset(world, local.sprite) }
    : getCharacter("flamel", world);
  return { ...teacher, shortName: teacher.name.split(",")[0].trim() };
}
