"use client";

import type { CSSProperties } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { getCharacter, worldAsset, type WorldConfig } from "@/worlds";
import { teacherFor } from "@/worlds/teachers";
import styles from "./adventure.module.css";

interface VillageScreenProps {
  pack: CoursePack;
  world: WorldConfig;
  onLesson: (index: number) => void;
  onAdventure: () => void;
  learned?: readonly string[];
}

export function VillageScreen({ pack, world, onLesson, onAdventure, learned = [] }: VillageScreenProps) {
  const flamel = getCharacter("flamel", world);
  const residents = pack.notions.map((_, index) => teacherFor(world, index));
  const sceneResidents = new Map<string, { npc: ReturnType<typeof teacherFor>; indices: number[] }>();
  residents.forEach((npc, index) => {
    const key = JSON.stringify([npc.name, npc.sprite]);
    const group = sceneResidents.get(key);
    if (group) group.indices.push(index);
    else sceneResidents.set(key, { npc, indices: [index] });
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
          {[...sceneResidents].map(([key, { npc, indices }]) => {
            const nextNotion = indices.find((index) => !learned.includes(pack.notions[index].id)) ?? indices[0];
            const allLearned = indices.every((index) => learned.includes(pack.notions[index].id));
            const titles = indices.map((index) => pack.notions[index].title).join(", ");
            const position = world.layout.hub[indices[0] % world.layout.hub.length];
            return (
              <button
                className={`fm-resident ${styles.resident}`}
                key={key}
                onClick={() => onLesson(nextNotion)}
                aria-label={`${npc.name} : ${titles}. ${allLearned ? "Toutes les notions ont été vues" : "Découvrir la prochaine notion"}`}
                style={{ "--actor-x": `${position[0] * world.layout.scale}px`, "--actor-y": `${position[1] * world.layout.scale}px`, "--actor-width": `${world.layout.sprite[0] * world.layout.scale}px`, "--actor-height": `${world.layout.sprite[1] * world.layout.scale}px` } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={npc.sprite} alt="" />
                <span className="fm-resident-name">{npc.shortName}{allLearned ? " ✓" : ""}</span>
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
      </div>

      <div className={`fm-hub-panel ${styles.hubPanel}`}>
        <section className={`fm-window ${styles.window}`} aria-labelledby="hub-title">
          <div className={styles.hubGuide}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={flamel.sprite} alt="" />
            <div><strong>{flamel.name}</strong><p>Écoute les habitants, puis pars à l’aventure.</p></div>
          </div>
          <header className={styles.panelHeader}>
            <h1 className="fm-display" id="hub-title">{world.vocab.hub}</h1>
            <p>{pack.title}</p>
          </header>
          {pack.notions.map((notion, index) => {
            const npc = residents[index];
            return (
              <button className={`fm-row ${styles.notionRow}`} key={notion.id} onClick={() => onLesson(index)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="fm-avatar" src={npc.sprite} alt="" />
                <span className={styles.rowCopy}><strong>{notion.title}</strong><span>{npc.name}</span></span>
                {learned.includes(notion.id) && <span className={styles.notionMark} aria-hidden="true">✓</span>}
                <span className={styles.srOnly}>{learned.includes(notion.id) ? "Déjà vue" : "Nouvelle"}</span>
                <span aria-hidden="true">›</span>
              </button>
            );
          })}
        </section>
        <div className={styles.hubActions}>
          <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onAdventure}>Partir à l’aventure</button>
        </div>
      </div>
    </div>
  );
}
