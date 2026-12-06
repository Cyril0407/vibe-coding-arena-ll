import type { ReactNode } from "react";
import { getCharacter, type WorldConfig } from "@/worlds";
import styles from "./app-screens.module.css";

/** Flamel ou Sybille, dessiné(e) dans le style de l'univers, avec sa bulle. */
export function GuideDialogue({ guide, world, large = false, children }: {
  guide: "flamel" | "sybille";
  world: WorldConfig;
  /** Portrait en grand, au-dessus de la bulle, quand le guide occupe tout l'écran. */
  large?: boolean;
  children: ReactNode;
}) {
  const character = getCharacter(guide, world);
  return (
    <div className={`${styles.dialogue} ${large ? styles.dialogueLarge : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`${styles.portrait} ${world.style === "pixel" ? styles.pixel : ""}`} src={character.sprite} width={character.width} height={character.height} alt={character.name} />
      <div className={styles.speech}>{children}</div>
    </div>
  );
}
