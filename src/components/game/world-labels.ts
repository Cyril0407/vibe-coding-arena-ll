/** Noms courts des univers sur les vignettes de choix, dans l'ordre d'affichage (repris de la maquette). */
export const WORLD_LABELS: Readonly<Record<string, string>> = {
  "fantasy-toon": "Village",
  "fantasy-pixel": "Fantasy rétro",
  pirate: "Pirates",
  hantee: "Maison hantée",
  zombies: "Zombies",
  licorne: "Arc-en-ciel",
  espace: "Espace",
  "post-apo": "Post-apo",
  dinosaures: "Dinosaures",
};

const ORDER = Object.keys(WORLD_LABELS);

export function sortWorldsForChoice<T extends { id: string }>(worlds: readonly T[]): T[] {
  const rank = (id: string) => {
    const index = ORDER.indexOf(id);
    return index < 0 ? ORDER.length : index;
  };
  return [...worlds].sort((a, b) => rank(a.id) - rank(b.id));
}
