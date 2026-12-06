"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CoursePack } from "@/lib/contracts/course-pack";
import { worldAsset, type WorldConfig } from "@/worlds";
import {
  answerBattleQuestion, applyExtraChance, applyFiftyFifty, applyHint, battleChanceLimit,
  battleSuccesses, battleXp, createBattleAnswer, createBattleState, getReviewNotions,
  nextBattleQuestion, resumeBattleState, type BattleAnswer, type BattleState,
} from "./battle-state";
import styles from "./battle.module.css";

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
  const boss = notionIndex === null;
  const notion = notionIndex === null ? null : pack.notions[notionIndex];
  const questions = notion?.questions ?? pack.boss.steps;
  const [battle, setBattle] = useState(() => resumeBattleState(initialState ?? createBattleState(questions.length), questions.length));
  const [choosingReview, setChoosingReview] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const feedbackAction = useRef<HTMLButtonElement>(null);
  const { questionIndex, hearts, mistakes, result, selected, answer, hint, hintsLeft, shieldLeft, shieldUsed, fiftyLeft, hiddenChoices } = battle;
  const question = questions[questionIndex];
  const zone = world.zones[(notionIndex ?? 0) % world.zones.length];
  const enemyName = boss ? world.boss.name : zone.enemyName;
  const successes = battleSuccesses(battle, questions.length);
  const remaining = questions.length - successes;
  const chanceLimit = battleChanceLimit(battle);
  const complete = remaining === 0;
  const defeated = hearts === 0;
  const reviewNotions = getReviewNotions(pack, notionIndex);
  const order = question.type === "mcq" ? battle.choiceOrder ?? question.choices.map((_, index) => index) : [];
  const feedback = result === null ? "" : result
    ? complete ? `${enemyName} est vaincu !` : `Touché ! Plus que ${remaining} réussite${remaining > 1 ? "s" : ""}.`
    : defeated ? "Une pause pour mieux comprendre." : `Pas tout à fait. −1 chance, il t’en reste ${hearts} sur ${chanceLimit}. Cette question reviendra.`;

  useEffect(() => {
    if (window.self !== window.top && !document.hasFocus()) return;
    if (result === null) questionHeading.current?.focus();
    else feedbackAction.current?.focus();
  }, [questionIndex, result]);

  function updateBattle(next: BattleState) {
    if (next === battle) return;
    const updated = { ...next, attemptId: next.attemptId ?? battle.attemptId };
    setBattle(updated);
    onStateChange?.(updated);
  }

  function reviewLesson() {
    if (reviewNotions.length === 1) onRetreat(reviewNotions[0].id);
    else setChoosingReview(true);
  }

  function checkAnswer(choice: number | null = null) {
    const next = answerBattleQuestion(battle, question, choice);
    if (next === battle) return;
    onAnswer?.(createBattleAnswer(question, notion?.id ?? "boss", battle, choice));
    updateBattle(next);
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.type === "short") checkAnswer();
  }

  function nextQuestion() {
    const next = nextBattleQuestion(battle, questions, { rotateOnError: !boss });
    if (next === null) onComplete(battleXp(questions.length, mistakes), battle.attemptId);
    else updateBattle(next);
  }

  function restart() {
    updateBattle(createBattleState(questions.length));
    setChoosingReview(false);
  }

  return (
    <div className={`flamel-screen ${styles.screen}`} data-screen-id="combat" data-world-id={world.id} data-world-style={world.style}>
      <div className={styles.scene}>
        <div className={`fm-battle-stage ${styles.stage}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-battle-bg" src={worldAsset(world, boss ? world.boss.bg : zone.bg)} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={`fm-enemy${boss ? " fm-boss" : ""}`} src={worldAsset(world, boss ? world.boss.sprite : zone.enemy)} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fm-player-back" src={worldAsset(world, world.player.back)} alt="" />
          <div className={styles.enemyHud}>
            <strong>{enemyName}</strong>
            <progress max={questions.length} value={remaining} aria-label="Résistance de l’adversaire" aria-valuetext={`Encore ${remaining} réussite${remaining > 1 ? "s" : ""} sur ${questions.length}`} />
          </div>
        </div>
        {boss && <details className={styles.bossContext} open><summary>Le défi</summary><p>{pack.boss.intro}</p></details>}
      </div>

      <section className={`fm-window fm-combat-panel ${styles.panel}`} aria-labelledby="combat-question">
        <div className={styles.scoreboard} aria-label="Objectif du combat">
          <div role="group" aria-label={`Chances : ${hearts} sur ${chanceLimit}`}>
            <span>Chances</span><strong>{hearts}/{chanceLimit}</strong>
            <span className={styles.hearts} aria-hidden="true">{Array.from({ length: chanceLimit }, (_, index) => <span key={index} data-empty={index >= hearts}>{index >= hearts ? "♡" : "♥"}</span>)}</span>
          </div>
          <div role="group" aria-label={`Réussites : ${successes} sur ${questions.length}`}>
            <span>Réussites</span><strong>{successes}/{questions.length}</strong>
            <span className={styles.successDots} aria-hidden="true">{Array.from({ length: questions.length }, (_, index) => index < successes ? "●" : "○").join(" ")}</span>
          </div>
        </div>
        <h1 id="combat-question" className={styles.question} ref={questionHeading} tabIndex={-1}>{question.prompt}</h1>
        {hint && <p className={styles.hint}>Indice : {question.hint}</p>}

        {question.type === "mcq" ? (
          <div className={styles.choices} role="group" aria-labelledby="combat-question">
            {order.map((originalIndex, position) => {
              const hidden = hiddenChoices.includes(originalIndex);
              const state = result === null ? "idle" : originalIndex === selected ? result ? "right" : "wrong" : "locked";
              const letter = "ABCD"[position];
              return <button key={originalIndex} className={`fm-answer ${styles.answer}`} data-answer-state={state} data-hidden={hidden} aria-label={hidden ? `Choix ${letter} écarté` : undefined} disabled={result !== null || hidden} onClick={() => checkAnswer(originalIndex)}><span className={styles.answerBadge} aria-hidden="true">{state === "right" ? "✓" : state === "wrong" ? "×" : letter}</span><span>{hidden ? "" : question.choices[originalIndex]}</span>{state === "right" && <span className={styles.srOnly}>, bonne réponse</span>}{state === "wrong" && <span className={styles.srOnly}>, mauvaise réponse</span>}</button>;
            })}
          </div>
        ) : (
          <form onSubmit={submitAnswer} className={styles.shortForm}>
            <label htmlFor="short-answer" className={styles.srOnly}>Ta réponse</label>
            <input id="short-answer" className={styles.shortInput} placeholder="Écris ta réponse" value={answer} onChange={(event) => setBattle({ ...battle, answer: event.target.value })} onBlur={() => onStateChange?.(battle)} disabled={result !== null} maxLength={120} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" />
            <button type="submit" className={styles.primary} disabled={!answer.trim() || result !== null}>Valider</button>
          </form>
        )}

        <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{feedback}{shieldUsed ? ` ${world.items.shield.name} : +1 chance récupérée.` : ""}</p>
        {result !== null && (
          <div className={styles.feedback} data-correct={result}>
            <strong>{result ? "Juste !" : defeated ? "Une pause pour mieux comprendre" : "Pas tout à fait"}</strong>
            <p>{defeated ? question.explanationIfWrong : result ? feedback : `−1 chance, il t’en reste ${hearts} sur ${chanceLimit}. Cette question reviendra.`}</p>
            {complete && <details className={styles.corrections}><summary>Les corrections de la rencontre</summary><ul>{questions.map((item) => <li key={item.id}><strong>{item.prompt}</strong><p>{item.explanationIfWrong}</p></li>)}</ul></details>}
            {defeated ? <div className={styles.feedbackActions}><button ref={feedbackAction} className={styles.primary} onClick={reviewLesson}>Revoir la leçon</button><button className={styles.linkButton} onClick={restart}>Recommencer la rencontre</button></div> : <button ref={feedbackAction} className={styles.primary} onClick={nextQuestion}>{complete ? "Voir ma récompense" : "Question suivante"}</button>}
          </div>
        )}

        <div className={styles.jokers} role="group" aria-label="Jokers">
          <button className={styles.joker} aria-label={`Indice, ${hintsLeft} restant${hintsLeft > 1 ? "s" : ""}, ${world.items.hint.name}`} disabled={hint || hintsLeft === 0 || result === true || defeated} onClick={() => updateBattle(applyHint(battle))}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.hint.sprite)} alt="" /><span>Indice ×{hintsLeft}</span>
          </button>
          <button className={styles.joker} aria-label={`${question.type === "short" ? "+1 chance" : "50/50"}, ${fiftyLeft ? 1 : 0} restant, ${world.items.fiftyFifty.name}${question.type === "short" ? ", remplace le 50/50 pour cette réponse courte" : ""}`} disabled={!fiftyLeft || complete || (question.type === "short" ? hearts === chanceLimit : result !== null || defeated)} onClick={() => updateBattle(applyFiftyFifty(battle, question))}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.fiftyFifty.sprite)} alt="" /><span>{question.type === "short" ? "+1 chance" : "50/50"} ×{fiftyLeft ? 1 : 0}</span>
          </button>
          <button className={styles.joker} aria-label={`+1 chance, ${shieldLeft ? 1 : 0} restant, ${world.items.shield.name}`} disabled={!shieldLeft || hearts === chanceLimit || complete} onClick={() => updateBattle(applyExtraChance(battle))}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={worldAsset(world, world.items.shield.sprite)} alt="" /><span>+1 chance ×{shieldLeft ? 1 : 0}</span>
          </button>
        </div>
        {shieldUsed && <p className={styles.small}>{world.items.shield.name} : +1 chance récupérée.</p>}
        {!defeated && <button className={styles.linkButton} onClick={reviewLesson}>Revoir la leçon</button>}

        {choosingReview && <section className={styles.review} aria-labelledby="review-notion-title"><h2 id="review-notion-title">Quelle notion veux-tu revoir ?</h2><div className={styles.feedbackActions}>{reviewNotions.map((reviewNotion) => <button key={reviewNotion.id} className={styles.secondary} onClick={() => onRetreat(reviewNotion.id)}>{reviewNotion.title}</button>)}<button className={styles.linkButton} onClick={() => setChoosingReview(false)}>Rester dans la rencontre</button></div></section>}
      </section>
    </div>
  );
}
