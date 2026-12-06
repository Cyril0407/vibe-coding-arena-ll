import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidPseudonym, readDemoProfile } from "./browser-course-services";

function stubStorage(value: unknown) {
  vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(value) });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("pseudonym", () => {
  it("follows the database check, 2 to 24 characters once trimmed", () => {
    expect(isValidPseudonym("L")).toBe(false);
    expect(isValidPseudonym("  L  ")).toBe(false);
    expect(isValidPseudonym("Li")).toBe(true);
    expect(isValidPseudonym("x".repeat(24))).toBe(true);
    expect(isValidPseudonym("x".repeat(25))).toBe(false);
  });
});

describe("remembered demo profile", () => {
  it("keeps a valid profile", () => {
    stubStorage({ pseudonym: "Lina", age: 14, level: "3e" });
    expect(readDemoProfile()).toEqual({ pseudonym: "Lina", age: 14, level: "3e" });
  });

  it("drops a profile whose pseudonym the database would refuse", () => {
    stubStorage({ pseudonym: "x".repeat(30), age: 14, level: "3e" });
    expect(readDemoProfile()).toBeNull();
  });
});
