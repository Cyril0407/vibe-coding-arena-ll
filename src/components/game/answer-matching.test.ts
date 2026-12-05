import { describe, expect, it } from "vitest";
import { isShortAnswerCorrect, normalizeAnswer } from "./answer-matching";

describe("short answers", () => {
  it("ignores accents, case and extra whitespace", () => {
    expect(isShortAnswerCorrect("  L’HYPOTÉNUSE\u00a0 DU\nTRIANGLE ", ["l’hypoténuse du triangle"])).toBe(true);
    expect(normalizeAnswer("  ÉCHELLE  ")).toBe("echelle");
  });

  it("accepts every alternative provided by the course", () => {
    expect(isShortAnswerCorrect("[GE]", ["EG", "[EG]", "GE", "[GE]"])).toBe(true);
    expect(isShortAnswerCorrect("10 cm", ["10", "10 cm", "10cm"])).toBe(true);
  });

  it("rejects blanks, substrings and different numbers", () => {
    expect(isShortAnswerCorrect(" ", [""])).toBe(false);
    expect(isShortAnswerCorrect("triangle", ["triangle rectangle"])).toBe(false);
    expect(isShortAnswerCorrect("1 0", ["10"])).toBe(false);
    expect(isShortAnswerCorrect("-10", ["10"])).toBe(false);
  });
});

describe("short answers typed on a phone", () => {
  it("accepts a straight apostrophe for a curly one", () => {
    expect(isShortAnswerCorrect("l'hypoténuse", ["l’hypoténuse"])).toBe(true);
  });

  it("accepts a decimal comma for a decimal point", () => {
    expect(isShortAnswerCorrect("1,5", ["1.5"])).toBe(true);
  });

  it("ignores spaces around an operator but not inside a number", () => {
    expect(isShortAnswerCorrect("x=5", ["x = 5"])).toBe(true);
    expect(isShortAnswerCorrect("1 0", ["10"])).toBe(false);
    expect(isShortAnswerCorrect("-10", ["10"])).toBe(false);
  });
});
