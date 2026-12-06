"use client";

import { useEffect, useRef, useState } from "react";
import { objectNameOf, type CoursePack } from "@/lib/contracts/course-pack";
import type { WorldConfig } from "@/worlds";
import { AdventureMap } from "./AdventureMap";
import { BattleScreen } from "./BattleScreen";
import { ErrorNotice } from "./ErrorNotice";
import { FlamelBrand } from "./FlamelBrand";
import { LessonScreen } from "./LessonScreen";
import { ObjectQuestion } from "./ObjectQuestion";
import { PhotoScreen } from "./PhotoScreen";
import { ProfileScreen } from "./ProfileScreen";
import { ScanScreen } from "./ScanScreen";
import { VictoryScreen } from "./VictoryScreen";
import { VillageScreen } from "./VillageScreen";
import {
  demoCourseResult,
  getCoursePackClient,
  submitWithFallback,
  type CoursePackResult,
} from "./course-pack-client";
import {
  readDemoProfile,
  rememberDemoProfile,
  type PlayerProfile,
} from "./browser-course-services";
import { BrowserSessionError, createBrowserCourseServices } from "@/lib/supabase/browser";
import { worldThemeStyle } from "./world-theme";
import { createBattleState, type BattleAnswer, type BattleState } from "./battle-state";
import { nextSaveMessage, readAdventureSave, writeAdventureSave, type AdventureSave } from "./adventure-save";
import styles from "./demo.module.css";

type Screen = "photo" | "profile" | "scan" | "object" | "village" | "lesson" | "map" | "battle" | "victory";
const DEFAULT_PROFILE: PlayerProfile = { pseudonym: "Lina", age: 14, level: "3e" };
const SIGN_IN_FAILED = "La connexion n’a pas abouti. Reconnecte-toi pour envoyer tes pages.";
const PROFILE_FAILED = "Ton personnage n’a pas pu être enregistré. Vérifie-le et réessaie.";
const isLive = process.env.NEXT_PUBLIC_COURSE_PACK_CLIENT === "live";

/** Local cache namespace only. The server verifies the token before granting access to data. */
function sessionOwner(token: string | null): string | null {
  try {
    const payload: unknown = JSON.parse(atob((token ?? "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload !== "object" || payload === null || !("sub" in payload)) return null;
    return typeof payload.sub === "string" && /^[0-9a-f-]{36}$/i.test(payload.sub) ? payload.sub : null;
  } catch {
    return null;
  }
}

export function DemoGame({ worlds, initialWorldId }: {
  worlds: readonly WorldConfig[];
  initialWorldId: string;
}) {
  const [worldId, setWorldId] = useState(initialWorldId);
  const [screen, setScreen] = useState<Screen>("photo");
  const [pages, setPages] = useState<File[]>([]);
  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [hasProfile, setHasProfile] = useState(false);
  const [pack, setPack] = useState<CoursePack | null>(null);
  const [error, setError] = useState<Extract<CoursePackResult, { ok: false }> | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [notionIndex, setNotionIndex] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [xp, setXp] = useState(0);
  const [learned, setLearned] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [battleKey, setBattleKey] = useState(0);
  const [answers, setAnswers] = useState<BattleAnswer[]>([]);
  const [run, setRun] = useState<Pick<AdventureSave, "id" | "packId" | "ownerId"> | null>(null);
  const [resume, setResume] = useState<AdventureSave | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [generationKey, setGenerationKey] = useState(0);
  const [objectOffer, setObjectOffer] = useState<Extract<CoursePackResult, { ok: true }> | null>(null);
  const ownerId = useRef<string | null>(null);
  const revision = useRef(0);
  const latestSave = useRef<AdventureSave | null>(null);
  const battleCompleted = useRef(false);
  const requestId = useRef(0);
  const busyRef = useRef(false);
  const liveProfileReady = useRef(false);
  const activeRequest = useRef<AbortController | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  // En mode live, la session et le personnage passent par le module navigateur de Cyril (#26).
  const [services] = useState(() => (isLive ? createBrowserCourseServices() : undefined));
  const world = worlds.find((entry) => entry.id === worldId) ?? worlds[0];

  useEffect(() => {
    let active = true;
    async function loadSavedAdventure() {
      const token = await services?.getAccessToken().catch(() => null);
      const owner = sessionOwner(token ?? null);
      if (!active) return;
      ownerId.current = owner;
      const personal = owner ? readAdventureSave(owner) : null;
      const demo = readAdventureSave(null);
      const saved = personal && (!demo || personal.savedAt >= demo.savedAt) ? personal : demo;
      if (saved && worlds.some((entry) => entry.id === saved.worldId)) setResume(saved);
    }
    void loadSavedAdventure();
    return () => { active = false; };
  }, [services, worlds]);

  useEffect(() => {
    if (!pack || !run || screen === "photo" || screen === "profile" || screen === "scan" || screen === "object") return;
    const saved: AdventureSave = {
      version: 1, ...run, pack, worldId, screen, notionIndex, review,
      completed, xp, learned, battle, answers,
      revision: ++revision.current, savedAt: new Date().toISOString(),
    };
    latestSave.current = saved;
    const stored = writeAdventureSave(saved);
    setSaveMessage((current) => nextSaveMessage(current, stored));
  }, [pack, run, worldId, screen, notionIndex, review, completed, xp, learned, battle, answers]);

  useEffect(() => {
    return () => { requestId.current += 1; activeRequest.current?.abort(); };
  }, []);

  useEffect(() => {
    surface.current?.scrollTo({ top: 0 });
    const title = surface.current?.querySelector<HTMLElement>("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }, [screen]);

  if (!world) return <p>Aucun univers prêt à jouer.</p>;

  function finishResult(result: CoursePackResult, usedFallback: boolean, objectAccepted = false) {
    if (!result.ok) {
      if (result.code === "profile_missing") liveProfileReady.current = false;
      setError(result);
      setScreen("photo");
      return;
    }
    if (!objectAccepted && objectNameOf(result.pack)) {
      setObjectOffer(result);
      setScreen("object");
      return;
    }
    setPack(result.pack);
    const demo = result.packId === "demo-pythagoras";
    setRun({ id: crypto.randomUUID(), packId: result.packId, ownerId: demo ? null : ownerId.current });
    revision.current = 0;
    latestSave.current = null;
    setResume(null);
    setSaveMessage("");
    setCompleted(0);
    setXp(0);
    setLearned([]);
    setReview(false);
    setBattle(null);
    setAnswers([]);
    setNotice(usedFallback ? "L’attente a dépassé deux minutes : l’aventure continue avec le cours de démonstration Pythagore." : !isLive ? "Cours de démonstration · Pythagore" : result.cached ? "Ton cours était déjà prêt." : "");
  }

  async function generate(currentProfile = profile, reconnect = false) {
    if (busyRef.current) return;
    busyRef.current = true;
    const id = ++requestId.current;
    const controller = new AbortController();
    activeRequest.current = controller;
    const client = getCoursePackClient(services ? { ...services, signal: controller.signal } : undefined);
    setGenerationKey(id);
    setBusy(true);
    setError(null);
    setPack(null);
    setNotice("");
    setScreen("scan");
    let active = true;
    const stillCurrent = () => active && id === requestId.current;
    const cancelled: CoursePackResult = { ok: false, code: "generation_failed", message: "Envoi annulé." };
    const sessionClient = isLive && services ? {
      submit: async (files: File[], audience: { age: number; level: string }): Promise<CoursePackResult> => {
        const messageOf = (failure: unknown, fallback: string) => failure instanceof BrowserSessionError ? failure.message : fallback;
        try {
          await services.ensureSession(reconnect);
          ownerId.current = sessionOwner(await services.getAccessToken());
        } catch (failure) {
          return { ok: false, code: "not_signed_in", message: messageOf(failure, SIGN_IN_FAILED) };
        }
        if (!stillCurrent()) return cancelled;
        if (!liveProfileReady.current || reconnect) {
          try {
            await services.saveProfile(currentProfile);
          } catch (failure) {
            return { ok: false, code: "profile_missing", message: messageOf(failure, PROFILE_FAILED) };
          }
          if (!stillCurrent()) return cancelled;
          liveProfileReady.current = true;
        }
        return client.submit(files, audience);
      },
    } : client;
    const outcome = await submitWithFallback(sessionClient, pages, { age: currentProfile.age, level: currentProfile.level }, { signal: controller.signal });
    active = false;
    if (outcome.usedFallback) controller.abort();
    if (id !== requestId.current) return;
    busyRef.current = false;
    setBusy(false);
    finishResult(outcome.result, outcome.usedFallback);
  }

  function cancelGeneration() {
    requestId.current += 1;
    activeRequest.current?.abort();
    busyRef.current = false;
    setBusy(false);
    setPack(null);
    setScreen("photo");
  }

  function playDemo() {
    requestId.current += 1;
    activeRequest.current?.abort();
    busyRef.current = false;
    setBusy(false);
    setGenerationKey(requestId.current);
    setError(null);
    const result = demoCourseResult({ age: profile.age, level: profile.level });
    finishResult(result, false);
    setNotice("Cours de démonstration · Pythagore. Tes pages restent disponibles au retour.");
    if (result.ok) setScreen("scan");
  }

  function submitPages() {
    if (!pages.length || busy) return;
    setError(null);
    const saved = hasProfile ? profile : readDemoProfile();
    if (saved) {
      setProfile(saved);
      setHasProfile(true);
      void generate(saved);
    } else setScreen("profile");
  }

  function saveProfile(value: PlayerProfile) {
    setProfile(value);
    setHasProfile(true);
    rememberDemoProfile(value);
    liveProfileReady.current = false;
    void generate(value);
  }

  function newCourse() {
    setResume(latestSave.current);
    setPack(null);
    setError(null);
    setNotice("");
    setScreen("photo");
  }

  function resumeAdventure(saved: AdventureSave) {
    requestId.current += 1;
    activeRequest.current?.abort();
    busyRef.current = false;
    setBusy(false);
    setError(null);
    setNotice("");
    revision.current = saved.revision;
    latestSave.current = saved;
    setRun({ id: saved.id, packId: saved.packId, ownerId: saved.ownerId });
    setPack(saved.pack);
    setWorldId(saved.worldId);
    setNotionIndex(saved.notionIndex);
    setReview(saved.review);
    setCompleted(saved.completed);
    setXp(saved.xp);
    setLearned(saved.learned);
    setBattle(saved.battle);
    setAnswers(saved.answers);
    setBattleKey((value) => value + 1);
    setScreen(saved.screen);
    setResume(null);
    setSaveMessage("Aventure reprise sur cet appareil.");
    battleCompleted.current = false;
  }

  function startBattle() {
    setBattle(createBattleState());
    setBattleKey((value) => value + 1);
    setReview(false);
    battleCompleted.current = false;
    setScreen("battle");
  }

  function reviewNotion(id: string) {
    if (!pack) return;
    const index = pack.notions.findIndex((notion) => notion.id === id);
    if (index < 0) return;
    setNotionIndex(index);
    setLearned((ids) => ids.includes(id) ? ids : [...ids, id]);
    setReview(true);
    setScreen("lesson");
  }

  function completeBattle(earnedXp: number) {
    if (!pack || battleCompleted.current) return;
    battleCompleted.current = true;
    setXp((value) => value + earnedXp);
    setBattle(null);
    if (completed >= pack.notions.length) setScreen("victory");
    else {
      setCompleted((value) => value + 1);
      setScreen("map");
    }
  }

  function replay() {
    if (!run) return;
    setRun({ ...run, id: crypto.randomUUID() });
    revision.current = 0;
    setCompleted(0);
    setXp(0);
    setAnswers([]);
    setBattle(null);
    setReview(false);
    setScreen("village");
  }

  return (
    <main id="view" className={`${styles.shell} flamel-screen`} style={worldThemeStyle(world)} data-world-id={world.id} data-world-style={world.style}>
      <header className={styles.topbar}>
        <FlamelBrand />
        <div className={styles.worldPicker}>
          <label htmlFor="demo-world">Ton univers</label>
          <select id="demo-world" value={world.id} disabled={busy || screen === "battle"} onChange={(event) => setWorldId(event.target.value)}>
            {worlds.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
        </div>
      </header>
      <p className={styles.mode}>{isLive ? "Ton cours, ton aventure" : "Mode démonstration · cours Pythagore, sans compte"}</p>
      {saveMessage && <p className={styles.mode} role="status">{saveMessage}</p>}
      <div className={styles.surface} ref={surface} aria-busy={busy}>
        {error && <ErrorNotice error={error} onPhoto={() => { setError(null); setScreen("photo"); }} onReconnect={() => void generate(profile, true)} onProfile={() => { setError(null); setHasProfile(false); setScreen("profile"); }} onRetry={submitPages} onDemo={playDemo} />}
        {screen === "photo" && resume && <section className={styles.resume} aria-label="Aventure sauvegardée"><p><strong>{resume.pack.title}</strong><br />{resume.xp} XP · {resume.completed} notion{resume.completed > 1 ? "s" : ""} terminée{resume.completed > 1 ? "s" : ""}</p><button className="fm-btn fm-btn-primary" onClick={() => resumeAdventure(resume)}>Reprendre mon aventure</button></section>}
        {screen === "photo" && <PhotoScreen pages={pages} onPagesChange={setPages} onSubmit={submitPages} onDemo={playDemo} busy={busy} />}
        {screen === "profile" && <ProfileScreen initialProfile={profile} onSubmit={saveProfile} onBack={() => setScreen("photo")} busy={busy} />}
        {screen === "object" && objectOffer && <ObjectQuestion objectName={objectNameOf(objectOffer.pack) ?? ""} onAccept={() => { setObjectOffer(null); finishResult(objectOffer, false, true); setScreen("scan"); }} onRefuse={() => { setObjectOffer(null); setScreen("photo"); }} />}
        {screen === "scan" && <ScanScreen key={generationKey} pack={pack} onContinue={() => setScreen("village")} onBack={cancelGeneration} notice={notice} />}
        {pack && screen === "village" && <VillageScreen pack={pack} world={world} learned={learned} onLesson={(index) => { setNotionIndex(index); setReview(false); setLearned((ids) => ids.includes(pack.notions[index].id) ? ids : [...ids, pack.notions[index].id]); setScreen("lesson"); }} onAdventure={() => setScreen("map")} />}
        {pack && screen === "lesson" && <LessonScreen key={`${pack.notions[notionIndex].id}:${review}`} notion={pack.notions[notionIndex]} world={world} index={notionIndex} total={pack.notions.length} initialAlternative={review} onPractice={review ? startBattle : undefined} onBack={() => { setReview(false); setScreen("village"); }} />}
        {pack && screen === "map" && <AdventureMap pack={pack} world={world} completed={completed} onStart={startBattle} onVillage={() => setScreen("village")} />}
        {pack && screen === "battle" && <BattleScreen key={`${completed}:${battleKey}`} pack={pack} world={world} notionIndex={completed < pack.notions.length ? completed : null} initialState={battle ?? createBattleState()} onStateChange={setBattle} onAnswer={(answer) => setAnswers((events) => [...events, answer])} onComplete={completeBattle} onRetreat={reviewNotion} />}
        {pack && screen === "victory" && <VictoryScreen pack={pack} world={world} xp={xp} onReplay={replay} onNewCourse={newCourse} />}
      </div>
      {pack && screen !== "photo" && screen !== "profile" && screen !== "scan" && screen !== "battle" && <button type="button" className={styles.newCourse} onClick={newCourse}>Revenir à mes pages</button>}
    </main>
  );
}
