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
  isLiveCourseMode,
  resultNotice,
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
import { createAdventureCloudClient } from "./adventure-cloud-client";
import { useArrowForwarding, useScreenFocus } from "./use-presentation-frame";
import type { EncounterResult } from "@/lib/contracts/adventure-progress";
import styles from "./demo.module.css";

type Screen = "photo" | "profile" | "scan" | "object" | "village" | "lesson" | "map" | "battle" | "victory";
const DEFAULT_PROFILE: PlayerProfile = { pseudonym: "Lina", age: 14, level: "3e" };
const SIGN_IN_FAILED = "La connexion n’a pas abouti. Reconnecte-toi pour envoyer tes pages.";
const PROFILE_FAILED = "Ton personnage n’a pas pu être enregistré. Vérifie-le et réessaie.";
const isLive = isLiveCourseMode();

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
  const [encounters, setEncounters] = useState<EncounterResult[] | undefined>([]);
  const [run, setRun] = useState<Pick<AdventureSave, "id" | "packId" | "ownerId"> | null>(null);
  const [resume, setResume] = useState<AdventureSave | null>(null);
  const [remoteResume, setRemoteResume] = useState<AdventureSave | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [generationKey, setGenerationKey] = useState(0);
  const [objectOffer, setObjectOffer] = useState<Extract<CoursePackResult, { ok: true }> | null>(null);
  const ownerId = useRef<string | null>(null);
  const revision = useRef(0);
  const cloudRevision = useRef(0);
  const latestSave = useRef<AdventureSave | null>(null);
  const battleCompleted = useRef(false);
  const requestId = useRef(0);
  const busyRef = useRef(false);
  const liveProfileReady = useRef(false);
  const activeRequest = useRef<AbortController | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  // En mode live, la session et le personnage passent par le module navigateur de Cyril (#26).
  const [services] = useState(() => (isLive ? createBrowserCourseServices() : undefined));
  const [cloud] = useState(() => services ? createAdventureCloudClient({
    getAccessToken: services.getAccessToken,
  }) : undefined);
  const world = worlds.find((entry) => entry.id === worldId) ?? worlds[0];
  const saveProblem = saveMessage !== "Progression sauvegardée en ligne." ? saveMessage : "";

  useEffect(() => cloud?.subscribeSaved((snapshot, serverRevision) => {
      const current = latestSave.current;
      if (!current || current.id !== snapshot.id) return;
      cloudRevision.current = serverRevision;
      const saved = { ...current, cloudRevision: serverRevision };
      latestSave.current = saved;
      writeAdventureSave(saved);
      if (current.revision === snapshot.revision) setSaveMessage("Progression sauvegardée en ligne.");
  }), [cloud]);

  useEffect(() => {
    let active = true;
    const loadingRequest = requestId.current;
    async function loadSavedAdventure() {
      const token = await services?.getAccessToken().catch(() => null);
      const owner = sessionOwner(token ?? null);
      if (!active || loadingRequest !== requestId.current) return;
      ownerId.current = owner;
      const personal = owner ? readAdventureSave(owner) : null;
      const demo = readAdventureSave(null);
      const saved = personal && (!demo || personal.savedAt >= demo.savedAt) ? personal : demo;
      if (saved && worlds.some((entry) => entry.id === saved.worldId)) setResume(saved);
      if (!cloud || !owner) return;
      const remote = await cloud.load();
      if (!active || loadingRequest !== requestId.current) return;
      if (!remote.ok) {
        setSaveMessage("La sauvegarde en ligne est momentanément indisponible. Tu peux reprendre la partie de cet appareil.");
        return;
      }
      const online = remote.save;
      if (!online || online.ownerId !== owner || !worlds.some((entry) => entry.id === online.worldId)) return;
      const conflict = personal && personal.id === online.id
        && (personal.cloudRevision ?? 0) < remote.cloudRevision;
      if (conflict) {
        setResume(personal);
        setRemoteResume(online);
        setSaveMessage("Une autre version existe en ligne. Choisis la partie que tu souhaites reprendre.");
      } else if (!saved || online.savedAt >= saved.savedAt) setResume(online);
    }
    void loadSavedAdventure();
    return () => { active = false; };
  }, [services, cloud, worlds]);

  useEffect(() => {
    const retry = () => { void cloud?.flush(); };
    window.addEventListener("online", retry);
    window.addEventListener("pagehide", retry);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("pagehide", retry);
      // Local storage has the latest state even if the browser closes before this request finishes.
      void cloud?.flush();
    };
  }, [cloud]);

  useEffect(() => {
    if (!pack || !run || screen === "photo" || screen === "profile" || screen === "scan" || screen === "object") return;
    const saved: AdventureSave = {
      version: 1, ...run, pack, worldId, screen, notionIndex, review,
      completed, xp, learned, battle, answers, encounters, cloudRevision: cloudRevision.current,
      revision: ++revision.current, savedAt: new Date().toISOString(),
    };
    latestSave.current = saved;
    const stored = writeAdventureSave(saved);
    queueMicrotask(() => setSaveMessage((current) => nextSaveMessage(current, stored)));
    cloud?.enqueue(saved, (message) => {
      if (latestSave.current?.id === saved.id) setSaveMessage(message);
    });
  }, [pack, run, worldId, screen, notionIndex, review, completed, xp, learned, battle, answers, encounters, cloud]);

  useEffect(() => {
    return () => { requestId.current += 1; activeRequest.current?.abort(); };
  }, []);

  useScreenFocus(screen, surface);
  useArrowForwarding();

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
    const newRun = { id: crypto.randomUUID(), packId: result.packId, ownerId: demo ? null : ownerId.current };
    setRun(newRun);
    revision.current = 1;
    cloudRevision.current = 0;
    setSaveMessage("");
    setCompleted(0);
    setNotionIndex(0);
    setXp(0);
    setLearned([]);
    setReview(false);
    setBattle(null);
    setAnswers([]);
    setEncounters([]);
    // Keep an already generated course even if the page closes during its introduction.
    const initialSave: AdventureSave = {
      version: 1, ...newRun, pack: result.pack, worldId, screen: "village", notionIndex: 0,
      review: false, completed: 0, xp: 0, learned: [], battle: null, answers: [], encounters: [],
      revision: 1, cloudRevision: 0, savedAt: new Date().toISOString(),
    };
    latestSave.current = initialSave;
    const stored = writeAdventureSave(initialSave);
    setResume(initialSave);
    setRemoteResume(null);
    setSaveMessage((current) => nextSaveMessage(current, stored));
    cloud?.enqueue(initialSave, (message) => {
      if (latestSave.current?.id === initialSave.id) setSaveMessage(message);
    });
    setNotice(resultNotice(result, usedFallback, isLive));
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
    setResume(latestSave.current ?? resume);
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
    setNotice("Cours de démonstration");
    if (result.ok) setScreen("scan");
  }

  function addRelayedPage(file: File) {
    setPages((current) => current.length >= 10 ? current : [...current, file]);
  }

  function submitPages() {
    if (!pages.length || busy) return;
    if (!isLive) {
      playDemo();
      return;
    }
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
    cloudRevision.current = saved.cloudRevision ?? 0;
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
    setEncounters(saved.encounters);
    setBattleKey((value) => value + 1);
    setScreen(saved.screen);
    setResume(null);
    setRemoteResume(null);
    setSaveMessage(saved.ownerId && !saved.encounters
      ? "Cette ancienne partie reste sur cet appareil. Relance une aventure pour activer la sauvegarde en ligne."
      : "");
    battleCompleted.current = false;
  }

  function startBattle() {
    if (!pack) return;
    const questions = completed < pack.notions.length ? pack.notions[completed].questions : pack.boss.steps;
    setBattle(createBattleState(questions.length));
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

  function returnToBattle() {
    if (!battle || battle.hearts === 0) {
      startBattle();
      return;
    }
    setReview(false);
    setBattleKey((value) => value + 1);
    setScreen("battle");
  }

  function completeBattle(earnedXp: number, attemptId: string) {
    if (!pack || battleCompleted.current) return;
    battleCompleted.current = true;
    setXp((value) => value + earnedXp);
    setEncounters((results) => results ? [...results, { stage: completed, attemptId }] : undefined);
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
    cloudRevision.current = 0;
    setCompleted(0);
    setNotionIndex(0);
    setLearned([]);
    setXp(0);
    setAnswers([]);
    setEncounters([]);
    setBattle(null);
    setReview(false);
    battleCompleted.current = false;
    setSaveMessage("");
    setScreen("village");
  }

  return (
    <main id="view" className={`${styles.shell} flamel-screen`} style={worldThemeStyle(world)} data-world-id={world.id} data-world-style={world.style}>
      {screen === "photo" && <header className={styles.topbar}>
        <FlamelBrand />
        <div className={styles.worldPicker}>
          <select id="demo-world" aria-label="Ton univers" value={world.id} disabled={busy} onChange={(event) => setWorldId(event.target.value)}>
            {worlds.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
        </div>
      </header>}
      {screen === "photo" && !isLive && <p className={styles.mode}>Démo : cours Pythagore</p>}
      {saveProblem && <p className={styles.saveWarning} role="status">{saveProblem}</p>}
      <div className={styles.surface} ref={surface} aria-busy={busy}>
        {error && <ErrorNotice error={error} onReconnect={() => void generate(profile, true)} onProfile={() => { setError(null); setHasProfile(false); setScreen("profile"); }} onRetry={submitPages} onDemo={playDemo} />}
        {screen === "photo" && resume && <section className={styles.resume} aria-label="Aventure sauvegardée"><p><strong>{resume.pack.title}</strong><br />{resume.screen === "victory" ? `Aventure terminée · ${resume.xp} XP` : `${resume.xp} XP · ${resume.completed} notion${resume.completed > 1 ? "s" : ""} terminée${resume.completed > 1 ? "s" : ""}`}</p>{resume.screen !== "victory" && <button className="fm-btn fm-btn-primary" onClick={() => resumeAdventure(resume)}>{remoteResume ? "Reprendre la partie de cet appareil" : "Reprendre mon aventure"}</button>}</section>}
        {screen === "photo" && remoteResume && <section className={styles.resume} aria-label="Autre sauvegarde en ligne"><p><strong>{remoteResume.pack.title}</strong><br />{remoteResume.screen === "victory" ? `Aventure terminée · ${remoteResume.xp} XP` : `${remoteResume.xp} XP enregistrés en ligne`}</p>{remoteResume.screen !== "victory" && <button className="fm-btn fm-btn-primary" onClick={() => resumeAdventure(remoteResume)}>Reprendre la partie en ligne</button>}</section>}
        {screen === "photo" && <PhotoScreen pages={pages} onPagesChange={setPages} onSubmit={submitPages} onDemo={playDemo} demoMode={!isLive} busy={busy} relay={isLive ? { worldId, onPhoto: addRelayedPage } : undefined} />}
        {screen === "profile" && <ProfileScreen initialProfile={profile} onSubmit={saveProfile} onBack={() => setScreen("photo")} busy={busy} />}
        {screen === "object" && objectOffer && <ObjectQuestion objectName={objectNameOf(objectOffer.pack) ?? ""} onAccept={() => { setObjectOffer(null); finishResult(objectOffer, false, true); setScreen("scan"); }} onRefuse={() => { setObjectOffer(null); setScreen("photo"); }} />}
        {screen === "scan" && <ScanScreen key={generationKey} pack={pack} hubName={world.vocab.hub} onContinue={() => setScreen("village")} onBack={cancelGeneration} notice={notice} />}
        {pack && screen === "village" && <VillageScreen pack={pack} world={world} learned={learned} onLesson={(index) => { setNotionIndex(index); setReview(false); setLearned((ids) => ids.includes(pack.notions[index].id) ? ids : [...ids, pack.notions[index].id]); setScreen("lesson"); }} onAdventure={() => setScreen("map")} />}
        {pack && screen === "lesson" && <LessonScreen key={`${pack.notions[notionIndex].id}:${review}`} notion={pack.notions[notionIndex]} world={world} index={notionIndex} total={pack.notions.length} initialAlternative={review} onPractice={review ? returnToBattle : undefined} practiceLabel={battle && battle.hearts > 0 ? "Reprendre la rencontre" : "Recommencer la rencontre"} onBack={() => { setReview(false); setScreen("village"); }} />}
        {pack && screen === "map" && <AdventureMap pack={pack} world={world} completed={completed} onStart={battle ? returnToBattle : startBattle} onVillage={() => setScreen("village")} />}
        {pack && screen === "battle" && <BattleScreen key={`${completed}:${battleKey}`} pack={pack} world={world} notionIndex={completed < pack.notions.length ? completed : null} initialState={battle ?? createBattleState(completed < pack.notions.length ? pack.notions[completed].questions.length : pack.boss.steps.length)} onStateChange={setBattle} onAnswer={(answer) => setAnswers((events) => [...events, answer])} onComplete={completeBattle} onRetreat={reviewNotion} />}
        {pack && screen === "victory" && <VictoryScreen pack={pack} world={world} xp={xp} onReplay={replay} onNewCourse={newCourse} />}
      </div>
      {pack && screen === "village" && <button type="button" className={styles.newCourse} onClick={newCourse}>Changer de cours</button>}
    </main>
  );
}
