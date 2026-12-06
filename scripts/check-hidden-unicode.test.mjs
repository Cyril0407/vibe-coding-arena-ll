import { describe, expect, it } from "vitest";
import { findHidden } from "./check-hidden-unicode.mjs";

describe("findHidden", () => {
  it("trouve une inversion de sens et un espace de largeur nulle, avec leur ligne", () => {
    expect(findHidden("a.ts", "ok\nconst x = \"‮\";\nfin​")).toEqual(["a.ts:2", "a.ts:3"]);
  });

  it("laisse passer les codes d'échappement et le texte français", () => {
    expect(findHidden("b.ts", 'const bidi = "\\u202E"; // élève, forêt, π')).toEqual([]);
  });
});
