import { afterEach, describe, expect, it, vi } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import { createBattleState } from "./battle-state";
import { nextSaveMessage, parseAdventureSave, readAdventureSave, SAVE_FAILED_MESSAGE, writeAdventureSave, type AdventureSave } from "./adventure-save";

const adventureId = "1b21c679-388f-44fb-aa8b-14a07c3f341b";
const eventId = "2e4d07b9-7ef7-4e29-b023-57f01d22af03";
const ownerId = "42988e74-c782-4b79-9c4a-9c75412532c0";
const otherOwnerId = "57515525-4700-4b99-88ca-3f050eacbf33";
const packId = "6ed1605d-4c3b-41fd-b599-7f6af499c4e6";

function checkpoint(): AdventureSave {
  return {
    version: 1,
    id: adventureId,
    packId: "demo-pythagoras",
    ownerId: null,
    pack: structuredClone(pythagorasPack),
    worldId: "hantee",
    screen: "battle",
    notionIndex: 0,
    review: false,
    completed: 0,
    xp: 0,
    learned: [pythagorasPack.notions[0].id],
    battle: createBattleState(),
    answers: [],
    revision: 1,
    savedAt: "2026-12-05T22:00:00.000Z",
  };
}

function memoryStorage() {
  const rows = new Map<string, string>();
  const storage = {
    getItem: (key: string) => rows.get(key) ?? null,
    setItem: (key: string, value: string) => { rows.set(key, value); },
  };
  vi.stubGlobal("localStorage", storage);
  return rows;
}

afterEach(() => vi.unstubAllGlobals());

describe("adventure checkpoint", () => {
  it("resumes the same correction, hearts and remaining jokers after a reload", () => {
    memoryStorage();
    const saved = checkpoint();
    const question = saved.pack.notions[0].questions[2];
    saved.battle = {
      ...createBattleState(),
      questionIndex: 2,
      queue: [2],
      hearts: 1,
      mistakes: 5,
      result: false,
      answer: "11,5 m",
      hint: true,
      hintsLeft: 1,
      hinted: [2],
      shieldLeft: false,
      shieldUsed: true,
      fiftyLeft: false,
    };
    saved.answers = [{ eventId, questionId: question.id, notionId: saved.pack.notions[0].id, correct: false }];
    expect(writeAdventureSave(saved)).toBe(true);
    expect(readAdventureSave(null)).toEqual(saved);
  });

  it("keeps boss attempts separate from individual notions when revising", () => {
    const saved = checkpoint();
    saved.completed = saved.pack.notions.length;
    saved.screen = "lesson";
    saved.review = true;
    saved.battle = createBattleState(saved.pack.boss.steps.length);
    saved.answers = [{ eventId, questionId: saved.pack.boss.steps[0].id, notionId: "boss", correct: false }];
    expect(parseAdventureSave(saved)?.answers[0].notionId).toBe("boss");
    saved.answers[0].notionId = saved.pack.boss.notionIds[0];
    expect(parseAdventureSave(saved)).toBeNull();
  });

  it("migrates an old five-chance checkpoint with unknown spent hints without losing resources", () => {
    const rows = memoryStorage();
    const saved = checkpoint();
    const legacy = { ...createBattleState(), questionIndex: 1, hearts: 4, hintsLeft: 0 };
    delete legacy.queue;
    delete legacy.maxChances;
    delete legacy.hinted;
    saved.battle = legacy;
    rows.set("flamel.adventure.v1.demo", JSON.stringify(saved));
    const resumed = readAdventureSave(null);
    expect(resumed?.battle).toMatchObject({ questionIndex: 1, queue: [1, 2], hearts: 4, maxChances: 5, hinted: [], hintsLeft: 0, legacyHintsSpent: 2 });
    expect(writeAdventureSave(resumed!)).toBe(true);
    expect(readAdventureSave(null)).toEqual(resumed);
  });

  it("round-trips the rotating pool, persistent hints and displayed choice order", () => {
    memoryStorage();
    const saved = checkpoint();
    saved.battle = { ...createBattleState(), queue: [1, 2, 0], questionIndex: 1, hearts: 2, mistakes: 1, hinted: [0], hintsLeft: 1, choiceOrder: [3, 2, 0, 1] };
    expect(writeAdventureSave(saved)).toBe(true);
    expect(readAdventureSave(null)).toEqual(saved);
  });

  it("refuses an edited course or identifiers from another course", () => {
    const saved = checkpoint();
    saved.pack.notions[0].explanation = "<script>alert(1)</script>";
    expect(parseAdventureSave(saved)).toBeNull();
    const otherQuestion = checkpoint();
    otherQuestion.answers = [{ eventId, questionId: "another_course_q1", notionId: otherQuestion.pack.notions[0].id, correct: true }];
    expect(parseAdventureSave(otherQuestion)).toBeNull();
    expect(parseAdventureSave({ ...checkpoint(), learned: ["another_course_notion"] })).toBeNull();
  });

  it("refuses a checkpoint that would open a nonexistent question or an impossible victory", () => {
    const saved = checkpoint();
    expect(parseAdventureSave({ ...saved, battle: null })).toBeNull();
    expect(parseAdventureSave({ ...saved, battle: { ...saved.battle, questionIndex: 100 } })).toBeNull();
    expect(parseAdventureSave({ ...saved, screen: "victory" })).toBeNull();
    expect(parseAdventureSave({ ...saved, completed: saved.pack.notions.length + 1 })).toBeNull();
    expect(parseAdventureSave({ ...saved, screen: "map", review: true })).toBeNull();
    expect(parseAdventureSave({ ...saved, xp: 1_000_000 })).toBeNull();
    expect(parseAdventureSave({ ...saved, revision: 0 })).toBeNull();
    expect(parseAdventureSave({ ...saved, savedAt: "hier soir" })).toBeNull();
  });

  it("refuses duplicate answer events while retaining distinct retries of the same question", () => {
    const saved = checkpoint();
    const answer = { eventId, questionId: saved.pack.notions[0].questions[0].id, notionId: saved.pack.notions[0].id, correct: false };
    saved.answers = [answer, { ...answer }];
    expect(parseAdventureSave(saved)).toBeNull();
    saved.answers[1].eventId = adventureId;
    expect(parseAdventureSave(saved)?.answers).toHaveLength(2);
  });

  it("keeps anonymous students and the offline demo in separate storage slots", () => {
    const rows = memoryStorage();
    const demo = checkpoint();
    const personal = { ...checkpoint(), ownerId, packId, worldId: "pirate" };
    expect(writeAdventureSave(demo)).toBe(true);
    expect(writeAdventureSave(personal)).toBe(true);
    expect(readAdventureSave(null)?.worldId).toBe("hantee");
    expect(readAdventureSave(ownerId)?.worldId).toBe("pirate");
    expect(readAdventureSave(otherOwnerId)).toBeNull();
    const personalEntry = [...rows.entries()].find(([key]) => key.endsWith(ownerId));
    if (!personalEntry) throw new Error("Missing personal checkpoint");
    rows.set(personalEntry[0], JSON.stringify({ ...personal, ownerId: otherOwnerId }));
    expect(readAdventureSave(ownerId)).toBeNull();
    expect(parseAdventureSave({ ...personal, ownerId: null })).toBeNull();
    expect(parseAdventureSave({ ...demo, ownerId })).toBeNull();
  });

  it("stores declared game data without incidental credentials or photos", () => {
    const rows = memoryStorage();
    const withExtraFields = { ...checkpoint(), accessToken: "temporary-token", pages: ["photo content"] };
    expect(writeAdventureSave(withExtraFields)).toBe(true);
    const serialized = [...rows.values()][0];
    expect(serialized).not.toContain("temporary-token");
    expect(serialized).not.toContain("photo content");
  });

  it("lets the game continue when storage is denied or its previous content is corrupt", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => { throw new Error("Denied"); },
      setItem: () => { throw new Error("Quota exceeded"); },
    });
    expect(writeAdventureSave(checkpoint())).toBe(false);
    expect(readAdventureSave(null)).toBeNull();
    vi.stubGlobal("localStorage", { getItem: () => "{broken" });
    expect(readAdventureSave(null)).toBeNull();
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify({ version: 99 }) });
    expect(readAdventureSave(null)).toBeNull();
  });
});

describe("gardien, stockage refusé", () => {
  it("tells the student when this device cannot keep the progress, then clears the warning once saving works", () => {
    expect(nextSaveMessage("", false)).toBe(SAVE_FAILED_MESSAGE);
    expect(nextSaveMessage("Aventure reprise sur cet appareil.", false)).toBe(SAVE_FAILED_MESSAGE);
    expect(nextSaveMessage(SAVE_FAILED_MESSAGE, true)).toBe("");
    expect(nextSaveMessage("Aventure reprise sur cet appareil.", true)).toBe("Aventure reprise sur cet appareil.");
  });
});
