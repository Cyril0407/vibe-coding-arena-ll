import { describe, expect, it } from "vitest";
import { parseDemoScreen, screenNeedsPlayer } from "./demo-screens";

describe("parseDemoScreen", () => {
  it("ouvre un écran connu", () => {
    expect(parseDemoScreen("menu")).toBe("menu");
    expect(parseDemoScreen("orientation")).toBe("orientation");
  });

  it("ouvre aussi la leçon, le combat et la victoire, préparés sur la première notion", () => {
    expect(parseDemoScreen("lesson")).toBe("lesson");
    expect(parseDemoScreen("battle")).toBe("battle");
    expect(parseDemoScreen("victory")).toBe("victory");
  });

  it("renvoie à l'accueil pour un écran absent ou inconnu", () => {
    expect(parseDemoScreen(undefined)).toBe("welcome");
    expect(parseDemoScreen("admin")).toBe("welcome");
    expect(parseDemoScreen("toString")).toBe("welcome");
  });
});

describe("screenNeedsPlayer", () => {
  it("donne un profil d'exemple seulement après l'inscription", () => {
    expect(screenNeedsPlayer("welcome")).toBe(false);
    expect(screenNeedsPlayer("new-player")).toBe(false);
    expect(screenNeedsPlayer("menu")).toBe(true);
  });
});
