import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findHidden } from "./check-hidden-unicode.mjs";

describe("findHidden", () => {
  it("trouve une inversion de sens et un espace de largeur nulle, avec leur ligne", () => {
    expect(findHidden("a.ts", "ok\nconst x = \"\u202E\";\nfin\u200B")).toEqual(["a.ts:2", "a.ts:3"]);
  });

  it("laisse passer les codes d'échappement et le texte français", () => {
    expect(findHidden("b.ts", 'const bidi = "\\u202E"; // élève, forêt, π')).toEqual([]);
  });
});

describe("les marques de sens oubliées", () => {
  it("trouve la marque de lettre arabe, qui inverse aussi le sens du texte", () => {
    expect(findHidden("c.ts", "const nom = \"a\u061Cb\";")).toEqual(["c.ts:1"]);
  });
});

describe("le contrôle lui-même", () => {
  it("n'écrit aucun caractère caché en clair, ni dans son code ni dans son test", () => {
    const own = ["scripts/check-hidden-unicode.mjs", "scripts/check-hidden-unicode.test.mjs"];
    expect(own.flatMap((file) => findHidden(file, readFileSync(file, "utf8")))).toEqual([]);
  });
});
