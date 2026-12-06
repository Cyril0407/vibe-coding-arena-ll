import { describe, expect, it } from "vitest";
import { getOrientationTracks, type OrientationInterest } from "./orientation-quiz";

describe("orientation preferences", () => {
  it("ranks the selected preferences and does not suggest an unselected preference", () => {
    expect(getOrientationTracks(["relation", "creation", "relation", "relation"]).map((track) => [track.id, track.score]))
      .toEqual([["relation", 3], ["creation", 1]]);
    expect(getOrientationTracks(["creation", "creation", "creation", "creation"]).map((track) => track.id))
      .toEqual(["creation"]);
  });

  it("recalculates results when an earlier choice changes", () => {
    const answers: OrientationInterest[] = ["analyse", "analyse", "creation", "relation"];
    expect(getOrientationTracks(answers)[0].id).toBe("analyse");
    answers[0] = "creation";
    expect(getOrientationTracks(answers)[0].id).toBe("creation");
  });

  it("keeps ties deterministic and ignores unanswered questions", () => {
    expect(getOrientationTracks(["relation", "creation", undefined, undefined]).map((track) => track.id))
      .toEqual(["creation", "relation"]);
    expect(getOrientationTracks([])).toEqual([]);
  });
});
