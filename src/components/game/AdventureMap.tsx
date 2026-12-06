"use client";

import type { CSSProperties } from "react";
import { MAX_CHANCES } from "@/lib/contracts/battle-state";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import styles from "./adventure.module.css";

interface AdventureMapProps {
  pack: CoursePack;
  world: WorldConfig;
  completed: number;
  onStart: () => void;
  onVillage: () => void;
}

export function AdventureMap({ pack, world, completed, onStart, onVillage }: AdventureMapProps) {
  const nodes = [...pack.notions.map((notion) => notion.title), pack.boss.title];
  const current = Math.min(completed, nodes.length - 1);
  const isBossEncounter = current === nodes.length - 1;
  const questionCount = isBossEncounter ? pack.boss.steps.length : pack.notions[current].questions.length;
  return (
    <div className={`flamel-screen ${styles.screen} ${styles.mapScreen}`} data-screen-id="carte" data-world-id={world.id} data-world-style={world.style}>
      <header className={styles.topbar}>
        <button className={styles.iconButton} aria-label={`Retour : ${world.vocab.hub}`} onClick={onVillage}>‹</button>
        <h1>{isBossEncounter ? "Affronte le boss" : "Relève le défi"}</h1>
      </header>
      <div className={`fm-map-stage ${styles.mapStage}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fm-map-bg" src={worldAsset(world, world.map)} alt={`Carte de ${world.name}`} />
        {nodes.map((title, index) => {
          const isBoss = index === nodes.length - 1;
          const position = world.layout.nodes[isBoss ? world.layout.nodes.length - 1 : index];
          const state = index < current ? "done" : index === current ? "current" : "locked";
          return (
            <button
              key={index}
              className={`fm-map-node ${styles.mapNode}`}
              style={{ "--node-x": `${(position[0] * world.layout.scale - world.layout.mapOffset) / 354 * 100}%`, "--node-y": `${(position[1] * world.layout.scale - world.layout.mapOffset) / 470 * 100}%` } as CSSProperties}
              data-state={state}
              data-boss={isBoss}
              disabled={index !== current}
              aria-label={`${isBoss ? `${world.vocab.boss} : ` : ""}${title}, ${state === "done" ? "terminée" : state === "current" ? "étape actuelle" : "verrouillée"}`}
              onClick={onStart}
            >
              <span aria-hidden="true">{index < current ? "✓" : isBoss ? "★" : index + 1}</span>
              {state !== "locked" && <strong>{title}</strong>}
            </button>
          );
        })}
      </div>
      <div className={styles.mapInfo}>
        <strong>{isBossEncounter ? "Synthèse" : nodes[current]} : {questionCount} réussite{questionCount > 1 ? "s" : ""}, {MAX_CHANCES} chances.</strong>
      </div>
      <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onStart}>{isBossEncounter ? `Affronter ${world.boss.name}` : `Combattre : ${nodes[current]}`}</button>
    </div>
  );
}
