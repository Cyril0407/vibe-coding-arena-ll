import { describe, expect, it } from "vitest";
import { adventureSaveExample, parseAdventureSave } from "./adventure-progress";
import { battleStateExample, parseBattleState } from "./battle-state";

describe("shared progress examples", () => {
  it("keeps the complete examples usable by screens and persistence together", () => {
    expect(parseAdventureSave(adventureSaveExample)).toEqual(adventureSaveExample);
    expect(parseBattleState(battleStateExample, adventureSaveExample.pack.notions[0].questions)).toEqual(battleStateExample);
  });

  it("refuses reordered encounter results and reused stages in an edited checkpoint", () => {
    expect(parseAdventureSave({ ...adventureSaveExample, encounters: [{ stage: 1, attemptId: battleStateExample.attemptId }] })).toBeNull();
    expect(parseAdventureSave({ ...adventureSaveExample, encounters: [
      { stage: 0, attemptId: battleStateExample.attemptId }, { stage: 0, attemptId: battleStateExample.attemptId },
    ] })).toBeNull();
  });
});
