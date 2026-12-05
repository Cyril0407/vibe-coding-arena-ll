"use client";

import { useEffect, useState } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import styles from "./capture.module.css";

interface ScanScreenProps {
  pack: CoursePack | null;
  onContinue: () => void;
  onBack: () => void;
  notice?: string;
}

const stages = ["Je lis tes pages", "Je trouve les notions", "Je prépare le village"];

export function ScanScreen({ pack, onContinue, onBack, notice }: ScanScreenProps) {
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
        <h1 id="scan-title" className="fm-display">Nouveau cours</h1>
      </header>
      <div className={styles.scanBody}>
        <div className={styles.scanSource}>Photo ou PDF <span>Ton cours devient une aventure</span></div>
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
                <div><strong>{label}</strong>{active && <span className={styles.stepDetail}>En cours…</span>}
                  {index === 0 && pack && <span className={styles.stepDetail}>{pack.subject} · {pack.audience.level}</span>}
                  {index === 1 && pack && <div className={styles.notionList} aria-live="polite">{pack.notions.slice(0, revealed).map((notion) => <span key={notion.id}>{notion.title}</span>)}</div>}
                  {index === 2 && ready && <span className={styles.stepDetail}>{pack.notions.length} habitants, {pack.notions.reduce((count, notion) => count + notion.questions.length, 0)} questions et un boss final.</span>}
                </div>
              </li>
            );
          })}
        </ol>
        {!pack && <p className={styles.waiting}>Cela prend environ une minute par page. Flamel prépare ton aventure.</p>}
      </div>
      <footer className={styles.scanFooter}>
        <button type="button" className={`fm-link ${styles.textLink}`} onClick={onBack}>Reprendre la photo</button>
        <button type="button" className={`fm-btn fm-btn-primary ${styles.primary}`} disabled={!ready} onClick={onContinue}>{ready ? "Rejoindre le QG" : "Préparation de l’aventure…"}</button>
      </footer>
    </section>
  );
}
