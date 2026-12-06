import { useState } from "react";
import type { WorldConfig } from "@/worlds";
import { AppPage } from "./AppPage";
import { GuideDialogue } from "./GuideDialogue";
import styles from "./app-screens.module.css";

const STEPS = [
  { title: "Bienvenue, jeune apprenti", text: "Je suis Nicolas Flamel. Mon art : changer tes cours en aventures." },
  { title: "Apporte ton cours", text: "Une photo, un PDF ou même un objet : je le distille en notions et en défis." },
  { title: "Apprends au QG", text: "Mes amis t’expliquent chaque notion, à ton niveau." },
  { title: "Relève les défis", text: "Chaque combat vérifie ce que tu as compris. Le boss fait la synthèse." },
] as const;

/** Tutoriel de Flamel, en quatre bulles courtes. */
export function TutorialScreen({ world, backLabel, doneLabel, onBack, onDone }: {
  world: WorldConfig;
  backLabel: string;
  onBack: () => void;
  doneLabel: string;
  onDone: () => void;
}) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const last = step === STEPS.length - 1;
  return (
    <AppPage screenId="tutoriel" title="Nicolas Flamel" back={{ label: backLabel, onClick: onBack }}
      footer={<div className={styles.pair}>
        <button type="button" className={styles.secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>Retour</button>
        <button type="button" className={styles.primary} onClick={() => last ? onDone() : setStep(step + 1)}>{last ? doneLabel : "Continuer"}</button>
      </div>}>
      <GuideDialogue guide="flamel" world={world} large>
        <strong>{current.title}</strong>
        <span aria-live="polite">{current.text}</span>
      </GuideDialogue>
      <div className={styles.steps} aria-label={`Étape ${step + 1} sur ${STEPS.length}`} role="img">
        {STEPS.map((entry, index) => <span key={entry.title} data-current={index === step} />)}
      </div>
    </AppPage>
  );
}
