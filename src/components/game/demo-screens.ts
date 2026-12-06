export const DEMO_SCREENS = [
  "welcome", "worlds", "tutorial", "new-player", "menu", "scan", "flamel", "player",
  "village", "lesson", "battle", "victory", "orientation",
] as const;

export type DemoScreen = (typeof DEMO_SCREENS)[number];

/** Écrans qu'on peut ouvrir directement par l'adresse, par exemple depuis la présentation. */
const LINKABLE: readonly DemoScreen[] = ["welcome", "worlds", "tutorial", "new-player", "menu", "scan", "flamel", "player", "village", "orientation"];

/** Lit le paramètre `screen` de l'adresse ; un écran inconnu ou en cours de partie renvoie à l'accueil. */
export function parseDemoScreen(value: string | undefined): DemoScreen {
  return LINKABLE.find((screen) => screen === value) ?? "welcome";
}

/** Ouvert directement, un écran d'après l'inscription reçoit le profil d'exemple. */
export function screenNeedsPlayer(screen: DemoScreen): boolean {
  return !["welcome", "worlds", "tutorial", "new-player"].includes(screen);
}
