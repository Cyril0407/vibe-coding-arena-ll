import { useState } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import { AppPage } from "./AppPage";
import type { DemoPlayer } from "./player";
import styles from "./app-screens.module.css";

type Tab = "courses" | "bag" | "badges";
const TABS: readonly { id: Tab; label: string }[] = [
  { id: "courses", label: "Cours" },
  { id: "bag", label: "Sac" },
  { id: "badges", label: "Succès" },
];

/** Profil et progression, tirés de la partie en cours. L'XP et les niveaux ne sont pas encore codés. */
export function PlayerProfileScreen({ world, player, pack, learned, battleWon, onBack }: {
  world: WorldConfig;
  player: DemoPlayer;
  pack: CoursePack;
  learned: readonly string[];
  battleWon: boolean;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<Tab>("courses");
  const pixel = world.style === "pixel" ? styles.pixel : undefined;
  const items = [world.items.shield, world.items.hint, world.items.fiftyFifty];
  const badges = [
    { name: "Premier pas", detail: "Lire une leçon au QG", on: learned.length > 0 },
    { name: "Premier défi", detail: "Gagner un combat", on: battleWon },
    { name: "Tout compris", detail: "Lire toutes les notions d’un cours", on: learned.length === pack.notions.length },
  ];
  return (
    <AppPage screenId="profil" title="Mon profil" back={{ label: "Menu", onClick: onBack }}>
      <div className={styles.hero}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={pixel} src={worldAsset(world, world.player.front)} alt="" />
        <div>
          <h2>{player.nickname}</h2>
          <p className={styles.small}>{player.age} ans · {player.level}</p>
        </div>
      </div>
      <div className={styles.tabs} role="tablist" aria-label="Ma progression">
        {TABS.map((entry) => (
          <button key={entry.id} id={`tab-${entry.id}`} type="button" role="tab" aria-selected={tab === entry.id} aria-controls="profile-panel" onClick={() => setTab(entry.id)}>{entry.label}</button>
        ))}
      </div>
      <ul className={styles.list} id="profile-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "courses" && pack.notions.map((notion) => (
          <li key={notion.id}>
            <span>{notion.title}<small>{pack.title}</small></span>
            <span className={styles.badge} data-on={learned.includes(notion.id)}>{learned.includes(notion.id) ? "Lue" : "À voir"}</span>
          </li>
        ))}
        {tab === "bag" && items.map((item) => (
          <li key={item.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={pixel} src={worldAsset(world, item.sprite)} alt="" />
            <span>{item.name}<small>{item.description}</small></span>
          </li>
        ))}
        {tab === "badges" && badges.map((badge) => (
          <li key={badge.name}>
            <span>{badge.name}<small>{badge.detail}</small></span>
            <span className={styles.badge} data-on={badge.on}>{badge.on ? "Obtenu" : "À gagner"}</span>
          </li>
        ))}
      </ul>
    </AppPage>
  );
}
