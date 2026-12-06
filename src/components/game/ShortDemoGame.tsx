"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { pythagorasPack } from "@/lib/contracts/course-pack.example";
import type { WorldConfig } from "@/worlds";
import { BattleScreen } from "./BattleScreen";
import { FlamelBrand } from "./FlamelBrand";
import { LessonScreen } from "./LessonScreen";
import { OrientationScreen } from "./OrientationScreen";
import { ShortDemoVictory } from "./ShortDemoVictory";
import { VillageScreen } from "./VillageScreen";
import { createBattleState, type BattleState } from "./battle-state";
import { worldThemeStyle } from "./world-theme";
import styles from "./demo.module.css";

type Screen = "village" | "lesson" | "battle" | "victory" | "orientation";

export function ShortDemoGame({ worlds, initialWorldId }: {
  worlds: readonly WorldConfig[];
  initialWorldId: string;
}) {
  const router = useRouter();
  const [worldId, setWorldId] = useState(initialWorldId);
  const [screen, setScreen] = useState<Screen>("village");
  const [notionIndex, setNotionIndex] = useState(0);
  const [learned, setLearned] = useState<string[]>([]);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [battleKey, setBattleKey] = useState(0);
  const [review, setReview] = useState(false);
  const [xp, setXp] = useState(0);
  const completed = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  const world = worlds.find((entry) => entry.id === worldId) ?? worlds[0];
  const notion = pythagorasPack.notions[notionIndex];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const heading = surface.current?.querySelector<HTMLElement>("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [screen]);

  if (!world) return <p>Aucun univers prêt à jouer.</p>;

  function showLesson(index: number, isReview = false) {
    setNotionIndex(index);
    setLearned((ids) => ids.includes(pythagorasPack.notions[index].id) ? ids : [...ids, pythagorasPack.notions[index].id]);
    setReview(isReview);
    setScreen("lesson");
  }

  function startBattle() {
    if (!review || !battle || battle.hearts === 0) setBattle(createBattleState());
    setBattleKey((value) => value + 1);
    completed.current = false;
    setScreen("battle");
  }

  function restart() {
    setNotionIndex(0);
    setLearned([]);
    setBattle(null);
    setXp(0);
    setReview(false);
    completed.current = false;
    setScreen("village");
  }

  function openFullAdventure() {
    router.push(`/demo?mode=full&world=${encodeURIComponent(worldId)}`);
  }

  return (
    <main id="view" className={`${styles.shell} flamel-screen`} style={worldThemeStyle(world)} data-world-id={world.id} data-world-style={world.style} data-demo-mode="short">
      {screen === "village" && <>
        <header className={styles.topbar}>
          <FlamelBrand />
          <div className={styles.worldPicker}>
            <label htmlFor="short-demo-world">Ton univers</label>
            <select id="short-demo-world" value={world.id} onChange={(event) => setWorldId(event.target.value)}>
              {worlds.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
            </select>
          </div>
        </header>
        <p className={styles.mode}>Démo courte · un combat, puis l’orientation</p>
      </>}
      <div className={styles.surface} ref={surface}>
        {screen === "village" && <VillageScreen pack={pythagorasPack} world={world} learned={learned} onLesson={(index) => showLesson(index)} onAdventure={startBattle} />}
        {screen === "lesson" && <LessonScreen key={`${notion.id}:${review}`} notion={notion} world={world} index={notionIndex} total={pythagorasPack.notions.length} initialAlternative={review} onPractice={startBattle} practiceLabel={review ? battle && battle.hearts > 0 ? "Reprendre le combat" : "Réessayer le combat" : "J’ai compris, lancer le combat"} backLabel={review ? "Retour au combat" : undefined} onBack={() => setScreen(review ? "battle" : "village")} />}
        {screen === "battle" && <BattleScreen key={battleKey} pack={pythagorasPack} world={world} notionIndex={notionIndex} initialState={battle ?? createBattleState()} onStateChange={setBattle} onComplete={(earnedXp) => {
          if (completed.current) return;
          completed.current = true;
          setXp(earnedXp);
          setBattle(null);
          setScreen("victory");
        }} onRetreat={(id) => {
          const index = pythagorasPack.notions.findIndex((entry) => entry.id === id);
          if (index >= 0) showLesson(index, true);
        }} />}
        {screen === "victory" && <ShortDemoVictory world={world} notion={notion} xp={xp} onOrientation={() => setScreen("orientation")} />}
        {screen === "orientation" && <OrientationScreen world={world} onRestartDemo={restart} onNewCourse={openFullAdventure} />}
      </div>
      {screen === "village" && <>
        <button type="button" className={styles.newCourse} onClick={() => setScreen("orientation")}>Voir les quiz d’orientation de Sybille</button>
        <Link className={styles.newCourse} href={`/demo?mode=full&world=${encodeURIComponent(world.id)}`}>Photographier mon cours</Link>
      </>}
    </main>
  );
}
