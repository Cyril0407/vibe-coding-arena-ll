"use client";

import { useEffect, useRef, useState } from "react";
import { getCharacter, type WorldConfig } from "@/worlds";
import {
  getOrientationTracks,
  orientationQuestions,
  orientationTracks,
  type OrientationInterest,
} from "./orientation-quiz";
import styles from "./orientation.module.css";

interface OrientationScreenProps {
  world: WorldConfig;
  onMenu: () => void;
  onNewCourse: () => void;
}

export function OrientationScreen({ world, onMenu, onNewCourse }: OrientationScreenProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(OrientationInterest | undefined)[]>([]);
  const [finished, setFinished] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const sybille = getCharacter("sybille", world);
  const question = orientationQuestions[step];
  const answer = answers[step];
  const tracks = getOrientationTracks(answers);
  const isLast = step === orientationQuestions.length - 1;

  useEffect(() => {
    if (window.self !== window.top && !document.hasFocus()) return;
    heading.current?.focus();
  }, [step, finished]);

  function choose(interest: OrientationInterest) {
    setAnswers((previous) => {
      const next = [...previous];
      next[step] = interest;
      return next;
    });
  }

  function nextQuestion() {
    if (!answer) return;
    if (isLast) setFinished(true);
    else setStep(step + 1);
  }

  function restartQuiz() {
    setAnswers([]);
    setStep(0);
    setFinished(false);
  }

  return (
    <div className={`flamel-screen ${styles.screen}`} data-screen-id="orientation" data-world-id={world.id} data-world-style={world.style}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>Avec Sybille</span>
        <h1 className="fm-display">Explore ton orientation</h1>
      </header>

      <div className={styles.intro}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.portrait} src={sybille.sprite} width={sybille.width} height={sybille.height} alt="" />
        <p className={styles.dialogue}>
          {finished
            ? "Tes envies ouvrent plusieurs chemins. Voici quelques pistes à explorer ensemble."
            : "Qu’est-ce qui te donne envie d’apprendre ? Quatre questions pour mieux cerner tes envies."}
        </p>
      </div>

      {finished ? (
        <section className={styles.results} aria-labelledby="orientation-results">
          <h2 id="orientation-results" ref={heading} tabIndex={-1}>Des pistes à explorer</h2>
          <p>Ces exemples s’appuient sur tes préférences. Ton niveau et tes expériences aideront à préciser la suite.</p>
          {tracks.map((track) => (
            <article key={track.id} className={styles.track}>
              <h3>{track.title}</h3>
              <p>{track.why}</p>
              <dl>
                <div><dt>Études à explorer</dt><dd>{track.study}</dd></div>
                <div><dt>Activités professionnelles</dt><dd>{track.job}</dd></div>
              </dl>
            </article>
          ))}
          <p className={styles.note}>Ces pistes restent ouvertes : parles-en avec ton professeur principal ou le psy-EN.</p>
          <button type="button" className={styles.secondary} onClick={restartQuiz}>Reprendre le quiz</button>
        </section>
      ) : (
        <section className={styles.quiz} aria-labelledby="orientation-question">
          <div className={styles.progressLabel}>
            <span>Question {step + 1} sur {orientationQuestions.length}</span>
            <span className={styles.note}>Quiz facultatif</span>
          </div>
          <progress className={styles.progress} value={step + 1} max={orientationQuestions.length} aria-label={`Question ${step + 1} sur ${orientationQuestions.length}`} />
          <h2 id="orientation-question" ref={heading} tabIndex={-1}>{question.text}</h2>
          <p id="orientation-help" className={styles.note}>Aucune bonne ou mauvaise réponse : choisis ce qui te ressemble le plus.</p>
          <fieldset className={styles.choices} aria-describedby="orientation-help">
            <legend className={styles.srOnly}>{question.text}</legend>
            {orientationTracks.map((track, index) => (
              <label className={styles.choice} key={track.id} data-selected={answer === track.id}>
                <input type="radio" name={`orientation-${step}`} value={track.id} checked={answer === track.id} onChange={() => choose(track.id)} />
                <span>{question.choices[index]}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.questionActions}>
            <button type="button" className={styles.secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>Précédent</button>
            <button type="button" className={styles.primary} disabled={!answer} onClick={nextQuestion}>{isLast ? "Voir mes pistes" : "Suivant"}</button>
          </div>
        </section>
      )}

      <footer className={styles.footer}>
        <button type="button" className={finished ? styles.primary : styles.textButton} onClick={onMenu}>Retour au menu</button>
        <button type="button" className={styles.textButton} onClick={onNewCourse}>Essayer avec mon cours</button>
      </footer>
    </div>
  );
}
