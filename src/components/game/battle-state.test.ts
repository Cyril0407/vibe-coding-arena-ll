import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import { createBattleAnswer, createBattleState, getReviewNotions, isCheckpointChange, parseBattleState, resumeBattleState, type BattleState } from "./battle-state";

const questions = pythagorasPack.notions[0].questions;

describe("gardien, sauvegarde pendant la saisie", () => {
  it("saves game actions without rewriting a full checkpoint for every typed letter", () => {
    expect(isCheckpointChange({ answer: "1" })).toBe(false);
    expect(isCheckpointChange({ answer: "10 c" })).toBe(false);
    expect(isCheckpointChange({ answer: "10 cm", result: true })).toBe(true);
    expect(isCheckpointChange({ hint: true, hintsLeft: 1 })).toBe(true);
    expect(isCheckpointChange(createBattleState())).toBe(true);
  });
});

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
    const legacy: BattleState = createBattleState();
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
      hearts: 4,
      mistakes: 2,
      result: false,
      selected: questions[0].type === "mcq" ? (questions[0].answerIndex + 1) % 4 : null,
      shieldLeft: false,
      shieldUsed: true,
      hint: true,
      hintsLeft: 1,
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
    const state = { ...createBattleState(), questionIndex, answer: "10 cm" };
    expect(parseBattleState(state, questions)).toEqual(state);
    expect(parseBattleState({ ...state, selected: 1 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, result: true, answer: "réponse inventée" }, questions)).toBeNull();
  });
});
