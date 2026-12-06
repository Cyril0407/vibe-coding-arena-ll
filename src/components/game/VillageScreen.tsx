"use client";

import type { CSSProperties } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { getCharacter, worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";

interface VillageScreenProps {
  pack: CoursePack;
  world: WorldConfig;
  onLesson: (index: number) => void;
  onAdventure: () => void;
  learned?: readonly string[];
}

export function VillageScreen({ pack, world, onLesson, onAdventure, learned = [] }: VillageScreenProps) {
  const residents = pack.notions.map((_, index) => {
    const npc = world.npcs[index];
    return npc ? { name: npc.name, sprite: worldAsset(world, npc.sprite) } : getCharacter("sybille", world);
  });
  const stageStyle = {
    "--hub-width": `${world.layout.hubSize[0] * world.layout.scale}px`,
    "--hub-height": `${world.layout.hubSize[1] * world.layout.scale}px`,
  } as CSSProperties;

  return (
    <div className={`flamel-screen ${styles.screen} ${styles.villageScreen}`} data-screen-id="hub" data-world-id={world.id} data-world-style={world.style}>
      <div className={styles.hubScene}>
        <div className={`fm-hub-stage ${styles.hubStage}`} style={stageStyle}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-hub-bg" src={worldAsset(world, world.hub)} alt={world.vocab.hub} />
          {pack.notions.map((notion, index) => {
            const npc = residents[index];
            const position = world.layout.hub[index % world.layout.hub.length];
            return (
              <button
                className={`fm-resident ${styles.resident}`}
                key={notion.id}
                onClick={() => onLesson(index)}
                aria-label={`${npc.name} : ${notion.title}`}
                style={{ "--actor-x": `${position[0] * world.layout.scale}px`, "--actor-y": `${position[1] * world.layout.scale}px`, "--actor-width": `${world.layout.sprite[0] * world.layout.scale}px`, "--actor-height": `${world.layout.sprite[1] * world.layout.scale}px` } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={npc.sprite} alt="" />
                <span className="fm-resident-name">Notion {index + 1}</span>
              </button>
            );
          })}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`fm-hub-player ${styles.hubPlayer}`}
            src={worldAsset(world, world.player.front)}
            alt="Ton personnage"
            style={{ "--actor-x": `${world.layout.player[0] * world.layout.scale}px`, "--actor-y": `${world.layout.player[1] * world.layout.scale}px`, "--actor-width": `${world.layout.sprite[0] * world.layout.scale}px`, "--actor-height": `${world.layout.sprite[1] * world.layout.scale}px` } as CSSProperties}
          />
        </div>
        <div className={styles.hubStatus}>
          <span className="fm-display">{pack.subject}</span>
          <span>{pack.notions.length} notions à explorer</span>
        </div>
      </div>

      <div className={`fm-hub-panel ${styles.hubPanel}`}>
        <section className={`fm-window ${styles.window}`} aria-labelledby="hub-title">
          <header className={styles.panelHeader}>
            <h1 className="fm-display" id="hub-title">{world.vocab.hub}</h1>
            <span className={styles.muted}>{learned.length} sur {pack.notions.length}</span>
          </header>
          {pack.notions.map((notion, index) => {
            const npc = residents[index];
            return (
              <button className={`fm-row ${styles.notionRow}`} key={notion.id} onClick={() => onLesson(index)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="fm-avatar" src={npc.sprite} alt="" />
                <span className={styles.rowCopy}><strong>{npc.name}</strong><span>{notion.title}</span></span>
                <span className={styles.notionMark} aria-label={learned.includes(notion.id) ? "Notion consultée" : "Nouvelle notion"}>{learned.includes(notion.id) ? "✓" : "•"}</span>
                <span aria-hidden="true">›</span>
              </button>
            );
          })}
        </section>
        <div className={styles.hubActions}>
          <p className={styles.muted}>{pack.title}</p>
          <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onAdventure}>{world.vocab.adventureStart}</button>
        </div>
      </div>
    </div>
  );
}
