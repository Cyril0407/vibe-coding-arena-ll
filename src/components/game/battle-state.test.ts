import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import { createBattleState, getReviewNotions, isCheckpointChange, parseBattleState } from "./battle-state";

const questions = pythagorasPack.notions[0].questions;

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

describe("gardien, sauvegarde pendant la saisie", () => {
  it("does not rewrite the whole checkpoint for each typed letter, only for game moves", () => {
    expect(isCheckpointChange({ answer: "1" })).toBe(false);
    expect(isCheckpointChange({ answer: "10 c" })).toBe(false);
    expect(isCheckpointChange({ answer: "10 cm", result: true })).toBe(true);
    expect(isCheckpointChange({ hint: true, hintsLeft: 1 })).toBe(true);
    expect(isCheckpointChange(createBattleState())).toBe(true);
  });
});
