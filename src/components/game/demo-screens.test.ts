import { describe, expect, it } from "vitest";
import { parseDemoScreen, screenNeedsPlayer } from "./demo-screens";

describe("parseDemoScreen", () => {
  it("ouvre un écran connu", () => {
    expect(parseDemoScreen("menu")).toBe("menu");
    expect(parseDemoScreen("orientation")).toBe("orientation");
  });

  it("renvoie à l'accueil pour un écran absent, inconnu ou en pleine partie", () => {
    expect(parseDemoScreen(undefined)).toBe("welcome");
    expect(parseDemoScreen("admin")).toBe("welcome");
    expect(parseDemoScreen("battle")).toBe("welcome");
  });
});

describe("screenNeedsPlayer", () => {
  it("donne un profil d'exemple seulement après l'inscription", () => {
    expect(screenNeedsPlayer("welcome")).toBe(false);
    expect(screenNeedsPlayer("new-player")).toBe(false);
    expect(screenNeedsPlayer("menu")).toBe(true);
  });
});
