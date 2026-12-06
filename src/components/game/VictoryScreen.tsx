"use client";

import { useEffect, useRef, useState } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";
import victoryStyles from "./victory.module.css";

interface VictoryScreenProps {
  pack: CoursePack;
  world: WorldConfig;
  xp: number;
  onReplay: () => void;
  onNewCourse: () => void;
}

export function VictoryScreen({ pack, world, xp, onReplay, onNewCourse }: VictoryScreenProps) {
  const [confirmReplay, setConfirmReplay] = useState(false);
  const replayButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);
  const relic = world.items.relics[world.items.relics.length - 1];

  useEffect(() => {
    if (confirmReplay) cancelButton.current?.focus();
    else if (wasConfirming.current) replayButton.current?.focus();
    wasConfirming.current = confirmReplay;
  }, [confirmReplay]);

  return (
    <div className={`flamel-screen ${styles.screen} ${styles.victoryScreen}`} data-screen-id="victoire" data-world-id={world.id} data-world-style={world.style}>
      <header className={`fm-reveal ${styles.victoryHeader}`}>
        <h1 className="fm-display fm-text-accent">Aventure accomplie !</h1>
        <p>{pack.title}</p>
        <div className={`fm-medal ${styles.medal}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-relic" src={worldAsset(world, relic.sprite)} alt={relic.name} />
        </div>
      </header>
      <section className={`fm-window fm-reward-panel fm-reveal ${styles.window}`} aria-label="Récompenses">
        <dl className={`${styles.rewardStats} ${victoryStyles.stats}`}>
          <div><dt>XP gagnée</dt><dd>+{xp}</dd></div>
        </dl>
        <div className={styles.rewardCopy}><strong>Tu remportes : {relic.name}</strong></div>
      </section>
      <section className={`fm-window fm-reveal ${styles.window} ${victoryStyles.learned}`} aria-labelledby="learned-title">
        <h2 id="learned-title">Ce que tu as appris</h2>
        <ul>{pack.notions.map((notion) => <li key={notion.id}>{notion.title}</li>)}</ul>
      </section>
      <div className={styles.victoryActions}>
        {confirmReplay ? (
          <section className={`${styles.window} ${victoryStyles.confirmation}`} aria-labelledby="replay-title">
            <p id="replay-title"><strong>Rejouer cette aventure ?</strong></p>
            <p>Ta progression dans cette aventure sera remise à zéro.</p>
            <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onReplay}>Rejouer l’aventure</button>
            <button ref={cancelButton} className={`fm-btn ${styles.secondary}`} onClick={() => setConfirmReplay(false)}>Annuler</button>
          </section>
        ) : (
          <>
            <button ref={replayButton} className={`fm-link ${styles.linkButton}`} onClick={() => setConfirmReplay(true)}>Rejouer l’aventure</button>
            <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onNewCourse}>Photographier un autre cours</button>
          </>
        )}
      </div>
    </div>
  );
}
