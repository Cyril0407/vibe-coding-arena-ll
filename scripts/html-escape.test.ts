import { describe, expect, it } from "vitest";
import { escapeHtml } from "./html-escape.js";

describe("escapeHtml", () => {
  it("neutralise les 5 caractères spéciaux du HTML", () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe("&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  });

  it("ne double pas l'échappement d'une esperluette", () => {
    expect(escapeHtml("&lt;")).toBe("&amp;lt;");
  });

  it("laisse intact un texte ordinaire", () => {
    expect(escapeHtml("Forêt d'émeraude, pack CC0")).toBe("Forêt d&#39;émeraude, pack CC0");
  });
});
