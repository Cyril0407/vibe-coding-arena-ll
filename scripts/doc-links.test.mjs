import { describe, expect, it } from "vitest";
import { flatName, REPO_URL, rewriteLinks } from "./doc-links.mjs";

describe("flatName", () => {
  it("met à plat un fichier rangé dans un sous-dossier", () => {
    expect(flatName("docs/schemas/README.md")).toBe("Flamel - schemas, README.md");
  });

  it("garde le nom d'un fichier à la racine de docs", () => {
    expect(flatName("docs/decisions.md")).toBe("Flamel - decisions.md");
  });
});

describe("rewriteLinks", () => {
  it("fait pointer une image voisine vers sa copie à plat", () => {
    const page = "![Le trajet](trajet-d-un-cours.png)";
    expect(rewriteLinks(page, "docs/schemas/README.md")).toBe(
      "![Le trajet](Flamel%20-%20schemas,%20trajet-d-un-cours.png)",
    );
  });

  it("remonte d'un dossier et garde l'ancre", () => {
    const page = "[D-003](../decisions.md#d-003-la-pile-technique)";
    expect(rewriteLinks(page, "docs/schemas/README.md")).toBe(
      "[D-003](Flamel%20-%20decisions.md#d-003-la-pile-technique)",
    );
  });

  it("descend dans un sous-dossier depuis la racine de docs", () => {
    expect(rewriteLinks("[Schémas](schemas/README.md)", "docs/README.md")).toBe(
      "[Schémas](Flamel%20-%20schemas,%20README.md)",
    );
  });

  it("envoie un fichier hors de docs vers GitHub", () => {
    expect(rewriteLinks("[Règles](../COMMUNICATION.md)", "docs/README.md")).toBe(
      `[Règles](${REPO_URL}/blob/main/COMMUNICATION.md)`,
    );
  });

  it("laisse intacts les liens web, les ancres seules et les sorties du dépôt", () => {
    const page = "[a](https://exemple.fr) [b](#plus-bas) [c](mailto:x@y.fr) [d](../../ailleurs.md)";
    expect(rewriteLinks(page, "docs/README.md")).toBe(page);
  });
});

describe("rewriteLinks face à un texte piégé", () => {
  it("traite 50 000 crochets ouvrants sans ralentir", () => {
    const trap = "[".repeat(50_000) + "(x)";
    const start = performance.now();
    expect(rewriteLinks(trap, "docs/page.md")).toBe(trap);
    expect(performance.now() - start).toBeLessThan(500);
  });

  it("réécrit encore un lien précédé de crochets isolés", () => {
    expect(rewriteLinks("[[note] [voir](schemas/README.md)", "docs/page.md")).toBe("[[note] [voir](Flamel%20-%20schemas,%20README.md)");
  });
});

