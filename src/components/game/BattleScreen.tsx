"use client";

import { useState, type FormEvent } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import { createBattleAnswer, createBattleState, getReviewNotions, isCheckpointChange, resumeBattleState, type BattleAnswer, type BattleState } from "./battle-state";
import styles from "./adventure.module.css";

interface BattleScreenProps {
  pack: CoursePack;
  world: WorldConfig;
  notionIndex: number | null;
  onComplete: (earnedXp: number, attemptId: string) => void;
  onRetreat: (notionId: string) => void;
  initialState?: BattleState;
  onStateChange?: (state: BattleState) => void;
  onAnswer?: (answer: BattleAnswer) => void;
}

export function BattleScreen({ pack, world, notionIndex, onComplete, onRetreat, initialState, onStateChange, onAnswer }: BattleScreenProps) {
  const [battle, setBattle] = useState(() => resumeBattleState(initialState ?? createBattleState()));
  const [choosingReview, setChoosingReview] = useState(false);
  const { questionIndex, hearts, mistakes, result, selected, answer, hint, hintsLeft, shieldLeft, shieldUsed, fiftyLeft, hiddenChoices } = battle;
  const boss = notionIndex === null;
  const notion = notionIndex === null ? null : pack.notions[notionIndex];
  const questions = notion?.questions ?? pack.boss.steps;
  const question = questions[questionIndex];
  const zone = world.zones[(notionIndex ?? 0) % world.zones.length];
  const enemyName = boss ? world.boss.name : zone.enemyName;
  const remaining = questions.length - questionIndex - (result === true ? 1 : 0);
  const defeated = hearts === 0;
  const reviewNotions = getReviewNotions(pack, notionIndex);

  function updateBattle(patch: Partial<BattleState>) {
    const next = { ...battle, ...patch, attemptId: patch.attemptId ?? battle.attemptId };
    setBattle(next);
    if (isCheckpointChange(patch)) onStateChange?.(next);
  }

  function reviewLesson() {
    if (reviewNotions.length === 1) onRetreat(reviewNotions[0].id);
    else setChoosingReview(true);
  }

  function checkAnswer(choice: number | null = null) {
    if (result !== null || defeated) return;
    const evidence = createBattleAnswer(question, notion?.id ?? "boss", battle, choice);
    const correct = evidence.correct;
    updateBattle({
      selected: choice,
      result: correct,
      hearts: correct ? hearts : Math.max(0, hearts - 1),
      mistakes: mistakes + (correct ? 0 : 1),
    });
    onAnswer?.(evidence);
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.type === "short" && answer.trim()) checkAnswer();
  }

  function nextQuestion() {
    if (result === true && questionIndex === questions.length - 1) {
      onComplete(Math.max(10, questions.length * 20 - mistakes * 5), battle.attemptId);
      return;
    }
    updateBattle({ questionIndex: questionIndex + (result === true ? 1 : 0), result: null, selected: null, answer: "", hint: false, hiddenChoices: [], shieldUsed: false });
  }

  function restart() {
    updateBattle(createBattleState());
    setChoosingReview(false);
  }

  function protect() {
    if (!shieldLeft || result !== false) return;
    updateBattle({ hearts: Math.min(5, hearts + 1), shieldLeft: false, shieldUsed: true });
  }

  function revealHint() {
    if (hint || hintsLeft === 0 || result !== null) return;
    updateBattle({ hint: true, hintsLeft: hintsLeft - 1 });
  }

  function useFiftyFifty() {
    if (question.type !== "mcq" || !fiftyLeft || result !== null) return;
    updateBattle({ hiddenChoices: question.choices.map((_, index) => index).filter((index) => index !== question.answerIndex).slice(0, 2), fiftyLeft: false });
  }

  return (
    <div className={`flamel-screen ${styles.screen} ${styles.battleScreen}`} data-screen-id="combat" data-world-id={world.id} data-world-style={world.style}>
      <div className={styles.battleScene}>
        <div className="fm-battle-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-battle-bg" src={worldAsset(world, boss ? world.boss.bg : zone.bg)} alt="Décor de la rencontre" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={`fm-enemy${boss ? " fm-boss" : ""}`} src={worldAsset(world, boss ? world.boss.sprite : zone.enemy)} alt={enemyName} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-player-back" src={worldAsset(world, world.player.back)} alt="Ton personnage face à la rencontre" />
        </div>
        <div className={`fm-window fm-enemy-hud ${styles.enemyHud}`}>
          <div className={styles.hudLine}><strong className="fm-display">{enemyName}</strong><span>{remaining} sur {questions.length} PV</span></div>
          <progress className={styles.enemyProgress} max={questions.length} value={remaining} aria-label="Points de vie de l’adversaire" />
          <div className={`${styles.hudLine} ${styles.healthLine}`}><span>{world.vocab.hp}</span><span className={styles.hearts} role="img" aria-label={`${world.vocab.hp} : ${hearts} sur 5`}>{[0, 1, 2, 3, 4].map((index) => <span key={index} data-empty={index >= hearts} aria-hidden="true">♥</span>)}</span></div>
        </div>
      </div>

      <section className={`fm-window fm-combat-panel ${styles.combatPanel}`} aria-labelledby="combat-question">
        <div className={styles.questionMeta}><span>{boss ? "Boss · " : ""}{questionIndex + 1} sur {questions.length}</span><button className={styles.linkButton} onClick={reviewLesson}>Revoir la leçon</button></div>
        {boss && questionIndex === 0 && <p className={styles.bossIntro}>{pack.boss.intro}</p>}
        <p className={styles.small}>{notion?.title ?? pack.boss.title}</p>
        <h1 id="combat-question" className={styles.question}>{question.prompt}</h1>

        {question.type === "mcq" ? (
          <div className={styles.choices} role="group" aria-labelledby="combat-question">
            {question.choices.map((choice, index) => {
              const state = result === null ? "idle" : index === question.answerIndex ? "right" : index === selected ? "wrong" : "locked";
              return <button key={index} className={`fm-answer ${styles.answer}`} data-answer-state={state} disabled={result !== null || hiddenChoices.includes(index)} onClick={() => checkAnswer(index)}><span className={styles.answerBadge} aria-hidden="true">{state === "right" ? "✓" : state === "wrong" ? "×" : "ABCD"[index]}</span><span>{hiddenChoices.includes(index) ? "Choix écarté" : choice}</span>{state === "right" && <span className={styles.srOnly}>, bonne réponse</span>}{state === "wrong" && <span className={styles.srOnly}>, mauvaise réponse</span>}</button>;
            })}
          </div>
        ) : (
          <form onSubmit={submitAnswer} className={styles.shortForm}>
            <label htmlFor="short-answer" className={styles.small}>Ta réponse</label>
            <input id="short-answer" className={styles.shortInput} value={answer} onChange={(event) => updateBattle({ answer: event.target.value })} onBlur={() => onStateChange?.(battle)} disabled={result !== null} maxLength={120} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" />
            <button type="submit" className={`fm-btn fm-btn-primary ${styles.primary}`} disabled={!answer.trim() || result !== null}>Valider ma réponse</button>
          </form>
        )}

        {hint && <p className={styles.hint} role="status">{question.hint}</p>}

        {result !== null && (
          <div className={`fm-feedback ${styles.feedback}`} data-correct={result} role="status" aria-live="polite">
            <strong className={result ? "fm-text-success" : "fm-text-danger"}>{result ? "Juste !" : defeated ? "Une pause pour mieux comprendre" : "Pas tout à fait"}</strong>
            <p>{result ? `${world.vocab.damage} réussie !` : question.explanationIfWrong}</p>
            {shieldUsed && <p className={styles.small}>Ton bouclier a protégé un cœur.</p>}
            {result === false && shieldLeft && <button className={`fm-btn ${styles.secondary}`} onClick={protect}>Utiliser {world.items.shield.name}</button>}
            {defeated ? <div className={styles.feedbackActions}><button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={reviewLesson}>Comprendre autrement</button><button className={styles.linkButton} onClick={restart}>Recommencer la rencontre</button></div> : <button className={`fm-btn fm-btn-primary ${styles.primary}`} onClick={nextQuestion}>{result ? questionIndex === questions.length - 1 ? "Rencontre terminée" : "Question suivante" : "Réessayer la question"}</button>}
          </div>
        )}

        {choosingReview && (
          <section className={styles.hint} aria-labelledby="review-notion-title">
            <h2 id="review-notion-title" className={styles.small}>Ce boss mobilise plusieurs notions. Laquelle veux-tu revoir ?</h2>
            <div className={styles.feedbackActions}>
              {reviewNotions.map((reviewNotion) => <button key={reviewNotion.id} className={`fm-btn ${styles.secondary}`} onClick={() => onRetreat(reviewNotion.id)}>{reviewNotion.title}</button>)}
              <button className={styles.linkButton} onClick={() => setChoosingReview(false)}>Rester dans la rencontre</button>
            </div>
          </section>
        )}

        <div className={styles.jokers} role="group" aria-label="Jokers">
          <span className={styles.small}>Jokers</span>
          <button className={`fm-slot fm-joker ${styles.slot}`} title={`${world.items.shield.name} : protège un cœur après une erreur`} aria-label={`${world.items.shield.name}, ${shieldLeft ? 1 : 0} restant, utilisable après une erreur`} disabled={!shieldLeft || result !== false} onClick={protect}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.shield.sprite)} alt="" />
            <span className="fm-slot-count">{shieldLeft ? 1 : 0}</span>
          </button>
          <button className={`fm-slot fm-joker ${styles.slot}`} title={world.items.hint.name} aria-label={`Indice, ${hintsLeft} restants`} disabled={hintsLeft === 0 || hint || result !== null} onClick={revealHint}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.hint.sprite)} alt="" />
            <span className="fm-slot-count">{hintsLeft}</span>
          </button>
          <button className={`fm-slot fm-joker ${styles.slot}`} title={world.items.fiftyFifty.name} aria-label={`Joker 50/50, ${fiftyLeft ? 1 : 0} restant`} disabled={!fiftyLeft || question.type !== "mcq" || result !== null} onClick={useFiftyFifty}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.fiftyFifty.sprite)} alt="" />
            <span className="fm-slot-count">{fiftyLeft ? 1 : 0}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
