import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import { answerBattleQuestion, applyExtraChance, applyFiftyFifty, applyHint, battleChanceLimit, battleSuccesses, battleXp, createBattleAnswer, createBattleState, getReviewNotions, MAX_CHANCES, nextBattleQuestion, parseBattleState, resumeBattleState, type BattleState } from "./battle-state";

const questions = pythagorasPack.notions[0].questions;

function legacyBattle(overrides: Partial<BattleState> = {}): BattleState {
  const state = { ...createBattleState(), ...overrides };
  delete state.queue;
  delete state.maxChances;
  delete state.hinted;
  return state;
}

describe("battle answer evidence", () => {
  it("keeps retries in the same attempt and starts a different one when the encounter restarts", () => {
    const first = resumeBattleState(createBattleState());
    const question = questions[0];
    if (question.type !== "mcq") throw new Error("This fixture must start with an MCQ");
    const wrong = createBattleAnswer(question, pythagorasPack.notions[0].id, first, (question.answerIndex + 1) % 4);
    const right = createBattleAnswer(question, pythagorasPack.notions[0].id, first, question.answerIndex);
    expect(wrong.attemptId).toBe(first.attemptId);
    expect(right.attemptId).toBe(first.attemptId);
    expect(right.eventId).not.toBe(wrong.eventId);
    const restarted = createBattleState();
    expect(restarted.attemptId).toEqual(expect.stringMatching(/^[0-9a-f-]{36}$/u));
    expect(restarted.attemptId).not.toBe(first.attemptId);
  });

  it("records the selected MCQ choice and its grade independently of future state changes", () => {
    const question = questions[0];
    if (question.type !== "mcq") throw new Error("This fixture must start with an MCQ");
    const state = resumeBattleState(createBattleState());
    const evidence = createBattleAnswer(question, pythagorasPack.notions[0].id, state, question.answerIndex);
    expect(evidence).toMatchObject({ attemptId: state.attemptId, questionId: question.id, selected: question.answerIndex, answer: "", correct: true });
    expect(createBattleAnswer(question, pythagorasPack.notions[0].id, state, (question.answerIndex + 1) % 4).correct).toBe(false);
  });

  it("keeps the original typed text while using shared answer matching", () => {
    const question = questions.find((item) => item.type === "short");
    if (!question || question.type !== "short") throw new Error("This fixture must include a typed answer");
    const answer = `  ${question.acceptedAnswers[0].toLocaleUpperCase("fr")}  `;
    const evidence = createBattleAnswer(question, pythagorasPack.notions[0].id, { ...resumeBattleState(createBattleState()), answer });
    expect(evidence).toMatchObject({ selected: null, answer, correct: true });
  });

  it("retains legacy progress instead of silently restarting an old local encounter", () => {
    const legacy = legacyBattle();
    delete legacy.attemptId;
    legacy.questionIndex = 2;
    legacy.hearts = 1;
    legacy.shieldLeft = false;
    const resumed = resumeBattleState(legacy);
    expect(resumed).toMatchObject({ questionIndex: 2, hearts: 1, shieldLeft: false });
    expect(resumed.attemptId).toEqual(expect.stringMatching(/^[0-9a-f-]{36}$/u));
    expect(parseBattleState(legacy, questions)).not.toBeNull();
  });

  it("leaves boss evidence under the synthesis rather than claiming one notion", () => {
    const evidence = createBattleAnswer(pythagorasPack.boss.steps[0], "boss", resumeBattleState(createBattleState()), 0);
    expect(evidence.notionId).toBe("boss");
    expect(evidence.questionId).toBe(pythagorasPack.boss.steps[0].id);
  });
});

describe("targeted review", () => {
  it("returns the notion of the failed encounter rather than the first village notion", () => {
    expect(getReviewNotions(pythagorasPack, 1).map((notion) => notion.id)).toEqual([pythagorasPack.notions[1].id]);
  });

  it("offers only the boss notions instead of inventing a question-to-notion association", () => {
    const pack = structuredClone(pythagorasPack);
    pack.boss.notionIds = [pack.notions[2].id, pack.notions[0].id];
    expect(getReviewNotions(pack, null).map((notion) => notion.id)).toEqual(pack.boss.notionIds);
  });
});

describe("battle checkpoint", () => {
  it("round-trips an answered question and consumed jokers without restoring resources", () => {
    const state = {
      ...createBattleState(),
      hearts: 2,
      mistakes: 2,
      result: false,
      selected: questions[0].type === "mcq" ? (questions[0].answerIndex + 1) % 4 : null,
      shieldLeft: false,
      shieldUsed: true,
      hint: true,
      hintsLeft: 1,
      hinted: [0],
    };
    expect(parseBattleState(JSON.parse(JSON.stringify(state)), questions)).toEqual(state);
  });

  it("retains a defeat checkpoint for the targeted lesson", () => {
    const selected = questions[0].type === "mcq" ? (questions[0].answerIndex + 1) % 4 : null;
    const state = { ...createBattleState(), hearts: 0, mistakes: 5, result: false, selected };
    expect(parseBattleState(state, questions)).toEqual(state);
  });

  it("rejects an out-of-course question and malformed resource counts", () => {
    expect(parseBattleState({ ...createBattleState(), questionIndex: questions.length }, questions)).toBeNull();
    expect(parseBattleState({ ...createBattleState(), hearts: 6 }, questions)).toBeNull();
    expect(parseBattleState({ ...createBattleState(), hintsLeft: -1 }, questions)).toBeNull();
  });

  it("refuses a restored 50/50 that hides the correct answer", () => {
    if (questions[0].type !== "mcq") throw new Error("This fixture must start with an MCQ");
    expect(parseBattleState({ ...createBattleState(), fiftyLeft: false, hiddenChoices: [questions[0].answerIndex] }, questions)).toBeNull();
  });

  it("rejects feedback that claims an incorrect choice was right", () => {
    if (questions[0].type !== "mcq") throw new Error("This fixture must start with an MCQ");
    expect(parseBattleState({ ...createBattleState(), result: true, selected: (questions[0].answerIndex + 1) % 4 }, questions)).toBeNull();
  });

  it("keeps an unfinished typed answer and refuses MCQ controls on that question", () => {
    const questionIndex = questions.findIndex((question) => question.type === "short");
    const state = { ...createBattleState(), questionIndex, queue: [questionIndex], answer: "10 cm" };
    expect(parseBattleState(state, questions)).toEqual(state);
    expect(parseBattleState({ ...state, selected: 1 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, result: true, answer: "réponse inventée" }, questions)).toBeNull();
  });
});

describe("finite battle question pool", () => {
  it("defers a missed question, keeps solved questions out of the rotation and finishes only after all succeed", () => {
    let state = applyHint(createBattleState(3));
    state = answerBattleQuestion(state, questions[0], 0);
    state = nextBattleQuestion(state, questions, { random: () => 0 })!;
    expect(state).toMatchObject({ questionIndex: 1, queue: [1, 2, 0], result: null, hint: false, hiddenChoices: [], hintsLeft: 1 });
    expect(battleSuccesses(state, 3)).toBe(0);
    state = nextBattleQuestion(answerBattleQuestion(state, questions[1], 2), questions)!;
    expect(state.queue).toEqual([2, 0]);
    expect(battleSuccesses(state, 3)).toBe(1);
    state = nextBattleQuestion(answerBattleQuestion({ ...state, answer: "EG" }, questions[2]), questions)!;
    expect(state).toMatchObject({ queue: [0], hint: true, hintsLeft: 1 });
    const hintedAgain = applyHint(state);
    expect(hintedAgain.hintsLeft).toBe(1);
    const won = answerBattleQuestion(hintedAgain, questions[0], 1);
    expect(battleSuccesses(won, 3)).toBe(3);
    expect(nextBattleQuestion(won, questions)).toBeNull();
    expect(battleXp(3, won.mistakes)).toBe(55);
  });

  it("keeps a single question and shuffles choices while keeping original answer indices", () => {
    const state = answerBattleQuestion(createBattleState(1), questions[0], 0);
    const next = nextBattleQuestion(state, [questions[0]], { random: () => .999 })!;
    expect(next).toMatchObject({ questionIndex: 0, queue: [0], result: null });
    expect(next.choiceOrder).not.toEqual([0, 1, 2, 3]);
    expect([...next.choiceOrder!].sort((left, right) => left - right)).toEqual([0, 1, 2, 3]);
    expect(answerBattleQuestion(next, questions[0], 1)).toMatchObject({ selected: 1, result: true });
    expect(battleSuccesses(state, 1)).toBe(0);
  });

  it("keeps boss steps in order after an error and shuffles the retried MCQ", () => {
    const boss = pythagorasPack.boss.steps;
    const failed = answerBattleQuestion(createBattleState(boss.length), boss[0], 0);
    const next = nextBattleQuestion(failed, boss, { rotateOnError: false, random: () => 0 })!;
    expect(next).toMatchObject({ questionIndex: 0, queue: [0, 1], hearts: 2 });
    expect(next.choiceOrder).not.toEqual([0, 1, 2, 3]);
    const answered = answerBattleQuestion(next, boss[0], 2);
    expect(nextBattleQuestion(answered, boss, { rotateOnError: false })).toMatchObject({ questionIndex: 1, queue: [1] });
  });

  it("retains old feedback, five-chance budget and consumed hints without inventing past hinted questions", () => {
    const state = legacyBattle({ questionIndex: 1, result: false, hearts: 4, mistakes: 3, hintsLeft: 0, shieldLeft: false });
    const migrated = resumeBattleState(state, 3);
    expect(migrated).toMatchObject({ ...state, queue: [1, 2], maxChances: 5, hinted: [], legacyHintsSpent: 2 });
    expect(nextBattleQuestion(migrated, questions)).toMatchObject({ queue: [2, 1], questionIndex: 2, hearts: 4, hintsLeft: 0, shieldLeft: false });
    expect(battleChanceLimit(migrated)).toBe(5);
  });

  it("does not skip an unanswered question or move past a defeat", () => {
    const unanswered = createBattleState(3);
    expect(nextBattleQuestion(unanswered, questions)).toBe(unanswered);
    const defeated = { ...unanswered, hearts: 0, result: false };
    expect(nextBattleQuestion(defeated, questions)).toBe(defeated);
  });
});

describe("healing joker", () => {
  it("restores exactly one chance once, including the last lost chance", () => {
    const state = { ...createBattleState(3), hearts: 0, result: false, mistakes: 5 };
    const healed = applyExtraChance(state);
    expect(healed).toMatchObject({ hearts: 1, shieldLeft: false, shieldUsed: true, mistakes: 5 });
    expect(applyExtraChance(healed)).toBe(healed);
    expect(nextBattleQuestion(healed, questions)).toMatchObject({ queue: [1, 2, 0], shieldUsed: false, shieldLeft: false });
  });

  it("does not consume the joker at full health and can heal before answering", () => {
    const full = createBattleState(3);
    expect(MAX_CHANCES).toBe(3);
    expect(applyExtraChance(full)).toBe(full);
    expect(applyExtraChance({ ...full, hearts: 2 })).toMatchObject({ hearts: 3, result: null, shieldLeft: false, shieldUsed: true });
    expect(applyExtraChance(legacyBattle({ hearts: 4 }))).toMatchObject({ hearts: 5 });
  });
});

describe("answer and joker guards", () => {
  it("spends only one chance per submitted answer and refuses blank or hidden answers", () => {
    const initial = createBattleState();
    const failed = answerBattleQuestion(initial, questions[0], 0);
    expect(failed).toMatchObject({ hearts: 2, mistakes: 1, result: false });
    expect(answerBattleQuestion(failed, questions[0], 1)).toBe(failed);
    expect(answerBattleQuestion(initial, questions[0], null)).toBe(initial);
    const hidden = { ...initial, hiddenChoices: [0], fiftyLeft: false };
    expect(answerBattleQuestion(hidden, questions[0], 0)).toBe(hidden);
    expect(answerBattleQuestion(initial, questions[2])).toBe(initial);
    expect(answerBattleQuestion({ ...initial, questionIndex: 2, queue: [2], answer: " [EG] " }, questions[2])).toMatchObject({ result: true, selected: null, hearts: 3 });
  });

  it("lets a missed question receive a persistent hint without spending twice", () => {
    const failed = answerBattleQuestion(createBattleState(), questions[0], 0);
    const hinted = applyHint(failed);
    expect(hinted).toMatchObject({ hint: true, hinted: [0], hintsLeft: 1 });
    expect(applyHint(hinted)).toBe(hinted);
    const next = nextBattleQuestion(hinted, questions)!;
    const lastHint = applyHint(next);
    expect(lastHint).toMatchObject({ hinted: [0, 1], hintsLeft: 0 });
    expect(applyHint({ ...lastHint, questionIndex: 2, queue: [2, 0, 1], hint: false })).toMatchObject({ hintsLeft: 0, hint: false });
  });

  it("randomly removes two distinct wrong original choices once, independently of display order", () => {
    const initial = { ...createBattleState(), choiceOrder: [3, 1, 0, 2] };
    const first = applyFiftyFifty(initial, questions[0], () => 0);
    const second = applyFiftyFifty(initial, questions[0], () => .999);
    expect(first.hiddenChoices).toHaveLength(2);
    expect(new Set(first.hiddenChoices).size).toBe(2);
    expect(first.hiddenChoices).not.toContain(1);
    expect(first.hiddenChoices).not.toEqual(second.hiddenChoices);
    expect(first.choiceOrder).toEqual(initial.choiceOrder);
    expect(applyFiftyFifty(first, questions[0])).toBe(first);
    const failed = answerBattleQuestion(initial, questions[0], 0);
    expect(applyFiftyFifty(failed, questions[0])).toBe(failed);
  });

  it("turns the 50/50 into a capped extra chance on short answers without spending the healing joker", () => {
    const full = { ...createBattleState(), questionIndex: 2, queue: [2] };
    expect(applyFiftyFifty(full, questions[2])).toBe(full);
    const healed = applyFiftyFifty({ ...full, hearts: 2 }, questions[2]);
    expect(healed).toMatchObject({ hearts: 3, fiftyLeft: false, shieldLeft: true, hiddenChoices: [] });
    expect(applyFiftyFifty(healed, questions[2])).toBe(healed);
    expect(applyFiftyFifty({ ...full, hearts: 0, result: false }, questions[2])).toMatchObject({ hearts: 1, fiftyLeft: false });
  });

  it("keeps the XP formula and its floor", () => {
    expect(battleXp(3, 0)).toBe(60);
    expect(battleXp(3, 2)).toBe(50);
    expect(battleXp(1, 8)).toBe(10);
  });
});
