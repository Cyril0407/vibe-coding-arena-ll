"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { pythagorasPack } from "@/lib/contracts/course-pack.example";
import type { WorldConfig } from "@/worlds";
import { BattleScreen } from "./BattleScreen";
import { CourseScanScreen } from "./CourseScanScreen";
import { FlamelBrand } from "./FlamelBrand";
import { FlamelTalkScreen } from "./FlamelTalkScreen";
import { LessonScreen } from "./LessonScreen";
import { MainMenuScreen } from "./MainMenuScreen";
import { NewPlayerScreen } from "./NewPlayerScreen";
import { OrientationScreen } from "./OrientationScreen";
import { PlayerProfileScreen } from "./PlayerProfileScreen";
import { ShortDemoVictory } from "./ShortDemoVictory";
import { TutorialScreen } from "./TutorialScreen";
import { VillageScreen } from "./VillageScreen";
import { WelcomeScreen } from "./WelcomeScreen";
import { WorldChoiceScreen } from "./WorldChoiceScreen";
import { createBattleState, type BattleState } from "./battle-state";
import { parseDemoScreen, screenNeedsPlayer, type DemoScreen } from "./demo-screens";
import type { DemoPlayer } from "./player";
import { worldThemeStyle } from "./world-theme";
import styles from "./demo.module.css";

const SAMPLE_PLAYER: DemoPlayer = { nickname: "Lina", age: 14, level: "3e" };
/** XP affichée sur la victoire quand on l'ouvre directement, sans avoir joué le combat. */
const SAMPLE_VICTORY_XP = 60;
const FIRST_NOTION_ID = pythagorasPack.notions[0].id;

/** Parcours de démonstration complet de l'appli, sans compte ni appel à l'IA. */
export function ShortDemoGame({ worlds, initialWorldId, initialScreen }: {
  worlds: readonly WorldConfig[];
  initialWorldId: string;
  initialScreen?: string;
}) {
  const router = useRouter();
  const startScreen = parseDemoScreen(initialScreen);
  const [worldId, setWorldId] = useState(initialWorldId);
  const [screen, setScreen] = useState<DemoScreen>(startScreen);
  const [player, setPlayer] = useState<DemoPlayer | null>(screenNeedsPlayer(startScreen) ? SAMPLE_PLAYER : null);
  const [notionIndex, setNotionIndex] = useState(0);
  const [learned, setLearned] = useState<string[]>(["lesson", "battle", "victory"].includes(startScreen) ? [FIRST_NOTION_ID] : []);
  const [battle, setBattle] = useState<BattleState | null>(() => startScreen === "battle" ? createBattleState() : null);
  const [battleKey, setBattleKey] = useState(0);
  const [battleWon, setBattleWon] = useState(startScreen === "victory");
  const [review, setReview] = useState(false);
  const [xp, setXp] = useState(startScreen === "victory" ? SAMPLE_VICTORY_XP : 0);
  const completed = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  const leftStartScreen = useRef(false);
  const world = worlds.find((entry) => entry.id === worldId) ?? worlds[0];
  const notion = pythagorasPack.notions[notionIndex];

  useEffect(() => {
    // Dans le téléphone de la présentation, l'appli ne prend pas le focus de la page à son ouverture.
    if (screen !== startScreen) leftStartScreen.current = true;
    if (!leftStartScreen.current && window.self !== window.top) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const heading = surface.current?.querySelector<HTMLElement>("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [screen, startScreen]);

  useEffect(() => {
    if (window.self === window.top) return;
    // Dans le téléphone de la présentation, les flèches gauche et droite continuent de changer d'écran.
    function forwardArrow(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.target instanceof Element && event.target.closest("input, select, textarea, [contenteditable=true]")) return;
      window.parent.postMessage({ type: "flamel-arrow", key: event.key }, window.location.origin);
    }
    window.addEventListener("keydown", forwardArrow);
    return () => window.removeEventListener("keydown", forwardArrow);
  }, []);

  if (!world) return <p>Aucun univers prêt à jouer.</p>;
  const nickname = player?.nickname ?? SAMPLE_PLAYER.nickname;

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

  function openFullAdventure() {
    router.push(`/demo?mode=full&world=${encodeURIComponent(worldId)}`);
  }

  function confirmWorld() {
    setScreen(player ? "menu" : "tutorial");
  }

  return (
    <main id="view" className={`${styles.shell} flamel-screen`} style={worldThemeStyle(world)} data-world-id={world.id} data-world-style={world.style} data-demo-mode="short">
      {screen === "village" && <header className={styles.topbar}>
        <FlamelBrand />
        <button type="button" className={styles.menuButton} onClick={() => setScreen("menu")}>Menu</button>
      </header>}
      <div className={styles.surface} ref={surface}>
        {screen === "welcome" && <WelcomeScreen world={world} returning={!!player} onStart={() => setScreen("worlds")} onResume={() => setScreen("menu")} onChangeWorld={() => setScreen("worlds")} />}
        {screen === "worlds" && <WorldChoiceScreen worlds={worlds} selectedId={world.id} backLabel={player ? "Menu" : "Accueil"} onSelect={setWorldId} onConfirm={confirmWorld} onBack={() => setScreen(player ? "menu" : "welcome")} />}
        {screen === "tutorial" && <TutorialScreen world={world} backLabel={player ? "Menu" : "Univers"} doneLabel={player ? "Retour au menu" : "Créer mon profil"} onBack={() => setScreen(player ? "menu" : "worlds")} onDone={() => setScreen(player ? "menu" : "new-player")} />}
        {screen === "new-player" && <NewPlayerScreen initial={player ?? SAMPLE_PLAYER} onBack={() => setScreen("tutorial")} onSave={(next) => { setPlayer(next); setScreen("menu"); }} />}
        {screen === "menu" && <MainMenuScreen world={world} nickname={nickname} onOpen={setScreen} />}
        {screen === "scan" && <CourseScanScreen pack={pythagorasPack} onBack={() => setScreen("menu")} onEnter={() => setScreen("village")} onOwnCourse={openFullAdventure} />}
        {screen === "flamel" && <FlamelTalkScreen world={world} nickname={nickname} onBack={() => setScreen("menu")} onReview={() => showLesson(pythagorasPack.notions.length - 1)} />}
        {screen === "player" && <PlayerProfileScreen world={world} player={player ?? SAMPLE_PLAYER} pack={pythagorasPack} learned={learned} battleWon={battleWon} onBack={() => setScreen("menu")} />}
        {screen === "village" && <VillageScreen pack={pythagorasPack} world={world} learned={learned} onLesson={(index) => showLesson(index)} onAdventure={startBattle} />}
        {screen === "lesson" && <LessonScreen key={`${notion.id}:${review}`} notion={notion} world={world} index={notionIndex} total={pythagorasPack.notions.length} initialAlternative={review} onPractice={startBattle} practiceLabel={review ? battle && battle.hearts > 0 ? "Reprendre le combat" : "Réessayer le combat" : "J’ai compris, lancer le combat"} backLabel={review ? "Retour au combat" : undefined} onBack={() => setScreen(review ? "battle" : "village")} />}
        {screen === "battle" && <BattleScreen key={battleKey} pack={pythagorasPack} world={world} notionIndex={notionIndex} initialState={battle ?? createBattleState()} onStateChange={setBattle} onComplete={(earnedXp) => {
          if (completed.current) return;
          completed.current = true;
          setXp(earnedXp);
          setBattle(null);
          setBattleWon(true);
          setScreen("victory");
        }} onRetreat={(id) => {
          const index = pythagorasPack.notions.findIndex((entry) => entry.id === id);
          if (index >= 0) showLesson(index, true);
        }} />}
        {screen === "victory" && <ShortDemoVictory world={world} notion={notion} xp={xp} onOrientation={() => setScreen("orientation")} onMenu={() => setScreen("menu")} />}
        {screen === "orientation" && <OrientationScreen world={world} onMenu={() => setScreen("menu")} onNewCourse={openFullAdventure} />}
      </div>
    </main>
  );
}
