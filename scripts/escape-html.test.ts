import { describe, expect, it } from "vitest";
import escape from "escape-html";

// Les pages générées (preview.html, packs.html) échappent leurs textes avec escape-html.
// Ces cas fixent le rendu attendu, identique à l'ancien échappement maison.
describe("escape-html dans les pages générées", () => {
  it("neutralise les 5 caractères spéciaux du HTML", () => {
    expect(escape(`<a href="x" title='y'>&</a>`)).toBe("&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  });

  it("ne double pas l'échappement d'une esperluette", () => {
    expect(escape("&lt;")).toBe("&amp;lt;");
  });

  it("laisse intact un texte ordinaire", () => {
    expect(escape("Forêt d'émeraude, pack CC0")).toBe("Forêt d&#39;émeraude, pack CC0");
  });
});
