"use client";

import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";

interface VictoryScreenProps {
  pack: CoursePack;
  world: WorldConfig;
  xp: number;
  onReplay: () => void;
  onNewCourse: () => void;
}

export function VictoryScreen({ pack, world, xp, onReplay, onNewCourse }: VictoryScreenProps) {
  const relic = world.items.relics[world.items.relics.length - 1];
  const questions = pack.notions.reduce((total, notion) => total + notion.questions.length, 0) + pack.boss.steps.length;
  return (
    <div className={`flamel-screen ${styles.screen} ${styles.victoryScreen}`} data-screen-id="victoire" data-world-id={world.id} data-world-style={world.style}>
      <header className={`fm-reveal ${styles.victoryHeader}`}>
        <span className={styles.muted}>Défi accompli : {world.boss.name}</span>
        <h1 className="fm-display fm-text-accent">Aventure accomplie !</h1>
        <p>{pack.title}</p>
        <div className={`fm-medal ${styles.medal}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-relic" src={worldAsset(world, relic.sprite)} alt={relic.name} />
        </div>
      </header>
      <section className={`fm-window fm-reward-panel fm-reveal ${styles.window}`} aria-label="Récompenses">
        <dl className={styles.rewardStats}>
          <div><dt>XP gagnée</dt><dd>+{xp}</dd></div>
          <div><dt>Notions parcourues</dt><dd>{pack.notions.length}</dd></div>
          <div><dt>Questions résolues</dt><dd>{questions}</dd></div>
        </dl>
        <div className={styles.rewardCopy}><strong>Relique : {relic.name}</strong><p className={styles.muted}>{relic.description}</p></div>
      </section>
      <details className={`fm-window fm-details fm-reveal ${styles.window} ${styles.details}`}>
        <summary>Les notions de ton aventure <span aria-hidden="true">⌄</span></summary>
        <ul>{pack.notions.map((notion) => <li key={notion.id}>{notion.title}</li>)}</ul>
      </details>
      <div className={styles.victoryActions}>
        <button className={`fm-link ${styles.linkButton}`} onClick={onReplay}>Revoir les habitants</button>
        <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onNewCourse}>Photographier un autre cours</button>
      </div>
    </div>
  );
}
