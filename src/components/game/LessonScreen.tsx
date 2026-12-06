"use client";

import { useState } from "react";
import type { Notion } from "@/lib/contracts/course-pack";
import { getCharacter, worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";

interface LessonScreenProps {
  notion: Notion;
  world: WorldConfig;
  index: number;
  total?: number;
  initialAlternative?: boolean;
  onPractice?: () => void;
  practiceLabel?: string;
  backLabel?: string;
  onBack: () => void;
}

export function LessonScreen({ notion, world, index, total, initialAlternative = false, onPractice, practiceLabel, backLabel, onBack }: LessonScreenProps) {
  const [alternative, setAlternative] = useState(initialAlternative);
  const worldNpc = world.npcs[index];
  const npc = worldNpc ? { name: worldNpc.name, sprite: worldAsset(world, worldNpc.sprite) } : getCharacter("sybille", world);
  return (
    <div className={`flamel-screen ${styles.screen} ${styles.padded} ${styles.lessonScreen}`} data-screen-id="lecon" data-world-id={world.id} data-world-style={world.style}>
      <header className={styles.topbar}>
        <button className={`fm-icon-btn ${styles.iconButton}`} aria-label={backLabel ?? `Retour : ${world.vocab.hub}`} onClick={onBack}>‹</button>
        <strong className="fm-display">{world.vocab.hub}</strong>
        <span className={styles.small}>Notion {index + 1}{total ? ` sur ${total}` : ""}</span>
      </header>
      <div className={styles.lessonIntro}>
        <div className="fm-portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={npc.sprite} alt={npc.name} />
        </div>
        <div className={`fm-window fm-dialogue-box fm-dialogue ${styles.dialogue}`}>
          <span className={`fm-display ${styles.speaker}`}>{npc.name}</span>
          <p>{notion.summary}</p>
        </div>
      </div>
      <section className={`fm-window ${styles.window} ${styles.lessonContent}`} aria-labelledby="notion-title">
        <h1 id="notion-title">{notion.title}</h1>
        <p aria-live="polite">{alternative ? notion.altExplanation : notion.explanation}</p>
        {alternative && <span className={styles.small}>Une autre façon de comprendre</span>}
      </section>
      <div className={styles.lessonActions}>
        <button className={`fm-btn ${styles.secondary}`} onClick={() => setAlternative(!alternative)}>{alternative ? "Revenir à l’explication" : "Explique autrement"}</button>
        <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onPractice ?? onBack}>{onPractice ? practiceLabel ?? "J’ai compris, réessayer la rencontre" : "J’ai compris, retour aux habitants"}</button>
        {onPractice && <button className={styles.linkButton} onClick={onBack}>{backLabel ?? "Retour aux habitants"}</button>}
      </div>
    </div>
  );
}
