"use client";

import { useEffect, useState } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import styles from "./capture.module.css";

interface ScanScreenProps {
  pack: CoursePack | null;
  onContinue: () => void;
  onBack: () => void;
  notice?: string;
  hubName?: string;
}

const stages = ["Lecture du cours", "Notions repérées", "Préparation du QG"];

export function ScanScreen({ pack, onContinue, onBack, notice, hubName = "QG" }: ScanScreenProps) {
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    const timers = [setTimeout(() => setStage(1), 8_000), setTimeout(() => setStage(2), 18_000)];
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!pack) return;
    const timers = pack.notions.map((_, index) => setTimeout(() => setRevealed(index + 1), (index + 1) * 650));
    return () => timers.forEach(clearTimeout);
  }, [pack]);

  const ready = !!pack && revealed >= pack.notions.length;

  return (
    <section className={`flamel-screen ${styles.scan}`} data-screen-id="scan" aria-labelledby="scan-title">
      <header className={styles.scanHeader}>
        <button type="button" className={`fm-icon-btn ${styles.scanBack}`} onClick={onBack} aria-label="Retour à la prise de photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <h1 id="scan-title" className="fm-display">{ready ? "Ton aventure est prête" : "Ton aventure se prépare"}</h1>
      </header>
      <div className={styles.scanBody}>
        <div className={styles.scanPreview} aria-hidden="true">
          <div className={`fm-paper ${styles.scanPaper}`}><strong>{pack?.title ?? "Ton cours"}</strong><span>{pack?.subject ?? "Lecture des pages en cours…"}</span><div /><div /><div /></div>
          <div className={styles.scanCorners} />
          {!pack && <div className={styles.scanBeam} />}
        </div>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        <ol aria-label="Préparation de l’aventure" className={`fm-window ${styles.scanSteps}`}>
          {stages.map((label, index) => {
            const done = !!pack && (index !== 2 || ready);
            const active = !pack && index === stage;
            return (
              <li key={label} data-state={done ? "done" : active ? "active" : "waiting"}>
                <span className={styles.stepMarker} aria-hidden="true">{done ? "✓" : index + 1}</span>
                <div><strong>{label}</strong>
                  {index === 0 && pack && <span className={styles.stepDetail}>{pack.subject} · {pack.audience.level}</span>}
                  {index === 1 && pack && <div className={styles.notionList} aria-live="polite">{pack.notions.slice(0, revealed).map((notion) => <span key={notion.id}>{notion.title}</span>)}</div>}
                </div>
              </li>
            );
          })}
        </ol>
        {!pack && <p className={styles.waiting}>Environ 1 min par page.</p>}
      </div>
      {ready && <footer className={styles.scanFooter}>
        <button type="button" className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={onContinue}>Entrer : {hubName}</button>
      </footer>}
    </section>
  );
}
