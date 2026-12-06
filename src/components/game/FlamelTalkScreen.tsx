import { useState } from "react";
import type { WorldConfig } from "@/worlds";
import { AppPage } from "./AppPage";
import { GuideDialogue } from "./GuideDialogue";
import styles from "./app-screens.module.css";

const TOPICS = [
  { id: "skills", label: "Faire le point", detail: "Mes forces et ce qui me freine", reply: "Tu raisonnes par étapes et tu persévères. À travailler : expliquer pourquoi une formule s’applique." },
  { id: "review", label: "Que réviser ?", detail: "Une révision ciblée", reply: "Reprends la réciproque de Pythagore : c’est la notion où tu as hésité. Cinq minutes suffiront." },
  { id: "advice", label: "Un conseil", detail: "Une méthode pour progresser", reply: "Explique la notion avec tes mots, vérifie sur un exemple, puis teste-toi sans le cours." },
] as const;

/** Entretien avec Flamel : réponses préparées pour la démo, aucun appel à l'IA. */
export function FlamelTalkScreen({ world, nickname, onBack, onReview }: {
  world: WorldConfig;
  nickname: string;
  onBack: () => void;
  onReview: () => void;
}) {
  const [topicId, setTopicId] = useState<(typeof TOPICS)[number]["id"] | null>(null);
  const topic = TOPICS.find((entry) => entry.id === topicId);
  return (
    <AppPage screenId="flamel" title="Nicolas Flamel" back={{ label: "Menu", onClick: onBack }}
      footer={topic?.id === "review" && <button type="button" className={styles.primary} onClick={onReview}>Réviser maintenant</button>}>
      <GuideDialogue guide="flamel" world={world}>
        <span aria-live="polite">{topic ? topic.reply : `Bonjour ${nickname}. De quoi veux-tu parler ?`}</span>
      </GuideDialogue>
      <div className={styles.topics} role="group" aria-label="Sujets">
        {TOPICS.map((entry) => (
          <button key={entry.id} type="button" className={styles.topic} aria-pressed={entry.id === topicId} onClick={() => setTopicId(entry.id)}>
            {entry.label}
            <small>{entry.detail}</small>
          </button>
        ))}
      </div>
    </AppPage>
  );
}
