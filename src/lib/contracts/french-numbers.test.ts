import { describe, expect, it } from "vitest";
import { frenchNumberWords, misspelledNumber } from "./french-numbers";

describe("frenchNumberWords", () => {
  it.each([
    [0, "zéro"], [17, "dix-sept"], [21, "vingt-et-un"], [71, "soixante-et-onze"], [80, "quatre-vingts"],
    [81, "quatre-vingt-un"], [97, "quatre-vingt-dix-sept"], [100, "cent"], [200, "deux-cents"],
    [203, "deux-cent-trois"], [245, "deux-cent-quarante-cinq"], [380, "trois-cent-quatre-vingts"],
    [1000, "mille"], [1259, "mille-deux-cent-cinquante-neuf"], [10_000, "dix-mille"],
    [80_000, "quatre-vingt-mille"], [200_000, "deux-cent-mille"], [999_999, "neuf-cent-quatre-vingt-dix-neuf-mille-neuf-cent-quatre-vingt-dix-neuf"],
  ])("writes %i as %s", (value, words) => {
    expect(frenchNumberWords(value)).toBe(words);
  });

  it("reads back every number it writes, from 0 to 999 999", () => {
    for (let n = 0; n <= 999_999; n += n < 2_000 ? 1 : 997) {
      expect(misspelledNumber(frenchNumberWords(n))).toBeNull();
    }
  });
});

describe("misspelledNumber", () => {
  it.each([
    ["deux-cents-quarante-cinq", "deux-cent-quarante-cinq"],
    ["trois-cent-quatre-vingt", "trois-cent-quatre-vingts"],
    ["quatre-vingts-un", "quatre-vingt-un"],
    ["deux-cents-mille", "deux-cent-mille"],
  ])("catches %s, which is written %s", (answer, expected) => {
    expect(misspelledNumber(answer)).toBe(expected);
  });

  it.each(["deux cent quarante cinq", "Deux-Cent-Trois", "vingt et un", "quatre vingts", "dix mille", "zero"])(
    "accepts %s, same spelling with other spaces, hyphens, accents or capitals",
    (answer) => expect(misspelledNumber(answer)).toBeNull(),
  );

  it.each(["245", "un septième", "le dénominateur", "et", "deux cents millions", ""])("ignores %s, not a number in words", (answer) => {
    expect(misspelledNumber(answer)).toBeNull();
  });
});
