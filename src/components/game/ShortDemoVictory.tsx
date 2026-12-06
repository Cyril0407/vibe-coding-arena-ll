"use client";

import type { Notion } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";
import demoStyles from "./short-demo.module.css";

export function ShortDemoVictory({ world, notion, xp, onOrientation, onMenu }: {
  world: WorldConfig;
  notion: Notion;
  xp: number;
  onOrientation: () => void;
  onMenu: () => void;
}) {
  const relic = world.items.relics[0];
  return (
    <section className={`flamel-screen ${styles.screen} ${styles.victoryScreen}`} data-screen-id="victoire">
      <header className={styles.victoryHeader}>
        <h1 className="fm-display fm-text-accent">Défi accompli !</h1>
        <p>{notion.title}</p>
        <div className={`fm-medal ${styles.medal}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-relic" src={worldAsset(world, relic.sprite)} alt={relic.name} />
        </div>
      </header>
      <section className={`fm-window ${styles.window}`} aria-label="Récompense du combat">
        <dl className={`${styles.rewardStats} ${demoStyles.rewardStats}`}>
          <div><dt>XP gagnée</dt><dd>+{xp}</dd></div>
          <div><dt>Questions réussies</dt><dd>{notion.questions.length}</dd></div>
        </dl>
        <p className={styles.rewardCopy}>Tu remportes : <strong>{relic.name}</strong></p>
      </section>
      <div className={styles.victoryActions}>
        <p>Et si tes envies devenaient des pistes pour demain ?</p>
        <button type="button" className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onOrientation}>Découvrir les quiz d’orientation avec Sybille</button>
        <button type="button" className={`fm-btn ${styles.secondary}`} onClick={onMenu}>Retour au menu</button>
      </div>
    </section>
  );
}
