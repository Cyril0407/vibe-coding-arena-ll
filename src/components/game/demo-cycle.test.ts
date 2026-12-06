import { describe, expect, it } from "vitest";
import { adventureSaveExample, parseAdventureSave, type AdventureSave } from "../../lib/contracts/adventure-progress";
import { calculateAdventureXp } from "../../lib/supabase/handle-adventure-progress";
import {
  answerBattleQuestion, applyExtraChance, applyFiftyFifty, applyHint, battleSuccesses,
  battleXp, createBattleAnswer, createBattleState, nextBattleQuestion, resumeBattleState,
} from "./battle-state";

function questionsFor(saved: AdventureSave) {
  return saved.completed < saved.pack.notions.length
    ? saved.pack.notions[saved.completed].questions : saved.pack.boss.steps;
}

function checkpoint(saved: AdventureSave): AdventureSave {
  const restored = parseAdventureSave(JSON.parse(JSON.stringify({ ...saved, revision: saved.revision + 1 })));
  expect(restored).not.toBeNull();
  if (!restored) throw new Error("The cycle produced an invalid checkpoint");
  expect(calculateAdventureXp(restored)).toBe(saved.xp);
  return restored;
}

function submit(saved: AdventureSave, correct: boolean) {
  if (!saved.battle) throw new Error("Expected an active battle");
  const questions = questionsFor(saved);
  let state = resumeBattleState(saved.battle, questions.length);
  const question = questions[state.questionIndex];
  const selected = question.type === "mcq" ? correct ? question.answerIndex : (question.answerIndex + 1) % question.choices.length : null;
  if (question.type === "short") state = { ...state, answer: correct ? question.acceptedAnswers[0] : "une erreur" };
  const owner = saved.pack.notions[saved.completed]?.id ?? "boss";
  saved.answers.push(createBattleAnswer(question, owner, state, selected));
  saved.battle = answerBattleQuestion(state, question, selected);
}

function advance(saved: AdventureSave) {
  if (!saved.battle) throw new Error("Expected an active battle");
  const next = nextBattleQuestion(saved.battle, questionsFor(saved), {
    rotateOnError: saved.completed < saved.pack.notions.length, random: () => 0,
  });
  if (!next) throw new Error("Expected more questions in this encounter");
  saved.battle = next;
}

function finishEncounter(saved: AdventureSave): AdventureSave {
  const questions = questionsFor(saved);
  while (saved.battle) {
    submit(saved, true);
    saved = checkpoint(saved);
    const state = saved.battle!;
    const next = nextBattleQuestion(state, questions, { random: () => 0 });
    if (next) saved.battle = next;
    else {
      expect(battleSuccesses(state, questions.length)).toBe(questions.length);
      saved.xp += battleXp(questions.length, state.mistakes);
      saved.encounters!.push({ stage: saved.completed, attemptId: state.attemptId! });
      saved.battle = null;
      if (saved.completed === saved.pack.notions.length) saved.screen = "victory";
      else { saved.completed += 1; saved.screen = "map"; }
    }
    saved = checkpoint(saved);
  }
  return saved;
}

describe("complete demo cycle", () => {
  it("retains rotation, hints and consumed healing through review and reload before verifying all victories", () => {
    let saved = checkpoint(structuredClone(adventureSaveExample));
    saved.screen = "lesson";
    saved.learned = [saved.pack.notions[0].id];
    saved = checkpoint(saved);
    saved.screen = "map";
    saved = checkpoint(saved);
    saved.screen = "battle";
    saved.battle = applyHint(createBattleState(questionsFor(saved).length));
    saved = checkpoint(saved);
    submit(saved, false);
    saved = checkpoint(saved);
    expect(saved.battle).toMatchObject({ hearts: 2, hintsLeft: 1, hinted: [0] });
    advance(saved);
    expect(saved.battle?.queue).toEqual([1, 2, 0]);
    submit(saved, false);
    saved.battle = applyExtraChance(saved.battle!);
    expect(saved.battle).toMatchObject({ hearts: 2, shieldLeft: false });
    saved = checkpoint(saved);
    advance(saved);
    expect(questionsFor(saved)[saved.battle!.questionIndex].type).toBe("short");
    saved.battle = applyFiftyFifty(saved.battle!, questionsFor(saved)[saved.battle!.questionIndex]);
    expect(saved.battle).toMatchObject({ hearts: 3, fiftyLeft: false, shieldLeft: false });

    const beforeReview = structuredClone(saved.battle);
    saved.screen = "lesson";
    saved.review = true;
    saved = checkpoint(saved);
    saved.screen = "battle";
    saved.review = false;
    saved = checkpoint(saved);
    expect(saved.battle).toEqual(beforeReview);

    submit(saved, true);
    advance(saved);
    expect(saved.battle).toMatchObject({ questionIndex: 0, hint: true, hintsLeft: 1, hinted: [0] });
    expect(applyHint(saved.battle!)).toBe(saved.battle);
    saved = finishEncounter(saved);
    expect(saved.xp).toBe(50);

    for (let stage = 1; stage < saved.pack.notions.length; stage += 1) {
      saved.screen = "battle";
      saved.battle = createBattleState(questionsFor(saved).length);
      expect(saved.battle).toMatchObject({ hearts: 3, hintsLeft: 2, shieldLeft: true, fiftyLeft: true });
      saved = finishEncounter(checkpoint(saved));
    }

    saved.screen = "battle";
    saved.battle = createBattleState(questionsFor(saved).length);
    submit(saved, false);
    advance(saved);
    expect(saved.battle).toMatchObject({ questionIndex: 0, queue: [0, 1], hearts: 2 });
    saved = finishEncounter(checkpoint(saved));
    expect(saved).toMatchObject({ screen: "victory", completed: 3, xp: 205, battle: null });
    expect(saved.encounters).toHaveLength(4);
    expect(saved.answers.filter((answer) => answer.correct)).toHaveLength(11);
    expect(new Set(saved.answers.filter((answer) => answer.correct).map((answer) => answer.questionId)).size).toBe(11);
    expect(calculateAdventureXp(saved)).toBe(205);
    expect(calculateAdventureXp(checkpoint(saved))).toBe(205);
  });
});
