"use client";

import { useState } from "react";
import type { Notion } from "@/lib/contracts/course-pack";
import type { WorldConfig } from "@/worlds";
import { teacherFor } from "@/worlds/teachers";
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

export function LessonScreen({ notion, world, index, total, initialAlternative = false, onPractice, practiceLabel = "Reprendre la rencontre", backLabel, onBack }: LessonScreenProps) {
  const [alternative, setAlternative] = useState(initialAlternative);
  const npc = teacherFor(world, index);
  return (
    <div className={`flamel-screen ${styles.screen} ${styles.padded} ${styles.lessonScreen}`} data-screen-id="lecon" data-world-id={world.id} data-world-style={world.style}>
      <header className={styles.topbar}>
        <button className={`fm-icon-btn ${styles.iconButton}`} aria-label={backLabel ?? `Retour : ${world.vocab.hub}`} onClick={onBack}>‹</button>
        <strong className="fm-display">{npc.shortName}</strong>
        <span className={styles.small} aria-label={`Notion ${index + 1}${total ? ` sur ${total}` : ""}`}>{index + 1}{total ? `/${total}` : ""}</span>
      </header>
      <div className={styles.lessonIntro}>
        <div className="fm-portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={npc.sprite} alt="" />
        </div>
        <div className={`fm-window fm-dialogue-box fm-dialogue ${styles.dialogue}`}>
          <span className={`fm-display ${styles.speaker}`}>{npc.name}</span>
          <p>Je vais t’expliquer : {notion.title}</p>
        </div>
      </div>
      <section className={`fm-window ${styles.window} ${styles.lessonContent}`} aria-labelledby="notion-title">
        <h1 id="notion-title">{notion.title}</h1>
        <p aria-live="polite">{alternative ? notion.altExplanation : notion.explanation}</p>
      </section>
      <div className={styles.lessonActions}>
        <button className={`fm-btn ${styles.secondary}`} onClick={() => setAlternative(!alternative)}>{alternative ? "Revenir à l’explication" : "Explique autrement"}</button>
        <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onPractice ?? onBack}>{onPractice ? practiceLabel : "J’ai compris"}</button>
      </div>
    </div>
  );
}
