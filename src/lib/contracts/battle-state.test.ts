import { describe, expect, it } from "vitest";
import { pythagorasPack } from "./course-pack.example";
import { battleChanceLimit, createBattleState, parseBattleState, type BattleState } from "./battle-state";

const questions = pythagorasPack.notions[0].questions;

describe("rotating battle checkpoint contract", () => {
  it("round-trips an unfinished rotation and keeps old states readable", () => {
    const state = { ...createBattleState(3), queue: [2, 0], questionIndex: 2, hearts: 2, mistakes: 1 };
    expect(parseBattleState(JSON.parse(JSON.stringify(state)), questions)).toEqual(state);
    const legacy: BattleState = { ...createBattleState(), hearts: 5 };
    delete legacy.queue;
    delete legacy.maxChances;
    delete legacy.hinted;
    expect(parseBattleState(legacy, questions)).toEqual({ ...legacy, queue: [0, 1, 2], maxChances: 5, hinted: [] });
  });

  it("rejects empty pools, duplicates, unknown questions and mismatched current questions", () => {
    const state = createBattleState(3);
    for (const queue of [[], [0, 0], [0, 3], [1, 2]]) {
      expect(parseBattleState({ ...state, queue }, questions)).toBeNull();
    }
  });

  it("keeps the final success checkpoint until the player continues", () => {
    const state = { ...createBattleState(3), queue: [0], result: true, selected: 1 };
    expect(parseBattleState(state, questions)).toEqual(state);
  });

  it("accepts a consumed healing joker before an answer without restoring its availability", () => {
    const state = { ...createBattleState(3), hearts: 2, shieldLeft: false, shieldUsed: true };
    expect(parseBattleState(state, questions)).toEqual(state);
    expect(parseBattleState({ ...state, shieldLeft: true }, questions)).toBeNull();
  });

  it("canonicalizes the earlier pendingQuestions alias and rejects contradictory queues", () => {
    const alias: BattleState = { ...createBattleState(), pendingQuestions: [1, 2, 0], questionIndex: 1 };
    delete alias.queue;
    const parsed = parseBattleState(alias, questions);
    expect(parsed).toMatchObject({ queue: [1, 2, 0], questionIndex: 1 });
    expect(parsed).not.toHaveProperty("pendingQuestions");
    expect(parseBattleState({ ...alias, queue: [1, 0, 2] }, questions)).toBeNull();
  });

  it("keeps old five-chance saves readable and rejects four chances in a new encounter", () => {
    const state = createBattleState();
    expect(battleChanceLimit(state)).toBe(3);
    expect(parseBattleState({ ...state, hearts: 4 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, hearts: 4, maxChances: 5 }, questions)).toMatchObject({ hearts: 4, maxChances: 5 });
  });

  it("validates exact modern hint spending and records unknown legacy spending explicitly", () => {
    const state = createBattleState();
    expect(parseBattleState({ ...state, hinted: [0], hint: true, hintsLeft: 1 }, questions)).not.toBeNull();
    expect(parseBattleState({ ...state, hinted: [0], hint: true, hintsLeft: 2 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, hinted: [0, 0], hint: true, hintsLeft: 0 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, hinted: [3], hintsLeft: 1 }, questions)).toBeNull();
    expect(parseBattleState({ ...state, hinted: [1], hintsLeft: 1, hint: true }, questions)).toBeNull();
    const legacy: BattleState = { ...state, questionIndex: 1, hearts: 4, hint: true, hintsLeft: 0 };
    delete legacy.queue;
    delete legacy.maxChances;
    delete legacy.hinted;
    const parsed = parseBattleState(legacy, questions);
    expect(parsed).toMatchObject({ queue: [1, 2], hinted: [1], legacyHintsSpent: 1, hintsLeft: 0, hearts: 4 });
    expect(parseBattleState(parsed, questions)).toEqual(parsed);
  });

  it("requires a complete original-index permutation for displayed MCQ choices", () => {
    const state = createBattleState();
    expect(parseBattleState({ ...state, choiceOrder: [3, 0, 1, 2] }, questions)).not.toBeNull();
    for (const choiceOrder of [[0, 1], [0, 1, 1, 3], [0, 1, 2, 4]]) {
      expect(parseBattleState({ ...state, choiceOrder }, questions)).toBeNull();
    }
    expect(parseBattleState({ ...state, questionIndex: 2, queue: [2], choiceOrder: [0, 1, 2, 3] }, questions)).toBeNull();
  });
});
