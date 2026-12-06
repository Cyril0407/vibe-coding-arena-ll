import { useEffect, useState } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { AppPage } from "./AppPage";
import styles from "./app-screens.module.css";

const STEP_DELAY_MS = 700;

/** Lecture simulée du cours de démonstration : la vraie lecture par l'IA reste sur « Essayer avec mon cours ». */
export function CourseScanScreen({ pack, onBack, onEnter, onOwnCourse }: {
  pack: CoursePack;
  onBack: () => void;
  onEnter: () => void;
  onOwnCourse: () => void;
}) {
  const [done, setDone] = useState(0);
  const steps = [
    { title: "Lecture du cours", detail: `${pack.subject}, ${pack.audience.level}` },
    { title: `${pack.notions.length} notions repérées`, detail: pack.notions.map((notion) => notion.title).join(" · ") },
    { title: "Aventure prête", detail: "Habitants, combats et boss final" },
  ];

  useEffect(() => {
    if (done >= steps.length) return;
    const timer = window.setTimeout(() => setDone((value) => value + 1), STEP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [done, steps.length]);

  const ready = done >= steps.length;
  return (
    <AppPage screenId="scan" title="Nouveau cours" back={{ label: "Menu", onClick: onBack }}
      footer={<>
        <button type="button" className={styles.primary} disabled={!ready} onClick={onEnter}>Entrer au QG</button>
        <button type="button" className={styles.textLink} onClick={onOwnCourse}>Essayer avec mon cours</button>
      </>}>
      <div className={styles.coursePage} aria-label="Page de cours photographiée">
        <strong>{pack.title}</strong>
        <p>{pack.notions[0]?.summary}</p>
      </div>
      <ol className={styles.checks} aria-live="polite">
        {steps.map((step, index) => (
          <li key={step.title} data-done={index < done}>
            <span aria-hidden="true">{index < done ? "✓" : index + 1}</span>
            <span>{step.title}<small>{step.detail}</small></span>
          </li>
        ))}
      </ol>
    </AppPage>
  );
}
