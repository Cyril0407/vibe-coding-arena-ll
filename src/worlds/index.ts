import { allWorlds } from "./registry.generated";
import type { WorldConfig } from "./types";

export type { WorldConfig, WorldItem, WorldStatus, WorldStyle, WorldUiTheme } from "./types";
export { getCharacter, sharedCharacters } from "./characters";

/** Univers publiés. Le registre complet, brouillons compris, est généré depuis les JSON. */
export const worlds: readonly WorldConfig[] = allWorlds.filter((world) => world.status === "ready");

/** Passez les paramètres de l'URL pour autoriser explicitement ?drafts=1. */
export function getWorlds(options: { drafts?: boolean } | URLSearchParams = {}): readonly WorldConfig[] {
  const includeDrafts = options instanceof URLSearchParams ? options.get("drafts") === "1" : options.drafts === true;
  return includeDrafts ? allWorlds : worlds;
}

export function worldAsset(world: Pick<WorldConfig, "id">, file: string): string {
  return `/worlds/${world.id}/${file}`;
}
