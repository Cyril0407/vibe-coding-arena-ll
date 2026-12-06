import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../contracts/course-pack.example";
import { createBattleState, type BattleAnswer } from "../contracts/battle-state";
import type { AdventureSave } from "../contracts/adventure-progress";
import { calculateAdventureXp, handleReadAdventure, handleSaveAdventure, type AdventureProgressDeps, type AdventureProgressStore } from "./handle-adventure-progress";

const owner = "42988e74-c782-4b79-9c4a-9c75412532c0";
const stranger = "57515525-4700-4b99-88ca-3f050eacbf33";
const packId = "6ed1605d-4c3b-41fd-b599-7f6af499c4e6";

function save(): AdventureSave {
  return {
    version: 1, id: crypto.randomUUID(), ownerId: owner, packId, pack: structuredClone(pythagorasPack),
    worldId: "hantee", screen: "village", notionIndex: 0, review: false, completed: 0,
    xp: 0, learned: [], battle: null, answers: [], encounters: [], cloudRevision: 0,
    revision: 1, savedAt: "2026-12-06T00:00:00.000Z",
  };
}

function answersFor(stage: number, attemptId = crypto.randomUUID(), mistakes = 0): BattleAnswer[] {
  const notion = pythagorasPack.notions[stage];
  const questions = notion?.questions ?? pythagorasPack.boss.steps;
  const answers: BattleAnswer[] = [];
  for (const [index, question] of questions.entries()) {
    for (let wrong = 0; index === 0 && wrong < mistakes; wrong += 1) {
      answers.push({ eventId: crypto.randomUUID(), attemptId, questionId: question.id, notionId: notion?.id ?? "boss", correct: false,
        selected: question.type === "mcq" ? (question.answerIndex + 1) % question.choices.length : null,
        answer: question.type === "short" ? "une erreur" : "" });
    }
    answers.push({ eventId: crypto.randomUUID(), attemptId, questionId: question.id, notionId: notion?.id ?? "boss", correct: true,
      selected: question.type === "mcq" ? question.answerIndex : null,
      answer: question.type === "short" ? question.acceptedAnswers[0] : "" });
  }
  return answers;
}

function finishStage(saved: AdventureSave, stage: number, mistakes = 0) {
  const attempt = answersFor(stage, crypto.randomUUID(), mistakes);
  saved.answers.push(...attempt);
  saved.encounters?.push({ stage, attemptId: attempt[0].attemptId! });
  saved.completed = Math.min(stage + 1, saved.pack.notions.length);
  saved.screen = stage === saved.pack.notions.length ? "victory" : "map";
  saved.battle = null;
}

function finishRotatedStage(saved: AdventureSave, stage: number) {
  finishStage(saved, stage, 1);
  const start = saved.answers.findIndex((answer) => answer.attemptId === saved.encounters?.[stage].attemptId);
  const [wrong, firstCorrect, ...remaining] = saved.answers.splice(start);
  saved.answers.push(wrong, ...remaining, firstCorrect);
}

function fakeDatabase() {
  const rows = new Map<string, { checkpoint: AdventureSave; revision: number }>();
  let profileXp = 0;
  const packLookups: [string, string][] = [];
  const store: AdventureProgressStore = {
    async findPack(student, id) { packLookups.push([student, id]); return student === owner && id === packId ? structuredClone(pythagorasPack) : null; },
    async profileXp(student) { return student === owner ? profileXp : 0; },
    async read(student, id) {
      const row = id ? rows.get(id) : [...rows.values()].at(-1);
      return row?.checkpoint.ownerId === student ? structuredClone(row) : null;
    },
    async save(student, checkpoint, expectedRevision) {
      const previous = rows.get(checkpoint.id);
      if (previous && previous.checkpoint.ownerId !== student) return { ok: false, code: "forbidden" };
      const withoutRevision = (value: AdventureSave) => ({ ...value, cloudRevision: undefined });
      if (previous && JSON.stringify(withoutRevision(previous.checkpoint)) === JSON.stringify(withoutRevision(checkpoint))) {
        return { ok: true, checkpoint: previous.checkpoint, cloudRevision: previous.revision, profileXp };
      }
      if (expectedRevision !== (previous?.revision ?? 0)) return { ok: false, code: "conflict" };
      const revision = (previous?.revision ?? 0) + 1;
      profileXp += checkpoint.xp - (previous?.checkpoint.xp ?? 0);
      const canonical = { ...checkpoint, cloudRevision: revision };
      rows.set(checkpoint.id, { checkpoint: structuredClone(canonical), revision });
      return { ok: true, checkpoint: canonical, cloudRevision: revision, profileXp };
    },
  };
  const deps: AdventureProgressDeps = { store, verifyUser: async (token) => token === "owner-token" ? owner : token === "stranger-token" ? stranger : null };
  return { deps, rows, packLookups };
}

describe("verified adventure scoring", () => {
  it("credits a missed question after the other questions in its finite pool", () => {
    const saved = save();
    finishRotatedStage(saved, 0);
    expect(saved.answers.map((answer) => answer.questionId)).toEqual(["n1_q1", "n1_q2", "n1_q3", "n1_q1"]);
    expect(calculateAdventureXp(saved)).toBe(55);
    saved.answers.pop();
    expect(calculateAdventureXp(saved)).toBeNull();
  });

  it("validates every notion and the boss after rotation, counting each mistake once", () => {
    const saved = save();
    for (let stage = 0; stage <= saved.pack.notions.length; stage += 1) finishRotatedStage(saved, stage);
    expect(calculateAdventureXp(saved)).toBe(200);
    expect(saved.answers.at(-1)?.questionId).toBe("boss_s1");
  });

  it("rejects submissions after every possible historical chance has been spent", () => {
    const completed = save();
    finishStage(completed, 0, 100);
    expect(calculateAdventureXp(completed)).toBeNull();

    const abandoned = save();
    abandoned.answers = answersFor(0, crypto.randomUUID(), 100).slice(0, 100);
    expect(calculateAdventureXp(abandoned)).toBeNull();

    const legacy = save();
    finishStage(legacy, 0, 4);
    expect(calculateAdventureXp(legacy)).toBe(40);
  });

  it("credits the explicitly completed retry, keeping abandoned attempts in the journal", () => {
    const saved = save();
    const abandoned = answersFor(0, crypto.randomUUID(), 3).slice(0, 3);
    saved.answers.push(...abandoned);
    finishStage(saved, 0, 2);
    expect(calculateAdventureXp(saved)).toBe(50);
    saved.encounters![0].attemptId = abandoned[0].attemptId!;
    expect(calculateAdventureXp(saved)).toBeNull();
  });

  it.each([true, false])("rejects answering an already solved question again, even when the new grade is %s", (correct) => {
    const saved = save();
    finishStage(saved, 0);
    const original = saved.answers[0];
    const duplicate = correct ? { ...original, eventId: crypto.randomUUID() }
      : { ...answersFor(0, original.attemptId, 1)[0] };
    saved.answers.splice(1, 0, duplicate);
    expect(calculateAdventureXp(saved)).toBeNull();
  });

  it("does not combine successes from different attempts or stages", () => {
    const split = save();
    finishRotatedStage(split, 0);
    split.answers.at(-1)!.attemptId = crypto.randomUUID();
    expect(calculateAdventureXp(split)).toBeNull();

    const mixed = save();
    finishStage(mixed, 0);
    mixed.answers.splice(1, 0, answersFor(1, mixed.answers[0].attemptId)[0]);
    expect(calculateAdventureXp(mixed)).toBeNull();

    const wrongOwner = save();
    finishRotatedStage(wrongOwner, 0);
    wrongOwner.answers[1].notionId = wrongOwner.pack.notions[1].id;
    expect(calculateAdventureXp(wrongOwner)).toBeNull();
  });

  it("rejects skipping questions, forged correctness and missing submission evidence", () => {
    const skipped = save();
    finishStage(skipped, 0);
    skipped.answers.shift();
    expect(calculateAdventureXp(skipped)).toBeNull();
    const forged = save();
    finishStage(forged, 0);
    const first = forged.answers[0];
    const q = forged.pack.notions[0].questions[0];
    if (q.type !== "mcq") throw new Error("Expected MCQ");
    first.selected = (q.answerIndex + 1) % q.choices.length;
    expect(calculateAdventureXp(forged)).toBeNull();
    const legacy = save();
    finishStage(legacy, 0);
    delete legacy.answers[0].attemptId;
    expect(calculateAdventureXp(legacy)).toBeNull();
  });

  it("records boss synthesis separately and requires its completed proof for victory", () => {
    const saved = save();
    for (let stage = 0; stage <= saved.pack.notions.length; stage += 1) finishStage(saved, stage);
    expect(calculateAdventureXp(saved)).toBe(saved.answers.length * 20);
    expect(saved.answers.at(-1)?.notionId).toBe("boss");
    saved.answers.pop();
    expect(calculateAdventureXp(saved)).toBeNull();
    const noBoss = save();
    for (let stage = 0; stage < noBoss.pack.notions.length; stage += 1) finishStage(noBoss, stage);
    noBoss.screen = "victory";
    expect(calculateAdventureXp(noBoss)).toBeNull();
  });

  it("does not credit a correct last answer before the encounter is explicitly completed", () => {
    const saved = save();
    saved.answers = answersFor(0);
    expect(calculateAdventureXp(saved)).toBe(0);
    saved.completed = 1;
    expect(calculateAdventureXp(saved)).toBeNull();
  });
});

describe("adventure persistence handlers", () => {
  it("saves and restores the server score for rotated questions without trusting browser XP", async () => {
    const db = fakeDatabase();
    const saved = save();
    for (let stage = 0; stage <= saved.pack.notions.length; stage += 1) finishRotatedStage(saved, stage);
    saved.xp = 999_999;
    const response = await handleSaveAdventure("owner-token", { save: saved, expectedRevision: 0 }, db.deps);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ ok: true, profileXp: 200, save: { xp: 200, screen: "victory" } });
    const restored = await handleReadAdventure("owner-token", saved.id, db.deps);
    expect(restored.body).toMatchObject({ ok: true, save: { xp: 200, answers: saved.answers } });
  });

  it("resumes the rotated queue with its chances and jokers before the encounter is won", async () => {
    const db = fakeDatabase();
    const saved = save();
    const battle = createBattleState(3);
    const correct = answersFor(0, battle.attemptId);
    saved.screen = "battle";
    saved.answers = [answersFor(0, battle.attemptId, 1)[0], correct[1]];
    saved.battle = { ...battle, maxChances: 5, questionIndex: 2, queue: [2, 0], hearts: 4, mistakes: 1, hintsLeft: 1, legacyHintsSpent: 1, fiftyLeft: false };
    const response = await handleSaveAdventure("owner-token", { save: saved, expectedRevision: 0 }, db.deps);
    expect(response.status).toBe(200);
    const restored = await handleReadAdventure("owner-token", saved.id, db.deps);
    expect(restored.body).toMatchObject({ ok: true, save: { xp: 0, battle: saved.battle, answers: saved.answers } });
  });

  it("uses the owned archived course and server score instead of the browser pack and XP", async () => {
    const db = fakeDatabase();
    const saved = save();
    finishStage(saved, 0, 1);
    const proposed = { ...saved, xp: 999_999, pack: { title: "pack falsifié" } };
    const response = await handleSaveAdventure("owner-token", { save: proposed, expectedRevision: 0 }, db.deps);
    expect(response.status).toBe(200);
    if (!response.body.ok) throw new Error("Save failed");
    expect(response.body.save?.xp).toBe(55);
    expect(response.body.profileXp).toBe(55);
    expect(response.body.save?.pack.title).toBe(pythagorasPack.title);
    expect(db.packLookups).toEqual([[owner, packId]]);
  });

  it("retries a lost acknowledgement without double XP and refuses a stale different snapshot", async () => {
    const db = fakeDatabase();
    const saved = save();
    finishStage(saved, 0);
    const envelope = { save: saved, expectedRevision: 0 };
    const first = await handleSaveAdventure("owner-token", envelope, db.deps);
    const retry = await handleSaveAdventure("owner-token", envelope, db.deps);
    expect(retry).toEqual(first);
    expect(retry.body).toMatchObject({ ok: true, cloudRevision: 1, profileXp: 60 });
    saved.learned = [saved.pack.notions[0].id];
    saved.revision += 1;
    expect((await handleSaveAdventure("owner-token", envelope, db.deps)).status).toBe(409);
    expect((await handleReadAdventure("owner-token", saved.id, db.deps)).body).toMatchObject({ profileXp: 60 });
  });

  it("does not expose another student's course or adventure", async () => {
    const db = fakeDatabase();
    const saved = save();
    await handleSaveAdventure("owner-token", { save: saved, expectedRevision: 0 }, db.deps);
    expect((await handleSaveAdventure("stranger-token", { save: saved, expectedRevision: 0 }, db.deps)).status).toBe(403);
    expect((await handleReadAdventure("stranger-token", saved.id, db.deps)).body).toMatchObject({ ok: true, save: null });
    saved.ownerId = stranger;
    expect((await handleSaveAdventure("stranger-token", { save: saved, expectedRevision: 0 }, db.deps)).status).toBe(404);
  });

  it("restores the checkpoint and its cloud revision, including hearts and jokers", async () => {
    const db = fakeDatabase();
    const saved = save();
    saved.screen = "battle";
    saved.battle = { ...createBattleState(), maxChances: 5, hearts: 3, mistakes: 2, hintsLeft: 0, legacyHintsSpent: 2, fiftyLeft: false };
    await handleSaveAdventure("owner-token", { save: saved, expectedRevision: 0 }, db.deps);
    const response = await handleReadAdventure("owner-token", undefined, db.deps);
    expect(response.body).toMatchObject({ ok: true, cloudRevision: 1, save: { cloudRevision: 1, battle: saved.battle } });
    expect((await handleReadAdventure(null, undefined, db.deps)).status).toBe(401);
    expect((await handleReadAdventure("owner-token", "not-an-id", db.deps)).status).toBe(400);
  });
});
